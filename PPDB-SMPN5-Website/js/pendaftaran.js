// Konfigurasi Supabase menggunakan publishable key (aman digunakan di frontend).
const SUPABASE_URL = "https://bwpjlnauacvuhnaejnhf.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_Klz29xIRwjJyeU6Vl1liTw_BenFpYNV";
const supabaseClient = window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY, {
    auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: true }
});

// Masih memakai alamat webhook pengujian yang sudah ada pada proyek.
// Ganti ke URL production n8n saat workflow sudah aktif dan dipublikasikan.
const WEBHOOK_URL = "https://scarce-flashing-isolated.ngrok-free.dev/webhook/ppdb-pendaftaran";

const registrationForm = document.getElementById("registrationForm");
const formMessage = document.getElementById("formMessage");
const submitButton = document.getElementById("submitButton");
const phoneInput = document.getElementById("phone");

function showMessage(message, type = "loading") {
    formMessage.textContent = message;
    formMessage.className = `form-message ${type}`;
    formMessage.scrollIntoView({ behavior: "smooth", block: "center" });
}

function setBusy(busy, label) {
    submitButton.disabled = busy;
    submitButton.textContent = busy ? label : "Kirim Pendaftaran";
}

function getRegistrationData() {
    const data = new FormData(registrationForm);
    return {
        studentName: String(data.get("studentName") || "").trim(),
        nisn: String(data.get("nisn") || "").trim(),
        gender: data.get("gender"),
        birthPlace: String(data.get("birthPlace") || "").trim(),
        birthDate: data.get("birthDate"),
        originSchool: String(data.get("originSchool") || "").trim(),
        email: String(data.get("email") || "").trim().toLowerCase(),
        phone: String(data.get("phone") || "").trim(),
        address: String(data.get("address") || "").trim()
    };
}

function validateRegistration(data) {
    if (!/^[0-9]{10}$/.test(data.nisn)) throw new Error("NISN harus terdiri dari 10 digit angka.");
    if (!/^[0-9]{10,15}$/.test(data.phone)) throw new Error("Nomor HP harus terdiri dari 10 sampai 15 digit angka.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) throw new Error("Format email tidak valid.");
    if (!data.studentName || !data.birthPlace || !data.birthDate || !data.originSchool || !data.address) {
        throw new Error("Lengkapi seluruh data pendaftaran terlebih dahulu.");
    }
}

async function sendRegistration(session, registrationData) {
    if (!session?.access_token || !session.user?.id) {
        throw new Error("Sesi akun tidak ditemukan. Silakan daftar kembali.");
    }
    if (String(session.user.email || "").toLowerCase() !== registrationData.email.toLowerCase()) {
        throw new Error("Email akun tidak cocok dengan email pada formulir. Silakan ulangi dengan email yang sama.");
    }

    showMessage("Akun berhasil dibuat. Sedang memproses data pendaftaran...", "loading");
    const response = await fetch(WEBHOOK_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${session.access_token}`
        },
        body: JSON.stringify(registrationData)
    });

    let result;
    try { result = await response.json(); }
    catch { throw new Error("Respons server tidak dapat dibaca. Periksa workflow n8n."); }

    if (!response.ok || result.success !== true) {
        throw new Error(result.message || "Pendaftaran gagal diproses.");
    }

    registrationForm.reset();
    const code = result.registration_code || result.registration || "Belum tersedia";
    showMessage(
        result.email_sent === false
            ? `Pendaftaran berhasil dengan nomor ${code}. Namun, email konfirmasi dari sekolah gagal dikirim. Silakan hubungi panitia.`
            : `Pendaftaran berhasil! Nomor pendaftaran: ${code}. Silakan masuk ke Portal Siswa menggunakan email dan kata sandi yang baru dibuat untuk memantau status.`,
        "success"
    );
}

if (registrationForm) {
    registrationForm.addEventListener("submit", async (event) => {
        event.preventDefault();
        formMessage.textContent = "";
        formMessage.className = "form-message";
        if (!registrationForm.checkValidity()) {
            registrationForm.reportValidity();
            return;
        }

        const registrationData = getRegistrationData();
        const password = document.getElementById("accountPassword").value;
        try {
            validateRegistration(registrationData);
            if (password.length < 8) throw new Error("Kata sandi minimal 8 karakter.");

            setBusy(true, "Mengirim Pendaftaran...");
            // Confirm Email Supabase dinonaktifkan untuk alur pendaftaran ini.
            // Akun harus langsung memperoleh sesi agar data dapat dikirim ke webhook.
            const { data, error } = await supabaseClient.auth.signUp({
                email: registrationData.email,
                password
            });
            if (error) throw error;

            if (!data.session?.access_token || !data.user?.id) {
                throw new Error(
                    "Akun belum memperoleh sesi masuk. Pastikan pengaturan Confirm Email di Supabase dalam keadaan nonaktif, lalu coba kembali."
                );
            }

            await sendRegistration(data.session, registrationData);
            document.getElementById("accountPassword").value = "";
        } catch (error) {
            console.error("Kesalahan pendaftaran:", error);
            showMessage(error.message || "Tidak dapat memproses pendaftaran.", "error");
        } finally {
            setBusy(false);
        }
    });
}

if (phoneInput) {
    phoneInput.addEventListener("input", () => {
        phoneInput.value = phoneInput.value.replace(/[^0-9]/g, "");
    });
}

