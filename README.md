# Krenkass - Catalog & Inventory System

**Krenkass** adalah platform katalog produk berbasis web yang dirancang khusus untuk manajemen stok dan tampilan etalase produk pakaian. Project ini berfokus pada kemudahan pengelolaan data produk dengan integrasi backend yang real-time.

🔗 Live Demo: https://krenkass.web.app/


## 🚀 Fitur Utama

* **Katalog Produk:** Tampilan grid yang responsif untuk memamerkan koleksi pakaian.
* **Google Authentication:** Sistem login yang aman untuk admin/pengelola.
* **Firebase Integration:** Menggunakan Firebase Realtime Database/Firestore untuk penyimpanan data produk.
* **Manajemen Data:** Fitur untuk menambah, memperbarui, dan menghapus item katalog secara langsung.
* **Optimasi Gambar:** Integrasi penyimpanan aset produk yang efisien.

## 🛠️ Tech Stack

* **Frontend:** HTML5, CSS3, JavaScript (ES6+)
* **Backend & Database:** [Firebase](https://firebase.google.com/)
* **Styling:** Custom CSS (dengan sentuhan estetika streetwear)
* **Hosting:** Firebase Hosting (disarankan)

## 📦 Instalasi & Persiapan

1. **Clone Repositori:**
```bash
git clone https://github.com/rafliardana/tokokrenkass.git
cd tokokrenkass

```


2. **Konfigurasi Firebase:**
* Buat project baru di [Firebase Console](https://console.firebase.google.com/).
* Aktifkan **Authentication** (Google Sign-In) dan **Firestore Database**.
* Salin konfigurasi Firebase SDK Anda ke dalam file konfigurasi JavaScript di project ini (misalnya `firebase-config.js` atau di dalam tag `<script>`).


3. **Jalankan Project:**
Buka file `index.html` menggunakan Live Server di VS Code atau deploy langsung ke Firebase Hosting.

## 📄 Struktur Folder

```text
tokokrenkass/
├── assets/          # Gambar, ikon, dan resource statis
├── css/             # File stylesheet (style.css)
├── js/              # Logika aplikasi dan integrasi Firebase
├── index.html       # Halaman utama (Landing Page & Catalog)
└── README.md        # Dokumentasi project

```

## 📝 Kontribusi

Project ini dikembangkan untuk kebutuhan manajemen internal. Namun, jika Anda ingin memberikan saran atau perbaikan:

1. Fork repositori ini.
2. Buat branch baru (`git checkout -b feature/FiturBaru`).
3. Commit perubahan Anda (`git commit -m 'Menambahkan fitur XYZ'`).
4. Push ke branch tersebut (`git push origin feature/FiturBaru`).
5. Buat Pull Request.

---

**Developed by [Rafli Ardhana**](https://www.google.com/search?q=https://github.com/rafliardana)
