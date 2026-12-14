# Mockup Email Status Seleksi PPDB

Dokumen ini berisi rancangan isi email untuk tiga status seleksi PPDB SMP Negeri 5 Depok. Ini hanya mockup konten dan belum terhubung ke aplikasi maupun workflow pengiriman email.

## Data dinamis

- `{nama_siswa}` — nama calon peserta didik
- `{nomor_pendaftaran}` — nomor pendaftaran
- `{tanggal_pengumuman}` — tanggal hasil seleksi diumumkan
- `{link_portal}` — tautan Portal Siswa
- `{catatan_seleksi}` — catatan panitia, bila ada

---

## 1. Menunggu hasil seleksi

**Subjek:** Status Pendaftaran PPDB: Menunggu Hasil Seleksi

**Teks pratinjau:** Pendaftaran `{nama_siswa}` telah tercatat dan sedang menunggu hasil seleksi.

**Isi email:**

Yth. `{nama_siswa}`,

Terima kasih telah mendaftar di PPDB SMP Negeri 5 Depok.

Saat ini pendaftaran kamu masih berstatus **Menunggu Hasil Seleksi**. Hasil seleksi akan diperbarui melalui Portal Siswa. Silakan cek portal dan email secara berkala.

**Nomor pendaftaran:** `{nomor_pendaftaran}`  
**Tanggal pengumuman:** `{tanggal_pengumuman}`

**Tombol:** Cek Status Pendaftaran  
**Tautan tombol:** `{link_portal}`

Salam,  
**Panitia PPDB SMP Negeri 5 Depok**

---

## 2. Diterima

**Subjek:** Selamat, `{nama_siswa}` Diterima di SMP Negeri 5 Depok

**Teks pratinjau:** Hasil seleksi PPDB kamu telah diumumkan. Lihat informasi daftar ulang di Portal Siswa.

**Isi email:**

Yth. `{nama_siswa}`,

Selamat! Berdasarkan hasil seleksi PPDB SMP Negeri 5 Depok, kamu dinyatakan **DITERIMA**.

**Nomor pendaftaran:** `{nomor_pendaftaran}`  
**Tanggal pengumuman:** `{tanggal_pengumuman}`

Silakan masuk ke Portal Siswa untuk melihat informasi dan tahapan daftar ulang. Ikuti jadwal serta persyaratan resmi yang tercantum di portal.

`{catatan_seleksi}`

**Tombol:** Buka Portal Siswa  
**Tautan tombol:** `{link_portal}`

Selamat bergabung dan sampai bertemu di SMP Negeri 5 Depok.

Salam,  
**Panitia PPDB SMP Negeri 5 Depok**

---

## 3. Tidak diterima

**Subjek:** Hasil Seleksi PPDB SMP Negeri 5 Depok

**Teks pratinjau:** Hasil seleksi untuk pendaftaran `{nama_siswa}` sudah tersedia.

**Isi email:**

Yth. `{nama_siswa}`,

Terima kasih telah mengikuti proses PPDB SMP Negeri 5 Depok.

Berdasarkan hasil seleksi, pendaftaran kamu **belum dapat diterima** di SMP Negeri 5 Depok.

**Nomor pendaftaran:** `{nomor_pendaftaran}`  
**Tanggal pengumuman:** `{tanggal_pengumuman}`

`{catatan_seleksi}`

Untuk melihat status dan catatan selengkapnya, silakan buka Portal Siswa.

**Tombol:** Lihat Hasil Seleksi  
**Tautan tombol:** `{link_portal}`

Terima kasih atas kepercayaan dan partisipasi kamu. Semoga sukses untuk langkah pendidikan berikutnya.

Salam,  
**Panitia PPDB SMP Negeri 5 Depok**

---

## Catatan untuk integrasi nanti

Workflow n8n dapat memakai tiga isi email ini sebagai template, lalu mengisi data dinamis dari hasil pendaftaran. Untuk status seleksi, workflow perlu menerima perubahan status `pending`, `accepted`, atau `rejected`, memilih email yang sesuai, lalu mengirimkannya ke alamat siswa. Pengiriman email status seleksi belum dikonfigurasi dalam mockup ini.
