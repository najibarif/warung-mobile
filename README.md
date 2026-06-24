# Aplikasi Warung - Customer Mobile

Aplikasi ini adalah *Mobile App* yang didedikasikan untuk **Pelanggan (Customer)**. Melalui aplikasi ini, pengguna dapat menelusuri katalog barang warung, menambahkan barang ke keranjang (Cart), mencari barang yang sedang diskon/promo, hingga membuat pesanan (Order).

## 🛠 Teknologi Utama
- **Framework**: Expo (React Native)
- **Routing**: Expo Router v3
- **State Management**: Zustand
- **UI Components**: Native React Native Components & Custom Styles

---

## ⚙️ Cara Menjalankan di Lokal (Development)

Untuk menguji fitur sebagai pengguna biasa di tahap *development*:

1. Pastikan Anda telah menjalankan `php artisan serve` di folder `backend`.
2. Pastikan file *config* atau berkas koneksi API Anda (*store*) menunjuk ke URL Backend lokal:
   ```javascript
   const API_URL = 'http://127.0.0.1:8000/api';
   // CATATAN: Ganti dengan IP Address lokal komputer Anda (misal: 192.168.1.7) jika ingin mengujinya di perangkat HP.
   ```
3. Instal seluruh dependensi:
   ```bash
   npm install
   ```
4. Mulai *development server* Expo:
   ```bash
   npx expo start
   ```

---

## 🚀 Persiapan Deployment (Production)

Sama halnya dengan aplikasi Admin, saat aplikasi Pelanggan ini akan dibagikan kepada khalayak umum (misalnya dalam format APK atau dirilis ke Play Store):

1. **Ganti URL API!**
   Ubah alamat `API_URL` lokal menjadi alamat domain backend *Production*:
   ```javascript
   const API_URL = 'https://warung-backend.nue.dom.my.id/api';
   ```
2. Baru setelah itu, *build* aplikasi ini menggunakan layanan EAS:
   ```bash
   eas build -p android --profile production
   ```
3. Setelah *build* berhasil, pengguna dapat masuk/daftar dengan aman melalui internet yang terhubung langsung ke backend server produksi Anda.
