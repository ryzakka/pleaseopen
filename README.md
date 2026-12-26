# Please Open — Menara Sunyi

Gim horor satu tombol untuk browser modern. Buka `build/web/index.html` untuk bermain luring.
Untuk menjalankan kode sumber, gunakan `python3 -m http.server 4173` di folder ini
dan buka `http://localhost:4173` agar browser bisa membaca tekstur karakter.

Lift turun dari lantai 50 ke lobi di lantai 1. Tunggu manusia masuk dan penghitung
NAIK bertambah. Ketuk **CLOSE** atau tekan **spasi** untuk menutup pintu sebelum
hantu masuk. Pintu perlu 0,56 detik sampai celahnya cukup sempit untuk menghalangi
siapa pun. Orang yang tertinggal mengurangi jumlah yang selamat. Satu hantu yang
lolos mengakhiri permainan. Ada efek lampu berkedip dan kejutan audiovisual.
Gerakan manusia dan hantu 20% lebih lambat dari kecepatan awal.
Lift berakselerasi perlahan dan mengerem sebelum berhenti. Perjalanan empat
lantai memakan waktu 3,83 detik di luar waktu pintu dan jeda kejadian.
Dari dua jendela panjang, kamu bisa melihat nomor lantai dan lampu di poros lift.
Di lorong ada tetesan air, pantulan lampu, debu, dan kertas tertiup angin.
Gerakan lingkungan ini dinonaktifkan saat mode kurangi gerakan aktif.
Pada 2–4 perhentian acak, hantu berlari ke arah lift. Waspadai pegawai yang kepalanya
tertekuk dan satpam yang berhenti sebelum berlari. Perempuan yang menggendong
boneka dan Teke-Teke berseragam sekolah juga hantu.
Perhatikan pintu kamar dan langit-langit. Pada dua atau tiga perhentian acak,
manusia keluar dari balik pintu geser atau pintu kayu. Hantu juga bisa muncul
dari kedua jenis kamar. Waspadai tangan yang menjulur dari celah pintu dan
sosok yang merangkak di langit-langit.
Pada satu atau dua perhentian acak, penumpang paling belakang bisa menoleh
ke arah hantu, menarik napas, lalu berlari ke lift. Orang lain tetap berjalan
seperti biasa meski diikuti hantu. Tunggu angka NAIK bertambah sebelum menutup pintu.
Di salah satu lantai yang berisi dua orang dan satu hantu, orang kedua bisa
tertinggal beberapa langkah. Perhatikan lorong sebelum menutup pintu.
Dalam 25% perjalanan, satu orang yang panik tersandung, jatuh, lalu bangkit dan
berlari lagi. Dalam sekitar 7–8% perjalanan, Teke-Teke mencengkeram kaki orang
yang jatuh itu. Ia meronta selama sekitar dua detik, menendang hingga lepas,
lalu berlari lagi. Jika pintu tertutup saat ia masih dicengkeram, ia terseret
menjauh. Setelah ia masuk, waktu untuk menekan **CLOSE** berkisar 1,02–1,46
detik dan cenderung lebih singkat di lantai bawah. Jika orang jatuh tanpa
dicengkeram, waktunya sedikitnya 1,09 detik. Lampu bisa meredup perlahan
saat orang terjatuh maupun di lantai lain. Mode kurangi gerakan menonaktifkan redupan.
Sesekali hantu juga meniru orang yang panik. Peluangnya 20% per perjalanan,
maksimal sekali. Dalam 7% dari seluruh perjalanan, penyamar ini juga jatuh.
Wajahnya berubah saat ia mengangkat kepala, lalu ia berlari ke lift. Tekan
**CLOSE** dalam 1,28 detik setelah ia mulai berubah. Jika penyamar tidak jatuh,
waktunya 1,34 detik. Hanya satu orang atau hantu yang bisa jatuh tiap perjalanan.
Ada hantu yang berhenti menatap di depan lift sampai kamu menekan **CLOSE**.
Benturan, jejak tangan, atau cakaran bisa muncul paling banyak dua kali dalam
satu perjalanan, dengan jeda setidaknya satu pertemuan hantu.
Jika ada manusia tertinggal di lantai yang sama dengan hantu, lihat melalui kaca
setelah pintu menutup. Hantu menarik orang paling belakang dan lift tetap turun.
Sesekali ada percikan listrik saat lift bergerak. Aktifkan pengaturan
kurangi gerakan pada perangkat untuk mematikan guncangan dan percikan.

- `route.js` membuat rute, waktu kedatangan, dan urutan manusia serta hantu.
- `ambience.js` mengatur animasi lorong dan hujan di luar lobi serta waktu efek suara lingkungan.
- `elevator.js` menggambar kabin, panel pintu, dan poros lift serta mengatur gerak lift.
- `retro.js` menampilkan adegan pada kisi 480 × 270 (324 × 270 pada layar tegak) dengan warna 15-bit, dithering, dan indikator lantai matriks titik.
- `cabin.js` menata pintu dan panel sesuai area aman layar. Dalam orientasi tegak, indikator berada di atas pintu dan tombol CLOSE di bawahnya.
- `game.js` mengatur status permainan dan menggambar adegan serta animasi penumpang di Canvas.
- `impacts.js` memilih respons hantu saat pintu ditutup dan mengatur efek benturan pada lift.
- `abduction.js` menggambar perlawanan saat kaki dicengkeram dan penumpang yang terseret di balik kaca.
- `entrances.js` menyelaraskan gerakan pintu kamar, tangan, lintasan sosok dan arah suara.
- `gait.js` mengatur kecepatan, sendi hantu, dan waktu langkah.
- `visitors.js` menggambar penyamaran, animasi hantu baru, dan adegan kejutan.
- `actors.js` memproyeksikan bagian tubuh hantu bertekstur ke layar dengan memperhitungkan kedalaman.
- `audio.js` menyintesis dengung lampu, derit mekanis, dan gema lorong stereo dengan Web Audio. Langkah mengikuti posisi dan kecepatan NPC. Suara acak dari lorong bisa muncul tanpa hantu.
- `assets/` memuat ilustrasi dan sprite yang dibuat untuk gim ini dengan bantuan AI,
  serta font Anton, Noto Serif CJK JP (subset) dan IBM Plex Mono beserta lisensinya.
- `node --test test.cjs` menguji rute, batas waktu, gerak lift, langkah NPC, audio, dan tata letak kabin. Gunakan Node.js 20 atau lebih baru.
- `node bundle.cjs` menghasilkan satu berkas HTML mandiri untuk dimainkan luring.

## Cloudflare Pages melalui GitHub

Gunakan repositori `ryzakka/pleaseopen`, cabang produksi `main`, preset
`None`, perintah build kosong, dan direktori keluaran `build/web`.
Hasil build sudah disertakan dalam Git. Proyek ini menggunakan HTML, Canvas
dan JavaScript sehingga build lokal cukup menggunakan Node.js.

Jalankan dari akar repositori pada cabang `main` sebelum push.

```sh
node --test test.cjs && mkdir -p build/web && node bundle.cjs build/web/index.html && git add . && git add -f build/web && git commit -m "feat: perbarui konten aplikasi" && git push origin main
```
