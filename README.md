# Please Open — The Game

Gim horor untuk browser modern. Buka `build/web/index.html` untuk bermain luring.
Simpan seluruh isi folder `build/web` bersama atau buat satu berkas mandiri dengan `node bundle.cjs`.
Untuk menjalankan kode sumber, gunakan `python3 -m http.server 4173` di folder ini
dan buka `http://localhost:4173` agar browser bisa membaca tekstur karakter.

## Komunitas

Ketuk ikon obrolan di antara bahasa dan pengaturan di beranda untuk membuka
halaman Komunitas layar penuh. Lencana merah menghitung pesan yang belum dibaca
dan hilang saat obrolan dibuka.

Di pemilihan bab dan saat bermain, hingga sepuluh pesan terbaru tampil di kanan
atas sesuai ruang layar. Pilih *Ketuk untuk mengetik* untuk menampilkan kolom
pesan dan tombol kirim. Setelah pesan terkirim, keduanya disembunyikan lagi.
Ketuk ikon kecil untuk membaca riwayat. Permainan tetap berjalan saat panel terbuka.

Di ponsel, teks dan tombol chat mengikuti tepi kanan layar. Ikon perbesar
membuka Komunitas layar penuh tanpa menghapus draf pesan. Esc menutup obrolan.

Buka **Pengaturan → Pengaturan chat** di beranda untuk mengubah nama,
ikon chat, chat saat bermain, pesan transparan, lencana pesan baru, dan
opasitas. Chat saat bermain aktif secara bawaan. Jika ikon chat dimatikan,
aktifkan kembali lewat menu yang sama.

Pesan dibatasi hingga 240 karakter. Penghitung di samping tombol kirim
menunjukkan panjang pesan. Untuk mengganti nama (maksimal 18 karakter),
pilih ikon pensil di bawah kolom pesan atau buka pengaturan obrolan.
Tekan Enter atau ketuk di luar kolom nama untuk menyimpannya tanpa mengirim pesan.

Nama, kunci tamu acak dan preferensi disimpan di peramban. Menghapus data
situs mengganti identitas tamu. Nama bebas dipilih, jadi perhatikan kode
pembeda di samping nama. Kode itu bukan bukti identitas akun. Jumlah online
menunjukkan koneksi aktif, termasuk tab terpisah.

Chat memerlukan internet. `chat.js` memuat 100 pesan terakhir dari Supabase
dan memakai Realtime untuk pesan baru dan Presence. Jika WebSocket terputus,
riwayat diperbarui tiap 15 detik selama tab aktif. Gim tetap bisa dimainkan
luring. Klien lokal `realtime.js` berasal dari `@supabase/realtime-js@2.121.0`
dan `@supabase/phoenix@0.4.5`. Lisensi MIT ada di awal berkas.

Migrasi di `supabase/migrations` sudah diterapkan pada proyek `pleaseopen`.
RLS mengizinkan pembacaan publik. Penulisan melalui RPC
`send_community_message` dibatasi 240 karakter, satu kiriman per tiga detik
per kunci tamu, dan 30 kiriman per sepuluh detik untuk seluruh ruang.
Database menyimpan 500 pesan terbaru. Pengelola dapat menghapus pesan di
tabel `public.community_messages` lewat dashboard Supabase. Batas tamu ini
belum mencakup verifikasi bot atau moderasi otomatis.

## Ryzakka

Logo Ryzakka muncul sendiri selama 1,7 detik, lalu memudar sebelum judul
Please Open tampil selama 3,6 detik. Pembuka diputar sekali saat halaman dimuat.
Di menu, arahkan kursor ke ikon merah Ryzakka atau ketuk untuk melihat nama lengkap.
Ketuk lagi atau ketuk di luar logo untuk meringkasnya.
Ketuk layar atau tekan Spasi, Enter, atau Esc untuk melewati pembuka dan
kredit setelah epilog. Suara pembuka mengikuti izin putar otomatis peramban.
Pengaturan kurangi gerak menonaktifkan kilasan dan pantulan sosok.

## Lift di beranda

Saat beranda dibiarkan terbuka, perhatikan celah pintu, kaca berkisi, dan
indikator lantai. Kejadian diacak dan dipisahkan jeda. Ketuk sosok, tombol
panggil, atau lampu merah untuk mencoba memancing reaksi. Lift kadang diam.
Waktu berhenti selama tab tersembunyi atau pemain membuka dialog dan bab.
Suara mengikuti pengaturan gim dan izin putar otomatis peramban.

## Suara di kota Yomi

Suara latar mengikuti lokasi. Kadang terdengar batuk di bangsal atau di bus,
kaleng menggelinding di minimarket, guntur di tengah hujan, atau sayup-sayup
suara festival dari peron Jalur Aone. Suara ini bisa terdengar ketika semua
orang di depan pintu aman. Gunakan headphone untuk mendengar arah ketukan
dan bisikan di dalam kabin.

Di Gudang Manekin, kotak musik balerina dan pasangan penari memainkan
lagu berbeda. Lagu hanya mengikuti jenis panggung. Perhatikan gerakan
manekin untuk memutuskan kapan harus menutup pintu. Saat suara diaktifkan
kembali, lagu berlanjut sesuai posisi panggung.

## Benda yang bergerak sendiri

Di dua belas bab, kabut tipis dan pantulan cahaya mengikuti suasana lokasi.
Sesekali lonceng angin berayun di apartemen, bola memantul di sekolah,
atau kursi roda kosong menggelinding di bangsal. Suara datang dari arah
benda. Di minimarket, gerak dimulai saat celah pintu terbuka dan tetap
di tepi agar kaki pengunjung terlihat.

Benda bisa bergerak ketika orang datang sendiri maupun saat ada hantu.
Ada jeda setidaknya satu kunjungan dan benda terakhir tidak langsung
terulang. Pemain tidak perlu menekan tombol tambahan. Jika perangkat
mengurangi gerak, kabut dan benda gantung diam, sementara gerakan lain
dan suara benda ini nonaktif.

## Pengaturan

Ketuk roda gigi di sudut kanan atas beranda untuk mengatur suara, layar penuh
(jika tersedia), dan bahasa. **Kredit** menampilkan logo Ryzakka dan versi gim.
Saat kredit dibuka, logo berkedip dua kali lalu menetap. Jika pengaturan
perangkat mengurangi gerakan, logo langsung tampil diam. Ketuk logo atau
alamat untuk membuka [situs Ryzakka](https://ryzakka.blogspot.com/) di tab baru.
Tautan ini juga tersedia setelah epilog. Ketuk area kosong, tombol silang,
atau tekan Esc untuk menutup kredit.

**Pengaturan → Kode hadiah** menyediakan dua sesi uji. Kode lama membuka
semua bab dengan Arsip kosong. Kode uji Arsip juga membuka kedua sisi film
setiap bab, ketiga akhir utama, Bab 20, dan lini waktu. Pilih **Arsip**
setelah memasukkan kode untuk melihat 41 rekaman. Film contoh menggunakan
tokoh dan lokasi dari rute baru. Hasil uji hanya mengganti rekaman di sesi itu.
Pilih **Akhiri sesi uji** atau muat ulang halaman untuk kembali ke simpanan
asli. Browser memeriksa kode secara lokal. Fitur ini hanya untuk pengujian
dan tidak memberikan hak akses server.

## Bahasa

Ketuk ikon globe di sudut kanan atas beranda atau buka **Pengaturan → Bahasa**.
Kode di samping globe menunjukkan bahasa aktif. Bahasa awal adalah **English** (EN).
Pilihan lain meliputi **Indonesia** (ID), **Bahasa Melayu (Malaysia)** (MS),
**日本語** (JA), **简体中文** (ZH), dan **한국어** (KO). Pilihan ini berlaku untuk
menu, panduan, panel lift, petunjuk, takarir, hasil, dan semua akhir cerita.
Logo *Please Open* dan papan di dalam ilustrasi tetap seperti aslinya.
Bahasa disimpan di `pleaseopen.language`, terpisah dari progres dan rekor.
Jika penyimpanan diblokir, pilihan berlaku hingga halaman dimuat ulang.

## Panduan dan prolog

**Cara bermain** memuat empat belas cuplikan bergambar. Tiga panduan dasar
tersedia sejak awal. Panduan minimarket, bus, KRL, ventilasi, Shinkansen, manekin, KRL Sentral, gedung perkantoran, kuil, kereta gantung, dan penginapan terbuka
bersamaan dengan bab 04, 05, 07, 09, 10, 14, 15, 16, 17, 18, dan 19. Tombol **Berikutnya** dan panah
melewati panduan bergembok. Di pemilihan bab, foto
bergembok menandai lokasi yang terkunci. Saat foto dipilih dengan
papan ketik, gunakan panah kiri dan kanan untuk berpindah.

Setelah memilih bab, pemain melihat empat adegan. Potret lokasi memuat jam
dan alamat fiktif, diikuti laporan insiden, catatan pribadi, dan instruksi
misi. Ketuk gambar atau tekan panah kanan untuk maju satu adegan. Layar misi
menunggu sampai pemain mengetuknya. **Lewati**, Spasi, Enter atau Escape
melewati seluruh prolog. Di Gudang Manekin, video panduan tetap diputar
sesudahnya dan dapat dilewati secara terpisah.

Waktu permainan baru berjalan setelah pembuka selesai. **Coba lagi**
langsung memulai ulang permainan. Memilih ulang bab melalui menu memutar
prolog lagi. Pengaturan kurangi gerakan mempertahankan semua informasi
dengan gambar diam dan teks yang langsung terbaca.

## Sembilan belas bab utama dan satu bab kenangan

Dari beranda, **Mulai bermain** dan **Lanjutkan** membuka **Pilih kisah**.
**Penjaga Pintu** mencakup Bab 01–20. **Nao Mizuno** terbuka setelah
semua bab itu selesai, termasuk kredit Perjalanan Terakhir pada akhir mana pun.
Mode uji membuka sepuluh bab Nao tanpa menulis progres pribadi.
Tanda tamat lama tetap berlaku. Rekor yang berbeda satuan disimpan terpisah.

| Bab Nao | Minimum | Cara bermain |
| --- | --- | --- |
| 01 | 10/13 | Tunggu penghuni masuk, lalu tutup. Tahan kelinci untuk meredakan rasa takut. |
| 02 | 7/8 | Pintu terbuka sendiri. Waspadai sosok yang bersembunyi di belakang penghuni. |
| 03 | 6/7 | Hitung bunyi atau kilatan. Tiga berarti buka, empat berarti tekan tutup. Tutup lagi setelah penumpang naik. |
| 04 | 5/6 | Bandingkan penghuni dengan pantulannya di lantai sebelum menutup pintu. |
| 05 | 7/8 | Saat benang menegang, tahan panah searah tarikan. Setelah orangnya masuk, tutup pintu. |
| 06 | 6/7 | Buka pintu, amati celah, lalu tutup. Jika ada tangan yang menahan pintu, ikuti bar perintah. |
| 07 | 1/1 | Tarik Ayah. Lepaskan saat ia jatuh, lalu ikuti arah benang lagi. |
| 08 | 8/9 | Hitung ketukan seperti di Bab 03. Beberapa penumpang harus ditarik dengan benang. |
| 09 | 26/28 | Saat mengamati CCTV, tekan tutup jika sosok mendekat. Tunggu jika gambar diam. Buka setelah telepon terakhir. |
| 10 | 25/25 | Amati lantai basah. Buka untuk pantulan orang dewasa, lalu tutup setelah penghuni masuk. Tolak penyamar dengan menekan Tutup. |

Pembuka Bab 02 mengenang akhir Penjaga Pintu dari hasil perjalanan terakhir.
Dalam mode uji atau tanpa hasil yang terverifikasi, Nao membuka kisah dengan
ingatan netral. Ketiga versi kembali ke malam yang sama di Kuroda. Pembuka dan
penutup Bab 02–08 memakai urutan foto, dialog dan bunyi di `naoReel.js`.
Petunjuk kendali tetap mengikuti aturan permainan saat ini. Dialog selama
perjalanan berhenti saat pemain harus mengambil keputusan. Di Bab 07, Nao
berbicara saat Ayah jatuh dan tarikan benang terhenti. Bab 10 mengulang
janji Ayah dari Bab 01 saat pintu lift menutup.

Piano dan selo *Masih di Sini* mengiringi pembuka dan penutup sepuluh bab Nao.
Potongan musik mengikuti waktu tiap adegan di `naoSound.js`. Musik berhenti
sebelum ketukan penutup Bab IX dan X. Saat bermain, bunyi kaca, langkah,
telepon, derak api dan tangisan mengikuti aksi di layar. Daftar sumber tiga
rekaman dari `sound2.zip` tersedia di `assets/nao-foley.txt`. Ketukan di kaca
tetap terdengar dari dalam kabin meski pintu tertutup.

Di **Yang Pulang Bersama Ayah**, 25 perhentian membawa Nao ke lantai 50.
Satu perhentian terhitung setelah pintu menutup dengan aman. Setiap rangkaian
janggal memuat 20 tahap dalam lima gelombang yang urutannya berubah.
Bab ini terbuka dengan tanda tamat Bab IX dari kedua versi penyimpanan.

Di Bab 01–09, setiap **level janggal** terdiri dari empat gelombang dengan total 16 tahap.
Ikuti ikon tombol dan bar waktu untuk mengetuk, menahan hingga aba-aba lepas,
atau mengetuk sesuai irama. Di Bab 09, ikuti juga ikon Buka selama rangkaian ini.
Tiap bab memuat dua rangkaian, kecuali Bab 07
yang menyela satu tarikan panjang. Di Bab 09, jam jaga tetap berjalan.
Batas minimum berlaku untuk percobaan baru. Tanda tamat lama tetap membuka bab selanjutnya.

Tombol kiri memakai ←, tombol kanan memakai → atau Spasi. ↑ juga bisa
dipakai untuk memeluk kelinci. Saat bar perintah berubah merah, hentikan
ketukan sampai petunjuk berikutnya. Garis merah tipis menunjukkan sisa waktu.

Tombol kembali di pilihan bab mengarah ke daftar kisah. Dari sana,
**Menu** mengembalikan pemain ke beranda.

Pilih bab, baca petunjuk, lalu tekan **Masuk lift**, **Mulai jaga**, **Naik bus**, **Naik KRL**, **Naik kereta**, **Naik ke plafon**, **Jaga kuil**, atau **Jaga peron**. Setiap lokasi memiliki penghuni dan penampakan khas. Lift di gedung turun dari
lantai 50 ke lobi. Di Tambang Kuroiwa, lift naik dari B50 ke permukaan (00).

| Bab | Lokasi | Sosok yang dapat ditemui |
| --- | --- | --- |
| 01 | Apartemen Tua, Paviliun Kuroda | Ibu penghuni, pemilik penginapan, anak bertopi kuning, satpam |
| 02 | Apartemen Baru, Menara Asahi | Pegawai kantor, kurir, teknisi, mahasiswi |
| 03 | Pusat Perbelanjaan, Pasaraya Mikado | Pramuniaga, kasir, pembeli, petugas keamanan |
| 04 | Minimarket, Minazuki B1 | Kasir, karyawan, nenek, satpam, petugas kebersihan dan kurir |
| 05 | Bus Terakhir, Jalur 07 Kisaragi | Warga kota, lansia, kurir, pelajar dan kondektur |
| 06 | Sekolah, SMP Hoshikawa | Murid, guru dan penjaga sekolah |
| 07 | KRL Malam, Jalur Aone | Perempuan berkimono, petani, kepala stasiun dan warga desa |
| 08 | Rumah Sakit, Bangsal Minato | Dokter, perawat, pasien kecelakaan dan operasi, kakek dan nenek berkursi roda |
| 09 | Rumah Sakit Jiwa, RSJ Tsukishiro | Perawat, pasien, petugas dan pengunjung yang mengulurkan tangan ke ventilasi |
| 10 | Shinkansen, Stasiun Hoshimi | Penumpang, kondektur, dan zombie yang menggedor pintu antargerbong |
| 11 | Pabrik Industri, Pabrik Baja Kurogane | Operator tungku, teknisi mesin, juru las dan mandor |
| 12 | Proyek Terbengkalai, Menara Kasumi | Mandor, juru ukur, juru las dan pemasang perancah |
| 13 | Tambang Batu Bara, Tambang Kuroiwa | Penambang, teknisi, juru ledak dan sosok dari lapisan batu bara |
| 14 | Gudang Manekin, Toserba Shirogane | Pegawai toko yang membawa manekin, kardus berisi kepala pajangan dan troli |
| 15 | KRL Sentral, Jalur Yomikawa | Pegawai kantor, pria berkacamata, kasir, dan kondektur |
| 16 | Gedung Perkantoran, Menara Shinjō | Pegawai kantor, sekretaris, direktur, petugas kebersihan, teknisi, satpam, akuntan, staf arsip, manajer, auditor, kurir, dan penerjemah |
| 17 | Kuil Jepang, Kuil Akatsuki | Samurai, miko, rōnin, peziarah dan roh yang menyamar |
| 18 | Kereta Gantung, Stasiun Kurotake | Pendaki, wisatawan, pemain ski, keluarga, petugas penyelamat, wanita beku dan petugas yang sudah meninggal |
| 19 | Penginapan Tua, Kiri no Yado | Tamu yang terdampar, penjaga penginapan dan sosok di balik shoji |
| 20 | Perjalanan Terakhir, Paviliun Kuroda | Para penumpang yang ingin berpamitan |

Perhatikan barang kecil yang tertinggal di lift, rekaman kaset, dan penumpang
bermantel krem yang sesekali muncul di antara warga. Tujuan evakuasi tetap sama.

Kisah ini berlangsung selama beberapa malam. Jam pada kartu bab menunjukkan
waktu setiap insiden. Ada lima bagian yang menyambung perjalanan.

- **I · Awal Teror (01–04)**. Tiga ketukan di Kuroda dan jejak basah dari Asahi membawa kita ke Mikado, lalu ke minimarket di B1.
- **II · Penyebaran (05–10)**. Jalur bus dan kereta menghubungkan sekolah dengan Bangsal Minato. Gelang pasien Tsukishiro muncul di gerbong delapan.
- **III · Rahasia Para Pekerja (11–14)**. Catatan Grup Shinjō mengarah ke pabrik, proyek Kasumi, tambang, dan gudang yang menyimpan satu manekin berlebih.
- **IV · Kembali ke Kota (15–16)**. Tiket dari gudang membawa kita ke Stasiun Sentral dan kantor pusat Shinjō di seberang stasiun.
- **V · Asal Kutukan (17–19)**. Rekaman telepon membawa kita ke Kuil Akatsuki, Kurotake, dan kamar kosong di Kiri no Yado.

Untuk pemain baru, setiap bab membuka bab berikutnya beserta latihannya.
Mencapai lobi tetap dihitung selesai meski ada orang yang tertinggal.
**Lanjutkan** mengarah ke bab pertama yang terlewat. Saat beralih dari
versi 1.36, semua lokasi yang sebelumnya bisa dimainkan tetap tersedia,
termasuk bab yang terbuka tetapi belum pernah dimainkan. Centang, rekor,
hasil terakhir, dan film mengikuti lokasi masing-masing. Akses lama tidak
memberikan centang baru. Sesi uji tetap membuka semua bab.

Kalah berarti mengulang bab yang sedang dimainkan. Pilih nomor bab yang sudah
terbuka untuk memperbaiki rekor. Peramban menyimpan bab terbuka dan rekor
penyelamatan tiap bab di penyimpanan lokal. Jika penyimpanan diblokir,
kemajuan hanya bertahan hingga halaman dimuat ulang.

## Bab 15 · KRL Sentral

Pukul 00.47, hujan menutup jalur kota. Antar **35 orang** ke Stasiun
Sentral Yomikawa. Tekan hijau untuk membuka dan jingga untuk menutup.
Di lima stasiun, kereta di seberang hanya melintas. Di enam stasiun
lain, tunggu pintunya terbuka dan penumpang menyeberangi peron.
Perhatikan penghitung sebelum menutup. Hantu juga bisa pindah kereta.

Di antara 16 peron kota, kereta berhenti empat kali di **Stasiun Janggal**.
Setiap perjalanan memperlihatkan empat penampakan dalam urutan acak.
Wajah berdesakan di kereta seberang, telapak tangan meretakkan kaca,
rombongan berlari ke pintu, dan kondektur muncul saat lampu padam.
Jenis gangguan pintu diacak terpisah. Tunggu petunjuk setelah benturan.

Ikuti lampu dan panah seperti di Bab 07. Saat tiba di Sentral, buka
pintu, tunggu semua penumpang turun, lalu tutup untuk mengakhiri bab.
Rekor KRL Malam tetap terpisah.

## Bab 16 · Gedung Perkantoran

Pukul 02.46, semua telepon di lantai 50 Menara Shinjō berdering.
Antar **30 pegawai** ke lobi di lantai 01. Lift membuka pintu sendiri.
Ada 25 perhentian sebelum lobi. Setiap pegawai dan penyamar menempuh
lintasan 12 meter yang sama (16 langkah acuan). Kecepatan dan panjang
langkah berbeda. Dua belas jenis pegawai muncul setiap malam. Perhatikan
kaca kecil di sisi kiri. Mulut penyamar menganga sesaat di pantulan samar.

Tunggu orang terakhir masuk dan angka bertambah, lalu segera tutup.
Bila hanya penyamar yang datang, tutup begitu yakin. Pada lantai bawah
penyamaran bisa bertahan sampai pintu sudah terlambat ditutup.

Empat kali dalam satu perjalanan, penyamar mengikuti seorang pegawai.
Dua kali ia melempar koper dan dua kali ia mendorong troli arsip ke rel
pintu. Pegawai biasa juga bisa membawa keduanya. Menutup terlalu awal
meninggalkan pegawai di luar. Setelah pintu menjepit benda, ikuti pola
ketuk, tahan, dan irama pada tombol tutup. Keempat pola terdiri dari
6, 7, 7 dan 8 tahap. Penyamar melanjutkan sisa lintasannya dan baru
menampakkan wajah aslinya saat sudah dekat.

Di luar jalur masuk, ada enam kejadian setiap malam. Pegawai di depan
komputer menoleh serempak, mesin fotokopi mencetak wajah, telepon
berdering bersahutan, pegawai muncul di antara rak arsip saat lampu
padam, sosok berjajar di balik jendela, dan serombongan orang berjalan mundur.
Periksa kaca untuk
membedakan mereka dari orang yang benar-benar mendekat ke lift.

## Bab 17 · Kuil Akatsuki

Jaga pintu shōji dari tanda 酉 hingga 卯 pada jam tradisional. Setiap dentang
lonceng menandai pergantian waktu. Selama enam bagian malam, 18 orang datang
dalam 24 gelombang bersama roh yang terkadang menyamar.

Setiap gelombang dimulai dengan shōji tertutup. Ketuk **開** (panah atas)
atau **閉** (panah bawah atau spasi) untuk menggeser sedikit. Tahan untuk
terus menggeser, lalu lepaskan untuk berhenti. Intip dari celah dan buka
setidaknya dua pertiga agar orang bisa lewat. Segera tutup rapat sebelum
roh sampai. Jika pintu masih terbuka setelah semua masuk, jam menunggu
hingga pintu ditutup.

Perhatikan bayangan pada kertas. Leher samurai bisa memanjang, jari bisa
merobek kertas, atau wajah tiba-tiba muncul di celah. Orang yang mengetuk
bisa sedang dikejar. Jika terlambat membuka, mereka pergi atau disambar.
Sesekali, roh meniru bayangan, ketukan dan seruan minta tolong pengunjung.
Bila wajah roh muncul di celah dan tangannya merebut daun pintu, lawan
dengan **閉**. Ikuti perintah ketuk atau tahan dan berhenti saat merah.
Salah tekan membuat pintu tersentak dan memangkas waktu.

Sekali dalam semalam, pada gelombang acak setelah dentang pertama, roh
membungkam orang yang mengetuk. Gunakan **開** sesuai pola untuk
membebaskannya. Saat ia mendorong roh hingga jatuh, segera tahan **閉**.
Roh melompat kembali dalam sekitar 1,3–1,6 detik. Jika pintu sejak awal
dibiarkan tertutup, orang itu tertinggal dan permainan berlanjut.

Roh kadang mencongkel pintu yang sudah rapat. Ikuti pola **閉** untuk
melepaskan cengkeramannya. Pilih **Latihan** untuk mencoba menolong orang
yang dibuntuti sebelum berjaga.

**Jam Janggal** terjadi dua atau tiga kali semalam. Jarum berputar mundur,
lalu muncul salah satu dari empat gangguan. Lentera padam diiringi derap
rombongan, sosok kembar muncul dari sisi gerbang, roh berpindah mengikuti
dentang, atau pintu dihantam dari luar. Ikuti petunjuk pada tombol **閉**.
Ketuk sesuai jumlah yang diminta dan berhenti saat merah. Salah ketuk
membuat roh menerjang lebih dekat. Berhasil menutup pintu mempertahankan
waktu fajar dan jumlah orang yang bisa diselamatkan.

Di mode normal, durasi mengikuti jumlah ketukan dan panjang setiap jeda.
Cadangan waktu setelah pola acuan turun dari 0,60 detik menjadi 0,40 detik.
Pada Jam Janggal terakhir selalu ada dua jeda merah.

Pilih **Pola acak** di latihan kuil untuk mencoba Jam Janggal. Jika gagal,
latihan mengulang kejadian dan pola yang sama tanpa mengubah progres bab.

## Bab 18 · Kereta Gantung Kurotake

Setelah menamatkan Kuil Akatsuki, jaga peron hingga pukul enam. Waktu pada jam
analog mengikuti kedatangan dan keberangkatan gondola. Selama lima jam cerita,
30 orang tersebar di antara kabin kosong, kabin berisi manusia dan kabin berhantu.

- Amati embun napas, gerakan kepala dan siluet. Ketuk tombol atau Spasi untuk
  membuka, tunggu orang turun, lalu ketuk lagi untuk menutup.
- Tahan selama 0,76 detik saat tertutup untuk langsung memberangkatkan kabin.
  Ketuk lagi dalam 0,78 detik pertama untuk menariknya kembali.
- Saat gondola janggal atau penumpang disergap, ikuti ketukan, irama, jeda
  dan tahan-lepas pada tombol yang sama. Segera tutup setelah korban lepas.
- Tiga atau empat kejadian janggal dipilih tanpa pengulangan dari enam variasi.
  Di mode normal, cadangan waktu setelah pola acuan makin tipis hingga
  0,31 detik pada jam terakhir. Salah ketuk memangkas waktu dan mempercepat roh.
  Mengurangi gerakan meredam ayunan, mematikan kedipan dan melonggarkan waktu.
- Satu orang tertinggal sudah memicu memoriam. Jika gagal menghentikan hantu,
  permainan langsung berakhir dan hasil bab sebelumnya tetap tersimpan.

## Bab 19 · Penginapan Tua Kiri no Yado

Susuri tiga lantai untuk mengevakuasi 20 penghuni
dari 18 kamar. Amati bayangan di kertas shoji dan dengarkan ketukan.
Ketuk untuk membuka, tunggu orang terakhir melintasi ambang, lalu ketuk lagi
untuk menutup. Tahan saat pintu tertutup untuk melewati kamar. Jika masih
terdengar ketukan, segera ketuk lagi untuk kembali sebelum meninggalkan kamar.

Setiap lantai punya satu kamar janggal dengan pintu yang terbuka sendiri.
Ikuti perintah ketuk, irama, jeda, atau tahan pada tombol yang sama. Urutan
gangguan diacak. Semakin tinggi lantainya, semakin sering tamu dikejar.

Ada delapan sosok yang dapat menerobos pintu. Perhatikan gemerincing kunci
penjaga, seretan tamu yang merangkak, tetesan dari yukata basah dan tawa
pelayan bertopi merah. Di lorong, empat atau lima penampakan dipilih dari
enam adegan, masing-masing dengan jeda setidaknya satu perjalanan tenang.
Satu atau dua penampakan berubah menjadi pengejaran. Begitu tombol hijau menyala,
ketuk sekali untuk masuk ke kamar terdekat. Tahan pintu dengan mengikuti jumlah
ketukan dan berhenti saat indikator merah. Kesalahan memberi hantu kesempatan
membuka celah lebih lebar. Setelah lolos, patroli berlanjut di kamar tujuan.
Di latihan penginapan, mode campuran bergantian antara pengejaran dan kamar janggal.

## Bab 20 · Perjalanan Terakhir

Setelah semua 19 bab selesai, naik lagi ke lift Paviliun Kuroda pukul 05.30.
Bab kenangan ini dapat dibuka dari pilihan bab, hasil Penginapan Tua,
atau Arsip. Ketiga akhir utama tetap di Bab 19. Tidak ada skor, batas waktu,
serangan, atau syarat untuk mendapatkan ketiga akhir terlebih dahulu.

Di setiap lantai, ketuk **Buka** (←), dengarkan sampai ucapan terima kasih
selesai, lalu ketuk **Tutup** (→). Jika terlalu dini, tangan penumpang
menahan pintu dan percakapan dilanjutkan. Di lobi, pilih **Keluar**.
Spasi menjalankan tindakan sesuai tahap. Perjalanan berlangsung sekitar
dua belas menit dan bisa dimainkan kembali. Musik mengalun selama menunggu.

Simpan data situs yang lama. Akses menggunakan catatan kelulusan yang
sama dengan kampanye, termasuk ambang lama bus dan kereta. Nama, pasangan
dan ingatan diambil dari film yang telah disimpan. Jika suatu bab belum
memiliki rekaman, seorang tokoh dari lokasinya tampil tanpa nama.

### Perpisahan dan lini waktu

Penutup Bab 19 dan Bab 20 menampilkan nomor dan judul akhir yang diperoleh,
diikuti logo Please Open, logo Ryzakka, lalu **Bersambung...**. Di Bab 20,
dedikasi mendahului kartu judul dan lini waktu terbuka setelah penutup. Pilih peristiwa di sisi kiri, atau geser deretan
peristiwa di bawah foto pada ponsel. Di **Jejak yang tertinggal** ada 18
nomor untuk meninjau petunjuk tiap lokasi. Tombol panah, Home, dan End
berpindah antarperistiwa. Cabang di bawah Bab 19 hanya membuka akhir yang
pernah diperoleh. Bab 20 mengikuti hasil terakhir kampanye.
Dari **Arsip**, pilih salah satu akhir utama yang pernah didapat di atas
tombol Bab 20. Memutar film akhir juga memilih cabangnya. Pilihan ini
berlaku untuk Bab 20 dan lini waktu di Arsip tanpa menulis ulang skor.
Memilih cabang A, B, atau C di lini waktu mengganti dua halaman terakhir.

- **Tunggu Ayah di Bawah** mengembalikan Ayah ke lantai 50. Nao masih mencarinya.
- **Dua Puluh Tahun** mempertemukan keduanya sebentar. Ayah tetap menjaga lift.
- **Janji Seorang Ayah** mengantar Ayah beristirahat. Nao berpamitan di makam.

Selesai menonton membuka **Arsip → Lini waktu**. Penanda
`pleaseopen.farewell.1` menyimpan `visited` setelah akhir buruk atau biasa.
Akhir sejati membuka sapaan di beranda. Penanda lama `complete` dan
`seen` tetap berlaku, termasuk saat memutar cabang lain. Teks sapaan hadir bersama
tawa kecil dari bank audio Yomi. Musik *Pulang Sendiri* mengiringi adegan
pemakaman hingga logo studio. Saat suara dimatikan, sapaan bersuara menunggu
sampai pemain kembali ke beranda dengan suara aktif.
Versi 1.41 belum merekam selesainya perjalanan ini. Pemain lama dengan 19 bab
selesai dapat langsung memutar Bab 20 dari Arsip. Tidak perlu mengulang
kampanye. Mode uji dan sesi tanpa penyimpanan menggunakan penanda sementara.

## Hentian dan akhir bab

Jumlah penumpang tetap di sepuluh bab lift. Gim mengacak lantai tujuan dan
membagi beberapa rombongan ke lantai berbeda. Hentian dihitung sejak lantai
50 atau B50 sampai sebelum lobi atau permukaan. Lantai 00 di sekolah dan rumah sakit, jika muncul, menambah satu
hentian. Bab 03 dan 11 masing-masing punya satu hentian tambahan di Lantai Janggal.

| Bab | Penumpang | Hentian biasa | Maksimal serangan khusus |
| --- | ---: | ---: | ---: |
| Apartemen tua | 13 | 13 | 1 |
| Apartemen baru | 13 | 13 | 2 |
| Pusat perbelanjaan | 15 | 15–16 | 3 |
| Rumah sakit | 17 | 18–19 | 4 |
| Sekolah | 20 | 21–23 | 5 |
| Pabrik industri | 22 | 25–27 | 6 |
| Proyek terbengkalai | 26 | 30–32 | Penyamar dengan empat jenis penampakan |
| Tambang batu bara | 28 | 33–35 termasuk gangguan | Lima gangguan rem, yang terakhir di B01 |
| Gudang manekin | 25 | 26–30 | Maksimal tiga serangan ekstrem |
| Gedung perkantoran | 30 | 25 | Empat ganjalan pintu dan enam kejadian di kantor |
| Bus terakhir | 24 di putaran pertama, lalu bebas | 28–31, lalu 19–26 per putaran | Satu Halte Janggal per putaran dan tipuan acak |
| KRL Sentral | 35 | 16 stasiun, 4 Stasiun Janggal dan Sentral | Kereta seberang, perpindahan penumpang, dan gangguan pintu |
| KRL malam | Bebas | 8 desa, 2–3 Stasiun Janggal dan 1 stasiun akhir | Gangguan pintu, kelistrikan, dan penampakan di kaca |

Setiap bab memiliki dua akhir. Semua orang harus selamat untuk mendapatkan
akhir baik. Jika satu orang saja tertinggal, akhir buruk memperlihatkan
setiap orang yang tertinggal satu per satu. Potret, nama, umur, peran,
lokasi atau waktu terakhir terlihat, dan kilas balik mengikuti perjalanan itu.
Di Gudang Manekin, rombongan yang membawa manekin berbahaya tidak masuk hitungan.
Di Minimarket, cerita berakhir saat fajar. Di Bus dan KRL Malam, film diputar setelah
putaran pertama, lalu perjalanan berlanjut seperti biasa.

Bila dua peran yang cocok muncul, ada peluang 43% keduanya saling mengenal.
Reaksi mereka bergantung pada siapa yang selamat. Lantai dan urutan kemunculan
tetap acak. Pilih ▷▷ untuk maju satu adegan. Tekan **Lewati** atau Escape
untuk melewati sisa film.

Musik *Sampai Pagi* mengikuti durasi film di semua bab dan saat diputar ulang
dari Arsip. *Pagi yang Dijanjikan* mengiringi akhir baik dengan piano dan
gesekan senar. *Masih Menunggu* menyisipkan bagian piano sesuai jumlah
potret sebelum adegan hubungan dan perpisahan. Di tambang, volume musik
turun selama enam ketukan. Musik bab berakhir pada kartu judul. Potongan ingatan berikutnya hanya
memakai efek suara.

Saat adegan pertama epilog muncul, musik baru mulai mengiringi film.
Akhir buruk memakai *Lantai yang Sama* (75,2 detik), akhir biasa memakai
*Langkah Sendiri* (83,5 detik), dan akhir sejati memakai *Istirahatlah,
Ayah* (83 detik). Ketiganya merupakan instrumental orisinal yang dibuat
dengan Sound. Musik mereda saat alarm berbunyi. Ketukan terakhir di lantai 50 terdengar
setelah musik berhenti. Waktu adegan sama dalam enam bahasa. Hanya lagu epilog
yang sedang diputar yang dimuat, termasuk saat menonton dari Arsip.

Di ketiga akhir Bab 19, foto lama Nao beralih ke kilas balik *Tiga Ketukan*.
Cuplikan 23 detik ini menggantikan 15,6 detik film lama. Musik masing-masing
akhir kembali perlahan saat kelinci merah muncul. Video tanpa suara dan
campuran audio terpisah mengikuti waktu film yang sama, termasuk saat pemain
memilih ▷▷. Dialog tampil sebagai takarir dalam bahasa aktif. Jika video
gagal dimuat atau pengaturan kurangi gerakan aktif, ilustrasi menggantikan
video. Pemilik rekaman lama dapat langsung memutarnya dari **Arsip → Akhir
utama** tanpa harus mengulang Bab 19.

**Arsip** di beranda memiliki 41 slot. Pilih bab dari daftar di kiri,
atau geser deretan gambar dan ketuk **Pilih bab** di ponsel. Setelah daftar
mendapat fokus, gunakan tombol panah untuk berpindah, atau Home dan End
untuk menuju ujung daftar. Filter **Tersimpan** menampilkan bab yang sudah
punya rekaman. Angka di samping judul bab menunjukkan jumlah film yang
sudah terkumpul dari dua kemungkinan. Durasi mengikuti isi rekaman dan
bahasa aktif. Setelah pemutaran, pilihan bab dan filter tetap sama.

Setiap bab menyimpan film terakhir
untuk akhir baik dan akhir buruk (38 slot). Sesudah kartu judul, muncul
potongan ingatan dari lokasi tersebut. Film lama juga menampilkan petunjuk
ini saat diputar ulang, dengan pemeran dan hasil perjalanan yang tersimpan.

Tiga slot **Akhir utama** di bawah rekaman bab menyimpan epilog secara terpisah.
Gambar dan judul setiap epilog disembunyikan sampai semua bab selesai dan
pemain meraih hasil yang sesuai. Mengulang bab dapat membuka epilog lain
tanpa mengunci epilog sebelumnya. Setiap slot mencatat total terakhir untuk
jenis akhir tersebut. Pilih slot untuk memutar ulang rangkaian penutup
dalam bahasa yang aktif tanpa mengubah rekor.

Progres, film, dan epilog tersimpan di peramban dan alamat situs yang sama.
Versi 1.38 memulihkan satu epilog dari hasil terakhir pemain lama yang sudah
tamat. Hasil terdahulu yang tidak tersimpan tidak bisa disimpulkan dari rekor
terbaik. Data epilog ada di `pleaseopen.endings.1`, terpisah dari data
perjalanan dan film. Mode uji memakai arsip sementara sendiri.

Jika hantu masuk, layar hasil menampilkan potret sosok yang masuk beserta
lantai, halte, atau stasiun terakhir. Mengakhiri perjalanan di terminal
menampilkan potret bus atau KRL. Melihat ulang epilog tidak mengganti potret
maupun rekor perjalanan.

Epilog utama terpisah dari film tiap bab. Epilog dihitung dari hasil **terakhir yang selesai** dari sepuluh lift, RSJ Tsukishiro, Shinkansen, KRL Sentral, Kuil Akatsuki, Kurotake, Kiri no Yado, dan terminal pertama bus. Rekor
terbaik disimpan terpisah. Penyimpanan lama memakai rekor terbaik sebagai nilai
awal. Bab yang gagal tidak mengganti hasil sebelumnya. Setelah mencapai terminal bus,
ulangi salah satu bab cerita lalu pilih **Lihat akhir** untuk melihat hasil baru.

| Total selamat | Indonesia | English | 日本語 |
| --- | --- | --- | --- |
| 0–198 | Akhir buruk | Bad Ending | バッドエンド |
| 199–397 | Akhir biasa | Normal Ending | ノーマルエンド |
| 398 | Akhir sejati | True Ending | トゥルーエンド |

## Bab 09 · Di atas plafon RSJ Tsukishiro

Setelah Rumah Sakit Minato, pemain merangkak ke 23 ventilasi untuk
mencapai tangga darurat. Ada 18 orang di empat jenis ruangan. Amati
wajah mereka ketika mereka mendongak. Ada dua tombol dalam bab ini.

- **Kisi** (Spasi) di kanan membuka ventilasi. Tekan lagi untuk menutup
  dan pindah ruangan. Waktu di ruangan baru dimulai saat kisi dibuka.
- **Tangan** (↑) di kiri menyala saat seseorang bisa ditolong. Tahan
  sampai tarikan selesai atau ketuk 3–5 kali sesuai petunjuk. Garis hijau
  menunjukkan kemajuan tarikan. Garis kuning menunjukkan sisa waktu.

Empat kali dalam perjalanan, seseorang terpeleset atau ditarik hantu.
Tahan dahulu. Saat diminta, lepaskan lalu ketuk tombol tangan 4–7 kali.
Jika jeda antarketukan terlalu lama, hantu bisa menyentak sekali lagi.
Ketukan yang berhasil tetap dihitung. Menutup kisi terlalu dini atau
kehabisan waktu membuat orang itu tertinggal. Jika hantu masuk, bab berakhir.
Latihan di Cara Bermain memakai kedua tombol yang sama. Jika gagal,
latihan otomatis diulang.

Acuan jarak dalam gim sama untuk semua ruangan. Sisi bawah ventilasi
berada 2,40 m di atas lantai. Bingkai setebal 10 cm menempatkan bibir
atas di 2,50 m dengan bukaan bersih 1,10 × 1,10 m. Tangan pemain
menjangkau 60 cm ke bawah sehingga titik jemput berada di 1,90 m.

Setelah tarikan berhasil, animasi penyelamatan berlangsung
2,10 detik. Telapak bertumpu pada bingkai, lutut terangkat, lalu penyintas
merangkak ke samping. Hitungan bertambah ketika seluruh tubuh sudah lewat.
Hantu yang mengejar sudah bisa menerjang selagi penyintas memanjat.
Semakin lama tarikan, semakin sedikit waktu untuk menutup kisi. Begitu
tombol kisi menyala kembali, pemain masih punya setidaknya 0,58 detik.
Jika nyaris terlambat, jari hantu tersangkut sebentar di sela kisi.
Jika terlambat, cakar mencengkeram bibir atas dan hantu naik ke plafon
sebelum menerkam. Gerakan ini mengikuti waktu di `Vent.climb`.

Mulai ruang kelima, ada 3–5 kejadian janggal yang diacak tanpa pengulangan.
Selalu ada jeda setidaknya satu ruangan. Kamera menoleh otomatis dan
terkadang suara merangkak hanya mengecoh. Jam penyelamatan berhenti
selama gangguan sehingga tidak ada dua ancaman dengan tenggat bersamaan.

| Kejadian | Respons |
| --- | --- |
| Kejaran di belakang | Ketuk tangan berulang kali, lalu tutup sekat dengan tombol kisi. |
| Jangan bergerak | Setelah peringatan, jangan sentuh kedua tombol sampai sosok lewat. |
| Kisi didorong dari bawah | Tahan tombol kisi, lepas, lalu ketuk sesuai angka. |
| Bangsal yang salah | Tutup kisi lalu ketuk tangan untuk mendorong sosok di plafon. |
| Tangan ketiga | Tahan tombol tangan lalu lepas dan ketuk untuk menyelamatkan korban. |
| Plafon ambruk | Ketuk tombol tangan untuk meraih balok, lalu tahan untuk naik. |

Saat ada gangguan, menekan tombol yang salah mengurangi waktu 0,25 detik.
Menyentuh salah satu tombol saat harus diam langsung membuat pemain
tertangkap. Mode pengurangan gerak memperlonggar waktu respons.

## Bab 10 · Shinkansen di Stasiun Hoshimi

Sesudah RSJ, bergerak dari gerbong 08 ke 01 menuju kabin masinis.
Ada 44 orang dalam delapan gerbong. Angka di kanan atas menunjukkan
jumlah yang lolos di gerbong ini. Angka di bawah menunjukkan total satu rangkaian.

- Tekan tombol pintu di kanan (Spasi) untuk membuka. Biarkan penumpang lewat.
- Saat zombie muncul di sela rombongan, gunakan tombol tangan di kiri (↑)
  untuk melempar koper atau tabung pemadam. Ikuti isyarat ketuk, tahan dan jeda.
- Jika zombie menahan pintu, ikuti urutan tombol tangan dan pintu yang menyala.
  Salah tekan mengurangi waktu 0,22 detik. Melepas terlalu dini mengulang tahap tahan.
- Tutup segera setelah orang terakhir lewat. Jika sudah telanjur melempar,
  masih ada kesempatan singkat untuk menutup. Menutup lebih awal membuat
  penumpang yang belum menyeberang tertinggal di gerbong tersebut.

Tujuh belas penampilan penumpang diacak tanpa pengulangan dalam satu gerbong.
Enam jenis zombie memiliki potret masing-masing. Sesekali penumpang menoleh
dan zombie menerjang dari sisi lain lorong. Lampu darurat dan bunyi benturan
mengikuti serangan. Gedoran setelah pintu terkunci tidak perlu ditangkis.

Dalam empat gerbong pertama dan empat gerbong terakhir, tiga penyergapan
muncul dalam urutan acak. Satu gerbong di tiap kelompok tanpa penyergapan.
Lintasan penuh memakai 16 langkah × 75 cm. Waktu tanggap mengikuti pola tombol.

- Pelompat merunduk pada jarak sepuluh langkah dan mendarat dua langkah dari pintu.
- Penyergap bangkit dari balik kursi terdekat di kiri atau kanan, lima langkah dari pintu.
- Jika seseorang dicengkeram, ikuti pola tombol lempar (ketuk, tahan, atau jeda).
  Lemparan yang berhasil menjatuhkan zombie. Penumpang baru dihitung setelah
  ia melewati pintu. Menutup pintu sebelum itu meninggalkannya. Jika waktu
  habis, zombie menerobos.

### Gerbong 00

Dua kali per perjalanan, sebuah gerbong tak bernomor muncul di sela delapan
gerbong utama. Indikator berubah menjadi **00**. Dua kejadian berbeda dipilih
secara acak dengan setidaknya dua gerbong biasa di antaranya. Jumlah penumpang
dan urutan gerbong utama tidak berubah.

| Ruang | Tanda dan arah serangan | Urutan tindakan |
| --- | --- | --- |
| Jamuan tengah malam | Cangkir melayang, kondektur melompati sandaran kursi | Lempar, jeda, lempar, tahan pintu |
| Gerbong terbalik | Tangan terulur, perempuan berkimono merayap di plafon | Tahan pintu, lempar, ketuk pintu |
| Bagasi lepas | Teknisi menerobos koper yang jatuh dan menyeruduk pintu | Tahan lempar, ketuk pintu, lempar, tahan pintu |
| Ranjang kosong | Pramugari merayap dari balik tirai dan menyambar dari bawah | Ketuk pintu, jeda, tahan lempar, ketuk pintu |

Tunggu perintah pertama. Sosok melaju 14 langkah (10,5 m), tiba dua
langkah dari pintu, lalu mendesak ke ambang. Ketukan salah memangkas waktu
0,22 detik. Pintu terkunci setelah pola selesai. Kaca bisa retak sesudahnya.
Pada kemunculan kedua, sosok bergerak lebih cepat dan waktu respons lebih singkat.
Di latihan Shinkansen, **Pola acak** bergantian antara Gerbong 00 dan
gerbong biasa. Kegagalan mengulang tipe ruangan yang sama.

Latihan mengulang gerbong pendek saat pemain gagal. Mencapai kabin masinis
membuka Pabrik Industri. Skor Shinkansen disimpan terpisah dari KRL dan bus.
Pemain lama juga perlu menyelesaikan RSJ dan Shinkansen sebelum kembali ke Pabrik.

## Pertolongan di ambang pintu

Di lift Bab 02, 03, 06, 08, 11, 12 dan 13, seseorang yang hampir sampai
bisa mendadak berhenti menoleh atau tersandung. Ada yang bangkit dan
berlari, merangkak, bergeser mundur sambil mengawasi pengejar, atau
menendang lepas setelah dua kali diseret. Mulai Bab 06, sesekali hantu
sendirian juga meniru orang jatuh.

Pengejar bisa merapat di belakang bahu, menyalip sebentar dari samping,
atau membungkuk untuk menyambar korban yang mengelak. Gim mengundi
gerakannya saat menyusun perjalanan. Urutan gambar mengikuti posisi di
lantai sehingga merunduk atau melompat tidak mengubah siapa yang di depan.

Jika kedua orang tetap saling memapah, tunggu angka penumpang
bertambah dua sebelum menutup pintu. Keduanya melewati ambang bersamaan.
Menutup terlalu awal bisa meninggalkan keduanya. Hantu sudah menerjang
ketika korban masih di lantai. Dengarkan langkahnya yang makin rapat.
Begitu kedua orang itu masuk, waktu untuk menekan tombol tutup hanya
1,04–1,34 detik di Bab 02 dan 0,36–0,54 detik di Bab 13. Mode **Kurangi
gerak** memberi tambahan 0,52 detik.

**Pengkhianatan.** Jika ada penumpang yang tertinggal di lantai sebelumnya,
orang yang baru ditolong terkadang mendorong penolongnya ke arah hantu.
Peluangnya 40% saat adegan pertolongan berdua terpilih dan syarat ini
terpenuhi. Pemain yang belum kehilangan siapa pun tetap bisa menyelamatkan keduanya.

Setelah dorongan, tutup pintu segera setelah **satu** orang masuk.
Penolong yang ditangkap masuk daftar memoriam. Jika pintu masih terbuka,
ia bangkit bersama hantu yang menggigitnya. Keduanya melompat ke ambang
lift. Pada kecepatan biasa, tombol tutup masih bisa ditekan hingga
0,45 detik setelah penolong mendarat. Mode **Kurangi gerak** memperpanjang
kesempatan itu menjadi 0,97 detik.

Dalam satu perjalanan lift, variasi ini bisa absen atau muncul hingga dua
kali dengan sedikitnya empat hentian lain di antaranya. Gerakannya tidak
berulang. Bab 02 dan mode **Kurangi gerak** dibatasi satu kali. Di swalayan
Bab 04, paling banyak satu pelanggan yang dikejar di bawah pintu gulung
bisa tertegun, jatuh lalu bangkit, atau merangkak. Gunakan tombol turun
segera setelah pelanggan lolos dan hantu meluncur ke celah.

## Saat penumpang disambar (Bab 07, 08, 11, 12, 13)

Perhatikan penumpang terakhir. Ia bisa terjatuh dan diseret kakinya,
terangkat dari lantai, atau digigit di bahu. Ia masih bisa meronta, lepas,
lalu berlari masuk. Tunggu angka penumpang bertambah, lalu segera tutup
pintu. Hantu yang mengejarnya bisa ikut masuk.

Setiap lokasi memakai sepasang karakter khusus saat penyergapan. Enam
gambar per gerakan menampilkan korban dan hantu bersama, dari kontak
pertama hingga korban berlari. Pakaian mereka tetap sama saat mendekati
pintu, bergumul, dan berpisah.

Kejadian ini diacak di hentian biasa, maksimal sekali per putaran KRL
dan dua kali per perjalanan lift. Di antara dua kejadian ada sedikitnya
tiga hentian lain. Saat **Kurangi gerak** aktif, hanya satu kejadian yang
bisa muncul. Lampu tidak berkedip selama penyergapan dan pemain mendapat
tambahan waktu untuk menutup pintu.

## Jarak ke pintu

Lintasan penuh memakai 16 langkah acuan sepanjang 75 cm, total 12 meter.
Jalan biasa menempuh dua langkah acuan per detik. Langkah lari lebih panjang,
jadi jumlah bunyi pijakan bisa berbeda.

| Gerak | Kecepatan | Waktu untuk 12 m |
| --- | ---: | ---: |
| Lambat | 0,5× | 16 dtk |
| Jalan | 1× | 8 dtk |
| Bergegas | 1,5× | 5,33 dtk |
| Lari | 2× | 4 dtk |
| Lari cepat | 3× | 2,67 dtk |
| Sprint | 4× | 2 dtk |
| Sambaran | 6× | 1,33 dtk |

Waktu di tabel berlaku pada kecepatan tetap. Pintu kamar, bangku halte
dan celah pintu gulung bisa memperpendek lintasan. Adegan penyamaran,
jatuh dan pengejaran berkelompok tetap memakai urutan aksinya sendiri.
Saat pintu macet, sosok bisa menunggu di kejauhan sebelum mengejar.
Posisi, pijakan dan waktu tiba mengikuti lintasan di `stride.js`.

### Pelompat

Di sebelas bab, Pelompat bisa muncul di satu hentian acak per perjalanan
atau putaran. Ia merendahkan tubuh, melompat dari jarak 8–10 langkah
dan mendarat dengan kedua telapak tangan tepat dua langkah (1,5 meter)
dari pintu. Setelah itu ia merangkak langsung ke ambang. Jika ada penumpang,
ia baru melompat setelah penumpang terakhir masuk.

Setiap bab punya dua sosok Pelompat setempat, misalnya dokter dan perawat
di rumah sakit atau dua penambang dengan perlengkapan berbeda di tambang.
Tiap sosok punya lima gambar tubuh utuh untuk merunduk, merangkak,
melompat, menerkam, dan mendarat. Saat menyamar, ia memakai animasi
jalan NPC setempat. Peluang menyamar saat
Pelompat muncul naik dari 32% di bab pertama hingga 59% di bab terakhir.

Gerakannya dipilih acak sesuai lokasi. Di apartemen tua, perhatikan kedua
sisi lorong. Pelompat bisa merayap di dinding lalu menolak ke tengah.
Di sekolah, rumah sakit, dan tambang, ia lebih sering bergelantungan
terbalik lalu menjatuhkan diri sambil berputar. Di pabrik, ia bisa melompat
dari lantai, menumpu sebentar di dinding, lalu memantul ke arahmu.
Bunyi benturan dari samping menandai tolakan kedua.

Di halte dan peron, ia menyambar menyilang, melesat rendah, atau melompat
tinggi dengan lutut terlipat. Mode pengurangan gerak menghindari putaran
dan pantulan. Semua lintasan berakhir di titik yang sama dan memberi waktu
reaksi yang sama dalam satu bab dan mode.

Penyamar berjalan seperti orang biasa selama dua detik. Perhatikan empat
langkahnya. Wajahnya berubah dan tubuhnya melipat saat terdengar bunyi
tarikan, 240 milidetik sebelum ia melompat.

Tutup pintu begitu ia melompat. Pada mode biasa, setelah ia mendarat,
sisa waktu untuk menekan tombol di lift menyusut dari sekitar 407 milidetik
di bab pertama menjadi 130 milidetik di tambang. Di minimarket, waspadai
lorong setelah pelanggan masuk. Tekan ▼ sekali untuk menjatuhkan pintu.
Pelanggan yang sudah masuk tetap terhitung selamat.

### Benturan Pelompat

Jika kamu menekan tombol tutup saat Pelompat masih di udara dan berhasil
menahannya, ada peluang 35% ia menghantam pintu. Bunyi dan guncangan
mengikuti jenis pintu. Daun lift bisa penyok, bilah minimarket melengkung,
dan kisi tambang tertekuk. Bekasnya bertahan sampai hentian atau pengunjung
berikutnya. Pintu tetap terkunci dan penumpang di dalam tetap selamat.
Mode pengurangan gerak mempertahankan bunyi dan bekas benturan tanpa
guncangan tambahan.

## Latihan sebelum bab janggal

Pilih **Cara bermain** di beranda atau di sampul bab, lalu **Latihan**.
Latihan langsung dimulai di depan pintu. Ikuti aba-aba pada tombol yang
menyala. Setiap masukan yang benar merapatkan pintu sedikit demi sedikit.
Garis merah di bawah petunjuk menunjukkan sisa jarak hantu ke pintu.
Salah ketuk membuatnya makin cepat. Jika hantu sampai lebih dulu,
latihan otomatis mengulang pola yang sama setelah sekitar setengah detik.
Ketuk nomor di sebelah **Latihan** untuk berpindah ke bab yang sudah
terbuka. Latihan tidak mengubah rekor.

- Ikon panah melingkar mengulang empat tahap pelan dalam **Panduan**.
  Berhenti saat merah, tahan hingga diminta melepas, dan ketuk sesuai irama.
- Ikon panah bersilang memulai **Pola acak** dengan tempo akhir bab.
  Ketuk lagi untuk mendapatkan pola baru.
- Di daftar bab, pilih KRL **Macet**, **Padam**, **Pantul**, atau **Relai**. Gunakan
  panah kiri untuk tombol hijau dan kanan untuk jingga. Spasi menutup pintu.
- Ketuk panah kiri untuk kembali ke **Cara bermain**. Jika masuk dari sampul bab,
  tombol **Pilih bab** akan mengembalikanmu ke sampul yang sama.

## Saat pintu tertahan

Di semua bab, gunakan tombol tindakan yang sudah ada. Angka lantai tetap
sebagai indikator. Gunakan **Spasi** untuk menutup, **▼** di minimarket
atau tombol yang ditunjuk panah di KRL. Sentuh, klik kiri, atau gunakan
papan ketik. Keempat aba-aba bisa berganti di tengah serangan.

- **Ketuk ×n** berarti tepat sebanyak angka yang tersisa.
- **Jangan ketuk** berarti berhenti sampai garis jeda merah penuh.
- **Ikuti irama** berarti ketuk sekali tiap kali garis mencapai zona terang.
- **Tekan tahan** berarti tahan hingga muncul **Lepas!** lalu segera lepas.

Bunyi irama menandai awal zona hijau di Bab 01–07 dan bagian tengah
zona pada pola irama mulai Bab 08. Ketuk sekali saat tombol menyala. Garis merah tipis
menunjukkan sisa jarak pengejar. Angka di kanan menunjukkan tahap saat ini.

Pada beberapa hentian janggal, lorong meredup dan terdengar tarikan napas
sesaat sebelum tombol aktif. Saat pengejar mendekat, detak jantung makin
cepat. Detak ini melemah saat kamu harus mengikuti irama atau panah KRL.
Benturan dari samping bisa mengguncang lampu dan menjatuhkan serpihan,
terutama setelah salah ketuk. Tetap ikuti aba-aba pada tombol. Pengaturan
kurangi gerakan meniadakan guncangan, sapuan cahaya dan serpihan ini.

### Kesulitan gangguan

Pintu tertahan dan kejadian janggal menggunakan aturan waktu yang sama.
Urutan, jumlah ketukan, durasi tahan, dan jeda diacak. Gim mengundi ulang
jika urutan tombol dan hitungannya sama dengan gangguan sebelumnya.

| Bab | Tahap | Ketuk per rentetan | Waktu melepas | Irama yang boleh terlewat |
|---|---|---|---|---|
| 01–03 | 2–3 | 2–4 | 650 ms | 2 |
| 04–07 | 3–5 | 3–5 | 500 ms | 1 |
| 08, 11 | 4–6 | 3–7 | 380 ms | 1 |
| 12–14 | 5–7 | 3–9 | 300 ms | 0 |
| 15 | 5–7 | 3–9 | 340 ms | 0 |
| 16 | 6–8 | 3–9 | 310 ms | 0 |
| 18 | 5–7 | 3–9 | 290 ms | 0 |
| 19 | 6–8 | 3–9 | 260 ms | 0 |

Setiap gangguan memiliki jatah irama terlewat sendiri. Jika masih ada
jatah, tunggu bunyi berikutnya. Pengejar tetap mendekat tanpa menyambar.
Kesalahan tombol, menekan saat merah, dan melepas di luar zona langsung
dihitung. Selama 140 milidetik setelah kesalahan, ketukan meleset tidak
menambah hukuman. Ketukan yang tepat tetap diterima.

Setelah menyambar, hantu mempertahankan jarak yang sudah ditempuh dan
bergerak lebih cepat. Satu sambaran punya batas waktu yang bisa diambil
agar jarak yang pendek atau pola yang panjang tidak memicu kekalahan
seketika. Hantu menyerbu pada kesalahan keempat di Bab 01–03, ketiga di
Bab 04–11, dan kedua di Bab 12–16, 18, dan 19. Mode pengurangan gerakan memperlebar
zona dan memperlambat serbuan.

Tekanan naik dari 80% menuju 100% mengikuti posisi hentian atau jam
jaga di minimarket. Nomor halte dan stasiun terus bertambah setelah
terminal. Di tambang, lima gangguan rem berurutan memakai 80%, 85%,
90%, 95%, lalu 100% di B01. Dalam satu bab, makin tinggi tekanan,
makin pendek cadangan waktu dan makin besar peluang mendapat tahap tambahan.

Perhitungan mencakup seluruh jeda dan irama. Acuannya 300 ms untuk
merespons, 190 ms antarketukan, dan 200 ms untuk melepas setelah aba-aba.
Di KRL, pindah tombol mendapat tambahan 200 ms. Dengan tempo acuan dan
tekanan penuh, target sisa waktu untuk pola umum dari Bab 01 hingga 14 selain Shinkansen adalah
2,50 / 2,20 / 1,90 / 1,70 / 1,50 / 1,30 / 1,15 / 0,95 / 0,80 / 0,65 /
0,45 / 0,35 / 0,35 detik. Bab 09 memakai waktu tarik tersendiri.
Untuk pola umum di KRL Sentral, cadangan pada tekanan penuh adalah 0,42 detik.
Di kantor, empat ganjalan memakai 6, 7, 7, dan 8 tahap dengan cadangan hingga
0,36 detik pada tekanan penuh. Kuil memakai pola ketukan tersendiri. Di Kurotake
cadangan turun menjadi 0,31 detik dan di penginapan menjadi 0,28 detik.

## Bab 14 · Gudang Manekin

Selesaikan Tambang Kuroiwa untuk membuka Shirogane. Setiap pegawai adalah
manusia. Amati manekin yang dibawanya, termasuk kepala di tangan pegawai,
barang di troli, dan jari yang mencuat dari kardus. Pajangan patah bisa
aman. Busana etalase dipilih terpisah dari jenis manekin. Gaun pengantin,
kimono, mantel bersyal, seragam pelaut, setelan bermantel dan gaun malam
bisa muncul di troli atau dibawa berdua. Dua model pajangan anak memakai
baret atau topi sekolah. Kain dapat berayun pada manekin aman maupun
berhantu. Perhatikan gerakan yang tidak mengikuti langkah pegawai.
Kepala bisa menunduk, pergelangan menjauh dari rok, atau jari di bahu
pegawai menekuk. Pada troli berisi tiga kepala, amati semuanya.
Setiap bawaan berhantu memberi satu petunjuk singkat. Jenis, waktu,
dan iramanya diacak. Gerak jari dan pergelangan berlangsung 0,56–0,60 detik.
Setelah gerakan selesai, pemain masih punya setidaknya 0,60 detik untuk
menekan tombol tutup pada pengantaran biasa. Jika pengurangan gerakan
aktif, jeda ini setidaknya 0,70 detik.

Dua hentian acak menampilkan panggung putar, satu dengan balerina dan satu
dengan pasangan berdansa. Panggung tetap di tempatnya saat pegawai masuk
lift. Tombol tutup baru menyala dengan bunyi klik kecil tujuh detik setelah
pintu mulai terbuka. Amati penari selama jeda ini. Balerina bisa menunduk,
menekuk tangan di atas kepala, atau menurunkan pergelangan yang terentang.
Pada pasangan dansa, salah satu penari bisa menoleh atau genggaman mereka
merenggang sejenak. Jika pose berubah, tutup begitu tombol menyala.
Jika penari tetap berpose, biarkan pegawai masuk. Setiap panggung bisa
aman atau berhantu. Ada sedikitnya empat hentian lain di antara keduanya.

Satu lantai acak tambahan berisi **Manekin Melodi** tanpa pegawai.
Biasanya panggung menampilkan balerina. Dalam sekitar satu dari tiga
perjalanan, sepasang penari berputar diiringi nada yang bersahutan.
Motif pembuka dan pola jeda pertamanya berganti saat bab diulang dalam
sesi yang sama. Bagian tengah dan penutup juga diacak.
Ketuk tombol tutup atau tekan Spasi sekali untuk
setiap nada saat not melewati garis. Ikuti jeda antarnada. Pita not dan
lampu tombol tetap mengikuti irama saat suara dimatikan. Melodi terdiri dari
empat bagian yang masing-masing berisi delapan nada. Jarak antarnada
makin rapat, tetapi toleransi ketukan tetap sama. Setelah 32 ketukan
tepat, pintu menutup otomatis. Ketukan ekstra atau nada yang terlewat
menghentikan musik dan putaran panggung. Manekin perlahan menoleh
sebelum menerjang lift. Bila ada dua penari, penari berjas menoleh
lebih dahulu, disusul pasangannya. Jumlah pegawai yang
harus ditolong tetap 25.

Pada kedua panggung dengan pegawai, kotak musik mengikuti putaran dudukan. Sesekali roda tersendat dan nada
berikutnya terlambat. Ini bisa terjadi pada kedua jenis manekin. Gerak
pergelangan atau kepala tetap menjadi petunjuk. Pengaturan Kurangi Gerakan
menonaktifkan sendatan dan pemadaman panggung tanpa menghilangkan musik.

Sesekali lampu padam sekitar setengah detik saat panggung berputar. Musik
terus terdengar. Saat terang kembali, lihat apakah pergelangan tangan atau
kepala penari berubah posisi terhadap tubuhnya. Pemadaman dapat terjadi
pada panggung aman maupun berhantu, paling banyak sekali per perjalanan.

Setelah pembuka bab, video membandingkan sebelas pasang manekin. Di kiri
ada manekin aman, di kanan ada manekin berhantu. Bagian bawah memperbesar
detail sambil menahan pose pegawai. Setiap contoh diputar pada kecepatan
asli lalu empat kali lebih lambat. Gunakan **Jeda**, geser waktu, atau pilih
**Lewati** untuk langsung bermain. Mengulangi bab setelah kalah melewati
video. Waktu permainan baru berjalan saat lift muncul.

Pegawai berbelok setelah melewati ambang lift. Di lobi, mereka keluar
dengan bawaan yang sama lalu berbelok ke lorong kiri atau kanan.
Ada 25 orang yang bisa diselamatkan. Dua pegawai yang mengangkat satu
manekin bersama dihitung dua orang. Jika ada bawaan berhantu, pembawanya
selalu datang paling belakang dan tidak dihitung tertinggal. Setelah
pintu menutup, lihat apa yang terjadi di balik kaca kawat. Saat manekin
menyerang, lampu gudang dan kabin meredup bergantian. Kadang telapak
tangan menempel di kaca atau sosok lain ikut muncul di jendela sebelah. Aktifkan pengaturan
pengurangan gerakan pada perangkat untuk mematikan kedipan dan guncangan.

Di satu lantai, seluruh ruang pamer berubah saat lampu padam. Tetap amati
barang bawaan pegawai. Di lantai lain manekin bisa terjatuh lalu melompat,
merangkak keluar dari troli, mengejar tanpa kepala, bergerak dengan sendi
terbalik, menyeret potongan tubuhnya, atau melempar tangan untuk mengganjal
pintu. Ikuti pola pada tombol tutup saat macet. Serangan ekstrem tidak
berulang dalam satu perjalanan dan dipisahkan sedikitnya enam hentian.

## Bab 13 · Tambang Kuroiwa

Selesaikan Menara Kasumi untuk membuka tambang. Pintu kisi membuka sendiri
di setiap hentian. Amati lampu helm di terowongan kayu, lorong banjir, dan
ruang mesin. Lampu yang padam menandakan penyamar. Sosok itu bisa menghilang
sejenak, melompat, atau menerjang dari samping.

Dalam 17 pengejaran, tutup pintu begitu angka penumpang bertambah untuk
pekerja terakhir. Waktu reaksi tersisa sekitar 170–360 milidetik pada mode
biasa, di luar 560 milidetik yang diperlukan kisi untuk menghalangi hantu.
Jika hanya ada penyamar, hitung dari saat lampu helmnya padam. Mode kurangi
gerakan memberi tambahan 360 milidetik.

Lima gangguan rem terjadi di hentian tanpa pekerja. Ikuti 5–6 tahap pola
pada tombol tutup. Kesalahan mempercepat pengejar dan membuatnya menyambar
tanpa mundur. Setelah rem terakhir di B01 lepas, lift naik ke permukaan.

## Bab 12 · Menara Kasumi

Capai lobi Pabrik Industri untuk membuka proyek yang terbengkalai. Pintu
kisi lift barang bergerak ke atas dan bawah saat tombol ditekan. Tunggu
pekerja melintasi ambang dan perhatikan siapa yang menyusul. Wajah yang
menghilang di bawah helm, jejak hitam di pipi, percikan dari topeng las
dan jerat tali di dada menandai korban kecelakaan yang kembali.

Ada empat atau lima penyamaran khusus dalam satu perjalanan. Perhatikan
perubahan tubuh saat pekerja mendekat. Potret saat kalah mengikuti wujud
yang berhasil menembus kisi.

- Lampu kerja meredup sebelum wajah **mandor** membelah. Setelah sesaat
  diam, ia melesat ke lift.
- Bayangan **juru ukur** menyapu dinding. Lehernya menjulur dari samping
  pekerja lain sebelum ia berbelok ke tengah.
- Topeng **juru las** membuka seperti rahang besi. Bilahnya bisa menahan
  kedua sisi kisi. Ikuti petunjuk tombol tutup.
- **Pemasang perancah** menumbuhkan kepala kedua dan sepasang lengan.
  Jika kabelnya melilit kisi, ikuti aba-aba. Teruskan saat
  kabel pertama putus dan pintu memantul. Ketukan yang masuk tetap dihitung.

Bilah atau kabel mengganjal pintu satu atau dua kali per perjalanan,
hanya di lantai tanpa pekerja selamat. Pada lantai berpenghuni, satu
ketukan tetap cukup untuk menutup pintu setelah orang terakhir masuk.

## Bab 04 · Minimarket Minazuki

Selesaikan Apartemen Baru. Di balik pintu gulung, jaga toko sampai pukul
06.00. Setiap jam ada tiga orang yang bisa diselamatkan. Jam bergerak
mengikuti pertemuan. Ketukan pertama menunggu pemain. Setelah itu, pengunjung
bisa pergi atau memaksa masuk jika tak ditanggapi.

- Ketuk **▲** atau panah atas untuk membuka sedikit. Tahan agar pintu naik
  perlahan, lalu lepas untuk berhenti. Pintu berhenti otomatis di ¼ bukaan
  (sekitar 1,6 detik dari tertutup). Lepaskan dan tekan **▲** lagi untuk
  membuka penuh. Pintu kembali turun setelah orang masuk.
- Ketuk **▼**, panah bawah atau spasi untuk menurunkan satu tingkat. Pintu
  yang tertutup rapat mengakhiri pertemuan. Jika tersangkut, ikuti pola pada tombol ▼.
- Perhatikan kaki melayang, sendi tertekuk, gerakan tambahan dan tetesan yang
  naik. Orang maupun hantu bisa berlutut, merangkak, lalu menjulurkan
  tangan ke bawah pintu. Amati sepatu sebelum wajah mereka muncul.
  Jika ada dua sosok, tunggu sampai sosok di belakang benar-benar menjauh
  sebelum menerima orang.
- Dari pukul 01.00 sampai 04.00, CCTV memperlihatkan empat area dalam urutan
  acak. Ketuk **▲** atau **▼** untuk melewati rekaman. Waktu pengunjung
  baru berjalan setelah rekaman berakhir.
- Cari tanda tambahan di bawah pintu. Struk berdarah di kasir, es yang
  menjalar naik di lorong pendingin, benang merah di area bermain, atau
  tangan tambahan di gudang bisa membocorkan penyamaran hantu.
- Mulai pukul 03.00, sesekali ada yang ikut merangkak masuk saat pintu
  turun setelah penyelamatan. Ketuk **▼** sesuai hitungan sampai pintu
  terkunci. Kejadian ini bisa muncul paling banyak sekali per giliran.
- Dua kali dalam satu giliran, pengumuman jam tutup dan langkah serentak
  mendahului pintu yang terangkat sendiri. Ketuk **▼** hingga terkunci.
- Satu hantu masuk mengakhiri permainan. Bertahan hingga fajar membuka
  Pusat Perbelanjaan. Rekor minimarket disimpan terpisah dari epilog.

## Bab 05 · Bus Terakhir · Survival

Selesaikan Pusat Perbelanjaan. Angkut **25 orang dalam satu permainan bus**
untuk membuka Sekolah. Skor berlanjut melewati terminal dan rekor tersimpan
meski hantu masuk setelah penumpang ke-25 naik. Putaran pertama hanya
memuat 24 orang, jadi lanjutkan perjalanan setelah terminal.

Di bus dan KRL Malam, angka di kiri bawah menunjukkan jumlah yang naik dalam
permainan ini dan target untuk membuka bab di atasnya. Gembok terbuka
saat bab itu bisa dimainkan. Setelah melewati target, penghitung terus
bertambah. Centang yang diperoleh sebelum kenaikan target tetap berlaku.

Pukul 03.17, bus tanpa pengemudi meninggalkan pabrik. Di antara apartemen
dan pertokoan yang tutup, bus berhenti di halte berkursi, halte bertiang
dan perempatan. Di terminal, penumpang turun dan bus otomatis berangkat
lagi dengan rute acak. Perjalanan berlanjut selama hantu belum masuk.
Di terminal bus atau stasiun akhir KRL Malam, pilih **Akhiri perjalanan** untuk
melihat hasil. Permainan tetap berjalan selama pilihan ini tampil.

Setiap orang yang naik menambah satu poin. Skor dan tingkat kesulitan terus
bertambah melewati terminal. Rekor penumpang disimpan di peramban,
terpisah dari progres cerita. Terminal pertama menyimpan hasil penyelamatan
dari 24 orang untuk akhir cerita. Setelah perjalanan berakhir, pilih
**Lihat akhir** untuk melihat kembali nasib mereka.

Bus berhenti dan membuka pintu sendiri. Tunggu orang naik sampai angka
penumpang bertambah. Tutup pintu sebelum hantu masuk. Gunakan tombol
merah dengan dua segitiga atau spasi. Bus baru bergerak setelah kedua
daun pintu terlipat kembali hingga rapat. Panel di atas pintu menunjukkan
nama pemberhentian berikutnya saat bus melaju.

Saat bus menepi, manusia dan hantu terlihat sebagai siluet hitam.
Sebagian menunggu sambil berdiri, sebagian bangkit dari bangku halte.
Wajah dan pakaian mereka makin jelas saat mendekati pintu. Kursi di dalam
bus tetap kosong di layar. Gunakan angka di sudut kiri bawah untuk
mengetahui jumlah penumpang yang sudah naik.

Perhatikan seringai, air mata hitam, wajah tanpa fitur dan rongga mata gelap.
Ada yang meniru penumpang, kembali terlihat normal sesaat, menghilang lalu
muncul lebih dekat, atau berbelok mendadak. Setidaknya tiga halte biasa
memisahkan dua tipuan khusus. Makin jauh perjalanan, makin cepat rombongan
mendekat dan makin sempit jarak antara orang terakhir dan pengejar.
Setelah terminal pertama, tiga orang bisa datang beruntun atau dua hantu
bisa mengejar bersama. Di perjalanan, ada yang berlari mengimbangi
bus atau terlihat di kaca. Gangguan saat bus melaju tidak perlu ditanggapi.

Setelah melewati kolong rel yang gelap, bus berhenti sekali di **Halte
Janggal**. Lampu jalan bisa padam satu per satu, sosok yang membelakangi
bus bisa menoleh bersamaan dan ketukan bisa berpindah di kaca. Setelah
petunjuk muncul, ikuti pola agar pintu yang kehilangan tekanan
udara menutup sepenuhnya. Bus tetap diam sampai pintu rapat.

## Bab 07 · KRL Malam · Jalur Aone

Selesaikan Sekolah setelah memperoleh rekor bus 25 penumpang. Angkut
**32 orang dalam satu permainan KRL** untuk membuka Rumah Sakit, lalu
capai lobi Rumah Sakit untuk membuka RSJ Tsukishiro. Rekor KRL lama tetap tersimpan saat ada bab sebelumnya yang belum dicentang.

Pukul 04.12, Anda
bertugas mengoperasikan pintu gerbong KRL pedesaan.

- Tekan tombol **hijau** untuk membuka pintu. Orang di peron baru mulai
  mendekat setelah pintu dibuka. Perhatikan wajah mereka saat memasuki cahaya.
- Tekan tombol **jingga** untuk menutup dan berangkat. Orang yang tertinggal
  tidak ikut dihitung. Perjalanan berakhir jika hantu berhasil masuk.
- Di Kamisato, buka pintu untuk menurunkan penumpang. Setelah semua turun,
  tutup pintu untuk memulai putaran berikutnya.
- **Spasi** mengoperasikan pintu sesuai tahap perjalanan.

Setiap putaran melewati delapan desa dalam urutan acak, kemudian Kamisato.
Jarak waktu antara penumpang dan pengejar menyusut seiring bertambahnya
jumlah stasiun. Rekor jumlah penumpang yang naik disimpan secara terpisah
di `pleaseopen.rail.1`. Rekor KRL tidak mengubah skor epilog.

Di putaran pertama, dua desa menjadi lokasi pengejaran jarak dekat.
Pada putaran selanjutnya, peluang mendapat pengejaran ketiga makin tinggi.
Setiap pengejaran dalam satu putaran berbeda dan diselingi minimal satu desa.

- **Peniru** bersembunyi di belakang penumpang terakhir dengan pakaian yang sama.
- **Sergapan samping** diawali ketukan di kaca. Perhatikan cahaya merah di tepi pintu.
- **Pemadaman** membuat pengejar mendadak lebih dekat saat lampu pulih.

Saat penyamar berubah, baca deretan panah di bawah pintu. Begitu penumpang
terakhir naik, ikuti lampu secepat mungkin. Gunakan **←** untuk hijau dan
**→** atau **Spasi** untuk jingga. Garis merah menunjukkan sisa waktu.

- **Penjaga perlintasan** mengayunkan lentera. Ketuk jingga 3–5 kali.
- **Perempuan berkimono** menerjang dua kali. Ketuk jingga dua kali,
  berhenti saat tanda **Ⅱ** dan lampu padam, lalu lanjutkan saat menyala.
- **Teknisi rel** memutus arus. Pulihkan daya dengan hijau lalu ketuk jingga.
- **Topeng rubah** berkelit ke dua sisi. Ganti tombol dua atau tiga kali.

Urutan empat sosok diacak dan diteruskan ke putaran berikutnya. Hanya
ketukan yang sesuai dengan lampu yang dihitung. Setiap ketukan memajukan
pintu. Ketukan terakhir mengunci pintu meski hantu sempat membentur kaca.
Makin lama perjalanan, makin pendek waktu yang tersedia. Mode kurangi
gerakan menambah 0,31 detik untuk membaca pola dan 0,85 detik untuk mengetuk.

### Stasiun Janggal

Di antara stasiun desa, KRL mengerem mendadak dua atau tiga kali per
putaran. Ada setidaknya dua stasiun biasa di antara dua peron tak dikenal.
Peron tambahan tidak mengurangi jumlah penumpang. Di sini, pintu terbuka
sendiri. Tunggu sampai salah satu tombol menyala.

Saat muncul **Ikuti irama**, ketuk sekali tiap bunyi. Bunyi menandai awal
zona hijau. Dalam permainan dan latihan **Pola acak**, jarak antarketukan
berkisar 0,90–0,92 detik dan zona hijau berlangsung 0,64–0,65 detik. Kamu mendapat
tambahan 0,20 detik sebelum irama pertama jika harus berganti tombol.
**Panduan** dan mode pengurangan gerak tetap lebih pelan.

- **Tekanan bocor.** Ikuti pola dengan tombol jingga.
- **Listrik padam.** Gunakan hijau untuk memulihkan daya, lalu jingga.
- **Relai terganggu.** Ganti tombol setelah tiap tahap sesuai panah.
- **Pintu memantul.** Gunakan jingga, lalu hijau saat pintu memantul,
  dan kembali ke jingga sampai pintu rapat.

Tombol **←** mewakili hijau dan **→** atau **Spasi** mewakili jingga.
Salah tombol membuat sosok mendekat lebih cepat, termasuk di peron biasa
ketika urutan panah sudah aktif.

Latar peron, sosok, penampakan awal dan kerusakan diacak secara terpisah.
Setelah pintu rapat, kereta melanjutkan rute semula. Jika gagal, foto
di layar akhir menampilkan sosok yang masuk.

## Lorong dan listrik

Setiap perjalanan lift menampilkan kedelapan lorong dan berakhir di lobi khas gedung itu.
Dua lorong memiliki pintu samping. Perhatikan gagang yang bergerak dan
jari yang mencengkeram tepi pintu. Manusia maupun hantu bisa memperlihatkan
tangannya. NPC mengintip dari balik kusen, melangkah ke lorong, lalu
berbelok ke arah lift. Pintu kelas bergeser, pintu servis berayun dan
pintu kios di lorong utama pusat perbelanjaan menggulung ke atas. Lorong dan
warna lampu berganti tiap kali lift berhenti. Suara mengikuti ruang yang terlihat,
dari hujan di balkon dan putaran mesin cuci sampai dengung mesin arkade.
Di enam gedung dengan pintu samping, langkah mengikuti pijakan yang terdengar.
Kaki terangkat saat berlari dan bayangan tetap di ubin. Saat melewati ambang
lift, penumpang memutar bahu dan berbelok ke samping. Orang yang panik
berbelok lebih cepat. Di Kurogane, pekerja tetap mengenakan perlengkapan
pabrik ketika berlari, termasuk mereka yang sedang menyamar.

Di Kurogane, bunga api melayang di sisi tungku dan uap keluar dari pipa.
Lampu meredup mengikuti tiga hantaman mesin pres di jalur perakitan.


Peluang pemadaman meningkat dari 44% ke 69% sepanjang enam bab. Maksimal sekali
per perjalanan, lampu berkedip lalu mati total selama 1,2 detik. Saat padam,
undian memilih suasana tenang (40%), hantu berlari (30%), manusia berlari (20%),
atau hantu yang hanya menatap (10%). Bila tidak ada pertemuan yang sesuai, lorong
tetap tenang. Langkah lari bisa berasal dari manusia atau hantu. Tidak ada NPC
yang melewati pintu selama jeda jika pemain tidak menutup pintu. Sesudah lampu
pulih, waktu minimum untuk menekan tombol tutup saat hantu menerjang adalah 2,5 / 2,2 /
1,9 / 1,6 / 1,3 / 1,16 detik sesuai urutan lift di tabel. Waktu penyegelan dihitung terpisah.
Aktifkan pengaturan kurangi gerakan di perangkat sebelum memuat gim untuk melewati
pemadaman dan kedipan. Bayangan, sorot merah atau ketukan berbalas dapat muncul
di satu lantai lain. Kedua kejadian dipisahkan sedikitnya dua pemberhentian biasa
dan tidak muncul pada dua pemberhentian pertama atau di lobi.

## Tampilan permainan

Semua bab menempatkan ikon suara dan layar penuh di kiri atas. Ikon orang
di kiri bawah menunjukkan jumlah yang sudah selamat dan target bab. Pada
minimarket, total 18 orang bisa diselamatkan. Bertahan hingga fajar tetap
menjadi syarat menyelesaikan bab.

## Kabin lift 03

Nama gedung tertera di atas indikator lantai. Di layar lebar, panel kanan
memuat nomor pemberhentian yang dipilih secara acak untuk perjalanan ini.
Tombol jingga menunjukkan tujuan berikutnya. Angkanya tetap menyala saat
lift melewati lantai lain dan padam di lobi. Di layar sempit, satu tombol
angka menunjukkan tujuan di sebelah indikator lantai saat ini. Pemain cukup
menekan tombol dengan dua segitiga yang saling berhadapan.

| Lokasi | Pintu dan lampu | Dinding dan ornamen | Suara |
| --- | --- | --- | --- |
| Kuroda | Baja berkarat, cahaya kuning redup | Besi berkarat dan peringatan bahaya api | Rantai dan derit rel |
| Asahi | Kaca bersudut, cahaya biru dingin | Baja kusam dan pengumuman penghuni | Desing motor listrik |
| Mikado | Kaca melengkung di atas, cahaya hangat | Pelapis bermotif dan poster bunga | Lonceng bersahut |
| Minato | Kaca bersudut bundar, neon kehijauan | Cat hijau dan tanda palang merah | Desis pneumatik dan dua bunyi pendek |
| Hoshikawa | Kaca bersekat, cahaya kekuningan | Panel kayu dan jadwal sekolah | Ketukan kayu dan bel sekolah |
| Kurogane | Kaca berpelindung baja, lampu kuning | Baja hijau kusam, garis bahaya dan tombol persegi | Derek, kait baja dan sirene akhir sif |

### Gerak dan suara kabin

Kabin sedikit turun saat penumpang melangkah masuk. Setelah pintu mengunci,
tarikan motor dan getaran sambungan rel terasa sampai ke panel. Bunyi roda
bertepatan dengan perpindahan angka lantai. Cahaya lampu di poros menyapu
sisi kanan kabin. Saat merapat ke tujuan, rem menahan lift dan lampu kecil di
atas pintu berayun sebentar.

Kabin yang penuh mengayun lebih lambat. Getaran lebih kuat di Kuroda dan
Kurogane, lebih lembut di Asahi dan Minato. Area ketuk tombol, penghitung
penumpang, dan ikon mengambang tetap di tempat. Aktifkan **kurangi gerakan**
di perangkat sebelum memuat gim untuk menonaktifkan guncangan dan sapuan
cahaya. Waktu tempuh dan waktu menutup pintu tetap sama.

### Gangguan saat lift turun

Mulai pemberhentian ketiga, lift bisa mengalami satu gangguan selama pintu
tertutup. Di awal setiap perjalanan satu bab, gim mengundi satu kali.
Peluang awalnya 24%, 30%, 36%, 46%, 56%, dan 64% sesuai urutan bab.
Pantulan dan hantu pengikut sama mungkin terpilih. Jika tidak ada ruas yang cocok atau gangguan batal, gim
tidak mengundi ulang.

- Setelah meninggalkan lantai berisi manusia, ada napas di dekat telinga,
  wajah samar di kaca, lalu gesekan kuku dan bayangan di pintu.
- Jika pintu berhasil menghalangi hantu, sosok yang sama bisa mencengkeram
  kaca dari luar dan merosot saat lift melaju. Kadang ia terlihat lagi jauh
  di ujung lorong dua sampai empat pemberhentian kemudian, hanya di lantai
  yang sudah memiliki ancaman terbuka.

Keduanya hanya muncul pada perjalanan turun minimal tiga lantai, sebelum
ruas terakhir ke lobi. Benturan pintu, korsleting, atau penumpang yang
terseret membatalkan gangguan. Kedua kejadian tidak mengubah waktu tempuh,
jumlah penumpang, atau hasil permainan. Mode kurangi gerakan melewatinya.

### Lantai yang tidak ada

Di sekolah dan rumah sakit, indikator bisa mengulang satu angka tiga kali saat lift terus
turun, lalu menampilkan **00**. Tombol tujuan tetap menyala. Di balik pintu
ada lorong dari lantai 50 dengan lampu padam dan sosok diam di ujungnya.
Tidak ada penumpang di sini. Saat sosok mulai mengejar, ikuti aba-aba untuk mengunci pintu.

Peluang awal per perjalanan adalah 19% di rumah sakit dan 24% di sekolah.
Gim menyisipkan paling banyak satu pemberhentian, hanya jika ada jarak
minimal empat lantai di antara dua pemberhentian yang sesuai. Mode kurangi
gerakan melewati kejadian ini.

### Lantai Janggal

Di Pasaraya Mikado dan Pabrik Baja Kurogane, lift berhenti sekali di antara
dua tujuan yang dipilih secara acak. Indikator menunjukkan **--** dan
tombol tujuan tetap menyala. Tidak ada penumpang yang perlu dijemput di sini.

Setiap kunjungan merangkai tiga atau empat kejadian dalam urutan acak.
Lampu bisa padam di awal, di tengah, atau menjelang serangan. Pintu di
lorong bisa membanting bergantian atau berayun pelan. Bayangan bisa
melintas dari kedua sisi. Jejak kaki kadang justru menjauh dari lift.

- Di **Mikado**, setiap bunyi pemindai kasir membuat satu sosok berbalik.
  Di kesempatan lain, pintu gulung toko turun lalu menyingkap sosok yang
  sudah berdiri di depan lift.
- Di **Kurogane**, sirene dan lampu darurat memperlihatkan para pekerja
  yang berubah menjadi bayangan. Kadang pipa menyemburkan uap yang
  menyamarkan sosok di lorong.

Serangan terakhir bisa berupa jejak basah yang mendekat, pelari yang
hilang timbul, atau sosok terbalik yang bergerak di langit-langit.
Waktu reaksi di pabrik lebih sempit daripada di pusat perbelanjaan. Gim menyimpan pembuka dan serangan terakhir per bab di peramban
agar keduanya berganti saat bermain lagi. Jika penyimpanan diblokir,
riwayat ini bertahan sampai halaman dimuat ulang.

Tombol semula macet. Setelah aba-aba muncul, ikuti pola untuk menutup
pintu sedikit demi sedikit. Jika sosok mencapai lift
lebih dahulu, ia masuk dan permainan berakhir. Jika berhasil,
lift kembali menuju lantai biasa. Mode kurangi gerakan meredam perubahan
cahaya dan gerakan, menahan angka di **--**, serta memberi waktu tambahan.

### Lantai Janggal di Menara Kasumi

Di Bab 12, lift barang bisa tersangkut **dua atau tiga kali** di antara
hentian biasa. Saat rem gagal, lift jatuh 3–5 lantai sebelum pengaman
mencengkeram rel. Lantai yang dilalui kosong. Seluruh 26 pekerja tetap
bisa diselamatkan. Pada kesempatan lain listrik bisa padam atau beban
penyeimbang terjun di samping kisi.

Saat indikator menunjukkan **--**, perhatikan tepi kisi. Ada yang memanjat
dari bawah, berayun terbalik atau menyergap dari samping. Gangguan dan
arah serangan diacak terpisah. Masing-masing hanya muncul sekali dalam
satu perjalanan. Ada sedikitnya empat hentian biasa di antaranya.

Tiap langkah yang benar menarik kisi satu takik. Jika berhasil,
lift melanjutkan perjalanan ke tujuan yang masih menyala. Mode kurangi
gerakan meredam pemadaman, meniadakan guncangan dan menambah waktu respons.

## Serangan satpam di lift

Mulai hentian kelima, satpam bisa muncul secara acak dalam dua kejadian.
Setiap jenis muncul paling banyak sekali per perjalanan. Keduanya makin
sering terjadi di bab lanjut dan selalu diselingi hentian lain.

- **Kait.** Satpam melempar kait ke daun pintu lalu berlari dalam beberapa
  lonjakan. Ikuti pola untuk melepaskan kait.
- **Penyergapan.** Satpam mengejar penumpang yang lambat dan menariknya
  hingga berlutut. Menutup lebih awal akan meninggalkan orang itu.
  Saat penyergapan, pemain membeku selama hampir tiga detik. Begitu
  korban masuk dan petunjuk muncul, selesaikan pola sebelum satpam tiba.

Petunjuk menunjukkan sisa ketukan. Ketukan terakhir harus diterima sebelum
hantu mencapai ambang pintu. Mode kurangi gerakan memberi waktu tambahan
dan meniadakan getaran serta kedipan selama serangan.

## Cara bermain

Lift turun dari lantai 50 ke lobi di lantai 1. Tunggu manusia masuk dan penghitung
penumpang bertambah. Ketuk **tombol tutup** atau tekan **spasi** untuk menutup pintu sebelum
hantu masuk. Di lantai biasa, pintu perlu 0,56 detik sampai celahnya cukup sempit untuk menghalangi
siapa pun. Orang yang tertinggal mengurangi jumlah yang selamat. Satu hantu yang
lolos mengakhiri permainan. Ada efek lampu berkedip dan kejutan audiovisual.
Kecepatan naik di setiap bab serta saat mencapai lantai 39, 29, 19, dan 9.
Jeda antara penumpang terakhir dan pengejarnya juga dapat memendek.

Gim memilih pola dan lantai secara bersamaan. Serangan khusus makin sering
di bab lanjut. Pola yang sama hanya muncul sekali per perjalanan dan ada
minimal satu pemberhentian di antaranya. Selama halaman tetap terbuka,
serangan khusus pertama juga menghindari pola terakhir yang ditemui sebelumnya.
Gim mengurangi jumlah serangan bila ruang tidak cukup, serta menjaga jarak
dari lampu padam, sosok duduk, jejak basah, dan penumpang yang jatuh.

Hantu bisa berhenti mendadak, mundur sambil menoleh, hilang saat
lampu berkedip, atau menyusul dari lorong yang tampak kosong. Ada juga tiga
pola serangan jarak dekat.

- Hantu membuntuti tepat di belakang penumpang terakhir. Saat penumpang berbelok
  masuk ke kabin, sosok di balik bahunya baru terlihat.
- Hantu berlari mengejar penumpang yang panik. Perhatikan penghitung penumpang
  dan tutup pintu begitu orang terakhir masuk.
- Hantu menghilang dua kali. Setiap kali muncul, ia berpindah sisi dan makin dekat.
  Mode kurangi gerakan menonaktifkan pola ini.

Untuk ketiga pola ini, kamu punya sedikitnya 0,76 detik untuk menekan tombol setelah
penumpang yang dikejar masuk, pembuntut terlihat jelas, atau hantu muncul
kembali untuk terakhir kalinya. Waktu motor menutup pintu sudah diperhitungkan.

Di pusat perbelanjaan, sekolah, rumah sakit, dan pabrik, perhatikan juga
langit-langit dan lantai. Ada sosok yang berayun di rel lalu melepas pegangan,
merayap cepat dengan kedua tangan, atau menyeret kaki sebelum berlari.
Bunyi logam, tepukan telapak, dan langkah timpang mengikuti gerakan mereka.
Kostum dan potret tiap pengejar berbeda di setiap gedung.

Jika ada lantai yang cocok, gim memilih hingga dua pengejar per perjalanan.
Keduanya memakai gerakan berbeda dan berjarak sedikitnya dua hentian biasa
atau khusus. Jika mereka mengejar seseorang, pemain punya sedikitnya 0,78 detik
setelah orang terakhir masuk untuk mengetuk tombol. Mode kurangi gerakan
memberi tambahan 0,36 detik.

Di empat lift terakhir, sesekali hantu juga bisa berjalan rapat di belakang penumpang
terakhir lalu menerobos dari sisi bahunya. Tekan tutup saat penghitung naik.
Setelah penumpang masuk, waktu untuk menekan tombol tinggal **0,80 detik**
di pusat perbelanjaan, **0,68 detik** di rumah sakit, dan **0,56 detik** di sekolah dan pabrik. Serangan
ini muncul paling banyak sekali per perjalanan. Jika ada pembuntut yang
tersembunyi di belakang penumpang, kedua kejadian itu berjarak sedikitnya
empat hentian.

Perhatikan lantai lorong yang terlihat kosong. Delapan jejak kaki basah yang
gelap dan samar bisa muncul bergantian. Langkahnya makin cepat dan dekat. Tutup pintu
sebelum jejak mencapai lift. Sosoknya hanya terlihat saat berhasil masuk,
lalu permainan berakhir. Hantu ini bisa muncul sekali setelah empat perhentian
pertama, menggantikan pertemuan dua hantu tanpa mengurangi jumlah calon penumpang.
Peluangnya per perjalanan adalah 20%, 25%, 30%, 35%, 40%, dan 46% sesuai urutan lift di tabel. Di pabrik, jejak itu muncul bersama sosok pekerja.
Lampu tetap menyala selama pertemuan ini.

Mulai dari pusat perbelanjaan, kadang ada satu sosok duduk memeluk lutut tepat di depan lift,
membelakangimu. Peluang per perjalanan adalah 25% di Pasaraya Mikado, 45% di
Bangsal Minato, 65% di SMP Hoshikawa, dan 72% di Pabrik Baja Kurogane. Kamu bisa langsung menutup pintu,
tetapi ada peluang 50% sosok itu manusia. Jika tertinggal, ia muncul di adegan
kenangan. Jika menunggu, amati wajahnya saat ia menoleh. Manusia akan bangkit
dan masuk. Hantu akan melompat ke arahmu atau merangkak cepat, dengan peluang
yang sama. Di pabrik, teknisi yang duduk akan bangkit seperti biasa dan bisa langsung berlari. Sejak wajah hantu terlihat, waktu untuk menekan tombol tutup adalah
1,3 detik di pusat perbelanjaan, 1 detik di rumah sakit, 0,8 detik di sekolah, dan 0,76 detik di pabrik. Waktu penyegelan
pintu sudah diperhitungkan. Kejutan khusus lain tetap bisa muncul di lantai yang berjauhan.

### Sif terakhir di Kurogane

Pekerja dan hantu berjalan lebih cepat di pabrik. Sesekali, seorang
pekerja yang berjalan lambat menjadi umpan. Hantu di belakangnya akan
menyalip dan berlari ke arah lift. Begitu pekerja itu berbalik, segera
tutup pintu. Kamu bisa menjemput pekerja yang sama di lantai lebih bawah
dan tetap menyelamatkan 22 orang.

Setelah penumpang pertama, urutan tiga hentian berikutnya ikut diacak di
pabrik. Semua sosok yang mendekati pintu memakai seragam pekerja. Mereka
bisa berlari, bangkit dari lantai, atau keluar dari pintu yang sama.
Perhatikan senyum yang melebar atau tertarik sebelah, mata berkabut,
air mata hitam, garis yang membelah wajah, atau sepasang mata tambahan.
Keenam tanda diacak tanpa pengulangan sampai semuanya terpakai. Urutan
berikutnya selalu dimulai dengan tanda yang berbeda.

Pada jarak dekat, setiap jenis pekerja punya perubahan wajah dan bunyi
khas jika berhasil menerobos. Mode kurangi gerakan memakai transisi lembut.
Di lima lift sebelumnya, wujud asli masih terlihat di lorong. Makin jauh
perjalanan, makin sering sosok pengejar menyamar dan makin cepat langkah
terakhirnya. Waktu penutupan di lantai biasa tetap sama.

### Penyamar Minato dan Kurogane

Di Bab 08 dan 11, beberapa sosok tampak biasa sampai penumpang terakhir
hampir masuk. Perubahan dimulai dari wajah. Dengarkan isyarat pendek
dan perhatikan siapa yang masih di luar ketika angka penumpang bertambah.

- **Minato** — Bunyi monitor mendahului terjangan dokter berkepala lampu
  operasi. Pasien berbalut perban bergerak zigzag. Pasien berwajah terbalik
  mendadak lebih dekat setelah lampu padam sesaat.
- **Kurogane** — Operator tungku menyala dan melesat, juru las berpindah
  dalam percikan listrik, dan mandor berwajah tiga maju mengikuti hentakan mesin.

Saat perawat atau teknisi datang sendirian, tekan tutup sebelum selang infus
atau rantai mencapai pintu. Jika tersangkut, ikuti hitungan ketukan di layar
sampai pintu rapat. Mode kurangi gerakan memperpanjang waktu reaksi dan
meniadakan kilatan, guncangan, dan lompatan jarak pada serangan ini.

### Pertemuan khusus di tiga gedung

Di sekolah, perhatikan guru yang membaca buku absen dan murid yang membungkuk
terlalu lama. Di rumah sakit, dengarkan bunyi monitor atau ketukan alat bantu
jalan. Di pabrik, perhatikan pelindung wajah tukang las dan oli di wajah montir.

Masing-masing gedung bisa menampilkan sampai dua pertemuan ini per perjalanan.
Ada sedikitnya dua hentian lain di antaranya. Pengunjung yang berhenti
sesaat bisa langsung menerjang. Waktu tiba di lift dan jumlah orang yang bisa
diselamatkan tetap mengikuti rute semula.

### Penyamaran di lorong

Manusia dan hantu bisa berhenti untuk meminta tolong, mundur selangkah,
atau menepi seolah menghindari sesuatu. Gerakan, suara, dan teks permohonan
mereka sama. Amati wajah setiap orang sampai ia benar-benar masuk.
Gim mengacak gerakan ini mulai hentian keempat. Setiap gerakan bisa muncul
sekali pada manusia dan sekali pada hantu dalam satu perjalanan.

Sesekali, penyamar berjalan tegak sementara pantulannya di lantai menunjukkan
leher yang patah. Mulai hentian kelima, kejadian ini hanya bisa muncul saat
penyamar datang sendiri, paling banyak sekali per perjalanan. Peluang undian
naik dari 12% di bab pertama menjadi 22% di bab keenam. Jika tidak ada hentian
yang cocok, kejadian ini dilewati. Setelah wajah aslinya terlihat, pemain
masih punya sedikitnya 1,16 detik untuk menekan tombol tutup.

Mulai dari pusat perbelanjaan, seorang penyamar kadang meniru wajah penumpang yang sudah
naik. Wujud aslinya bisa terlihat sesaat lalu kembali normal. Pada perubahan
terakhir, wujud hantu bertahan sampai pintu ditutup atau ia masuk. Pemain
punya sedikitnya 0,8 detik untuk menekan tombol sesudah perubahan terakhir
pada tiga gerakan ini. Mode kurangi gerakan melewati perubahan sesaat dan
memberi tambahan 0,28 detik. Dalam pengejaran, sosok kedua juga bisa tampak
seperti orang yang ikut melarikan diri sampai menjelang penumpang pertama naik.

Mulai bab kedua, lebih banyak hantu bisa menyamar. Waktu penutupan pintu tetap.
Lift berakselerasi perlahan dan mengerem sebelum berhenti. Perjalanan empat
lantai memakan waktu 3,83 detik di luar waktu pintu dan jeda kejadian.
Dari dua jendela panjang, kamu bisa melihat nomor lantai dan lampu di poros lift.
Di lorong ada tetesan air, pantulan lampu, debu, dan kertas tertiup angin.
Gerakan lingkungan ini dinonaktifkan saat mode kurangi gerakan aktif.
Di beberapa lantai, hantu berlari ke arah lift. Waspadai pegawai yang kepalanya
tertekuk dan satpam yang berhenti sebelum berlari. Perempuan yang menggendong
boneka dan Teke-Teke berseragam sekolah juga hantu.
Perhatikan pintu kamar dan langit-langit. Pada dua atau tiga perhentian acak,
manusia keluar dari ruangan di sisi lorong. Hantu juga bisa muncul
dari pintu yang sama. Amati sosok yang keluar sebelum mengambil keputusan.
Waspadai juga sosok yang merangkak di langit-langit.
Pada satu atau dua perhentian acak, penumpang paling belakang bisa menoleh
ke arah hantu, menarik napas, lalu berlari ke lift. Orang lain tetap berjalan
seperti biasa meski diikuti hantu. Tunggu angka penumpang bertambah sebelum menutup pintu.
Di salah satu lantai yang berisi dua orang dan satu hantu, orang kedua bisa
tertinggal beberapa langkah. Perhatikan lorong sebelum menutup pintu.
Dalam 25% perjalanan, satu orang yang panik tersandung, jatuh, lalu bangkit dan
berlari lagi. Dalam sekitar 7–8% perjalanan, Teke-Teke mencengkeram kaki orang
yang jatuh itu. Ia menahan diri dengan telapak tangan, terseret dua kali,
lalu menendang lepas, menapak dengan satu kaki dan kembali berlari.
Di pabrik, pekerja bertopi hijau ditarik oleh mekanik berhelm kuning.
Jika pintu tertutup saat ia masih dicengkeram, ia terseret
menjauh. Jika ia berhasil lepas, tunggu sampai ia masuk sebelum menutup pintu.
Lampu bisa meredup perlahan
saat orang terjatuh maupun di lantai lain. Mode kurangi gerakan menonaktifkan redupan.
Sesekali hantu juga meniru orang yang panik. Peluangnya naik dari 12% ke 32% per perjalanan,
maksimal sekali. Pada 35% kemunculan tersebut, penyamar ini juga jatuh.
Wajahnya berubah saat ia mengangkat kepala, lalu ia berlari ke lift. Tekan
**tombol tutup** segera setelah ia mulai berubah. Batas satu kali ini berlaku untuk penyamar yang meniru kepanikan.
Ada hantu yang berhenti menatap di depan lift sampai kamu menekan **tombol tutup**.
Benturan, jejak tangan, atau cakaran bisa muncul paling banyak dua kali dalam
satu perjalanan, dengan jeda setidaknya satu pertemuan hantu.
Jika ada manusia tertinggal di lantai yang sama dengan hantu, lihat melalui kaca
setelah pintu menutup. Hantu menarik orang paling belakang dan lift tetap turun.
Sesekali ada percikan listrik saat lift bergerak. Aktifkan pengaturan
kurangi gerakan pada perangkat untuk mematikan guncangan dan percikan.

- `freight.js` mengatur rute Menara Kasumi, pintu kisi, cuaca, dan penanda hantu pekerja.
- `shop.js` mengatur waktu, pengunjung, risiko mengintip dan mekanisme pintu gulung. `shopview.js` menampilkan toko, celah pintu, sosok dan adegan fajar.
- `forest.js` mengatur Stasiun Janggal dengan tiga peron di `lostPlatform.webp`, pose tubuh di `lostSpirits.webp` dan ekspresi di `lostFaces.webp`.
- `office.js` mengatur rute Menara Shinjō dan waktu penyamaran. `officeView.js` menggambar ruangan, kaca, pegawai, dan penampakan dengan `shinjoRooms.webp`, `shinjoStaff.webp`, `shinjoRear.webp`, `shinjoShift.webp`, `shinjoBack.webp`, `shinjoCargo.webp`, dan `shinjoFear.webp`.
- `metro.js` mengatur perjalanan Yomikawa, kereta seberang, dan perpindahan penumpang. Asetnya ada di `metroCars.webp`, `metroStops.webp`, `metroCast.webp`, dan `metroFaces.webp`.
- `metroView.js` menggambar panorama, hujan, pencahayaan kabin, dan empat penampakan Yomikawa dengan `metroCity.webp`, `metroLandmarks.webp`, `metroLost.webp`, dan `metroGlass.webp`.
- `rail.js` mengatur rute, sinyal, pintu geser, pemandangan dan penumpang KRL. Asetnya ada di `carriage.webp`, `villagers.webp`, `platforms.webp`, `railGhosts.webp` dan `railLine.webp`.
- `bus.js` mengatur rute, antrean, serangan, dan waktu penjemputan. `busview.js` menggambar kabin, gerak jalan, pintu lipat, dan penumpang dari `coach.webp`, `road.webp`, `city.webp` serta aset khusus bus di `ridersA.webp`, `ridersB.webp`, `nightA.webp`, `nightB.webp`, `rising.webp`, `pursuit.webp` dan `straps.webp`.
- `cinema.js` menampilkan panduan, pemilihan bab dan prolog dengan potret malam di `placesA.webp` dan `placesB.webp`.
- `cinema.js` juga memilih potret layar hasil dari `last.webp`, `lastBus.webp` atau ekspresi khusus dari adegan serangan. Potret mengikuti sosok terakhir yang melewati pintu.
- `album.js` memilih identitas dan hubungan penumpang, mencatat nasib mereka dan menyimpan film.
- `filmtext.js` memuat narasi dan kenangan dalam enam bahasa.
- `recordings.js` menyusun film dan Arsip. Ilustrasi akhir bab ada di `reunion.webp` dan `absence.webp`. Kilas balik menggunakan `snapshots.webp` dan `keepsakes.webp`.
- `memories.js` menampilkan akhir bab dan epilog dengan latar di `assets/refuge.webp` dan `assets/yard.webp`, pose lari di `assets/escape.webp` dan `assets/rush.webp`, serta penumpang yang tercatat selama perjalanan.
- `pacing.js` mengatur tingkat kesulitan, penyamaran dan variasi saat listrik padam.
- `story.js` mengatur alur cerita, populasi, lokasi, dan penyimpanan kemajuan.
- `languages.js` memuat teks untuk enam bahasa. Saat menambah aksara, perbarui
  subset Noto Serif CJK Regular yang sesuai di `assets/` (`japanese.woff` untuk JP,
  `chinese.woff` untuk SC, dan `korean.woff` untuk KR)
  agar huruf baru tersedia luring. Lisensinya ada di `assets/mincho-LICENSE.txt`.
- `footprints.js` menggambar jejak basah berdasarkan jadwal langkah di `route.js`.
- `seated.js` memakai 16 pose tubuh utuh per karakter dari `seat2.webp`, `seat3.webp`, `seat4.webp`, dan `seat5.webp` untuk gerakan menoleh, bangkit, menerkam, dan merangkak.
- `cast.js` memilih pose manusia dan hantu, termasuk penumpang berkursi roda.
- `route.js` membuat rute, waktu kedatangan, dan urutan manusia serta hantu.
- `ambience.js` mengatur animasi lorong dan hujan di luar lobi serta waktu efek suara lingkungan.
- `elevator.js` menggambar kabin, panel pintu, dan poros lift serta mengatur gerak lift.
- `retro.js` menampilkan adegan pada kisi setinggi 360 piksel yang mengikuti lebar bukaan dengan warna 15-bit, dithering, dan indikator lantai tujuh segmen.
- `cabin.js` menata pintu dan panel sesuai area aman layar. Pada layar sempit, kontrol berada di bawah pintu.
- `game.js` mengatur status permainan dan menggambar adegan serta animasi penumpang di Canvas.
- `haunting.js` memilih gangguan selama lift turun dan menggambar sosok di kaca serta kemunculannya kembali di lorong.
- `impacts.js` memilih respons hantu saat pintu ditutup dan mengatur efek benturan pada lift.
- `rescue.js` mengatur pertolongan dekat pintu. Aset `lastReach.webp` dan `pitReach.webp` berisi pose utuh penumpang dan pekerja, termasuk saat saling menopang.
- `abduction.js` menggambar perlawanan saat kaki dicengkeram dan penumpang yang terseret di balik kaca.
- `hunters.js` memilih pola kejar dan menggambar dua belas sosok. `gait.js` mengatur jarak dan waktu kontak untuk animasi serta suara.
- `omens.js` memilih dan menggambar enam penampakan khusus sekolah, rumah sakit dan pabrik.
- `entrances.js` menyelaraskan gerakan pintu kamar, tangan, lintasan sosok dan arah suara.
- `snare.js` mengatur serangan satpam, rantai, dan waktu ketukan pada hentian lift biasa.
- `vent.js` dan `ventView.js` mengatur rute, penyelamatan dan pandangan dari plafon.
- `shink.js` dan `shinkView.js` mengatur rombongan, serangan dan pintu Shinkansen.
- `dolls.js` mengatur rute gudang, pose pembawa, manekin, dan adegan di balik kaca pada Bab 14.
- `mine.js` mengatur rute B50–00, pintu kisi, penambang, dan penyamar di Bab 13.
- `snag.js` mengatur pengaman lift barang, ketukan, dan sosok pada kisi di Bab 12.
- `odd.js` mengatur urutan kejadian di Lantai Janggal, ketukan, gerak pintu dan waktu serangan.
- `gait.js` mengatur kecepatan, sendi hantu, dan waktu langkah.
- `visitors.js` menggambar penyamaran, animasi hantu baru, dan adegan kejutan.
- `actors.js` memproyeksikan bagian tubuh hantu bertekstur ke layar dengan memperhitungkan kedalaman.
- `score.js` menyusun potongan musik untuk Web Audio. File `pagi-yang-dijanjikan.mp3` dan `masih-menunggu.mp3` disalin ke Pages dan disematkan dalam HTML mandiri. Pertahankan letak frase saat mengekspor ulang. Rekaman kedua memuat dua bagian tambahan mulai detik 31 dan 52. Sumber bunyi piano tegak dan gesekan senar berasal dari [VS Chamber Orchestra Community Edition](https://github.com/sgossner/VSCO-2-CE) oleh Versilian Studios, Sam Gossner dan Simon Dalzell.
- `audio.js` memadukan sintesis Web Audio, gema stereo dan 23 cuplikan dari `soundeffect.zip` dalam `assets/foley.wav`. Bank ini juga memuat dua pengumuman minimarket dengan suara sintetis Mei (lihat `assets/mei-LICENSE.txt`). Daftar sumber dan waktu potongan ada di `assets/foley.txt`. Gim tetap memakai sintesis bila rekaman belum siap. Langkah mengikuti posisi dan kecepatan NPC. Suara acak dari lorong bisa muncul tanpa hantu.
- Bank tambahan `assets/yomi.mp3` memuat 44 cuplikan dari `sound.zip` dalam
  format mono 24 kHz. Nama sumber dan waktu potong ada di `assets/yomi.txt`.
  Urutan cuplikan mengikuti `yomiClips` di `audio.js` dengan jeda 120 ms di
  antara cuplikan. Keduanya harus diperbarui bersama jika potongan berubah.
  Build Pages menyalin bank sebagai berkas terpisah. Ekspor HTML mandiri
  menyematkannya. Bank lama tetap dapat dipakai jika bank baru gagal dimuat.
- `assets/` memuat ilustrasi dan sprite yang dibuat untuk gim ini dengan bantuan AI,
  serta font Anton, Noto Serif CJK JP, SC dan KR (subset) dan IBM Plex Mono beserta lisensinya.
- `node --test test.cjs` menguji rute, batas waktu, gerak lift, langkah NPC, audio, dan tata letak kabin. Gunakan Node.js 20 atau lebih baru.
- `node bundle.cjs` menghasilkan satu berkas HTML mandiri untuk dimainkan luring.

## Pemberitahuan versi di Cloudflare Pages

Saat halaman dibuka, ketika tab aktif kembali dan setiap lima menit, gim
memeriksa `version.json` tanpa memakai cache peramban. Pemeriksaan berdekatan
dibatasi satu kali per 15 detik. Jika ada build lebih baru, pemberitahuan
menunggu beranda tanpa dialog lain. **Nanti** atau Esc menunda build tersebut
untuk sesi tab ini. **Perbarui** memuat halaman dengan URL baru tanpa
menghapus penyimpanan lokal. Buka **Masih melihat versi lama?** untuk petunjuk
sesuai perangkat. Ekspor HTML mandiri tidak memeriksa pembaruan.

Nomor versi berasal dari elemen `.release` di `index.html`. Setiap perubahan
isi build menaikkan nomor build secara otomatis. Pertahankan `build/web/version.json`
saat membuat build berikutnya. Berkas skrip dan CSS memakai parameter versi
berdasarkan isi masing-masing agar peramban memuat ulang hanya yang berubah.

## Cloudflare Pages melalui GitHub

Gunakan repositori `ryzakka/pleaseopen`, cabang produksi `main`, preset
`None`, perintah build kosong, dan direktori keluaran `build/web`.
Build Pages memisahkan `game.js`, `textures.js`, dan `style.css` agar berkas
tetap di bawah 25 MiB dan HTML untuk pratinjau tautan tetap kecil.
Lima belas gambar Shirogane, lima berkas `grip*.webp`, dan enam berkas `leap*.webp` dimuat dari
direktori yang sama dengan `game.js`.
Pada ekspor HTML mandiri, gambar tersebut tertanam di dalam HTML.
Semua berkas di `build/web` disertakan dalam Git.

WhatsApp dan Threads membaca metadata Open Graph di awal `index.html`.
Gambar `assets/please-open.jpg` berukuran 1200 × 630 piksel. Build menyalinnya
bersama favicon dan ikon iOS ke akar situs. Jika domain produksi berubah,
perbarui URL absolut `https://pleaseopen.pages.dev/` di `index.html` sebelum build.
Ekspor HTML mandiri tetap menggunakan favicon SVG tertanam.

Jalankan dari akar repositori pada cabang `main` sebelum push.

```sh
node --test test.cjs && mkdir -p build/web && node bundle.cjs build/web/index.html && git add . && git add -f build/web && git commit -m "feat: perbarui konten aplikasi" && git push origin main
```
