# Please Open — Menara Sunyi

Gim horor satu tombol untuk browser modern. Buka `index.html` langsung atau jalankan
`python3 -m http.server 4173` di folder ini. Tidak perlu memasang dependensi.

Lift turun dari lantai 50 ke lobi di lantai 1. Tunggu manusia masuk dan penghitung
NAIK bertambah. Ketuk **CLOSE** atau tekan **spasi** untuk menutup pintu sebelum
hantu masuk. Pintu perlu 0,56 detik sampai celahnya cukup sempit untuk menghalangi
siapa pun. Orang yang tertinggal mengurangi jumlah yang selamat. Satu hantu yang
lolos mengakhiri permainan. Ada efek lampu berkedip dan kejutan audiovisual.
Aktifkan pengaturan kurangi gerakan pada perangkat untuk mengurangi efek tersebut.

- `route.js` membuat rute, waktu kedatangan, dan urutan manusia serta hantu.
- `game.js` mengatur status permainan dan rendering Canvas 2D dengan sprite berurutan.
- `audio.js` menyintesis efek suara menggunakan Web Audio.
- `assets/` memuat ilustrasi dan sprite yang dibuat untuk gim ini dengan bantuan AI,
  serta font Anton, Barlow Condensed dan IBM Plex Mono beserta lisensinya.
- `node --test test.cjs` menguji rute dan batas waktu. Gunakan Node.js 20 atau lebih baru.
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
