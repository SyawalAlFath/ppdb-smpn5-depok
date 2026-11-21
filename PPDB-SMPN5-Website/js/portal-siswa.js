
const STUDENT_SUPABASE_URL = "https://bwpjlnauacvuhnaejnhf.supabase.co";
const STUDENT_SUPABASE_KEY = "sb_publishable_Klz29xIRwjJyeU6Vl1liTw_BenFpYNV";

const studentClient = window.supabase.createClient(
    STUDENT_SUPABASE_URL,
    STUDENT_SUPABASE_KEY
);

const loginForm = document.getElementById("studentLoginForm");
const signupForm = document.getElementById("studentSignupForm");
const portalMessage = document.getElementById("portalMessage");
const studentResult = document.getElementById("studentResult");

const showMessage = (message, error = false) => {
    portalMessage.className = "portal-message";
    portalMessage.style.background = error ? "#fff0f0" : "#edf7f2";
    portalMessage.style.color = error ? "#9b3030" : "#1e5948";
    portalMessage.textContent = message;
};

const safe = value =>
    String(value ?? "-").replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[c]));

document.getElementById("showLogin").onclick = () => {
    loginForm.classList.remove("portal-hidden");
    signupForm.classList.add("portal-hidden");
    portalMessage.textContent = "";
};

document.getElementById("showSignup").onclick = () => {
    signupForm.classList.remove("portal-hidden");
    loginForm.classList.add("portal-hidden");
    portalMessage.textContent = "";
};

// PEMBUATAN AKUN SISWA
signupForm.addEventListener("submit", async e => {
    e.preventDefault();

    const email = document.getElementById("studentSignupEmail")
        .value.trim().toLowerCase();

    const password = document.getElementById("studentSignupPassword").value;

    try {
        const { data, error } = await studentClient.auth.signUp({
            email,
            password
        });

        if (error) throw error;

        if (!data.session) {
            showMessage(
                "Akun berhasil dibuat. Silakan masuk menggunakan email dan kata sandi."
            );
            signupForm.reset();
            return;
        }

        await loadStudentRecord(data.user);
        signupForm.reset();

    } catch (err) {
        showMessage(err.message || "Pembuatan akun gagal.", true);
    }
});

// LOGIN SISWA
loginForm.addEventListener("submit", async e => {
    e.preventDefault();

    const email = document.getElementById("studentLoginEmail")
        .value.trim().toLowerCase();

    const password = document.getElementById("studentLoginPassword").value;

    try {
        const { data, error } = await studentClient.auth.signInWithPassword({
            email,
            password
        });

        if (error) throw error;

        await loadStudentRecord(data.user);

    } catch (err) {
        showMessage(err.message || "Login gagal.", true);
    }
});

// MEMUAT DATA PENDAFTARAN SISWA
async function loadStudentRecord(user) {
    try {
        const email = String(user.email || "").trim().toLowerCase();

        if (!email) {
            throw new Error("Email akun tidak ditemukan.");
        }

        // Ambil satu data pendaftaran terbaru berdasarkan email.
        const {
            data: lead,
            error: leadError
        } = await studentClient
            .from("leads")
            .select("id,full_name,contact_email,contact_phone,school_origin")
            .ilike("contact_email", email)
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle();

        if (leadError) throw leadError;

        if (!lead) {
            studentResult.classList.add("portal-hidden");
            showMessage(
                "Email ini belum ditemukan pada data pendaftaran PPDB. Pastikan menggunakan email yang sama dengan formulir.",
                true
            );
            return;
        }

        // Ambil nomor pendaftaran.
        const {
            data: regs,
            error: regError
        } = await studentClient
            .from("registrations")
            .select("id,registration_code,registration_date,registration_status")
            .eq("lead_id", lead.id)
            .order("registration_date", { ascending: false });

        if (regError) throw regError;

        if (!regs || regs.length === 0) {
            showMessage("Data nomor pendaftaran belum ditemukan.", true);
            return;
        }

        const reg = regs[0];

        // Ambil hasil seleksi.
        const {
            data: selection,
            error: selectionError
        } = await studentClient
            .from("selection_results")
            .select("selection_status,announcement_date,notes")
            .eq("registration_id", reg.id)
            .maybeSingle();

        if (selectionError) throw selectionError;

        // Ambil status daftar ulang.
        const {
            data: reenrollment,
            error: reenrollError
        } = await studentClient
            .from("reenrollments")
            .select("reenrollment_status,reenrollment_date")
            .eq("registration_id", reg.id)
            .maybeSingle();

        if (reenrollError) throw reenrollError;

        const status = selection?.selection_status || "pending";

        const canReenroll =
            status === "accepted" && !reenrollment;

        studentResult.classList.remove("portal-hidden");

        studentResult.innerHTML = `
            <h2>Data Pendaftaran</h2>

            <table>
                <tr>
                    <td>Nama</td>
                    <td>${safe(lead.full_name)}</td>
                </tr>
                <tr>
                    <td>Nomor Pendaftaran</td>
                    <td>${safe(reg.registration_code)}</td>
                </tr>
                <tr>
                    <td>Asal Sekolah</td>
                    <td>${safe(lead.school_origin)}</td>
                </tr>
                <tr>
                    <td>Hasil Seleksi</td>
                    <td>
                        <strong>
                            ${
                                status === "accepted"
                                    ? "DITERIMA"
                                    : status === "rejected"
                                    ? "TIDAK DITERIMA"
                                    : "MENUNGGU HASIL SELEKSI"
                            }
                        </strong>
                    </td>
                </tr>
                <tr>
                    <td>Catatan</td>
                    <td>${safe(selection?.notes || "Belum ada catatan")}</td>
                </tr>
                <tr>
                    <td>Status Daftar Ulang</td>
                    <td>${safe(reenrollment?.reenrollment_status || "Belum mengajukan")}</td>
                </tr>
            </table>

            ${
                canReenroll
                    ? `
                    <form id="studentReenrollForm" class="portal-form">
                        <h2>Formulir Daftar Ulang</h2>

                        <label>Nomor telepon aktif</label>
                        <input
                            id="reenrollPhone"
                            required
                            value="${safe(lead.contact_phone)}"
                        >

                        <label>Konfirmasi kesediaan</label>
                        <label>
                            <input type="checkbox" id="reenrollConsent" required>
                            Saya menyatakan akan melakukan daftar ulang sesuai ketentuan sekolah.
                        </label>

                        <button type="submit">Kirim Daftar Ulang</button>
                    </form>
                    `
                    : ""
            }

            <button id="studentLogout" class="portal-action" type="button">
                Keluar
            </button>
        `;

        // PENGAJUAN DAFTAR ULANG
        if (canReenroll) {
            document
                .getElementById("studentReenrollForm")
                .addEventListener("submit", async ev => {
                    ev.preventDefault();

                    try {
                        const { error } = await studentClient
                            .from("reenrollments")
                            .insert({
                                registration_id: reg.id,
                                reenrollment_status: "pending",
                                reenrollment_date: new Date().toISOString()
                            });

                        if (error) throw error;

                        showMessage(
                            "Pengajuan daftar ulang berhasil dikirim. Panitia akan memprosesnya."
                        );

                        await loadStudentRecord(user);

                    } catch (err) {
                        showMessage(
                            err.message || "Pengajuan daftar ulang gagal.",
                            true
                        );
                    }
                });
        }

        // LOGOUT
        document.getElementById("studentLogout").onclick = async () => {
            await studentClient.auth.signOut();
            studentResult.classList.add("portal-hidden");
            showMessage("Kamu telah keluar.");
        };

        showMessage("Login berhasil. Berikut status pendaftaran milik akun ini.");

    } catch (err) {
        studentResult.classList.add("portal-hidden");
        showMessage(
            err.message || "Gagal memuat data pendaftaran.",
            true
        );
    }
}
