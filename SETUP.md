# Setup GitHub Environments & Secrets

Agar aplikasi ini dapat berjalan dengan aman menggunakan GitHub Actions, Anda perlu memindahkan API Key dari kode ke "GitHub Secrets".

## Langkah-langkah:

1.  Buka repository ini di GitHub.
2.  Masuk ke tab **Settings** > **Secrets and variables** > **Actions**.
3.  Klik **New repository secret**.
4.  Tambahkan secret berikut satu per satu sesuai dengan nilai dari konfigurasi Firebase Anda (bisa dilihat di Firebase Console):

| Name | Value Example |
|------|---------------|
| `FIREBASE_API_KEY` | `AIzaSy...` |
| `FIREBASE_AUTH_DOMAIN` | `your-app.firebaseapp.com` |
| `FIREBASE_PROJECT_ID` | `your-app` |
| `FIREBASE_STORAGE_BUCKET` | `your-app.appspot.com` |
| `FIREBASE_MESSAGING_SENDER_ID` | `123456789` |
| `FIREBASE_APP_ID` | `1:123456:web:abcdef` |
| `FIREBASE_MEASUREMENT_ID` | `G-XYZ123` |
| `CLOUDINARY_CLOUD_NAME` | `my-cloud-name` |
| `CLOUDINARY_UPLOAD_PRESET` | `my-preset` |

## Catatan Lokal
Karena API key tidak lagi disimpan di dalam kode (`firebase-config.js` dan `upload-service.js` sekarang mengimpor dari `config.js`), Anda perlu memastikan file `config.js` ada di komputer lokal Anda agar aplikasi bisa berjalan.

**PENTING:** File `config.js` tidak akan di-upload ke GitHub (karena masuk `.gitignore`).

Jika file `config.js` belum ada, buat file tersebut secara manual:
1.  Copy isi dari `config.template.js`.
2.  Paste ke file baru bernama `config.js` di folder utama.
3.  Isi nilai-nilainya dengan API Key asli Anda.
