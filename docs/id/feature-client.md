# Feature Client — Inventaris Fitur untuk Kandidat Patch BorneoGram

> Dokumen analisis read-only atas Mercurygram, Momogram, dan Inugram. Tujuannya sebagai katalog untuk memilih fitur yang kelak dapat dipatch ke BorneoGram. Tidak ada file BorneoGram yang diubah.
>
> **Cara membaca:** fitur dirangkum dari dokumentasi yang tersedia di checkout lokal (README dan, untuk Inugram, `FEATURES.md`). Ini bukan jaminan bahwa setiap fitur masih aktif pada commit/build tertentu. Fitur berlabel *perlu audit kode* perlu ditelusuri implementasi, dependensi, izin, UI, migrasi preferensi, dan kompatibilitasnya sebelum porting. Fitur yang bergantung pada layanan/server/versi Android diberi catatan.

## 1. Ringkasan eksekutif

| Client | Karakter utama | Area yang paling menonjol |
|---|---|---|
| Mercurygram | Privasi, anti-tracking, kontrol jaringan/notifikasi dan perilaku lokal | Tor opsional, UnifiedPush, perlindungan privasi, terjemahan/transkripsi lokal, folder lokal |
| Momogram | Banyak utilitas obrolan, webview/mini-app, kustomisasi serta terjemahan | PGP, pencarian/filter, tindakan chat, kontrol WebView, media, UI |
| Inugram | Kustomisasi sangat luas dan perubahan UX mendalam, termasuk fitur eksklusif | Drawer/tabs, pengaturan chat/pesan, privasi/paranoia, editor/media, banyak bugfix upstream |

Beberapa fitur muncul di lebih dari satu client: sembunyikan Stories/upsell, hapus parameter tracking URL, terjemahan, kontrol tampilan, pencarian pesan, pintasan tindakan, login QR atau pengelolaan akun, serta UnifiedPush. Implementasinya tidak otomatis setara; bandingkan semantik dan cakupan sebelum memilih satu sebagai basis.

## 2. Mercurygram

### 2.1 Fitur produk dan UX
- **Identitas/profil:** tampilkan ID di profil; salin nama chat/grup/channel/pengguna dengan tekan lama judul profil; pintasan administrator di info grup/channel.
- **Chat list/folder:** atur folder awal per akun; sembunyikan tab All Chats; tambahkan chat ke folder saat folder itu sedang terbuka; hapus pin folder saat chat dikeluarkan.
- **Mercurygram folders lokal:** folder dapat disimpan di luar Telegram folder API sehingga tidak memakai batas folder/jumlah chat server; dapat dipindah ke/dari folder Telegram (folder bersama tidak didukung); mempertahankan chat dan pin. Sinkronisasi antaraplikasi Mercurygram melalui JSON di Saved Messages, bukan server pihak ketiga. Format dijelaskan di `MercurygramFolders.md`.
- **Pin folder:** dokumentasi menyebut hingga 100 pin di All Chats tanpa Premium; urutan dipertahankan lokal dan diselaraskan ulang setelah refresh server. Server/klien lain hanya melihat pin yang diterima server.
- **Chat dan input:** sembunyikan keyboard saat scroll; kamera belakang sebagai default untuk video message; penghitung karakter live; pilihan hapus untuk semua yang dicentang sejak awal; cari pesan menggunakan operator `from:`, `before:`, `after:`, `date:`, `type:` yang dapat digabung dengan teks; lompat ke pesan pertama.
- **Pengelolaan chat:** tambah/hapus chat ke folder dari folder aktif; aksi hapus semua proxy; kontrol izin grup terpisah untuk stiker, GIF, game, inline bot.
- **Akun/login:** login QR dari sesi yang telah login; hingga 8 akun tanpa gate Premium; ikon aplikasi premium dibuka; pengurutan ulang akun dan akun tersembunyi di balik passcode.
- **Emoji:** impor custom emoji pack dari ZIP, APK Telegram atau `emoji.pack`; gunakan font emoji sistem dengan fallback per-glyph ke Noto.
- **Terjemahan:** daftar Do Not Translate dan Translate Entire Chats tersedia bagi non-Premium; terjemahkan teks yang sedang diketik dari toolbar seleksi, dengan pilihan mengganti seleksi.
- **Tampilan:** tema Monet; sembunyikan bar Stories dan UI promosi Premium/Business/gifting (hanya menyembunyikan upsell, tidak membuka fitur Premium); kontrol teks dan ikon.
- **Debug:** opsi debug untuk Message Details, UnifiedPush, Secure Flags, dan pesan sponsor/proxy. Opsi Secure Flags dan penghilangan sponsor secara eksplisit ditujukan hanya untuk debugging.

### 2.2 Notifikasi dan jaringan
- UnifiedPush: layar distributor terpasang, status registrasi, statistik notifikasi/dekripsi, serta konfigurasi WebPush gateway.
- Distributor Google FCM bawaan tanpa library Google/Firebase; pemilihan dapat menggunakan gateway yang dikonfigurasi sendiri lewat VAPID public key; terdapat peringatan tentang visibilitas Google.
- Push watchdog mendaftarkan ulang push dan memulihkan koneksi berkala; alarm diaktifkan kembali setelah reboot/update.
- Mematikan DNS-over-HTTPS bawaan untuk menghindari kebocoran proxy ke Google dan mengandalkan DNS-over-TLS Android.
- Tor melalui APK companion opsional: bootstrap lewat SOCKS loopback untuk mencegah koneksi langsung saat aktivasi; idle auto-stop; pemulihan saat aplikasi aktif/push; konflik proxy biasa ditolak ketika Tor aktif; proxy lama dipulihkan saat Tor mati.

### 2.3 Privasi dan anti-tracking (Mercurygram-only menurut README)
- **Reduce network tracking:** opsi opt-in mengurangi keterkaitan `auth_key_id` yang stabil pada trafik MTProto; jangan menganggap ini menyamarkan seluruh metadata jaringan.
- **Penyedia terjemahan privat:** engine on-device, HTTP alternatif/Mozhi dan pilihan engine/instance; secret chat dipaksa on-device dan fail-closed. Terjemahan pesan dan teks draft memakai jalur yang sama.
- **Transkripsi suara lokal:** whisper.cpp Tiny/Base/Small; unduh/impor model; audio tetap di perangkat; tidak memerlukan Premium.
- **Matikan global search:** pencarian lokal saja, menekan RPC pencarian global.
- **Matikan link preview:** mencegah permintaan preview saat URL diketik dan mengirim pesan dengan `no_webpage`; preview pesan masuk tidak terpengaruh.
- **Matikan AI text editor dan AI summaries:** menyembunyikan jalur UI yang mengirim draft/pesan ke layanan AI Telegram.
- **Buka link di browser:** link biasa ke browser terkonfigurasi; tombol Instant View eksplisit tetap berfungsi.
- **Strip tracking URL:** parameter kampanye umum dan parameter khusus situs dibuang saat membuka, menempel, menyalin, atau menerima share ke aplikasi. Clipboard yang berasal dari aplikasi lain tidak dapat diintersep.
- **Draft lokal:** hentikan upload draft ke server; draft tidak sinkron antardevais.
- **Konfirmasi link internal:** prompt sebelum `t.me`/`tg://` dijalankan.
- **Peta privat:** OpenStreetMap/MapLibre dirender lokal dengan tile OpenFreeMap, Telegram server-rendered, atau tanpa preview; Google/Yandex hanya jika server mengiklankan.
- **Mulai chat rahasia:** tombol New Message membuat secret chat bila diaktifkan; tidak memengaruhi cara lain membuka chat.
- **Anti-delete/edit history:** simpan pesan yang dihapus sebagai ghost dan versi edit sebelumnya; pengecualian secret chat, TTL dan self-destruct; pesan yang dihapus sendiri tidak dipertahankan.

### 2.4 Bugfix upstream yang disebut secara eksplisit
README memuat daftar bugfix yang panjang. Tema yang terlihat mencakup notifikasi Android 16, crash profil/forward/community, audio/video dan kualitas media, editor foto, folder/chat list, terjemahan, serta berbagai masalah sinkronisasi. Sebagian backport dari Inugram. **Jangan jadikan daftar bugfix sebagai fitur patch tanpa repro dan diff sumber:** perlu verifikasi apakah bug masih ada pada basis BorneoGram dan apakah patch memperkenalkan regresi.

## 3. Momogram

Sumber ringkasan utama: bagian “New Features” di [`README.md`](../../README.md); README menyatakan daftar tambahan dapat berkembang lewat release.

### 3.1 General
- Penyedia terjemahan tambahan: Firefox local translate, instance DeepLX kustom, Lingva.
- Izinkan bot muncul pada direct share.
- Chat preview pada tablet dalam orientasi portrait.
- Auto-dismiss/ban akun terhapus atau cocok regex dari join request.
- Cegah auto-login dengan akun Telegram ketika membuka link tertentu.
- Filter bahasa di pilihan bahasa target terjemahan.
- Sembunyikan pengingat ulang tahun dan berbagai upsell Premium.
- Anti-spam client-side (deskripsi README sangat ringkas; mekanisme perlu audit).
- Pengaturan Momogram dapat dicari.
- Pengaturan berbagi last-seen hanya kepada orang yang ingin diperiksa last-seen-nya.
- Override device performance class.
- Hapus query tracking URL.
- Restart otomatis setelah masalah kritis.
- Putar/stream video dengan external player; swipe mini-player musik untuk ganti track.
- Jangan centang “share my number” secara default saat menambahkan kontak.

### 3.2 Chat dan pesan
- Dekripsi otomatis pesan PGP.
- Pilih kualitas video terbaik otomatis.
- Tombol ban pada daftar join request.
- Blokir chat/channel tertentu dari hasil pencarian.
- Client-side fban.
- Salin gambar/stiker dari menu.
- Deteksi Data Saver dan gunakan preset auto-download roaming jika aktif.
- Spoiler untuk semua media pada chat terpilih.
- Nama chat lokal (tidak disinkronkan ke server).
- Mute notifikasi grup dari pengguna/bot yang diblokir.
- Aksi double-tap baru.
- Balas sebagai quote secara default.
- Hapus satu emoji dari daftar recently used.
- Jadwalkan kirim setelah timer slow mode berakhir tanpa harus menunggu di chat.
- Cari pesan berdasarkan tipe.
- Tampilkan jumlah vote sebelum memilih.
- Speech-to-text melalui Cloudflare atau inference Whisper lokal.
- Terjemahkan pesan teks sebelum dikirim; juga teks forward tanpa quote.
- Marquee untuk judul chat panjang.

### 3.3 Kustomisasi
- Tombol downloads selalu terlihat di chat list.
- Ikon folder custom, termasuk emoji resmi dan emoji custom lokal.
- Teks judul aplikasi/chat list kustom; gunakan nama akun sebagai judul chat list.
- Matikan wallpaper chat remote.
- Sembunyikan unread counter di tab folder.
- Sembunyikan rating di halaman profil.

### 3.4 Mini-app dan WebView
- Default blokir bot tanpa menghapus riwayat.
- Konfirmasi sebelum membuka tautan eksternal dari WebView.
- Search engine custom untuk browser in-app.
- Tombol salin link.
- Jangan buka bot saat tab dibuka kembali; jangan kirim `/start` saat restart bot.
- Sembunyikan overlay bawah saat di chat/sharing.
- Buka halaman (misalnya game) dalam mode mini-app.
- Cegah WebView pause saat membuka chat dari notifikasi/menu.
- Lewati konfirmasi ketika menutup tab.
- Toggle geolocation dan Safe Browsing.

### 3.5 Notifikasi
- UnifiedPush dasar; memerlukan aplikasi distributor. README menyebut ntfy sebagai distributor terverifikasi/rekomendasi, dan menyarankan mematikan UnifiedPush serta memakai background service bawaan bila tidak stabil.

## 4. Inugram

Sumber utama `FEATURES.md` (daftar dinyatakan non-exhaustive) serta README. Banyak opsi dapat diatur di Settings → Inugram. Tanda eksklusif yang disebut sumber tidak berarti telah diverifikasi terhadap semua client.

### 4.1 Tampilan, navigasi, dan aksesibilitas
- Navigation drawer dapat berdampingan atau menggantikan bottom tabs; item drawer dapat dikustomisasi; account switcher bawah opsional; shortcut night mode.
- Integrasi predictive back, termasuk perilaku drawer; styling Material 3 dan Monet/Material You.
- Bottom tabs: mode compact, sembunyikan Contacts/bar, sembunyikan saat scroll, indikator pill; double-tap account untuk akun berikutnya; long-tap Chats untuk pilih folder.
- Mode classic UI untuk folder bar, tab shared media, global search, elemen chat dan header.
- Icon pack stackable `.icons` (SVG/PNG/WebP/Lottie + metadata), splash screen animasi mengikuti ikon/tema.
- Pengaturan custom teks judul, timestamp detik, performance class, kecepatan animasi, font seluruh aplikasi dan monospace, font media-editor; impor font TTF/OTF/TTC.
- Opsi kurangi gerakan, blur/scrim, glare, fade, wallpaper/parallax dan animasi; pengaturan Material 3 lintas komponen.
- Tema, notifikasi ikon, status tanggal akun/grup/channel; hide own phone number; settings export/import JSON dan cloud sync via web app storage.
- MapLibre map view dan provider preview; updater dalam aplikasi; crash-report sheet.

### 4.2 Dialog list, folder, dan pencarian umum
- Folder tab: judul/ikon; counter unread yang dapat mengecualikan muted; sembunyikan All Chats; saran tambah chat baru; pemindahan tab; custom title.
- Aksi tarik chat list dapat membuka/menampilkan archive, Saved Messages, search, atau dimatikan; penempatan item archive menyesuaikan pilihan.
- FAB chat list dikustomisasi (aksi utama/sekunder, sisi kiri, hide-on-scroll); buat grup langsung sebagai supergroup.
- Quick-open dari global search memakai deeplink, username atau peer ID cache.
- Preview chat interaktif dari avatar; mode tampilan komunitas; select-all chat ter-load.
- Cross-account chats dan forwards (eksperimental): buka chat/forward lintas akun; forwarding melewati chat privat antar-akun dan dibersihkan setelahnya.

### 4.3 Chat, pesan, pencarian, dan menu
- Sticker size, recent stickers, preview berkualitas penuh, kontrol timestamp, tombol creator; refresh pack.
- Compact mode per jenis chat; bubble tails; indikator edit/timestamp; tombol ke diskusi dan awal chat; pengelolaan reply/history dan draft bot.
- Placeholder pesan terhapus; sembunyikan pinned panel, bar bawah, keyboard saat scroll; send ke discussion tanpa join; member count pada invite privat.
- Search filter berdasarkan media/pengirim dan “show only matches”; pencarian user di luar chat; hashtag default ke tab chat ini.
- Reactions: static pinned reaction, bar dan seen-by lebih mudah dijangkau, double-tap actions yang dapat dikustomisasi.
- Tindakan pesan tambahan: detail/JSON/statistik, hapus satu cache file, repeat, simpan stiker/emoji ke Downloads, kirim stiker tanpa pack, preview link t.me pada pesan tepat, web preview refetch, serta tombol menu chat/admin.
- Konteks dan menu chat dapat diurutkan/disembunyikan; quick action; tindakan seperti Recent actions, Go to beginning, Go to message ID, delete my messages, admin shortcuts.
- Forum topics layout per chat; halaman admin read-only; kontrol media restrictions terpisah.
- Pilih beberapa pesan: pilih rentang, naikkan batas 100 pesan dan chunk otomatis, two-finger select, failed message dapat dipilih; lebih banyak aksi bulk dan shared media.
- Terjemahan in-place, web preview, Instant View; pemilihan bahasa lokal; teks asli opsional.
- Tampilan waktu asli forward, hitung forward channel, long-tap untuk mode forward; mention custom; kirim hasil inline bot sebagai pesan biasa.
- Sembunyikan pesan pengguna/channel pilihan (spoiler atau sepenuhnya), termasuk opsi reply; tidak berlaku di chat milik pihak tersebut.
- Menu tambahan: batasi/ban dari avatar, join request, stop bot (block), salin callback text/data.

### 4.4 Input, media, dan player
- Jumlah baris input kustom; voice recorder dipindah ke attachment drawer; kamera ditempatkan sebagai instant/static/floating/tab.
- UI popup formatting dan text classifier; edit pesan antrean saat masih mengirim.
- Round recorder: zoom slider dan kurva zoom, disable dual camera, kualitas/bitrate dan opsi eksperimental.
- Photo viewer: Ultra HDR/PQ-HLG, spoiler, salin foto/frame, info DC/platform, seek GIF MP4, speed control, label foto profil.
- Simpan stiker/emoji, send without pack, original video quality, MP4 sebagai video, format/codec lebih luas bila decoder Android tersedia; folder penyimpanan media.
- Media gallery lebih optimal, attachment panel animasi, kualitas foto hingga batas tertentu dan muat full saat zoom/edit; opsi minimize selection pada dialog discard.
- Admin/event log: inline diff edit dan detail pesan tambahan.

### 4.5 Akun, privasi, perilaku, dan kontrol keamanan
- Login passkey/QR; QR dari galeri; hints password manager; batas akun 8; urutan akun kustom; shortcut launcher memilih akun.
- Passcode per akun, hidden accounts, panic code dan deeplink settings tersembunyi.
- **Paranoia mode:** sembunyikan chat/channel terpilih atau whitelist; sembunyikan secret chats; keluar dengan kode di search; opsional pindah akun, sembunyikan settings, samarkan sebagai Telegram stock, senyapkan notifikasi, sembunyikan akun/folder/story/wallet/stars; shortcut launcher.
- Konfirmasi biometrik sebelum hapus/clear chat atau logout.
- Pengaturan perilaku: konfirmasi panggilan/reaction/link internal; predictive back; nonaktifkan pull-to-next-channel, swipe-to-unarchive, motion photos, notification bubbles; simpan back stack; matikan cloud draft, autoplay widgets, parallax, profile motion, auto-play, volume-key playback.
- Proxy: auto-disable proxy saat VPN aktif; impor banyak link proxy dari clipboard.
- Kontrol UI yang mengganggu: sembunyikan trending sticker, AI, Stories, hints, paid upsell, hashtag suggestions, rich editor, bot commands/webview buttons, server suggestions, dan lainnya.
- Money wallet: import raw ed25519 key/key rotation, tautan explorer; privasi/paranoia dapat menyembunyikan saldo/riwayat. **Fitur finansial/secret key berisiko tinggi, perlu tinjauan keamanan khusus dan tidak direkomendasikan untuk port tanpa kebutuhan eksplisit.**

### 4.6 Catatan atas daftar bugfix Inugram
`FEATURES.md` juga memiliki ratusan entri bugfix, di luar fitur UX. Kelompoknya termasuk jaringan/MTProto, cache/database, notif lintas perangkat, media/photo viewer/editor, stickers, reactions, layout/scroll, input, WebView/widget, crash/resource leak, serta rendering. Ini bukan daftar fitur siap-port: tiap bugfix perlu identifikasi commit/diff dan validasi terhadap versi BorneoGram.

## 5. Matriks pemilihan awal untuk patch

| Area | Mercurygram | Momogram | Inugram | Catatan portabilitas awal |
|---|---|---|---|---|
| Privasi link/tracking | Strip URL, konfirmasi internal, kontrol preview/search/AI | Hapus tracking query | Strip/unwrap redirect, preview dan link controls | Relatif kandidat mandiri; audit seluruh jalur paste/share/open/copy |
| Terjemahan | Provider privat, lokal, secret-chat fail-closed, draft | Firefox/DeepLX/Lingva; sebelum kirim | In-place/Instant View, auto language | Perlu dependency/network policy, UI dan fallback; jangan gabungkan provider tanpa desain |
| Notifikasi push | UnifiedPush lengkap, gateway, watchdog, opsi FCM/Tor | UnifiedPush dasar | Kontrol notif dan banyak bugfix | Integrasi sistem/manifest/permission; scope besar |
| Folder/chat list | Folder lokal, pin 100, per-account launch | Ikon/title/counter | Drawer/tabs/FAB, cross-account, folder modes | Data model/persistensi dan sync server perlu dipastikan |
| Pesan/search | Operator search, jump first, character count | type search, PGP, actions | filter kaya, bulk select, translate, menu | Kandidat UI bertahap; RPC/schema dan aturan server perlu cek |
| Kustomisasi UI | Monet, opsi sederhana | custom title/icons, settings search | drawer, M3, fonts, icon packs, animasi | Potensi benturan luas dengan basis Telegram resmi |
| Media | Editor foto HQ, video, emoji pack | external player, auto quality | HDR, recorder/editor, codec, attachment | Native/JNI, codec, permission dan resource intensif |
| Akun/keamanan | QR login, 8 akun, hidden account | auto-login control | passkey/QR, paranoia, biometrik, wallet | QR/akun relatif terpisah; paranoia/wallet risiko tinggi |
| Bugfix | Banyak bugfix spesifik | daftar backport | ratusan bugfix | Port hanya dengan reproduksi, patch sumber dan tes regresi |

### Kandidat berisiko rendah-menengah untuk evaluasi pertama
Bukan rekomendasi final; urutkan setelah cek basis kode BorneoGram:
1. Aksi UI lokal: tampilkan ID/copy nama, jump-to-first-message, custom title, sembunyikan upsell/Stories.
2. Penghapus parameter tracking URL dan konfirmasi link internal (pastikan cakupan semua entry point).
3. Filter pencarian pesan atau counter karakter (pastikan API Telegram Android yang tersedia).
4. Aksi salin gambar/stiker atau hapus satu item cache.
5. Folder/tab customization yang tidak mengubah protokol sinkronisasi.

### Kandidat kompleks/berisiko tinggi
- Tor dan UnifiedPush watchdog/FCM gateway; perubahan koneksi/boot service/manifest.
- PGP, wallet/raw private key, paranoia mode, hidden account/passcode bypass, anti-delete history.
- Terjemahan/transkripsi model lokal atau service eksternal; kumpulan dependency dan implikasi privasi.
- Patch media JNI/codec, HDR, editor, dan perubahan format kirim.
- Cross-account chat/forward dan local folder sync, karena menyentuh model, penyimpanan, dan perilaku jaringan.
- Bugfix besar yang mengubah MTProto, database, cache, atau lifecycle.

## 6. Workflow porting yang disarankan
1. Pilih satu fitur dan tetapkan acceptance criteria, preference default, cakupan akun, serta perilaku offline/server.
2. Cari implementasi upstream yang tepat (commit/file), jangan hanya bergantung pada deskripsi README.
3. Bandingkan API/kelas/versi antara fork sumber dan BorneoGram; identifikasi dependency, resource, translations, manifest, JNI, schema, preference migration, dan lisensi.
4. Buat patch terisolasi dan reversible; jangan menyalin seluruh perubahan upstream.
5. Tambahkan tes/unit atau langkah QA manual, termasuk keadaan akun ganda, tanpa jaringan, theme/locale, Android minimum yang didukung, dan regresi fitur resmi.
6. Verifikasi build/test dan pastikan diff hanya mencakup fitur yang dipilih.

## 7. Sumber lokal yang ditelaah
- `Mercurygram/README.md` — daftar Features dan Privacy & anti-tracking.
- `Mercurygram/MercurygramFolders.md`, `Mercurygram/Notifications.md`, `Mercurygram/MercurygramVault.md` tersedia sebagai dokumentasi pendukung; belum semua detail implementasi diaudit.
- `Momogram/README.md` — New Features General/Chat/Customization/Mini-app-Webview.
- `inugram/FEATURES.md` — daftar fitur non-exhaustive dan bugfix; `inugram/README.md`.
- Direktori `BorneoGram` tidak diubah. Analisis ini belum membandingkan source code antar-fork per file/commit, dan tidak mengklaim setiap fitur telah dibangun atau diuji.

## 8. Backlog patch (uraian per kandidat)

Kolom "Status" hanya menyatakan tahap berkas patch, bukan hasil build: `terpasang-di-patch-tg` = berkas sudah disalin ke `patch-tg/patches/`, `manifest` = tercantum di [`waves/`](../../waves/) tetapi berkas belum disalin, `diusulkan` = kandidat, `tertunda` = butuh adaptasi.

### 8.1 Wave A — stabilitas lifecycle (sumber: Inugram)

Empat patch tetap di Wave A dan sudah disalin ke [`patches/inugram/`](../../patches/inugram/), diurutkan di [`waves/wave-a.txt`](../../waves/wave-a.txt), diuji `4/4 stacked, 0 conflict, 0 external refs`. Lima lainnya — `chat-attach-alert-adapter-leak`, `chat-avatar-leak`, `launch-activity-leaks`, `photo-viewer-leaks`, `reaction-overlay-fragment-leak` — **digantikan** [`mg-memory-leaks.patch`](../../patches/mercurygram/mg-memory-leaks.patch) (Mercurygram [`832ce3da7`](https://github.com/Mercurygram/Mercurygram/commit/832ce3da7)) di Wave M, karena commit itu memuat perbaikan yang sama dan lebih luas.

| Patch | Berkas | Ukuran | Yang diubah | Risiko | Status |
|---|---|---|---|---|---|
| `chat-hint-runnable-leak` | `ChatActivity.java` | 22 baris | Tiga callback hint disimpan sebagai `Runnable` tetap, dibatalkan saat fragment dihancurkan | Rendah; uji destroy → buka ulang chat | siap build |
| `chat-attach-alert-adapter-leak` | `ChatAttachAlert.java` | 3 baris | `mentionContainer.getAdapter().onDestroy()` saat teardown | Rendah; pastikan adapter tidak dipakai setelah destroy | digantikan `mg-memory-leaks` (Wave M) |
| `chat-avatar-leak` | `ChatAvatarContainer.java` | 19 baris | Lepas notification observer, `parentFragment`, dan detach emoji/verification drawable | Sedang; akses setelah `onDestroy` | digantikan `mg-memory-leaks` (Wave M) |
| `article-sheet-observers-leak` | `ArticleViewer.java` | 9 baris | Unregister lima observer NotificationCenter dan hancurkan `activityVisibilityController` | Sedang; close → reopen sheet | siap build |
| `story-viewer-leaks` | `PeerStoriesView.java` | 4 baris | `mentionContainer.getAdapter().onDestroy()` saat viewer dilepas | Rendah | siap build |
| `launch-activity-leaks` | `LaunchActivity.java` | 4 baris | `Bulletin.removeDelegate(frameLayout)` saat destroy | Rendah | digantikan `mg-memory-leaks` (Wave M) |
| `photo-viewer-leaks` | `PhotoViewer.java`, `BlurredBackgroundDrawableViewFactory.java` | 26 baris | `unsubscribe(view)` pada position watcher dan blur factory | Sedang; viewer dipakai ulang | digantikan `mg-memory-leaks` (Wave M) |
| `reaction-overlay-fragment-leak` | `ChatActivity.java`, `ReactionsEffectOverlay.java` | 24 baris | Daftar overlay aktif + `dismissByFragment(this)` saat chat dihancurkan | Sedang; overlay berumur pendek | digantikan `mg-memory-leaks` (Wave M) |
| `chat-reply-line-leak` | `ReplyMessageLine.java` | 2 baris | `sticker.detach()` pada baris balasan | Rendah | siap build |

Penggantian ini juga menghapus satu risiko: `reaction-overlay-fragment-leak` menambah daftar statis `activeOverlays`, sedangkan versi Mercurygram memakai `dismissByFragment()` yang dipanggil dari `BaseFragment` dan membersihkan statis di `surfaceDestroyed`, tanpa daftar tambahan. `mg-memory-leaks` bukan toggle dan tidak punya switch BorneoGram; efeknya hanya terlihat lewat heap profile di perangkat.

### 8.2 Wave C — fitur kecil (sumber: Inugram), menunggu helper preferensi

| Fitur | Patch | Ukuran | Ketergantungan | Catatan |
|---|---|---|---|---|
| Tampilkan detik pada timestamp | `show-seconds` | 3 baris | `InuConfig.SHOW_SECONDS` | Butuh helper preferensi T5; default mati |
| Matikan pembulatan angka | `disable-rounding` | 4 baris | `InuConfig.DISABLE_ROUNDING` | Mengubah tampilan jumlah besar; default mati |
| Default centang "hapus untuk semua" | `default-delete-for-both` | 9 baris | `InuConfig.DELETE_FOR_BOTH_*` | Mengubah default aksi hapus; wajib nonaktif bawaan |

### 8.3 Kandidat Wave B — bugfix tanpa preferensi

Dasbor lengkap ada di [`tools/inventory.json`](../../tools/inventory.json) (234 patch bersih). Pemilihan akhir dilakukan pada T4 dengan kriteria: ≤25 baris, satu berkas, dampak terlihat, tanpa simbol khusus Inugram, dan tidak menyentuh MTProto/database/native.

### 8.4 Catatan kelayakan

`feature/id-in-profile.patch` **gagal** `apply --check` pada BorneoGram meski sebelumnya dianggap kandidat; konteks `ProfileActivity.java` sudah berbeda. Patch ini butuh penulisan ulang, bukan penyalinan.

## 9. Rekomendasi fitur berikutnya (setelah Wave A)

Dasar: [`tools/inventory.json`](../../tools/inventory.json) (475 patch, 376 apply, 234 bersih) dan uji komposisi lokal. Status di sini adalah usulan, bukan pekerjaan yang sudah dilakukan.

### 9.1 Keputusan yang sudah ditetapkan

**UnifiedPush tidak diambil.** Notifikasi BorneoGram tetap memakai jalur resmi client Telegram (FCM/GMS sebagaimana upstream). Karena itu seluruh pekerjaan transport notifikasi dikeluarkan dari backlog:

- Mercurygram: UnifiedPush, distributor, WebPush gateway, push watchdog, `TMessagesProj_PluginTor`.
- Momogram: UnifiedPush dan penyedia distributor.
- Inugram: `hooks/notifications-controller.patch`, `debloat/notification-bubbles.patch`, `bugfix/notification-channel-id.patch`, `misc/debug-notifications.patch`.

Patch notifikasi Inugram lain yang murni bugfix tampilan (mis. `bugfix/suggest-photo-notification.patch`, lolos check, tanpa simbol donor) masih boleh dipertimbangkan terpisah, karena tidak mengubah jalur pengiriman push.

### 9.2 Tier A — hasil: 9 dari 12 diport

Sembilan patch pertama sudah menjadi Wave BM `29`–`37` (lihat §11). Tiga sisanya tidak bisa dipakai apa adanya pada 13.4.0:

| Patch | Alasan |
|---|---|
| `no-join-discuss` | Memanggil `ChatHelper.isEffectivelyInChat`; kelas `ChatHelper` tidak ada di BorneoGram 13.4.0. |
| `long-tap-mention-name` | Memanggil `ChatHelper.maybeHandleMentionLongTap`; kelas yang sama. |
| `double-tap-delay` | Hanya membuat `DOUBLE_TAP_TIMEOUT` bisa diubah; tidak ada kode yang mengisinya. Perlu setelan numerik. |

### 9.2a Tier A — daftar awal

12 patch, satu berkas masing-masing kecuali dua, tanpa simbol donor, dan **12/12 lolos stack** terhadap BorneoGram: `bugfix` tidak tercampur, hanya `feature`.

| Fitur | Patch | Baris | Efek |
|---|---|---|---|
| Kirim ke grup diskusi tanpa join | `no-join-discuss` | 16 | Bisa membalas di discussion tanpa menjadi anggota |
| Salin nama dari profil | `profile-copy-name` | 9 | Tekan lama nama → clipboard |
| Tekan lama mention | `long-tap-mention-name` | 10 | Menu mention dari nama di pesan |
| Pilih semua chat | `select-all-dialogs` | 11 | Aksi select-all pada daftar chat |
| Hashtag default ke channel ini | `hashtag-default-tab` | 2 | Tab pencarian default berubah |
| Pertahankan pencarian di pemilih peer | `keep-search-peer-select` | 4 | Filter tidak hilang saat memilih kontak |
| Jumlah anggota di join request | `join-request-member-count` | 2 | Info ukuran grup sebelum menyetujui |
| Balas dari daftar balasan | `long-press-reply-in-replies` | 6 | Tekan lama untuk membalas |
| Jeda double-tap | `double-tap-delay` | 6 | Menghindari reaction tak sengaja |
| Pratinjau stiker HQ | `hq-sticker-previews` | 5 | Kualitas pratinjau lebih baik |
| Deeplink pengguna | `user-deeplink` | 17 | Navigasi langsung dari tautan pengguna |
| Pilih pesan gagal kirim | `select-failed-messages` | 30 | Pesan gagal bisa ikut dipilih/dihapus |

Catatan: `multi-account` (17 baris) **tidak** masuk tier ini meski kecil, karena menyentuh `ConnectionsManager.cpp` dan `Defines.h` — perubahan native, bukan UI.

### 9.3 Tier B — fitur tampilan yang butuh helper preferensi (T5)

Semua sudah lolos `apply --check` tetapi menambah referensi `InuConfig`/`desu.inugram`, jadi butuh T5 lebih dulu. Ukurannya kecil (1–16 baris inti), biaya sebenarnya ada pada plumbing preferensi dan layar pengaturan.

- `show-seconds` (3), `disable-rounding` (4) — format angka/waktu.
- `default-delete-for-both` (9) — default centang hapus; wajib nonaktif.
- `hide-keyboard-on-scroll` (7), `max-chat-input-lines` (2), `hide-pinned-panel` (11).
- `confirm-internal-links` (3), `all-recent-stickers` (3), `hide-stories` (5), `hide-trending-stickers` (4), `hide-ai-features` (9).
- `download-stickers` (13), `send-mp4-as-video` (13), `seekable-gifs` (19).

### 9.4 Tier C — perubahan multi-berkas, tunda sampai dua wave stabil

- `message-menu` (201 baris, 7 berkas) — menu pesan yang bisa diurutkan/dikustomisasi.
- `forwarded-time` (31/5), `remember-all-replies` (56/4), `minimize-attach-panel` (49/3).
- `hide-bubble-tails` (53/3), `forward-options` (11/2), `custom-formatting-ui` (27/4).
- `double-tap-action` (31/2) — perluasan aksi double-tap.

### 9.5 Yang tidak disarankan untuk diambil

- **Fitur folder kosmetik Momogram** — `icon-only folder tab`, ikon folder di chat list, `select all` di dalam folder, nama "All chats" kustom. Semuanya bergantung pada infrastruktur Neko (`NekoConfig`, `FolderIconHelper`, aset `filter_*.png` di lima kerapian) yang tidak ada di BorneoGram; memportnya berarti mengimpor sistem tab Neko, bukan menyalin patch 3–80 baris. Diputuskan tidak diambil.
- `feature/plugins.patch` dan ekosistem `src/native` (QuickJS/JNI/LSPlant) — permukaan risiko terbesar.
- `wallet-private-key`, `paranoia`/hidden account, PGP — risiko keamanan dan data.
- `non-island-ui` (1320 baris, 60 berkas), `monet-theme`, `bottom-tabs` — redesign luas, bertabrakan dengan UI upstream.
- Perubahan pipeline media/camera/HDR dan patch native lain.
- `cross-account-chats`, perubahan database/schema.

### 9.6 Kandidat dari Mercurygram/Momogram (port manual, bukan apply)

Basis keduanya lebih lama (13.3.1 dan 13.2.2), jadi patch tidak bisa disalin langsung. Yang layak dikejar setelah Inugram stabil:

- **Mercurygram**: pembersih parameter tracking URL, folder lokal tanpa batas server, lompat ke pesan pertama, operator pencarian (`from:`, `before:`, `type:`), impor pak emoji dari ZIP/APK, tampilkan ID di profil, batas akun lebih dari 4 (berbasis native, perlu review), login QR dari sesi aktif.
- **Momogram**: nama chat lokal (tidak disinkronkan), cari pesan berdasarkan tipe, blokir chat dari hasil pencarian, spoiler untuk semua media di chat terpilih, salin gambar/stiker dari menu, pencarian di layar pengaturan.

Prioritas praktis: ambil pembersih tracking URL dan laporan ID profil lebih dulu karena berdampak langsung dan tidak menyentuh transport notifikasi.

## 10. Mercurygram — apa yang diambil

### 10.1 Batasan yang ditetapkan

Notifikasi tetap memakai jalur resmi client (FCM/GMS upstream). Karena itu, dari Mercurygram **tidak** diambil:

- UnifiedPush beserta distributor, `WebPushDecryptor`, gateway ([`48ba25847`](https://github.com/Mercurygram/Mercurygram/commit/48ba25847)), dan pengaturan push.
- [`8eef21a27`](https://github.com/Mercurygram/Mercurygram/commit/8eef21a27) push watchdog, [`a462ad279`](https://github.com/Mercurygram/Mercurygram/commit/a462ad279) prompt izin notifikasi, [`d62fc935f`](https://github.com/Mercurygram/Mercurygram/commit/d62fc935f) foreground push service on Oreo+.
- `TMessagesProj_PluginTor` dan toggle Tor.
- [`14bf5b2a0`](https://github.com/Mercurygram/Mercurygram/commit/14bf5b2a0) encrypted vault untuk catatan pribadi (kripto + storage baru).
- [`78d7d57e8`](https://github.com/Mercurygram/Mercurygram/commit/78d7d57e8) perbaikan IPv6 proxy (native `ConnectionSocket.cpp`, jalur koneksi).

### 10.2 Hasil uji portabilitas

**Diperbarui 4 Desember 2026.** Mercurygram sudah rebase ke Telegram 13.4.3, jadi HEAD lokal [`556510a84`](https://github.com/Mercurygram/Mercurygram/commit/556510a84) duduk di atas [`ac44f6f26`](https://github.com/Mercurygram/Mercurygram/commit/ac44f6f26) — satu rilis di belakang BorneoGram yang kini di 13.4.4 ([`7606ec2c4`](https://github.com/notfitra/BorneoGram/commit/7606ec2c4)), tetapi isi patch tetap berlaku. Pergeseran konteks besar sudah tidak ada: pengukuran lama "107 commit di atas 13.3.1, 17 lolos `apply --check`" tidak berlaku dan sengaja dihapus. Dari 18 commit sumber patch kita, isi setelah rebase identik kecuali [`82762aacd`](https://github.com/Mercurygram/Mercurygram/commit/82762aacd): dua hunk `AND uid` → `AND +uid` dibuang karena 13.4.x sudah memuatnya — patch 19 memang tidak pernah memuat hunk itu.

Akibatnya yang membatasi sekarang bukan portabilitas, melainkan pemilihan fitur dan ketersediaan helper preferensi BorneoGram.

### 10.3 Kandidat siap pakai (11 patch, sudah diuji 11/11 stack)

Berkas ada di [`patches/mercurygram/`](../../patches/mercurygram/), manifest [`waves/wave-m.txt`](../../waves/wave-m.txt). Sepuluh patch asal tetap; `mg-memory-leaks` (lihat 8.1) masuk sebagai patch kesebelas.

| Patch | Commit | Baris | Apa yang didapat |
|---|---|---|---|
| `mg-profile-id` | [`618f4f497`](https://github.com/Mercurygram/Mercurygram/commit/618f4f497) | 40 | Baris ID di profil; tekan untuk menyalin dialog ID |
| `mg-profile-photos-all` | [`1817d4a9e`](https://github.com/Mercurygram/Mercurygram/commit/1817d4a9e) | 36 | Muat semua foto profil, bukan hanya 80 pertama |
| `mg-secret-delete-for-everyone` | [`931c06a7f`](https://github.com/Mercurygram/Mercurygram/commit/931c06a7f) | 33 | Hapus-untuk-semua di secret chat benar-benar sampai ke lawan bicara |
| `mg-admin-menu-item` | [`79bf04f17`](https://github.com/Mercurygram/Mercurygram/commit/79bf04f17) | 15 | Menu "Administrators" di info grup/channel |
| `mg-inline-code-copy` | [`d4b19e0cb`](https://github.com/Mercurygram/Mercurygram/commit/d4b19e0cb) | 11 | `code` inline selalu bisa diketuk untuk disalin |
| `mg-dice-cache-fix` | [`5de7feced`](https://github.com/Mercurygram/Mercurygram/commit/5de7feced) | 9 | Cache stiker dadu: `WHERE emoji` + pembacaan lintas thread |
| `mg-hide-stories-non-contacts` | [`a97eca680`](https://github.com/Mercurygram/Mercurygram/commit/a97eca680) | 5 | Cerita dari non-kontak/non-anggota bisa disembunyikan |
| `mg-all-recent-stickers` | [`4ae755578`](https://github.com/Mercurygram/Mercurygram/commit/4ae755578) | 4 | Semua stiker terpakai tampil di picker, bukan 20 terakhir |
| `mg-geo-intent-share` | [`9843c49d7`](https://github.com/Mercurygram/Mercurygram/commit/9843c49d7) | 59 | Berbagi lokasi lewat intent `geo:` masuk sebagai venue/lokasi |
| `mg-proguard-theme-colors` | [`173ca8d46`](https://github.com/Mercurygram/Mercurygram/commit/173ca8d46) | 3 | Aturan ProGuard agar warna tema tidak rusak di build release |

Catatan pemilihan:

- `mg-profile-id` **menggantikan** `feature/id-in-profile.patch` dari Inugram yang gagal apply. Isinya mandiri (metode `mgDialogIdForProfile()` dideklarasikan di patch itu sendiri).
- `mg-all-recent-stickers` bertumpang tindih dengan `feature/all-recent-stickers` Inugram (butuh `InuConfig`). Pilih satu; versi Mercurygram lebih murah tetapi tanpa toggle.
- `mg-dice-cache-fix` adalah bugfix + perbaikan akses lintas thread, bukan fitur; tetap layak karena kecil dan terlokalisasi.
- `mg-proguard-theme-colors` menyentuh konfigurasi build, bukan kode aplikasi — pastikan konflik dengan aturan R8 BorneoGram.

### 10.4 Yang butuh port manual (bukan apply)

Ukuran di bawah adalah jumlah berkas yang disentuh commit aslinya; makin banyak, makin mahal.

| Fitur | Commit | Berkas | Catatan |
|---|---|---|---|
| Pembersih parameter tracking URL | [`be0bb65e7`](https://github.com/Mercurygram/Mercurygram/commit/be0bb65e7) | 19 | Logika inti 324 baris di `MgUrlCleaner`; perlu audit semua titik buka/salin/tempel/bagikan |
| Konfirmasi tautan Telegram | [`1454a4424`](https://github.com/Mercurygram/Mercurygram/commit/1454a4424) | 15 | Butuh preferensi + dialog; padanan Inugram ada tapi versi berbeda |
| Draft tetap di perangkat | [`ee31ae35a`](https://github.com/Mercurygram/Mercurygram/commit/ee31ae35a) | 14 | Padanan [Inugram `debloat/cloud-drafts`](https://github.com/teidesu/inugram/blob/main/patches/debloat/cloud-drafts.patch) (2 baris, butuh pref) lebih murah |
| Buka tautan di browser, bukan Instant View | [`14bb29ec2`](https://github.com/Mercurygram/Mercurygram/commit/14bb29ec2) | 14 | Perlu preferensi dan penghormatan tombol Instant View eksplisit |
| Sembunyikan promo Premium | [`8cc7236d1`](https://github.com/Mercurygram/Mercurygram/commit/8cc7236d1) | 16 | Banyak titik UI; rawan konflik dengan upstream |
| Penghitung karakter | [`276ca0acb`](https://github.com/Mercurygram/Mercurygram/commit/276ca0acb) | 15 | Kecil di UI, besar di plumbing |
| Lompat ke pesan pertama | [`f966ab757`](https://github.com/Mercurygram/Mercurygram/commit/f966ab757) | 12 | Inugram `jump-to-beginning` (9 baris) apply bersih sehingga lebih murah |
| Salin nama chat | [`0e376dc97`](https://github.com/Mercurygram/Mercurygram/commit/0e376dc97) | 2 | Inugram `profile-copy-name` sudah apply bersih; pakai yang itu |
| Mercurygram folders + sinkron Saved Messages | [`0dcde971e`](https://github.com/Mercurygram/Mercurygram/commit/0dcde971e), [`a05befc8f`](https://github.com/Mercurygram/Mercurygram/commit/a05befc8f) | 19 + 16 | Fitur besar: model folder lokal, pin, JSON sync |
| Pin lebih banyak chat | [`246923687`](https://github.com/Mercurygram/Mercurygram/commit/246923687) | 7 | Bergantung pada folder MG |
| Login QR | [`b0a2bc4bb`](https://github.com/Mercurygram/Mercurygram/commit/b0a2bc4bb) | 14 | Jalur auth; perlu uji regresi login |
| Reorder akun | [`189fc5596`](https://github.com/Mercurygram/Mercurygram/commit/189fc5596) | 14 | Menyentuh `UserConfig` dan state akun |
| Emoji sistem | [`514ae0fe1`](https://github.com/Mercurygram/Mercurygram/commit/514ae0fe1) | 16 | Renderer emoji; perlu fallback per-glyph |
| Menu Mention di toolbar | [`3e35dc12a`](https://github.com/Mercurygram/Mercurygram/commit/3e35dc12a) | 14 | Formatting UI |
| Pisah izin "Stickers & GIFs" | [`ab14b6c53`](https://github.com/Mercurygram/Mercurygram/commit/ab14b6c53) | 18 | Menyentuh hak akses chat |
| Batas akun 8 / premium | [`2bf58edb1`](https://github.com/Mercurygram/Mercurygram/commit/2bf58edb1) | 10 | Sebagian native (`ConnectionsManager.cpp`, `Defines.h`) |
| Reduce network tracking | [`ade5e7541`](https://github.com/Mercurygram/Mercurygram/commit/ade5e7541) | — | Jalur MTProto; risiko tinggi |
| Terjemahan privat & transkripsi Whisper | `—` | — | Dependency besar (whisper.cpp/model, engine eksternal) |
| Provider peta privat | [`b43ebea8d`](https://github.com/Mercurygram/Mercurygram/commit/b43ebea8d) | 15 | Tile provider + layar pengaturan |

### 10.5 Urutan yang saya sarankan

1. Wave A (Inugram, 4 patch) — build dulu.
2. Wave M (Mercurygram, 11 patch di 10.3) — kecil, tanpa preferensi, 11/11 stack.
3. T5 helper preferensi, lalu Wave B Inugram (fitur Tier A) — 12/12 stack.
4. Baru fitur manual berbiaya sedang: pembersih tracking URL, konfirmasi tautan, draft lokal.
5. Tunda: folder MG, QR login, emoji sistem, batch akun, peta, terjemahan/transkripsi.

## 11. Port manual dengan toggle di dalam app

Wave BM kini berisi **62 patch** dan **48 toggle** di layar **BorneoGram** (Settings → BorneoGram). Sepuluh ditulis dari Mercurygram, empat memakai versi Inugram yang lebih murah, satu mengadaptasi ide Momogram, sisanya infrastruktur.

| Patch | Asal | Isi | Default |
|---|---|---|---|
| `01-settings-prefs` | baru | `BorneoSettings`, delapan `BooleanSetting` | — |
| `02-settings-screen` | baru | Layar BorneoGram + baris Settings (id 40) | — |
| `03-hide-premium-promo` | [MG 8cc7236d1](https://github.com/Mercurygram/Mercurygram/commit/8cc7236d1) | Sembunyikan baris Premium/Business/Gift | aktif |
| `04-char-counter` | [MG 276ca0acb](https://github.com/Mercurygram/Mercurygram/commit/276ca0acb) | Penghitung karakter di kolom pesan | aktif |
| `05-keep-drafts-local` | [Inugram `debloat/cloud-drafts`](https://github.com/teidesu/inugram/blob/main/patches/debloat/cloud-drafts.patch) | Draft tidak diunggah ke server | mati |
| `06-open-links-in-browser` | [MG 14bb29ec2](https://github.com/Mercurygram/Mercurygram/commit/14bb29ec2) | Tautan dibuka di browser, bukan Instant View | mati |
| `07-secret-chat-accessibility` | [MG c04c0cc1a](https://github.com/Mercurygram/Mercurygram/commit/c04c0cc1a) | Secret chat terbaca accessibility service | mati |
| `08-new-chats-as-secret` | [MG 4b6d6c5f6](https://github.com/Mercurygram/Mercurygram/commit/4b6d6c5f6) | Tombol tulis memulai secret chat | mati |
| `09-confirm-internal-links` | [Inugram `feature/confirm-internal-links`](https://github.com/teidesu/inugram/blob/main/patches/feature/confirm-internal-links.patch) | Konfirmasi tautan `t.me`/`tg://` | mati |
| `10-hide-translate-bar` | [MG f5716f321](https://github.com/Mercurygram/Mercurygram/commit/f5716f321) | Bar terjemahan tidak tampil | mati |
| `11-hide-stories` | [Inugram `debloat/hide-stories`](https://github.com/teidesu/inugram/blob/main/patches/debloat/hide-stories.patch) | Bar stories dan story ring hilang | mati |
| `12-disable-motion-photos` | [Inugram `debloat/motion-photos`](https://github.com/teidesu/inugram/blob/main/patches/debloat/motion-photos.patch) | Live photo diperlakukan sebagai foto diam | mati |
| `13-disable-global-search` | [MG ef763496e](https://github.com/Mercurygram/Mercurygram/commit/ef763496e) | Pencarian hanya lokal, tanpa lookup server | mati |
| `14-disable-proximity-sensor` | [MG 5ac8a6f85](https://github.com/Mercurygram/Mercurygram/commit/5ac8a6f85) | Sensor proximity tidak didaftarkan untuk raise-to-ear | mati |
| `15-strip-tracking` | [MG be0bb65e7](https://github.com/Mercurygram/Mercurygram/commit/be0bb65e7) | Parameter tracking dibuang saat salin, tempel, buka, dan bagikan | mati |
| `16-disable-ai-features` | [MG cc89756b0](https://github.com/Mercurygram/Mercurygram/commit/cc89756b0) | Tombol AI editor disembunyikan; ringkasan AI tidak diminta | mati |
| `17-hide-iv-ai-summary` | [Momogram d79a61003](https://github.com/im030/Momogram/commit/d79a61003) | Blok "Cocoon AI Summary" di Instant View dibuang | mati |
| `18-split-sticker-permissions` | [MG ab14b6c53](https://github.com/Mercurygram/Mercurygram/commit/ab14b6c53) | Izin stiker dipisah: stiker, GIF, games, inline bot | mati |
| `19-large-account-performance` | [MG a22e41fe9](https://github.com/Mercurygram/Mercurygram/commit/a22e41fe9) | Perbaikan storage/antrean untuk akun dengan ratusan chat | tanpa toggle |
| `20-group-thousands` | [Momogram 0217a8a68](https://github.com/im030/Momogram/commit/0217a8a68) | Angka penuh dengan pemisah ribuan, bukan K/M | mati |
| `21-hide-chatlist-fab` | [Momogram d8de1e078](https://github.com/im030/Momogram/commit/d8de1e078) | Tombol tulis di chat list disembunyikan | mati |
| `22-hide-message-side-buttons` | [Momogram 582c27783](https://github.com/im030/Momogram/commit/582c27783) | Tombol samping pada media disembunyikan | mati |
| `23-share-without-caption` | [Momogram 53caa997e](https://github.com/im030/Momogram/commit/53caa997e) | Entri "Send without caption" di share sheet | mati |
| `24-ban-from-join-requests` | [Momogram 7cf482b80](https://github.com/im030/Momogram/commit/7cf482b80) | Tombol Ban di daftar join request | mati |
| `25-unlock-eight-accounts` | Inugram `multi-account`, [MG 2bf58edb1](https://github.com/Mercurygram/Mercurygram/commit/2bf58edb1) | Batas akun 8 dan gate Premium dilewati | mati |
| `26-per-account-settings` | baru | Semua switch disimpan per akun | — |
| `27-per-chat-spoiler` | Momogram [`f1618f48d`](https://github.com/im030/Momogram/commit/f1618f48d) | Aksi menu chat: media di chat ini selalu spoiler | per chat |
| `28-more-settings` | baru | Sembilan switch bagian `Chats` | — |
| `29-copy-profile-name` | Inugram `feature/profile-copy-name` | Tekan lama nama profil → salin | on |
| `30-select-all-chats` | Inugram `feature/select-all-dialogs` | "Pilih semua" di menu daftar chat | on |
| `31-hashtag-channel-tab` | Inugram `feature/hashtag-default-tab` | Pencarian hashtag langsung ke tab channel | off |
| `32-keep-peer-search` | Inugram `feature/keep-search-peer-select` | Filter bertahan saat memilih kontak | on |
| `33-join-request-member-count` | Inugram `feature/join-request-member-count` | Jumlah anggota di sheet join request | on |
| `34-reply-long-press` | Inugram `feature/long-press-reply-in-replies` | Tekan lama di daftar balasan → balas | on |
| `35-hq-sticker-previews` | Inugram `feature/hq-sticker-previews` | Pratinjau stiker kualitas penuh | on |
| `36-user-deeplink` | Inugram `feature/user-deeplink` | `tg:user` membuka profil | on |
| `37-select-failed-messages` | Inugram `feature/select-failed-messages` | Pesan gagal bisa dipilih, disimpan, dihapus | on |
| `38-more-settings` | baru | Lima switch tambahan | — |
| `39-save-to-downloads` | Momogram [`a8f2f64b0`](https://github.com/im030/Momogram/commit/a8f2f64b0) | Media disimpan ke Downloads | off |
| `40-loop-folder-swipe` | Momogram [`00c9c4652`](https://github.com/im030/Momogram/commit/00c9c4652) | Geser folder berputar di ujung | off |
| `41-switch-account-menu` | Momogram [`5f8da0a37`](https://github.com/im030/Momogram/commit/5f8da0a37) | Akun lain muncul di menu daftar chat | off |
| `42-hide-bottom-tabs` | Momogram [`9a537bd2b`](https://github.com/im030/Momogram/commit/9a537bd2b) | Tab bawah disembunyikan | off |
| `43-no-join-discuss` | Inugram `feature/no-join-discuss` + `BorneoChatHelper` | Kirim ke diskusi tanpa join | off |
| `44-settings-clicks` | perbaikan | Menyambungkan tap untuk switch 23–36 | — |
| `45-block-widgets` | Momogram [`4accddf7f`](https://github.com/im030/Momogram/commit/4accddf7f) | Pesan widget tampil sebagai blokir | off |
| `46-delete-after-send-store` | Momogram [`952f80085`](https://github.com/im030/Momogram/commit/952f80085) | Penyimpanan daftar chat hapus-setelah-kirim | per chat |
| `47-delete-after-send-wiring` | Momogram [`952f80085`](https://github.com/im030/Momogram/commit/952f80085) | Pesan dihapus setelah server menerima | per chat |
| `48-delete-after-send-menu` | Momogram [`952f80085`](https://github.com/im030/Momogram/commit/952f80085) | Aksi menu chat | per chat |
| `49-system-font` | MG [`77a5b5b37`](https://github.com/Mercurygram/Mercurygram/commit/77a5b5b37) | Font sistem perangkat | off |
| `50-no-link-previews` | MG [`c007ceff1`](https://github.com/Mercurygram/Mercurygram/commit/c007ceff1) | Tidak pernah minta pratinjau tautan | off |
| `51-chat-default-permissions` | MG [`ab14b6c53`](https://github.com/Mercurygram/Mercurygram/commit/ab14b6c53) (bagian `ChatUsersActivity`) | Izin default grup dipecah empat | ikut `18` |
| `52-long-tap-mention` | Inugram `feature/long-tap-mention-name` | Tekan lama mention membuka editor kecil | off |
| `53-show-seconds` | Inugram `feature/show-seconds` | Detik di timestamp | off |
| `54-hide-sticker-time` | Momogram `HideTimeForSticker` | Jam di stiker disembunyikan | off |
| `55-hide-news-tab` | baru (fitur resmi 13.4) | Tab News disembunyikan | off |
| `56-force-news-tab` | baru | Tab News dipaksa tampil tanpa dukungan server | off |
| `57-hide-phone-number` | Momogram `HidePhone` | Baris nomor telepon hilang dari profil | off |
| `58-hide-profile-rating` | Momogram `HideProfileRating` | Rating bintang di profil disembunyikan | off |
| `59-no-profile-blur` | Momogram `EnableAvatarBlur` | Latar blur di belakang foto profil mati | off |
| `60-hide-account-phone` | Momogram `HidePhone` (bagian Settings) | Nomor akun di header Settings ikut hilang | ikut `57` |
| `61-per-account-theme` | baru (ide TGX) | Tema disimpan per akun, diterapkan saat start dan saat ganti akun | off |
| `62-per-account-wallpaper` | baru (ide TGX `wallpaper_<accountId>`) | Wallpaper disimpan per akun, dimuat ulang saat ganti akun | ikut `61` |

Dua fitur unggulan BorneoGram aktif secara bawaan; semua yang mengubah privasi atau perilaku tautan bersifat opt-in agar instalasi baru tetap seperti upstream sampai pengguna membuka layar itu.

### 11.1 Semantik penting

- **Draft lokal**: melewati `messages.saveDraft`; draft berhenti tersinkron antar perangkat. Chat terenkripsi memang sudah dikecualikan upstream.
- **Konfirmasi tautan**: `shouldShowUrlInAlert` mengembalikan true untuk URL internal, dan `showOpenUrlAlert` tidak lagi men-shortcut URL internal saat switch aktif.
- **Buka di browser**: tiga titik masuk chat mengirim `tryTelegraph=false`; tombol Instant View eksplisit pada preview tetap berfungsi.
- **Secret chat baru**: hanya `openWriteContacts` yang diubah; chat lama dan jalur lain tidak terpengaruh.
- **Screen reader**: gate `currentEncryptedChat != null` diganti helper `hideMessagesFromAccessibility()`, plus hook `onResume` agar perubahan saat chat di back stack ikut berlaku. Saat aktif, semua accessibility service — bukan hanya screen reader — bisa membaca teks terdekripsi.
- **Bar terjemahan**: per-chat Hide tetap menang; bar kembali saat chat sedang diterjemahkan agar "Show original" terjangkau. Lokal saja, tidak ada yang dikirim ke server.

### 11.2 Verifikasi

- `apply --check` kesepuluh patch berurutan: lolos.
- Wave BM: `64/64 stacked, 0 conflict, 0 external refs`; tiga puluh patch di antaranya hanya bisa diperiksa berurutan (gagal `apply --check` pada tree bersih dan hanya tertumpuk di atas patch sebelumnya).
- Ketiga wave (4 + 11 + 64 = 79 patch): `79/79 stacked, 0 conflict` pada 13.5.0; versi 13.4.4 adalah `77/77`, dan patch `12` kini khusus 13.4.4 karena `isDocument()` di sana memakai `getDocumentFast()`.
- Isi hasil terapan diperiksa di scratch: draft 1, open-links 4, accessibility 4 + helper, translate 2 + metode controller, secret compose 1, internal links 2 berkas, stories 3, motion photos 4, global search 1, proximity 1, URL cleaner 5 titik + kelas 323 baris, tombol AI 3 + cabang ringkasan 3, ringkasan Instant View 1, 15 baris centang, 15 setting.
- **Kompilasi belum dijalankan**; tidak ada JDK/Gradle/SDK. Uji perangkat masih perlu untuk sinkronisasi draft dua perangkat, TalkBack pada secret chat, dan perilaku bar terjemahan.

### 11.3 Cakupan: per akun

Patch `26` memindahkan penyimpanan switch dari `mainconfig` ke preferensi akun (`userconfing` untuk akun 0, `userconfigN` untuk akun lain) lewat kelas `BorneoSetting`:

- `get()` dan `toggle()` memakai `UserConfig.selectedAccount`, sehingga layar BorneoGram mengedit akun yang sedang aktif.
- Controller latar meneruskan akunnya sendiri: `MediaDataController` (draft), `TranslateController` (ringkasan, termasuk `messageObject.currentAccount` pada metode statis), dan `SendMessagesHelper` (izin stiker).
- Tidak ada migrasi nilai lama: instalasi baru mulai dari default tiap akun.

### 11.4 Yang belum diport dan alasannya

- **Tab All Chats** ([MG f6060dba9](https://github.com/Mercurygram/Mercurygram/commit/f6060dba9)) — dicoba lalu dihentikan: 13.4.0 tidak punya `FilterTabsView.showAllChatsTab` maupun `selectTabWithStableId`, dan cabang tanpa folder mereset `viewPages[0].selectedType` ke `filterTabsView.getDefaultTabId()` yang mengandaikan tab default ada. Menyembunyikannya harus mengubah paging folder, id tab, dan fallback itu sekaligus, lalu diverifikasi di perangkat.
- **Folder awal saat buka app** ([MG 9d284c46f](https://github.com/Mercurygram/Mercurygram/commit/9d284c46f)) — juga dibangun di tab bar pra-13.4; butuh lookup stable id, penyimpanan id folder, dan hook peluncuran.
- **Font sistem** ([MG 77a5b5b37](https://github.com/Mercurygram/Mercurygram/commit/77a5b5b37)) — butuh `MgSystemFont`, pemetaan asset path ke typeface sistem.
- **Matikan link preview** ([MG c007ceff1](https://github.com/Mercurygram/Mercurygram/commit/c007ceff1)) — enam berkas di jalur kirim.
- **Layar izin default** — `ChatUsersActivity` masih memakai toggle gabungan "Stickers & GIFs"; baru editor hak akses per-pengguna yang dipisah. Memisahkan layar default adalah increment berikutnya.
- **Emoji sistem** ([MG 514ae0fe1](https://github.com/Mercurygram/Mercurygram/commit/514ae0fe1)) — 222 baris di pipeline emoji, terpisah dari toggle.

## 12. Momogram — hasil pemeriksaan

Basis Momogram **13.2.2** dengan struktur fork sendiri (`moe.hx030.momogram`, `MomoConfig`). Dari 246 commit `feat:` di repo itu, **hanya 2 yang lolos `apply --check`** terhadap BorneoGram: [`762d12171`](https://github.com/im030/Momogram/commit/762d12171) (sembunyikan tombol samping ringkasan, 2 baris) dan [`7cf482b80`](https://github.com/im030/Momogram/commit/7cf482b80) (tombol ban di daftar join request, 67 baris).

Artinya Momogram adalah donor **ide**, bukan donor patch. Yang sudah diambil dan ditulis ulang:

| Fitur | Commit | Berkas inti | Status |
|---|---|---|---|
| Sembunyikan blok "Cocoon AI Summary" di Instant View | [`d79a61003`](https://github.com/im030/Momogram/commit/d79a61003) | 1 | jadi, patch 17 |
| Angka penuh dengan pemisah ribuan | [`0217a8a68`](https://github.com/im030/Momogram/commit/0217a8a68) | 1 | jadi, patch 20 |
| Sembunyikan tombol tulis chat list | [`d8de1e078`](https://github.com/im030/Momogram/commit/d8de1e078) | 1 | jadi, patch 21 |
| Sembunyikan tombol samping media | [`582c27783`](https://github.com/im030/Momogram/commit/582c27783) | 1 | jadi, patch 22 |

Sudah diambil: [`53caa997e`](https://github.com/im030/Momogram/commit/53caa997e) (patch 23), [`7cf482b80`](https://github.com/im030/Momogram/commit/7cf482b80) (patch 24), dan [`f1618f48d`](https://github.com/im030/Momogram/commit/f1618f48d) (patch 27).

Kandidat berikutnya, diurutkan biaya (berkas inti `org/telegram`):

- **1 berkas** — [`53caa997e`](https://github.com/im030/Momogram/commit/53caa997e) buang caption dari share alert (25 baris); [`880cdd022`](https://github.com/im030/Momogram/commit/880cdd022) sembunyikan tombol AI editor (sudah tercakup patch 16).
- **2 berkas** — [`00c9c4652`](https://github.com/im030/Momogram/commit/00c9c4652) geser folder berulang (13); [`5f8da0a37`](https://github.com/im030/Momogram/commit/5f8da0a37) pindah akun dari menu chat list (51); [`9a537bd2b`](https://github.com/im030/Momogram/commit/9a537bd2b) sembunyikan tab bawah + menu (72); [`7cf482b80`](https://github.com/im030/Momogram/commit/7cf482b80) tombol ban di join request (67, **apply bersih**); [`a8f2f64b0`](https://github.com/im030/Momogram/commit/a8f2f64b0) selalu simpan ke Downloads (74).
- **3+ berkas** — [`952f80085`](https://github.com/im030/Momogram/commit/952f80085) hapus setelah kirim (78); [`ce772e7b2`](https://github.com/im030/Momogram/commit/ce772e7b2) auto-ban dari join message (213); [`4accddf7f`](https://github.com/im030/Momogram/commit/4accddf7f) blokir pesan widget (71); [`ecbf2814a`](https://github.com/im030/Momogram/commit/ecbf2814a) salin file ref (188).

Yang **tidak** layak diport: [`38dd53010`](https://github.com/im030/Momogram/commit/38dd53010) backup secret chat, [`c1d41501b`](https://github.com/im030/Momogram/commit/c1d41501b) terjemahan sebelum kirim (313 baris, 16 string), [`b4ca2327f`](https://github.com/im030/Momogram/commit/b4ca2327f) gaya forum kustom, [`908f692a2`](https://github.com/im030/Momogram/commit/908f692a2) batasi izin inline (sudah dicakup patch 18).

Catatan: semua kandidat di atas perlu penulisan ulang terhadap 13.4.0 seperti patch 17 dan 20–22; tidak ada yang bisa disalin. [`7cf482b80`](https://github.com/im030/Momogram/commit/7cf482b80) kebetulan lolos `apply --check`, tetapi tetap harus dibaca sebelum dipakai karena perbedaan `ChatUsersActivity` 13.2.2 → 13.4.0.