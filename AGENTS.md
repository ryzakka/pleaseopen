# Arah visual Please Open — Menara Sunyi

Pertahankan suasana horor Jepang retro yang kelam dan mencekam di seluruh
gim, termasuk karakter, efek, latar, antarmuka, dan jumpscare.

- Sebelum membuat aset, lihat aset lama dari bab yang sama. Gunakan
  `assets/cast0.webp` sampai `assets/cast4.webp` sebagai acuan proporsi,
  pakaian, tekstur, dan pose utuh NPC. Rujuk `assets/ghosts.webp` dan
  `assets/scares.webp` untuk penampakan.
- Ikuti sumber cahaya lorong. Pertahankan warna kusam, bayangan pekat,
  permukaan usang, serta pantulan redup. Hindari garis luar terang,
  bentuk seperti stiker, dan efek bercahaya tanpa sumber cahaya di adegan.
- Jejak basah harus samar dan gelap. Biarkan tekstur lantai terlihat
  menembus bekas telapak. Gerak langkah tetap perlu terbaca tanpa suara.
- Periksa hasil di dalam gim setelah pemrosesan warna 15-bit dan dithering
  di `retro.js`. Bandingkan dengan aset lama di lorong terang dan gelap
  pada ukuran layar ponsel dan desktop.

## Pratinjau Please Open

Setiap selesai menambah atau mengubah fitur, sertakan pratinjau dalam
jawaban kepada pemilik proyek. Untuk gameplay, rekam video dari gim
yang berjalan. Untuk perubahan lainnya, sertakan foto atau tangkapan
layar hasilnya. Jika keduanya berubah, sertakan kedua jenis pratinjau.

## Publikasi Please Open

Sesuai permintaan pemilik proyek, setelah setiap perubahan selesai, jalankan
`node --test test.cjs` dan `node bundle.cjs build/web/index.html`. Sertakan hasil
build dalam commit bersama sumber yang diubah. Push ke `origin/main` tanpa
force dan periksa hasil Cloudflare Pages untuk commit tersebut. Ikuti arahan
terbaru pengguna jika diminta menunda publikasi atau memakai cabang lain.
