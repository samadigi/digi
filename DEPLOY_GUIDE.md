# Panduan Setup Firebase & Deploy — SAMA DIGI LMS

Panduan langkah demi langkah untuk menghubungkan **SAMA DIGI LMS** ke Firebase (Auth, Firestore, Storage) dan men-deploy ke **Firebase Hosting**.

---

## Langkah 1: Buat Proyek Firebase
1. Buka [Firebase Console](https://console.firebase.google.com/) dan klik **Add project** (misal nama: `sama-digi-lms`).
2. Di menu kiri, aktifkan 3 layanan ini:
   - **Build → Authentication → Get Started → Sign-in method → Email/Password** → aktifkan **Enable** → Save.
   - **Build → Firestore Database → Create database** → pilih lokasi terdekat (misal `asia-southeast2` / Jakarta atau `asia-southeast1` / Singapore) → pilih **Start in production mode**.
   - **Build → Storage → Get Started** → klik Next → Done.

---

## Langkah 2: Ambil Konfigurasi Web App & Isi `.env.local`
1. Di Firebase Console, klik ikon roda gigi **Project settings → General → Your apps → ikon Web (`</>`)**.
2. Beri nama app (misal `sama-digi-lms-web`) lalu klik **Register app**.
3. Salin nilai `firebaseConfig` yang muncul.
4. Di folder `sama-digi-lms`, salin file `.env.example` menjadi `.env.local`, lalu isi nilainya:
   ```env
   VITE_FIREBASE_API_KEY=...
   VITE_FIREBASE_AUTH_DOMAIN=...
   VITE_FIREBASE_PROJECT_ID=...
   VITE_FIREBASE_STORAGE_BUCKET=...
   VITE_FIREBASE_MESSAGING_SENDER_ID=...
   VITE_FIREBASE_APP_ID=...
   ```
5. Salin juga `.firebaserc.example` menjadi `.firebaserc`, lalu ganti `GANTI-DENGAN-FIREBASE-PROJECT-ID-ANDA` dengan **Project ID** Firebase Anda.

---

## Langkah 3: Buat Akun Admin Pertama (Sekali Saja)
Agar Anda bisa login sebagai Admin pertama kali:
1. Buka **Authentication → Users → Add user** → masukkan email & password Admin Anda → klik **Add user**.
2. Salin **User UID** yang baru terbuat.
3. Buka **Firestore Database → Start collection**:
   - **Collection ID**: `users`
   - **Document ID**: *(tempel User UID tadi)*
   - Tambahkan field berikut:
     - `uid` (string): *(User UID yang sama)*
     - `email` (string): email admin Anda (huruf kecil)
     - `displayName` (string): `Admin SAMA DIGI`
     - `role` (string): `admin`
     - `status` (string): `active`
     - `createdAt` (timestamp): pilih waktu sekarang
     - `updatedAt` (timestamp): pilih waktu sekarang
4. Klik **Save**.

---

## Langkah 4: Build & Deploy ke Firebase Hosting
Buka terminal di dalam folder `sama-digi-lms/`, lalu jalankan:

```powershell
# 1. Install Firebase CLI (jika belum punya)
npm.cmd install -g firebase-tools

# 2. Login ke akun Google Firebase Anda
firebase login

# 3. Build aplikasi produksi
npm.cmd run build

# 4. Deploy Firestore Rules, Storage Rules, Indexes, dan Hosting sekaligus
firebase deploy
```

Setelah selesai, terminal akan menampilkan URL live Anda (misalnya `https://sama-digi-lms.web.app`).

---

## Menjalankan Secara Lokal (Preview)
```powershell
cd sama-digi-lms
npm.cmd run dev
```
Buka URL yang muncul di browser (biasanya `http://localhost:5173`).
