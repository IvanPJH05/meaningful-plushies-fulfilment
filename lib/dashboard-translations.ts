// Interface copy only. Order/customer records are never translated.
// Tuple order: Bahasa Melayu, Bahasa Indonesia.
export const dashboardTranslations: Readonly<Record<string, readonly [string, string]>> = {
  "Speaker recording": ["Rakaman pembesar suara","Rekaman speaker"],
  "Batches & history": ["Kelompok & sejarah","Batch & riwayat"],
  "All batches": ["Semua kelompok","Semua batch"],
  "Speaker archive": ["Arkib rakaman","Arsip rekaman"],
  "All orders packed. This batch is now in the speaker archive.": ["Semua pesanan sudah dibungkus. Kelompok ini kini dalam arkib rakaman.","Semua pesanan sudah dikemas. Batch ini masuk arsip rekaman."],
  "This batch has changed. The list has been updated.": ["Kelompok berubah. Senarai dikemas kini.","Batch berubah. Daftar telah diperbarui."],
  "Could not refresh packing status. Try again.": ["Status pembungkusan gagal dikemas kini. Cuba lagi.","Status pengemasan gagal diperbarui. Coba lagi."],
  "All orders in these batches are packed. Open one to replay a recording.": ["Semua pesanan ini sudah dibungkus. Buka kelompok untuk dengar semula.","Semua pesanan sudah dikemas. Buka batch untuk memutar ulang."],
  "When every order is packed, the batch moves to Batches & history → Speaker archive.": ["Selepas semua pesanan dibungkus, kelompok berpindah ke Kelompok & sejarah → Arkib rakaman.","Setelah semua pesanan dikemas, batch masuk ke Batch & riwayat → Arsip rekaman."],
  "No archived recordings yet.": ["Belum ada rakaman dalam arkib.","Belum ada arsip rekaman."],
  "No batches waiting for packing.": ["Tiada kelompok menunggu pembungkusan.","Tidak ada batch yang menunggu pengemasan."],
  "packed": ["dibungkus","dikemas"],
  "Packed orders": ["Pesanan dibungkus","Pesanan dikemas"],
  "Open batch": ["Buka kelompok","Buka batch"],
  "Recorded or packed": ["Dirakam atau dibungkus","Direkam atau dikemas"],
  "Choose order": ["Pilih pesanan","Pilih pesanan"],
  "Close list": ["Tutup senarai","Tutup daftar"],
  "Replay": ["Dengar semula","Putar ulang"],
  "Recorded": ["Dirakam","Direkam"],
  "All speakers checked": ["Semua pembesar suara telah disemak","Semua speaker sudah diperiksa"],
  "This batch stays here until all orders are packed.": ["Kelompok ini kekal di sini sehingga semua pesanan dibungkus.","Batch ini tetap di sini sampai semua pesanan dikemas."],
  "Recording progress is saved on this device. Packing status updates automatically.": ["Kemajuan rakaman disimpan pada peranti ini. Status pembungkusan dikemas kini secara automatik.","Progres rekaman disimpan di perangkat ini. Status pengemasan diperbarui otomatis."],
  "Check this order": ["Semak pesanan ini","Periksa pesanan ini"],
  "HOLD": ["TEKAN & TAHAN","TEKAN & TAHAN"],
  "RELEASE": ["LEPAS","LEPAS"],
  "Play it back": ["Dengar semula","Putar ulang"],
  "Playing voice": ["Memainkan suara","Memutar suara"],
  "Review recording": ["Semak rakaman","Periksa rekaman"],
  "Get the speaker ready": ["Sediakan pembesar suara","Siapkan speaker"],
  "Wait for HOLD.": ["Tunggu TEKAN & TAHAN.","Tunggu TEKAN & TAHAN."],
  "Keep holding the speaker button, even during pauses.": ["Terus tekan butang walaupun suara berhenti seketika.","Tetap tahan tombol, meski ada jeda."],
  "Let go of the speaker button now.": ["Lepaskan butang sekarang.","Lepaskan tombol sekarang."],
  "Press play on the plushie speaker. Did you hear the whole message?": ["Tekan butang main pada pembesar suara patung. Ada dengar seluruh mesej?","Tekan putar pada speaker boneka. Apakah seluruh pesan terdengar?"],
  "Listen on this computer.": ["Dengar pada komputer ini.","Dengarkan di komputer ini."],
  "Play the voice on this computer.": ["Mainkan suara pada komputer ini.","Putar suara di komputer ini."],
  "Place the plushie speaker next to the computer speaker. Press its record button when you see HOLD.": ["Letak pembesar suara patung di sebelah pembesar suara komputer. Tekan butang rakam apabila tertera TEKAN & TAHAN.","Letakkan speaker boneka di sebelah speaker komputer. Tekan tombol rekam saat muncul TEKAN & TAHAN."],
  "Speech is unclear. Listen to the full clip before confirming.": ["Suara kurang jelas. Dengar keseluruhan rakaman sebelum mengesahkan.","Suara kurang jelas. Dengarkan seluruh rekaman sebelum mengonfirmasi."],
  "Leave for review": ["Simpan untuk semakan","Tinjau nanti"],
  "Sounds good · Start": ["Suara jelas · Mula","Suara jelas · Mulai"],
  "Sounds good · Finish": ["Suara jelas · Selesai","Suara jelas · Selesai"],
  "Record again": ["Rakam semula","Rekam ulang"],
  "Play recording": ["Main rakaman","Putar rekaman"],
  "Start countdown": ["Mula kira detik","Mulai hitung mundur"],
  "Preparing voice…": ["Menyediakan suara…","Menyiapkan suara…"],
  "Sound settings": ["Tetapan bunyi","Pengaturan suara"],
  "Volume only": ["Kelantangan sahaja","Volume saja"],
  "Gentle": ["Lembut","Lembut"],
  "Voice focus": ["Fokus suara","Fokus suara"],
  "Keep full recording": ["Kekalkan rakaman penuh","Gunakan rekaman lengkap"],
  "Listen first": ["Dengar dahulu","Dengarkan dahulu"],
  "Could not prepare the voice. Check the recording on this order.": ["Suara tidak dapat disediakan. Semak rakaman pesanan ini.","Suara tidak dapat disiapkan. Periksa rekaman pesanan ini."],
  "Download NFC Helper": ["Muat turun NFC Helper", "Unduh NFC Helper"],
  "New computer? Download the ZIP, extract all files, then run install-windows-nfc-protocol.bat once.": ["Komputer baharu? Muat turun ZIP, ekstrak semua fail, kemudian jalankan install-windows-nfc-protocol.bat sekali.", "Komputer baru? Unduh ZIP, ekstrak semua file, lalu jalankan install-windows-nfc-protocol.bat sekali."],
  "COD shipping details": ["Butiran penghantaran COD", "Detail pengiriman COD"],
  "Copy the name, phone number and full address into your courier form. Set the COD amount separately.": ["Salin nama, nombor telefon dan alamat penuh ke borang kurier. Tetapkan jumlah COD secara berasingan.", "Salin nama, nomor telepon dan alamat lengkap ke formulir kurir. Atur jumlah COD secara terpisah."],
  "Set COD to": ["Tetapkan COD kepada", "Atur COD menjadi"],
  "Amount unavailable": ["Jumlah tidak tersedia", "Jumlah tidak tersedia"],
  "Recorded outstanding balance": ["Baki tertunggak yang direkodkan", "Sisa tagihan yang tercatat"],
  "Recorded order total": ["Jumlah pesanan yang direkodkan", "Total pesanan yang tercatat"],
  "Customer details are incomplete. Open the order to check before creating a label.": ["Butiran pelanggan tidak lengkap. Buka pesanan untuk semakan sebelum membuat label.", "Detail pelanggan belum lengkap. Buka pesanan untuk diperiksa sebelum membuat label."],
  "Copy shipping details": ["Salin butiran penghantaran", "Salin detail pengiriman"],
  "Select the text above and copy it manually.": ["Pilih teks di atas dan salin secara manual.", "Pilih teks di atas dan salin secara manual."],

  "Voice not uploaded": ["Suara belum dimuat naik", "Suara belum diunggah"],
  "No audio uploaded — next step": ["Tiada audio dimuat naik — langkah seterusnya", "Tidak ada audio diunggah — langkah berikutnya"],
  "No voice files uploaded for this batch.": ["Tiada fail suara dimuat naik untuk kelompok ini.", "Tidak ada file suara diunggah untuk batch ini."],
  "Meaningful Plush Charms do not need envelopes.": ["Meaningful Plush Charms tidak memerlukan sampul.", "Meaningful Plush Charms tidak memerlukan amplop."],
  "MARKETING": ["PEMASARAN", "PEMASARAN"],
  "Customer UGC": ["UGC Pelanggan", "UGC Pelanggan"],
  "Thank real customers for their content with one free product and free shipping.": ["Hargai kandungan pelanggan dengan satu produk percuma dan penghantaran percuma.", "Hargai konten pelanggan dengan satu produk gratis dan pengiriman gratis."],
  "customer offers": ["tawaran pelanggan", "penawaran pelanggan"],
  "1 free product": ["1 produk percuma", "1 produk gratis"],
  "Any product": ["Mana-mana produk", "Produk apa saja"],
  "Single-use code": ["Kod sekali guna", "Kode sekali pakai"],
  "Create customer UGC offer": ["Cipta tawaran UGC pelanggan", "Buat penawaran UGC pelanggan"],
  "Original order number": ["Nombor pesanan asal", "Nomor pesanan awal"],
  "Customer profile link": ["Pautan profil pelanggan", "Tautan profil pelanggan"],
  "Discount code (optional)": ["Kod diskaun (pilihan)", "Kode diskon (opsional)"],
  "Generate automatically": ["Jana secara automatik", "Buat secara otomatis"],
  "Codes use the UGC- prefix.": ["Kod menggunakan awalan UGC-.", "Kode menggunakan awalan UGC-."],
  "Create free product + shipping code": ["Cipta kod produk + penghantaran percuma", "Buat kode produk + pengiriman gratis"],
  "Customer UGC offers": ["Tawaran UGC pelanggan", "Penawaran UGC pelanggan"],
  "Search UGC offers": ["Cari tawaran UGC", "Cari penawaran UGC"],
  "Search customer, code or order...": ["Cari pelanggan, kod atau pesanan...", "Cari pelanggan, kode atau pesanan..."],
  "Code / claim link": ["Kod / pautan tuntutan", "Kode / tautan klaim"],
  "Original order": ["Pesanan asal", "Pesanan awal"],
  "Code creation pending": ["Menunggu penciptaan kod", "Menunggu pembuatan kode"],
  "Ready to claim": ["Sedia untuk dituntut", "Siap diklaim"],
  "Open claim link": ["Buka pautan tuntutan", "Buka tautan klaim"],
  "Waiting for claim": ["Menunggu tuntutan", "Menunggu klaim"],
  "Retry code creation": ["Cuba cipta kod semula", "Coba buat kode lagi"],
  "Disable code": ["Nyahaktifkan kod", "Nonaktifkan kode"],
  "No customer UGC offers yet.": ["Belum ada tawaran UGC pelanggan.", "Belum ada penawaran UGC pelanggan."],
  "Loading UGC records...": ["Memuatkan rekod UGC...", "Memuat catatan UGC..."],
  "Saving UGC offer...": ["Menyimpan tawaran UGC...", "Menyimpan penawaran UGC..."],
  "UGC update finished": ["Kemas kini UGC selesai", "Pembaruan UGC selesai"],
  "UGC entry saved. Retry code creation below.": ["Rekod UGC disimpan. Cuba cipta kod semula di bawah.", "Catatan UGC disimpan. Coba buat kode lagi di bawah."],
  "UGC code created: one free product and free shipping.": ["Kod UGC dicipta: satu produk percuma dan penghantaran percuma.", "Kode UGC dibuat: satu produk gratis dan pengiriman gratis."],
  "Disable this UGC code? The customer will no longer be able to use it.": ["Nyahaktifkan kod UGC ini? Pelanggan tidak lagi boleh menggunakannya.", "Nonaktifkan kode UGC ini? Pelanggan tidak dapat menggunakannya lagi."],
  "UGC code disabled.": ["Kod UGC dinyahaktifkan.", "Kode UGC dinonaktifkan."],
  "UGC record saved.": ["Rekod UGC disimpan.", "Catatan UGC disimpan."],
  "UGC code creation finished.": ["Penciptaan kod UGC selesai.", "Pembuatan kode UGC selesai."],
  "Here is your UGC thank-you gift: one free product of your choice, with free shipping.": ["Ini hadiah penghargaan UGC anda: satu produk pilihan anda secara percuma, dengan penghantaran percuma.", "Ini hadiah terima kasih UGC Anda: satu produk pilihan Anda secara gratis, dengan pengiriman gratis."],
  "Valid for one use. Add one product to your cart before checkout.": ["Sah untuk sekali guna. Tambah satu produk ke troli sebelum pembayaran.", "Berlaku sekali pakai. Tambahkan satu produk ke keranjang sebelum pembayaran."],
  "UGC message copied.": ["Mesej UGC disalin.", "Pesan UGC disalin."],
  "Could not copy. Select and copy the claim link below.": ["Tidak dapat menyalin. Pilih dan salin pautan tuntutan di bawah.", "Tidak dapat menyalin. Pilih dan salin tautan klaim di bawah."],
  "Document preparation finished": ["Penyediaan dokumen selesai", "Persiapan dokumen selesai"],
  "Shipping label import finished": ["Import label penghantaran selesai", "Impor label pengiriman selesai"],
  "Order refresh finished": ["Kemas kini pesanan selesai", "Pembaruan pesanan selesai"],
  "TikTok export finished": ["Eksport TikTok selesai", "Ekspor TikTok selesai"],
  "NFC writing finished": ["Penulisan NFC selesai", "Penulisan NFC selesai"],
  "NFC unlock finished": ["Proses buka kunci NFC selesai", "Proses buka kunci NFC selesai"],
  "NFC helper check complete": ["Semakan pembantu NFC selesai", "Pemeriksaan pembantu NFC selesai"],
  "Accounting update finished": ["Kemas kini perakaunan selesai", "Pembaruan akuntansi selesai"],
  "Plush charm link preparation finished": ["Penyediaan pautan plush charm selesai", "Persiapan tautan plush charm selesai"],
  "More orders loaded": ["Pesanan tambahan dimuatkan", "Pesanan tambahan dimuat"],
  "Workspace data loaded": ["Data ruang kerja dimuatkan", "Data ruang kerja dimuat"],
  "Orders loaded": ["Pesanan dimuatkan", "Pesanan dimuat"],
  "Batch data loaded": ["Data kelompok dimuatkan", "Data batch dimuat"],
  "Workspace opened": ["Ruang kerja dibuka", "Ruang kerja dibuka"],

  "Loading complete": ["Selesai dimuatkan", "Selesai memuat"],
  "Influencer orders only": ["Pesanan influencer sahaja", "Hanya pesanan influencer"],
  "Search order, customer, phone, tracking or influencer code...": ["Cari pesanan, pelanggan, telefon, penjejakan atau kod influencer...", "Cari pesanan, pelanggan, telepon, pelacakan atau kode influencer..."],
  "Active batches": ["Kelompok aktif", "Batch aktif"],
  "Batch history": ["Sejarah kelompok", "Riwayat batch"],
  "Completed batches are available in History.": ["Kelompok selesai tersedia dalam Sejarah.", "Batch selesai tersedia di Riwayat."],
  "Loading batch history...": ["Memuatkan sejarah kelompok...", "Memuat riwayat batch..."],
  "Choose a batch to see its action timestamps.": ["Pilih kelompok untuk melihat masa setiap tindakan.", "Pilih batch untuk melihat waktu setiap tindakan."],
  "No batches yet.": ["Belum ada kelompok.", "Belum ada batch."],
  "Timestamps use this computer's local time.": ["Masa mengikut waktu tempatan komputer ini.", "Waktu mengikuti waktu lokal komputer ini."],
  "For older batches, only previously recorded timestamps are available.": ["Untuk kelompok lama, hanya masa yang pernah direkodkan tersedia.", "Untuk batch lama, hanya waktu yang telah dicatat yang tersedia."],
  "Load older batches": ["Muat kelompok terdahulu", "Muat batch sebelumnya"],
  "Load older actions": ["Muat tindakan terdahulu", "Muat tindakan sebelumnya"],
  "Batch created": ["Kelompok dicipta", "Batch dibuat"],
  "Orders added": ["Pesanan ditambah", "Pesanan ditambahkan"],
  "Shipping labels paired": ["Label penghantaran dipadankan", "Label pengiriman dipasangkan"],
  "Envelope names saved": ["Nama sampul disimpan", "Nama amplop disimpan"],
  "NFC card written": ["Kad NFC ditulis", "Kartu NFC ditulis"],
  "Batch completed": ["Kelompok selesai", "Batch selesai"],
  "Packing slips generated": ["Slip pembungkusan dijana", "Slip pengepakan dibuat"],
  "Envelopes generated": ["Sampul dijana", "Amplop dibuat"],
  "Audio ZIP download started": ["Muat turun ZIP audio bermula", "Unduhan ZIP audio dimulai"],
  "Staff member not recorded": ["Kakitangan tidak direkodkan", "Staf tidak dicatat"],
  "Completed": ["Selesai", "Selesai"],
  "Generating packing slips and shipping labels...": ["Menjana slip pembungkusan dan label penghantaran...", "Membuat slip pengepakan dan label pengiriman..."],
  "Generating envelopes...": ["Menjana sampul surat...", "Membuat amplop..."],
  "Importing shipping labels...": ["Mengimport label penghantaran...", "Mengimpor label pengiriman..."],
  "Refreshing orders...": ["Memuat semula pesanan...", "Memuat ulang pesanan..."],
  "Waiting for NFC reader...": ["Menunggu pembaca NFC...", "Menunggu pembaca NFC..."],
  "Connecting to NFC helper...": ["Menyambung ke pembantu NFC...", "Menghubungkan ke pembantu NFC..."],
  "Processing batch action": ["Memproses tindakan kelompok", "Memproses tindakan batch"],
  "Audio ZIP ready — download at the audio step.": ["ZIP audio sedia — muat turun pada langkah audio.", "ZIP audio siap — unduh pada tahap audio."],
  "Retry audio preparation": ["Cuba sediakan audio semula", "Coba siapkan audio lagi"],
  "Building audio ZIP": ["Membina ZIP audio", "Membuat ZIP audio"],
  "Preparing audio in the background": ["Menyediakan audio di latar belakang", "Menyiapkan audio di latar belakang"],
  "Keep this workspace open while audio is prepared. Other batch steps remain available.": ["Biarkan ruang kerja ini terbuka semasa audio disediakan. Langkah kelompok lain masih boleh digunakan.", "Biarkan ruang kerja ini terbuka saat audio disiapkan. Tahap batch lainnya tetap tersedia."],
  "Approx. time remaining": ["Anggaran masa berbaki", "Perkiraan waktu tersisa"],
  "Taking longer than estimated — still working.": ["Mengambil masa lebih lama daripada anggaran — masih diproses.", "Lebih lama dari perkiraan — masih diproses."],
  "Estimated progress": ["Anggaran kemajuan", "Perkiraan progres"],
  "min": ["min", "menit"],
  "sec": ["saat", "detik"],
  "Drop shipping-label PDFs here": ["Lepaskan PDF label penghantaran di sini", "Letakkan PDF label pengiriman di sini"],
  "Add PDFs from different couriers together or upload more later. Existing pairs are kept.": ["Tambah PDF daripada kurier berbeza bersama-sama atau muat naik lagi kemudian. Padanan sedia ada dikekalkan.", "Tambahkan PDF dari kurir berbeda sekaligus atau unggah lagi nanti. Pasangan yang ada tetap disimpan."],
  "Choose PDFs": ["Pilih PDF", "Pilih PDF"],
  "Uploading PDF": ["Memuat naik PDF", "Mengunggah PDF"],
  "Choose PDF files only.": ["Pilih fail PDF sahaja.", "Pilih file PDF saja."],
  "PDF upload results": ["Keputusan muat naik PDF", "Hasil unggahan PDF"],
  "shipping labels paired": ["label penghantaran dipadankan", "label pengiriman dipasangkan"],
  "Still need pairing": ["Masih perlu dipadankan", "Masih perlu dipasangkan"],
  "Shipping label paired": ["Label penghantaran dipadankan", "Label pengiriman dipasangkan"],
  "No shipping label required": ["Label penghantaran tidak diperlukan", "Label pengiriman tidak diperlukan"],
  "Matching orders already have labels.": ["Pesanan yang sepadan sudah mempunyai label.", "Pesanan yang cocok sudah memiliki label."],
  "Notifications": ["Pemberitahuan", "Notifikasi"],
  "No notifications": ["Tiada pemberitahuan", "Tidak ada notifikasi"],
  "Download one ZIP containing MP3 audio for this batch. Audio and video messages are converted on the first download; later downloads reuse the saved MP3 copies.": ["Muat turun satu ZIP yang mengandungi audio MP3 untuk kelompok ini. Mesej audio dan video ditukar pada muat turun pertama; muat turun seterusnya menggunakan salinan MP3 yang disimpan.", "Unduh satu ZIP berisi audio MP3 untuk batch ini. Pesan audio dan video dikonversi pada unduhan pertama; unduhan berikutnya menggunakan salinan MP3 yang disimpan."],
  "Layout settings": ["Tetapan susun atur", "Pengaturan tata letak"],
  "Table layout": ["Susun atur jadual", "Tata letak tabel"],
  "Width": ["Lebar", "Lebar"],
  "Move up": ["Alih ke atas", "Pindahkan ke atas"],
  "Move down": ["Alih ke bawah", "Pindahkan ke bawah"],
  "Reset layout": ["Tetapkan semula susun atur", "Atur ulang tata letak"],
  "Certificate": ["Sijil", "Akta"],
  "Choose columns, their order and width. Saved on this browser. Orders stay on one line.": ["Pilih lajur, susunan dan lebarnya. Disimpan dalam pelayar ini. Setiap pesanan kekal satu baris.", "Pilih kolom, urutan dan lebarnya. Disimpan di browser ini. Setiap pesanan tetap satu baris."],
  "Configure Orders and Fulfilment columns separately. Saved on this browser.": ["Tetapkan lajur Pesanan dan Pemenuhan secara berasingan. Disimpan dalam pelayar ini.", "Atur kolom Pesanan dan Pemenuhan secara terpisah. Disimpan di browser ini."],
  "Click to select. Double-click to view.": ["Klik untuk memilih. Klik dua kali untuk melihat.", "Klik untuk memilih. Klik dua kali untuk melihat."],
  "Birth certificate details": ["Butiran sijil kelahiran", "Detail akta kelahiran"],
  "Certificate code": ["Kod sijil", "Kode akta"],
  "Birth date": ["Tarikh lahir", "Tanggal lahir"],
  "Birth certificate synced": ["Sijil kelahiran disegerakkan", "Akta kelahiran tersinkron"],
  "Birth certificate update queued": ["Kemas kini sijil kelahiran dalam giliran", "Pembaruan akta kelahiran dalam antrean"],
  "Birth certificate update needs attention; retrying automatically": ["Kemas kini sijil memerlukan perhatian; mencuba semula secara automatik", "Pembaruan akta perlu diperiksa; mencoba lagi secara otomatis"],
  "No birth certificate linked": ["Tiada sijil kelahiran dipautkan", "Belum ada akta kelahiran tertaut"],
  "Certificate will sync after you edit its details": ["Sijil akan disegerakkan selepas butirannya disunting", "Akta akan disinkronkan setelah detailnya diedit"],
  "Checking certificate sync...": ["Menyemak penyegerakan sijil...", "Memeriksa sinkronisasi akta..."],
  "Could not check certificate sync.": ["Tidak dapat menyemak penyegerakan sijil.", "Tidak dapat memeriksa sinkronisasi akta."],
  "Save changes to update the linked birth certificate automatically.": ["Simpan perubahan untuk mengemas kini sijil kelahiran yang dipautkan secara automatik.", "Simpan perubahan untuk memperbarui akta kelahiran tertaut secara otomatis."],
  "Sync certificates": ["Segerakkan sijil", "Sinkronkan akta"],
  "Certificates are created automatically when customisation details are complete. Select orders below to retry a sync.": ["Sijil dicipta secara automatik apabila butiran penyesuaian lengkap. Pilih pesanan di bawah untuk mencuba penyegerakan semula.", "Akta dibuat secara otomatis saat detail kustomisasi lengkap. Pilih pesanan di bawah untuk mencoba sinkronisasi lagi."],
  "Batch Fulfilment": ["Pemenuhan Mengikut Kelompok", "Pemenuhan per Batch"],
  "Audio ZIP download started.": ["Muat turun ZIP audio bermula.", "Unduhan ZIP audio dimulai."],
  "Select up to 200 New Order or Uploading Audio orders.": ["Pilih sehingga 200 pesanan Baharu atau Memuat Naik Audio.", "Pilih hingga 200 pesanan Baru atau Mengunggah Audio."],
  "Batch": ["Kelompok", "Batch"],
  "Move to Batch Fulfilment": ["Pindah ke Pemenuhan Kelompok", "Pindahkan ke Pemenuhan Batch"],
  "orders selected": ["pesanan dipilih", "pesanan dipilih"],
  "New orders will move to Uploading Audio.": ["Pesanan baharu akan beralih ke Memuat Naik Audio.", "Pesanan baru akan berpindah ke Mengunggah Audio."],
  "Choose batch": ["Pilih kelompok", "Pilih batch"],
  "Choose a batch": ["Pilih satu kelompok", "Pilih sebuah batch"],
  "Create a new batch": ["Cipta kelompok baharu", "Buat batch baru"],
  "Move to batch": ["Pindah ke kelompok", "Pindahkan ke batch"],
  "No batch selected": ["Tiada kelompok dipilih", "Belum ada batch yang dipilih"],
  "Select orders in Fulfilment, then choose Move to Batch Fulfilment.": ["Pilih pesanan dalam Pemenuhan, kemudian pilih Pindah ke Pemenuhan Kelompok.", "Pilih pesanan di Pemenuhan, lalu pilih Pindahkan ke Pemenuhan Batch."],
  "Loading batch...": ["Memuatkan kelompok...", "Memuat batch..."],
  "Upload shipping labels": ["Muat naik label penghantaran", "Unggah label pengiriman"],
  "Packing slips + shipping labels": ["Slip pembungkusan + label penghantaran", "Slip pengemasan + label pengiriman"],
  "Generate envelopes": ["Jana sampul surat", "Buat amplop"],
  "Download audio ZIP": ["Muat turun ZIP audio", "Unduh ZIP audio"],
  "Write NFC cards": ["Tulis kad NFC", "Tulis kartu NFC"],
  "Batch complete": ["Kelompok selesai", "Batch selesai"],
  "Upload the courier PDFs. Only orders in this batch will be paired.": ["Muat naik PDF kurier. Hanya pesanan dalam kelompok ini akan dipadankan.", "Unggah PDF kurir. Hanya pesanan dalam batch ini yang akan dipasangkan."],
  "orders still need shipping labels": ["pesanan masih memerlukan label penghantaran", "pesanan masih memerlukan label pengiriman"],
  "All shipping labels are ready.": ["Semua label penghantaran sudah sedia.", "Semua label pengiriman sudah siap."],
  "Next step": ["Langkah seterusnya", "Langkah berikutnya"],
  "Generate the combined PDF, then print it before continuing.": ["Jana PDF gabungan, kemudian cetak sebelum meneruskan.", "Buat PDF gabungan, lalu cetak sebelum melanjutkan."],
  "Generate packing slips + labels": ["Jana slip pembungkusan + label", "Buat slip pengemasan + label"],
  "Printed — next step": ["Sudah dicetak — langkah seterusnya", "Sudah dicetak — langkah berikutnya"],
  "Check every envelope name, then generate the PDF.": ["Semak setiap nama pada sampul, kemudian jana PDF.", "Periksa setiap nama pada amplop, lalu buat PDF."],
  "Generate all envelopes": ["Jana semua sampul surat", "Buat semua amplop"],
  "Envelopes done — next step": ["Sampul selesai — langkah seterusnya", "Amplop selesai — langkah berikutnya"],
  "Download one ZIP containing the audio files for this batch.": ["Muat turun satu ZIP yang mengandungi fail audio untuk kelompok ini.", "Unduh satu ZIP berisi file audio untuk batch ini."],
  "No audio required — next step": ["Audio tidak diperlukan — langkah seterusnya", "Audio tidak diperlukan — langkah berikutnya"],
  "Hold each card on the reader, then press Write. The final confirmed card completes the batch.": ["Letakkan setiap kad pada pembaca, kemudian tekan Tulis. Kad terakhir yang disahkan akan melengkapkan kelompok.", "Letakkan setiap kartu pada pembaca, lalu tekan Tulis. Kartu terakhir yang dikonfirmasi akan menyelesaikan batch."],
  "cards written": ["kad ditulis", "kartu ditulis"],
  "All NFC cards are complete. The batch orders have moved to Sent for Sewing.": ["Semua kad NFC selesai. Pesanan kelompok telah beralih ke Dihantar untuk Jahitan.", "Semua kartu NFC selesai. Pesanan batch telah berpindah ke Dikirim untuk Dijahit."],
  "Orders in this batch": ["Pesanan dalam kelompok ini", "Pesanan dalam batch ini"],
  "Shipping label missing": ["Label penghantaran belum ada", "Label pengiriman belum tersedia"],
  "View order": ["Lihat pesanan", "Lihat pesanan"],
  "Write NFC card": ["Tulis kad NFC", "Tulis kartu NFC"],
  "Written": ["Sudah ditulis", "Sudah ditulis"],
  "Certificate link missing": ["Pautan sijil belum ada", "Tautan sertifikat belum tersedia"],
  "labels paired": ["label dipadankan", "label dipasangkan"],
  "Unmatched pages": ["Halaman tidak dipadankan", "Halaman tidak cocok"],
  "Preparing audio": ["Menyediakan audio", "Menyiapkan audio"],
  "Could not download audio for order": ["Tidak dapat memuat turun audio untuk pesanan", "Tidak dapat mengunduh audio untuk pesanan"],
  "This order has no downloadable audio file": ["Pesanan ini tiada fail audio untuk dimuat turun", "Pesanan ini tidak memiliki file audio yang dapat diunduh"],
  "Clear search": ["Kosongkan carian", "Hapus pencarian"],
  "(optional)": [
    "(pilihan)",
    "(opsional)"
  ],
  "(shown under the credit line)": [
    "(ditunjukkan di bawah garis kredit)",
    "(dilihat di bawah garis kredit)"
  ],
  "+ New account": [
    "+ Akaun Baru",
    "+ akun baru"
  ],
  "- owed": [
    "Deved",
    "Deved"
  ],
  "30 days, COD, monthly...": [
    "30 hari, COD, bulanan...",
    "30 hari, COD, bulanan..."
  ],
  "30 days, monthly...": [
    "30 hari, sebulan...",
    "30 hari, bulanan..."
  ],
  "5 seconds voice is included with every Plush Charm.": [
    "5 saat suara disertakan dengan setiap Plush Charm.",
    "5 detik suara dimasukkan dengan setiap Plush Charm."
  ],
  "8+ characters": [
    "8+ watak",
    "8+ karakter"
  ],
  "A USB barcode scanner works like a keyboard: click here once, scan the label, and it will submit automatically when the scanner sends Enter. You can also type a code for testing.": [
    "Pengimbas kod bar USB berfungsi seperti papan kekunci: klik di sini, imbas label dan ia dihantar secara automatik apabila pengimbas menghantar Enter. Anda juga boleh menaip kod untuk ujian.",
    "Pemindai kode batang USB bekerja seperti keyboard: klik di sini, pindai label, dan kode dikirim otomatis saat pemindai mengirim Enter. Anda juga dapat mengetik kode untuk pengujian."
  ],
  "A calmer way to manage every plushie.": [
    "Urus setiap plushie dengan lebih mudah.",
    "Kelola setiap plushie dengan lebih mudah."
  ],
  "A simple ranking of creator sales, revenue, and commission.": [
    "Ranking sederhana pencipta jualan, pendapatan, dan komisen.",
    "Ranking sederhana penjualan, pendapatan, dan komisi kreator."
  ],
  "A4 page": [
    "Halaman A4",
    "Halaman A4"
  ],
  "A4 page order": [
    "Susunan halaman A4",
    "Urutan halaman A4"
  ],
  "A6 print preview": [
    "Pratonton cetakan A6",
    "Pratinjau cetak A6"
  ],
  "ACCOUNT ACTIVITY": [
    "ACCOUNT ACTIVITY",
    "ACCOUNT ACTIVITY"
  ],
  "ACCOUNT BALANCES": [
    "BALAN KEBASAN AKUTA",
    "BALANSI KEBASATAN"
  ],
  "ACCOUNTING": [
    "PERAKAUNAN",
    "AKUNTANSI"
  ],
  "ACCOUNTING DATE DRIVES REPORTS": [
    "BARANG RAPOR DATA",
    "BARANG DATA DIRIVES REPORTS"
  ],
  "ACCOUNTING MVP": [
    "MVP YANG DIPERTIMBANGKAN",
    "MVP YANG DIHITUNG"
  ],
  "ACCOUNTS": [
    "AKAUN",
    "AKUN"
  ],
  "ACTIVE LINKS": [
    "ACTIVE LINKS",
    "ACTIVE LINKS"
  ],
  "ACTIVITY": [
    "AKTIVITI",
    "AKTIVITAS"
  ],
  "ADD SHOPEE PURCHASE": [
    "TAMBAH PEMBELIAN SHOPEE",
    "TAMBAH PEMBELIAN SHOPEE"
  ],
  "AI Accountant CSV": [
    "CSV Akauntan AI",
    "CSV Akuntan AI"
  ],
  "APPROVE COD": [
    "LULUSKAN COD",
    "SETUJUI COD"
  ],
  "AUDIO VERIFICATION": [
    "AUDIO VERIFICATION",
    "AUDIO VERIFICATION"
  ],
  "Accent": [
    "Warna aksen",
    "Warna aksen"
  ],
  "Accepted columns": [
    "kolom yang diterima",
    "kolom yang diterima"
  ],
  "Access token": [
    "Token akses",
    "Token akses"
  ],
  "Account": [
    "Akaun",
    "Akun"
  ],
  "Account code": [
    "Kod Akaun",
    "Kode Akun"
  ],
  "Account could not be created.": [
    "Akaun tidak boleh dicipta.",
    "Akaun tidak bisa dibuat."
  ],
  "Account could not be updated.": [
    "Akaun tidak boleh dikemas kini.",
    "Akaun tidak dapat diperbarui."
  ],
  "Account created.": [
    "Akaun yang dicipta..",
    "Akaun yang dibuat"
  ],
  "Account details": [
    "Data Akaun",
    "Data Akun"
  ],
  "Account item": [
    "Syarat Akaun",
    "Syarat Akun"
  ],
  "Account name": [
    "Nama akaun",
    "Nama akun"
  ],
  "Account number / phone": [
    "Nombor Akaun / Telefon",
    "Nombor Akun / telepon"
  ],
  "Account number or DuitNow phone": [
    "Nombor Akaun atau Telefon DuitNow",
    "Nombor Akun atau DuitNow telepon"
  ],
  "Account settings saved.": [
    "Seting Akaun disimpan",
    "Seting akun disimpan."
  ],
  "Accounting": [
    "Perakaunan",
    "Akuntansi"
  ],
  "Accounting categories available for coding.": [
    "Kategori Perakaunan tersedia untuk koding.",
    "Kategori Akuntansi tersedia untuk kode."
  ],
  "Accounting date": [
    "Tarikh Perakaunan",
    "Aktu Akuntansi tanggal"
  ],
  "Accounting date drives reports. Paid date remains available for cash-flow tracking.": [
    "Aktu tarikh memacu laporan. tarikh berbayar kekal tersedia untuk pengesanan aliran tunai.",
    "Akuntansi tanggal memacu laporan. tanggal yang dibayar tetap tersedia untuk penjejakan aliran tunai."
  ],
  "Accounting document uploaded and transaction created.": [
    "Dokumen akaun yang dimuat naik dan transaksi yang dicipta.",
    "Akaun dokumen yang diunggah dan transaksi dibuat."
  ],
  "Accounting month": [
    "Bulan Perakaunan",
    "Bulan Akuntansi"
  ],
  "Accounting overview": [
    "Pengiraan Perakaunan",
    "Pengiraan Pengiraan"
  ],
  "Accounting period": [
    "Jangka Kerja Perakaunan",
    "Periode Akuntansi"
  ],
  "Accounting statements": [
    "Kesimpulan Perakaunan",
    "Kontribusi Akuntansi"
  ],
  "Accounts": [
    "Akaun",
    "Akun"
  ],
  "Accounts and permissions": [
    "Akaun dan kebenaran",
    "Akun dan izin"
  ],
  "Action": [
    "Tindakan",
    "Tindakan"
  ],
  "Actions": [
    "Tindakan",
    "Tindakan"
  ],
  "Activate": [
    "Aktifkan",
    "Aktifkan"
  ],
  "Active": [
    "Aktif",
    "Aktif"
  ],
  "Active links": [
    "Link aktif",
    "Link aktif"
  ],
  "Active orders": [
    "Pesanan aktif",
    "Pesanan aktif"
  ],
  "Activity history": [
    "Sejarah aktiviti",
    "Riwayat aktivitas"
  ],
  "Activity history could not be saved.": [
    "Sejarah Aktiviti tidak boleh diselamatkan.",
    "Sejarah Aktivitas tidak dapat diselamatkan."
  ],
  "Ad account": [
    "Ad Account",
    "Ad Account"
  ],
  "Add Entry": [
    "Tambah Catatan",
    "Tambah Entri"
  ],
  "Add Shopee purchase": [
    "Tambah pembelian Shopee",
    "Tambah pembelian Shopee"
  ],
  "Add Source Document": [
    "Tambah Dokumen Sumber",
    "Tambah Dokumen Sumber"
  ],
  "Add `META_CAPI_ACCESS_TOKEN` in Vercel.": [
    "Tambah `META_CAPI_ACCESS_TOKEN` dalam Vercel.",
    "Tambahkan `META_CAPI_ACCESS_TOKEN` di Vercel."
  ],
  "Add a content title.": [
    "Tambah tajuk kandungan.",
    "Tambahkan judul konten."
  ],
  "Add a document name.": [
    "Tambah nama dokumen.",
    "Tambahkan nama dokumen."
  ],
  "Add a reminder or explanation for this statement row.": [
    "Tambah peringatan atau penjelasan untuk baris pernyataan ini.",
    "Tambahkan peringatan atau penjelasan untuk urutan pernyataan ini."
  ],
  "Add a transaction description.": [
    "Tambah deskripsi transaksi.",
    "Tambahkan deskripsi transaksi."
  ],
  "Add account": [
    "Tambah akaun",
    "Add account"
  ],
  "Add an account": [
    "Tambah akaun",
    "Tambahkan akun"
  ],
  "Add an account name.": [
    "Tambah nama akaun",
    "Tambahkan nama akun."
  ],
  "Add an idea title.": [
    "Tambah tajuk idea.",
    "Tambahkan judul ide."
  ],
  "Add both a reference name and link.": [
    "Tambah nama rujukan dan pautan.",
    "Tambahkan nama referensi dan link."
  ],
  "Add category items in Book Keeping Settings and they will appear here.": [
    "Tambah item kategori dalam Settings Book Keeping dan mereka akan muncul di sini.",
    "Tambahkan item kategori ke Settings Book Keeping dan mereka akan muncul di sini."
  ],
  "Add free shipping to active codes": [
    "Tambah penghantaran percuma kepada kod aktif",
    "Tambahkan pengiriman gratis ke kode aktif"
  ],
  "Add inventory items above. Example: Billy uses 1 NFC Card, then FIFO pulls from the oldest NFC Card batch first.": [
    "Tambah item inventori di atas. Contoh: Billy menggunakan 1 Kad NFC, kemudian FIFO mengambil daripada kelompok Kad NFC yang paling lama dahulu.",
    "Tambahkan item persediaan di atas. Contoh: Billy menggunakan 1 Kartu NFC, lalu FIFO mengambil dari kelompok Kartu NFC yang paling lama terlebih dahulu."
  ],
  "Add note for this bank row...": [
    "Tambah nota untuk baris bank ini...",
    "Tambahkan catatan untuk rangkaian bank ini..."
  ],
  "Add notes visible to your team...": [
    "Tambah nota yang kelihatan kepada pasukan anda...",
    "Tambahkan catatan yang terlihat untuk tim Anda..."
  ],
  "Add notes...": [
    "Tambah nota...",
    "Tambahkan catatan..."
  ],
  "Add order IDs": [
    "Tambah ID pesanan",
    "Tambah ID pesanan"
  ],
  "Add prepaid operating cost": [
    "Tambah kos operasi yang dibayar terlebih dahulu",
    "Tambah biaya operasi yang dibayar sebelumnya"
  ],
  "Add reference": [
    "Tambah rujukan",
    "Tambahkan referensi"
  ],
  "Add rough ideas in Idea Brainstorming.": [
    "Tambah idea kasar dalam Idea Brainstorming.",
    "Tambahkan ide kasar dalam Idea Brainstorming."
  ],
  "Add the account you want payouts sent to. Only admins can see this for payment processing.": [
    "Tambah akaun yang anda mahu pembayaran dihantar kepada. hanya pentadbir boleh melihat ini untuk pemprosesan pembayaran.",
    "Tambahkan akun yang ingin Anda bayar ke. hanya administrator dapat melihat ini untuk pemrosesan pembayaran."
  ],
  "Add the first creator sample on the left.": [
    "Tambah sampel pencipta pertama di sebelah kiri.",
    "Tambahkan sampel pencipta pertama di sebelah kiri."
  ],
  "Add to calendar": [
    "Tambah ke kalendar",
    "Tambah ke kalender"
  ],
  "Add your first idea and it will appear on the calendar.": [
    "Tambah idea pertama anda dan ia akan muncul pada kalendar.",
    "Tambahkan ide pertama Anda dan itu akan muncul di kalender."
  ],
  "Added": [
    "Ditambah",
    "Ditambahkan"
  ],
  "Adding free shipping...": [
    "Menggabungkan Penghantaran Percuma...",
    "Tambah pengiriman gratis..."
  ],
  "Address": [
    "Alamat",
    "Alamat"
  ],
  "Admin": [
    "Pentadbir",
    "Administrator"
  ],
  "Admin Fees": [
    "Fi Pentadbiran",
    "Biaya Administrasi"
  ],
  "Administrator": [
    "Pentadbir",
    "Administrator"
  ],
  "Admins can edit everything. Staff can use workflow pages and only advance order stages.": [
    "Pentadbir boleh mengedit semuanya. Kakitangan boleh menggunakan halaman aliran kerja dan hanya memajukan peringkat pesanan.",
    "Administrator dapat mengedit semuanya. Staf dapat menggunakan halaman alur kerja dan hanya memajukan tahap pesanan."
  ],
  "Ads": [
    "Iklan",
    "Iklan"
  ],
  "Ads tracking settings": [
    "Tetapan penjejakan iklan",
    "Pengaturan pelacakan iklan"
  ],
  "All": [
    "Semua",
    "Semua"
  ],
  "All Plush Charm orders": [
    "Semua pesanan Plush Charm",
    "Semua pesanan Plush Charm"
  ],
  "All Shopify purchase orders": [
    "Semua pesanan pembelian Shopify",
    "Semua pesanan pembelian Shopify"
  ],
  "All created bookkeeping accounts appear here, even before they have transactions. Debits and credits are grouped by account section.": [
    "Semua akaun penjagaan buku yang dicipta muncul di sini, walaupun sebelum mereka mempunyai transaksi. Tanggungjawab dan kredit dikumpulkan mengikut bahagian akaun.",
    "Semua akun pendaftaran yang dibuat muncul di sini, bahkan sebelum mereka memiliki transaksi. debit dan kredit dikumpulkan oleh bagian rekening."
  ],
  "All dates": [
    "Semua tarikh",
    "Semua tanggal"
  ],
  "All imported months": [
    "Semua bulan yang diimport",
    "Semua bulan yang diimport"
  ],
  "All months": [
    "Semua bulan",
    "Semua bulan"
  ],
  "All orders matching the dates are included": [
    "Semua pesanan yang sepadan dengan tarikh disertakan",
    "Semua pesanan yang sesuai dengan tanggal disertakan"
  ],
  "All posted periods": [
    "Semua tempoh yang diterbitkan",
    "Semua periode yang diterbitkan"
  ],
  "All product types": [
    "Semua jenis produk",
    "Semua jenis produk"
  ],
  "All purchases": [
    "Semua pembelian",
    "Semua pembelian"
  ],
  "All statuses": [
    "Semua status",
    "Semua status"
  ],
  "All transactions": [
    "Semua transaksi",
    "Terdapat semua transaksi"
  ],
  "Allow pop-ups for this site, then press Print again to open the sharp PDF.": [
    "Mengizinkan pop-up untuk laman ini, kemudian tekan Print lagi untuk membuka PDF yang tajam.",
    "Mengizinkan pop-up untuk situs ini, kemudian tekan Print lagi untuk membuka PDF tajam."
  ],
  "Amount": [
    "Amaun",
    "Jumlah"
  ],
  "Amount (RM)": [
    "Amaun (RM)",
    "Jumlah (RM)"
  ],
  "Amount added to prepaid": [
    "Banyak yang ditambah kepada bayaran terlebih dahulu",
    "Amount ditambahkan ke prepaid"
  ],
  "Amount received": [
    "Banyak yang diterima",
    "Amount received"
  ],
  "Amount taken out": [
    "Banyak yang diambil",
    "Banyak yang diambil"
  ],
  "Amount to match / update": [
    "Banyak untuk bertanding / update",
    "Amount to match / update"
  ],
  "Amount updated and bank line fully matched.": [
    "Banyak dikemas kini dan garis bank sepenuhnya sepadan.",
    "Banyak diperbarui dan garis bank sepenuhnya sesuai."
  ],
  "Amount used this month": [
    "Banyak yang digunakan bulan ini",
    "Banyak yang digunakan bulan ini"
  ],
  "Amount withdrawn": [
    "Banyak yang ditarik balik",
    "Amount withdrawn"
  ],
  "Analytics": [
    "Analitik",
    "Analitik"
  ],
  "Any extra payment instructions": [
    "Semua arahan pembayaran tambahan",
    "Any additional payment instructions"
  ],
  "Appearance": [
    "Penampilan",
    "Tampilan"
  ],
  "Apply": [
    "Gunakan",
    "Terapkan"
  ],
  "Apply shortcut": [
    "Gunakan pintasan",
    "Terapkan pintasan"
  ],
  "Approve a payment by attaching its verified receipt. Receipts are stored for your own review.": [
    "Mengesahkan pembayaran dengan melampirkan penerimaan yang disahkan. penerimaan disimpan untuk ulasan anda sendiri.",
    "Mengesahkan pembayaran dengan menambahkan penerimaan yang disahkan. penerimaan disimpan untuk ulasan Anda sendiri."
  ],
  "Approved": [
    "Diluluskan",
    "Disetujui"
  ],
  "Approved and paid creator payout records.": [
    "Dokumen pembayaran pencipta yang disetujui dan dibayar.",
    "Dokumen Pembayaran Pencipta yang Disetujui dan Diperoleh"
  ],
  "Approved commission": [
    "Jawatankuasa yang disetujui",
    "Komisi yang disetujui"
  ],
  "Approved: newest": [
    "Dapat: terkini",
    "Diperkati: Terkini"
  ],
  "Approved: oldest": [
    "Dapat: yang tertua",
    "Dapat: yang tertua"
  ],
  "Ask an admin to finish assigning your creator profile and discount code.": [
    "Tanya admin untuk menyelesaikan pengagihan profil pencipta dan kod diskaun.",
    "Tanya admin untuk menyelesaikan pengagihan profil kreator dan kode diskon."
  ],
  "Asset": [
    "Aset",
    "Aset"
  ],
  "Assets": [
    "Aset",
    "Aset"
  ],
  "Attach a file when creating a bookkeeping transaction, and it will appear here.": [
    "Tambahkan fail apabila mencipta transaksi penjagaan buku, dan ia akan muncul di sini.",
    "Tambahkan file ketika membuat transaksi pendaftaran, dan itu akan muncul di sini."
  ],
  "Attach source document": [
    "Dokumen Sumber Attach",
    "Dokumen Sumber Attach"
  ],
  "Attach to month": [
    "Tambah kepada bulan",
    "Tambah ke bulan"
  ],
  "Attached file": [
    "File yang disertakan",
    "File yang terpasang"
  ],
  "Attachment needs to be uploaded again in the TikTok order file section.": [
    "Penggunaan perlu dimuat naik lagi dalam seksyen fail pesanan TikTok.",
    "Tetapan harus diunggah lagi di bagian file pesanan TikTok."
  ],
  "Audio Scanner": [
    "Pengimbas Audio",
    "Pemindai Audio"
  ],
  "Auto certificate code": [
    "Kod sijil automatik",
    "Kode sertifikat otomatis"
  ],
  "Available TikTok orders": [
    "Pesanan TikTok yang tersedia",
    "Pesanan TikTok yang tersedia"
  ],
  "Available orders": [
    "Pesanan yang tersedia",
    "Pesanan yang tersedia"
  ],
  "Awaiting Customisation": [
    "Menunggu Penyesuaian",
    "Menunggu Kustomisasi"
  ],
  "Awaiting approval": [
    "Memanti kelulusan",
    "menunggu kelulusan"
  ],
  "Awaiting payment": [
    "Pembayaran yang Menunggu",
    "Pembayaran yang Menanti"
  ],
  "Awaiting receipt": [
    "Penghantaran yang Menunggu",
    "Tunggu penerimaan"
  ],
  "Ayangku": [
    "Ayangku",
    "Ayangku"
  ],
  "BANK STATEMENT MATCHING": [
    "BANK STATEMENT MATCHING",
    "BANK STATEMENT MATCHING"
  ],
  "BANK STATEMENT REFERENCE": [
    "REFEKTIF PENYATA BANK",
    "BANK STATEMENT REFERENCE"
  ],
  "BILLY": [
    "BILLY",
    "BILLY"
  ],
  "BOOK KEEPING BOOK": [
    "BUKU MEMBACA BUKU",
    "BUKU MEMBUKA BUKU"
  ],
  "BOOK KEEPING CSV IMPORT": [
    "BUKU YANG MENGHUBUNGKAN IMPORT CSV",
    "BUKU YANG MENGACU PADA IMPORT CSV"
  ],
  "BOOK KEEPING SETTINGS": [
    "TETAPAN SIMPAN KIRA",
    "PENGATURAN PEMBUKUAN"
  ],
  "BOXES": [
    "KOTAK",
    "KOTAK"
  ],
  "BRAINSTORM IDEAS": [
    "BRAINSTORM IDEAS",
    "BRAINSTORM IDEAS"
  ],
  "BUBBLE WRAP": [
    "BUBBLE WRAP",
    "BUBBLE WRAP"
  ],
  "Background": [
    "Latar belakang",
    "Latar belakang"
  ],
  "Balance": [
    "Baki",
    "Saldo"
  ],
  "Balance Sheet": [
    "Kunci Kira-kira",
    "Neraca"
  ],
  "Balance Sheet check": [
    "Semakan Kunci Kira-kira",
    "Pemeriksaan Neraca"
  ],
  "Balance b/d": [
    "Baki bawa ke bawah",
    "Saldo awal"
  ],
  "Balance c/d": [
    "Baki bawa ke hadapan",
    "Saldo akhir"
  ],
  "Balance marked paid — Manual Order link created.": [
    "Balance ditandakan dibayar - pautan pesanan manual yang dicipta.",
    "Balance marked paid — Manual Order link created"
  ],
  "Balance payment date": [
    "Tarikh pembayaran keseimbangan",
    "Tarikh Pembayaran Keseimbangan"
  ],
  "Balance remaining: RM": [
    "Keseimbangan yang tersisa: RM",
    "Balance remaining: RM"
  ],
  "Balance:": [
    "Balance:",
    "Balance:"
  ],
  "Balanced": [
    "Seimbang",
    "Seimbang"
  ],
  "Bank": [
    "Bank",
    "Bank"
  ],
  "Bank / TNG / DuitNow": [
    "Bank / TNG / DuitNow",
    "Bank / TNG / DuitNow"
  ],
  "Bank Account": [
    "Akaun Bank",
    "Akaun Bank"
  ],
  "Bank Statement": [
    "Kenyataan Bank",
    "Bank Statement"
  ],
  "Bank Statement Inbox": [
    "Peti Masuk Penyata Bank",
    "Kotak Masuk Rekening Koran"
  ],
  "Bank Statement Reference": [
    "Rujukan penyata bank",
    "Bank Statement Reference"
  ],
  "Bank amount": [
    "Bangsa Jumlah",
    "Bantuan Bank"
  ],
  "Bank description": [
    "Penjelasan Bank",
    "Bank Description"
  ],
  "Bank line fully matched.": [
    "Linya Bank sepenuhnya sepadan.",
    "Line Bank sepenuhnya sesuai"
  ],
  "Bank line ignored.": [
    "Linya Bank diabaikan",
    "Bank line ignored"
  ],
  "Bank line matched and saved to the book.": [
    "Lin bank disesuaikan dan disimpan dengan buku.",
    "Line Bank yang disesuaikan dan disimpan dengan buku."
  ],
  "Bank linked": [
    "Bank Terhubung",
    "Bank Linked"
  ],
  "Bank row": [
    "Bank Rue",
    "Bank Rue"
  ],
  "Bank row loaded into the form. Fill the missing details, then save the transaction.": [
    "Bank baris diisi dalam borang. mengisi butiran yang hilang, kemudian simpan transaksi.",
    "Bank baris diisi dalam formulir. mengisi rincian yang hilang, kemudian menyimpan transaksi."
  ],
  "Bank row note": [
    "Bank Ronde Note",
    "Bank Row Note"
  ],
  "Bank statement line removed.": [
    "Linya penyata bank dihapuskan.",
    "Line statement bank removed"
  ],
  "Bank statement note saved.": [
    "Nota Bank yang disimpan",
    "Nota Bank yang disimpan"
  ],
  "Bank statement sections": [
    "Bahagian penyata bank",
    "Bagian deklarasi bank"
  ],
  "Bank transfer collected": [
    "Penghantaran Bank yang dikumpulkan",
    "Bank Transfer yang dikumpulkan"
  ],
  "Bank transfer received": [
    "Penghantaran Bank diterima",
    "transfer bank diterima"
  ],
  "Bank transfer ref / note": [
    "Penghantaran Bank ref / nota",
    "Bank Transfer ref / nota"
  ],
  "Bank transfer sales are already in bank. Use this only if you want to record a manual received amount.": [
    "Pengeluaran pemindahan bank sudah di bank. gunakan ini hanya jika anda ingin mencatat jumlah yang diterima secara manual.",
    "Pemasaran transfer bank sudah di bank. gunakan ini hanya jika Anda ingin mencatat jumlah yang diterima manual."
  ],
  "Barcode Scanner": [
    "Pengimbas Kod Bar",
    "Pemindai Kode Batang"
  ],
  "Based on all active accounting transactions currently saved in Supabase.": [
    "berdasarkan semua transaksi perakaunan aktif yang disimpan pada masa ini di Supabase.",
    "berdasarkan semua transaksi akuntansi aktif yang saat ini disimpan di Supabase."
  ],
  "Based on the orders currently included in this report.": [
    "Berdasarkan pesanan yang kini disertakan dalam laporan ini.",
    "Berdasarkan pesanan yang saat ini disertakan dalam laporan ini."
  ],
  "Batch cost": [
    "Batch Cost",
    "Batch Cost"
  ],
  "Batch no.": [
    "Nombor kelompok",
    "Nomor kelompok"
  ],
  "Batches": [
    "Kelompok",
    "Kelompok"
  ],
  "Belongs to": [
    "Milik",
    "Milik"
  ],
  "Billy, Tootsie, Hunnie, Dragon Warrior...": [
    "Billy, Tootsie, Hunnie, Dragon Warrior...",
    "Billy, Tootsie, Hunnie, Dragon Warrior..."
  ],
  "Birthplace": [
    "Tempat lahir",
    "Tempat lahir"
  ],
  "Boldness": [
    "Ketebalan",
    "Ketebalan"
  ],
  "Bonus": [
    "Bonus",
    "Bonus"
  ],
  "Book Keeping": [
    "Buku yang disimpan",
    "book keeping"
  ],
  "Book Keeping Book": [
    "Buku yang disimpan",
    "Buku yang Menjaga Buku"
  ],
  "Book Keeping Settings": [
    "Tetapan Simpan Kira",
    "Pengaturan Pembukuan"
  ],
  "Book Keeping Transaction Ledger": [
    "Buku Mengekalkan Transaksi Ledger",
    "Book Keeping Transaction Ledger"
  ],
  "Bookkeeping section": [
    "Bahagian Pengekalan Buku",
    "Buku yang ada di halaman"
  ],
  "Born on": [
    "Tarikh lahir",
    "Tanggal lahir"
  ],
  "Bottom X": [
    "X bawah",
    "X bawah"
  ],
  "Bottom Y": [
    "Y bawah",
    "Y bawah"
  ],
  "Bought": [
    "Dibeli",
    "Dibeli"
  ],
  "Box height": [
    "Kotak Tinggi",
    "Box Height"
  ],
  "Box width": [
    "Lebar kotak",
    "Lebar kotak"
  ],
  "Boxes purchase, Meta ad spend, payout...": [
    "Pembelian Kotak, Meta Ad Perbelanjaan, Pembayaran...",
    "Pakaian pembelian, Meta ad spend, pembayaran..."
  ],
  "Brainstorming notes": [
    "Brainstorming Notes",
    "Brainstorming notes"
  ],
  "Browser Pixel is installed on Shopify": [
    "Browser Pixel dipasang pada Shopify",
    "Browser Pixel terpasang di Shopify"
  ],
  "Business Event": [
    "Peristiwa Perniagaan",
    "Peristiwa Bisnis"
  ],
  "Business event": [
    "Peristiwa Perniagaan",
    "Peristiwa Bisnis"
  ],
  "CASH": [
    "TUNAI",
    "TUNAI"
  ],
  "CHARACTER": [
    "KARAKTER",
    "KARAKTER"
  ],
  "CHECK / FIX SHIPPING": [
    "CHECK / FIX SHIPPING",
    "CHECK / FIX SHIPPING"
  ],
  "CLASSIFY IMPORTED PURCHASE": [
    "CLASSICAL IMPORTED PURSES",
    "CLASSICAL IMPORTED PURSES"
  ],
  "COD": [
    "COD",
    "COD"
  ],
  "COD approved": [
    "COD diluluskan",
    "COD yang disetujui"
  ],
  "COD — COLLECT ON DELIVERY": [
    "COD – COLLECT ON DELIVERY",
    "COD – COLLECT ON DELIVERY"
  ],
  "COD — RM10 fee": [
    "COD - RM10 bayaran",
    "COD – RM10 fee"
  ],
  "COGS": [
    "COGS",
    "COGS"
  ],
  "COGS account": [
    "Akaun COGS",
    "COGS account"
  ],
  "COGS settings": [
    "Settings COGS",
    "COGS Settings"
  ],
  "COMPLETE MANUAL ORDER": [
    "PESAN MANUAL LENGKAP",
    "PESAN MANUAL LENGKAP"
  ],
  "CONTENT DASHBOARD": [
    "PAPAN PEMUKA KANDUNGAN",
    "DASBOR KONTEN"
  ],
  "CONTENT PLAN": [
    "RANCANGAN KONTENT",
    "CONTENT PLAN"
  ],
  "CREATING ORDER...": [
    "MENGHASILKAN PESANAN",
    "MENGHASILKAN PESANAN..."
  ],
  "CREATOR PROGRAM": [
    "PROGRAM PENCIPTA",
    "PROGRAM KREATOR"
  ],
  "CREATOR10": [
    "CREATOR10",
    "CREATOR10"
  ],
  "CSV": [
    "CSV",
    "CSV"
  ],
  "CSV Import": [
    "Import CSV",
    "Impor CSV"
  ],
  "CSV columns can be in any order": [
    "kolom CSV boleh berada dalam apa-apa pesanan.",
    "kolom CSV dapat berada dalam urutan apa pun"
  ],
  "CSV header validation": [
    "VALIDATION HEADER CSV",
    "CSV header validation"
  ],
  "CUSTOMER": [
    "PELANGGAN",
    "PELANGGAN"
  ],
  "CUSTOMER PAGE": [
    "HALAMAN PELANGGAN",
    "HALAMAN PELANGGAN"
  ],
  "Calculated from the amount collected": [
    "Dikira daripada amaun yang diterima",
    "Dihitung dari jumlah yang diterima"
  ],
  "Calendar": [
    "Kalendar",
    "Kalender"
  ],
  "Cancel": [
    "Batal",
    "Batal"
  ],
  "Cancel edit": [
    "Batal edit",
    "Batalkan edit"
  ],
  "Cancelled": [
    "Dibatalkan",
    "Dibatalkan"
  ],
  "Cancelling...": [
    "Sedang membatalkan...",
    "Sedang membatalkan..."
  ],
  "Capital amount": [
    "jumlah modal",
    "jumlah modal"
  ],
  "Capital and drawings": [
    "Kapital dan lukisan",
    "Kapital dan lukisan"
  ],
  "Capital put into business": [
    "Kapital yang dimasukkan ke dalam perniagaan",
    "Kapital yang dimasukkan ke dalam bisnis"
  ],
  "Caption angle, hook, props, offer, or anything to remember...": [
    "Caption angle, hook, props, offer, atau apa-apa untuk diingat...",
    "Caption angle, hook, props, offer, atau apa pun untuk diingat..."
  ],
  "Capture rough ideas before they become planned posts. Add named links so every reference stays attached to the idea.": [
    "menangkap idea-idea kasar sebelum mereka menjadi posting yang dirancang.Tambah pautan bernama supaya setiap rujukan kekal terikat dengan idea.",
    "menangkap ide-ide kasar sebelum mereka menjadi posting yang direncanakan. tambahkan link nama sehingga setiap referensi tetap terikat dengan gagasan."
  ],
  "Carousel": [
    "Karusel",
    "Karusel"
  ],
  "Cash": [
    "Tunai",
    "Tunai"
  ],
  "Cash Flow Statement": [
    "Kenyataan aliran tunai",
    "Cash Flow Statement"
  ],
  "Cash Flows From Financing Activities": [
    "Aliran tunai daripada aktiviti pembiayaan",
    "Cash Flows From Financing Activities"
  ],
  "Cash Flows From Investing Activities": [
    "Aliran tunai daripada aktiviti pelaburan",
    "Cash Flows From Investing Activities"
  ],
  "Cash Flows From Operating Activities": [
    "Aliran Tunai daripada Aktiviti Operasi",
    "Arus Kas dari Aktivitas Operasi"
  ],
  "Cash after fees": [
    "Tunai selepas fi",
    "Tunai setelah biaya"
  ],
  "Cash after processor fees": [
    "Cash selepas yuran pemprosesan",
    "Cash setelah biaya prosesor"
  ],
  "Cash on delivery": [
    "Cash on Delivery",
    "Cash on Delivery"
  ],
  "Cash on delivery - no bank receipt.": [
    "Cash on delivery - tiada penerimaan bank.",
    "Cash on delivery - no bank receipt."
  ],
  "Category": [
    "Kategori",
    "Kategori"
  ],
  "Certificate ID": [
    "ID sijil",
    "ID sertifikat"
  ],
  "Certificates": [
    "Sijil",
    "Sertifikat"
  ],
  "Change password": [
    "Mengubah kata laluan",
    "Change password"
  ],
  "Change payment to": [
    "Tukar pembayaran kepada",
    "Tukar pembayaran ke"
  ],
  "Change the account name or section used in the Choose account dropdowns.": [
    "Mengubah nama akaun atau bahagian yang digunakan dalam drop-down akaun Pilihan.",
    "Tukar nama akun atau bagian yang digunakan dalam dropdown akun pilih."
  ],
  "Change the date range or save more bookkeeping transactions.": [
    "Mengubah julat tarikh atau simpan lebih banyak transaksi penjagaan buku.",
    "Mengubah julat tanggal atau menyimpan lebih banyak transaksi penjagaan buku."
  ],
  "Change the heading and colours shown in every linked customer space.": [
    "Mengubah tajuk dan warna yang ditunjukkan dalam setiap ruang pelanggan yang dihubungkan.",
    "Tukar judul dan warna yang ditunjukkan di setiap ruang pelanggan yang terhubung."
  ],
  "Character": [
    "Karakter",
    "Karakter"
  ],
  "Character stock is separate. Voice stock is one shared pool, so any 5s, 10s, or 20s sale deducts one unit.": [
    "Stok karakter diasingkan. Stok suara dikongsi, jadi setiap jualan 5s, 10s atau 20s menolak satu unit.",
    "Stok karakter terpisah. Stok suara digunakan bersama, jadi setiap penjualan 5s, 10s, atau 20s mengurangi satu unit."
  ],
  "Characters sold": [
    "Karakter yang dijual",
    "Karakter terjual"
  ],
  "Chart of Accounts": [
    "Gambar Akaun",
    "Grafik Akun"
  ],
  "Check helper": [
    "Semak pembantu",
    "Periksa helper"
  ],
  "Checked": [
    "Disemak",
    "Diperiksa"
  ],
  "Checking local helper...": [
    "Sedang menyemak pembantu tempatan...",
    "Sedang memeriksa helper lokal..."
  ],
  "Checkout link": [
    "Pautan pembayaran",
    "Tautan pembayaran"
  ],
  "Choose": [
    "Pilih",
    "Pilih"
  ],
  "Choose CSV": [
    "pilih CSV",
    "Choose CSV"
  ],
  "Choose a Shopee shortcut": [
    "pilih pendek Shopee",
    "pilih singkatan Shopee"
  ],
  "Choose a balance-sheet account": [
    "Pilih akaun lembaran keseimbangan",
    "pilih akun balance sheet"
  ],
  "Choose a bank statement CSV file or paste CSV content first.": [
    "Pilih fail penyata bank CSV atau masukkan kandungan CSV terlebih dahulu.",
    "Pilih file CSV rekening koran atau masukkan konten CSV terlebih dahulu."
  ],
  "Choose a planned date before moving the idea.": [
    "Pilih tarikh yang dirancang sebelum memindahkan idea.",
    "Pilih tanggal yang direncanakan sebelum memindahkan ide."
  ],
  "Choose a planned date.": [
    "Pilih tarikh yang dirancang.",
    "pilih tanggal yang direncanakan."
  ],
  "Choose a receipt, invoice, or statement file first.": [
    "Pilih fail penerimaan, invois, atau pernyataan terlebih dahulu.",
    "Pilih file penerimaan, invois, atau deklarasi terlebih dahulu."
  ],
  "Choose a stage, select the TikTok orders you need, then copy the generated JSON below.": [
    "Pilih peringkat, pilih pesanan TikTok yang diperlukan, kemudian salin JSON yang dijana di bawah.",
    "Pilih tahap, pilih pesanan TikTok yang diperlukan, lalu salin JSON yang dibuat di bawah."
  ],
  "Choose a transaction to match.": [
    "Pilih transaksi untuk memenuhi",
    "pilih transaksi untuk memenuhi"
  ],
  "Choose a valid payment account.": [
    "Pilih akaun pembayaran yang sah.",
    "pilih akun pembayaran yang valid."
  ],
  "Choose account": [
    "pilih akaun",
    "Choose Account"
  ],
  "Choose ad account": [
    "Choose Ad Account",
    "Choose Ad Account"
  ],
  "Choose an account": [
    "pilih akaun",
    "pilih akun"
  ],
  "Choose an account or type the item name.": [
    "pilih akaun atau masukkan nama item.",
    "pilih akun atau masukkan nama item."
  ],
  "Choose an account to see every Monthly Journal transaction that affects it.": [
    "Pilih akaun untuk melihat setiap transaksi bulanan yang mempengaruhi ia.",
    "pilih akun untuk melihat setiap transaksi bulanan Journal yang mempengaruhinya."
  ],
  "Choose an inventory account used for this character.": [
    "pilih akaun inventori yang digunakan untuk watak ini.",
    "pilih akun inventory yang digunakan untuk karakter ini."
  ],
  "Choose creator": [
    "Choose Creator",
    "Choose Creator"
  ],
  "Choose dates to filter the order list and compare sales channels.": [
    "Pilih tarikh untuk menapis senarai pesanan dan membandingkan saluran jualan.",
    "Pilih tanggal untuk memfilter daftar pesanan dan membandingkan saluran penjualan."
  ],
  "Choose fifth dashboard status": [
    "Pilih status kelima papan pemuka",
    "Pilih status kelima dasbor"
  ],
  "Choose fourth dashboard status": [
    "Pilih status keempat papan pemuka",
    "Pilih status keempat dasbor"
  ],
  "Choose individual orders": [
    "Pilih pesanan individu",
    "Pilih pesanan satu per satu"
  ],
  "Choose inventory account": [
    "Pilih akaun inventori",
    "pilih akun inventory"
  ],
  "Choose matching bank row": [
    "Pilih bertanding baris bank",
    "pilih yang sesuai dengan urutan bank"
  ],
  "Choose one statement, set the accounting period, then print or save as PDF.": [
    "pilih satu pernyataan, tetapkan tempoh perakaunan, kemudian cetak atau simpan sebagai PDF.",
    "pilih satu pernyataan, tetapkan periode akuntansi, kemudian cetak atau simpan sebagai PDF."
  ],
  "Choose or create an other income account.": [
    "Pilih atau cipta akaun pendapatan lain.",
    "Pilih atau buat akun pendapatan lain."
  ],
  "Choose or drop AI Accountant CSV": [
    "Pilih atau turun AI Accountant CSV",
    "Pilih atau turun AI Accountant CSV"
  ],
  "Choose or drop CSV file": [
    "Pilih atau letakkan fail CSV",
    "pilih atau turun file CSV"
  ],
  "Choose or drop a new file if you want to update the linked document": [
    "pilih atau turun fail baru jika anda ingin mengemas kini dokumen yang dipautkan",
    "pilih atau turun file baru jika Anda ingin mengemas kini dokumen yang terhubung"
  ],
  "Choose or drop bank statement": [
    "pilih atau turun penyata bank",
    "pilih atau turun rekening koran"
  ],
  "Choose or drop bookkeeping CSV": [
    "Pilih atau turun buku penyimpanan CSV",
    "Pilih atau turun buku-buku CSV"
  ],
  "Choose or drop receipt, invoice, CSV, or image": [
    "pilih atau turun penerimaan, invoice, CSV, atau imej",
    "pilih atau turun penerimaan, invoice, CSV, atau gambar"
  ],
  "Choose or drop receipt, invoice, statement, or image": [
    "pilih atau turun penerimaan, invois, pernyataan, atau imej",
    "pilih atau turun penerimaan, invois, pernyataan, atau gambar"
  ],
  "Choose or drop receipt, proof, CSV, or image": [
    "Pilih atau turun penerimaan, bukti, CSV, atau imej",
    "pilih atau turun resep, bukti, CSV, atau gambar"
  ],
  "Choose or drop the customer's audio, video, or document": [
    "Pilih atau seret audio, video atau dokumen pelanggan",
    "Pilih atau seret audio, video, atau dokumen pelanggan"
  ],
  "Choose or drop the monthly Meta/TikTok invoice or report": [
    "Pilih atau turun invois bulanan Meta/TikTok atau laporan",
    "Pilih atau turunkan rekening bulanan Meta/TikTok atau laporan"
  ],
  "Choose or drop the source document": [
    "Pilih atau turun dokumen sumber",
    "pilih atau turun dokumen sumber"
  ],
  "Choose or drop transfer proof, receipt, bank slip, or image": [
    "pilih atau turun bukti pemindahan, penerimaan, bank slip, atau imej",
    "pilih atau turun bukti transfer, penerimaan, bank slip, atau gambar"
  ],
  "Choose orders from the list to build the envelope pages.": [
    "Pilih pesanan daripada senarai untuk menjana halaman sampul.",
    "Pilih pesanan dari daftar untuk membuat halaman amplop."
  ],
  "Choose orders or adjust the date range.": [
    "Pilih pesanan atau laraskan julat tarikh.",
    "Pilih pesanan atau sesuaikan rentang tanggal."
  ],
  "Choose orders to print": [
    "Pilih pesanan untuk dicetak",
    "Pilih pesanan untuk dicetak"
  ],
  "Choose rejected item": [
    "pilih item yang ditolak",
    "pilih item yang ditolak"
  ],
  "Choose the collection. Classics creates one code; Plush Charms creates two one-use codes. Each code makes only one item from that collection free, with free shipping.": [
    "Pilih koleksi.Classics mewujudkan satu kod; Plush Charms mewujudkan dua kod satu penggunaan.Setiap kod hanya membuat satu item daripada koleksi itu percuma, dengan penghantaran percuma.",
    "Pilih koleksi.Classics menciptakan satu kode; Plush Charms menciptakan dua kode satu penggunaan.Setiap kode membuat hanya satu item dari koleksi itu gratis, dengan pengiriman gratis."
  ],
  "Choose the matching money-in or money-out row from another bank account. Both rows will be marked as internal transfer and excluded from income/expenses.": [
    "Pilih baris yang sepadan wang-dalam atau keluar wang daripada akaun bank lain. kedua-dua baris akan ditandakan sebagai pemindahan dalaman dan dikecualikan daripada pendapatan / perbelanjaan.",
    "Pilih baris yang sesuai dengan uang-in atau uang-out dari akun bank lain. kedua baris akan ditandai sebagai transfer internal dan dikecualikan dari pendapatan / biaya."
  ],
  "Choose the sold SKU or character.": [
    "Pilih SKU atau watak yang dijual.",
    "pilih SKU yang dijual atau karakter."
  ],
  "Choose transaction": [
    "Choose Transaction",
    "Choose Transaction"
  ],
  "Choose transaction first": [
    "Pilih transaksi terlebih dahulu",
    "pilih transaksi terlebih dahulu"
  ],
  "Choose whether it was Inventory, Cost of Sales, an Operating Expense, or another asset. The credit is always Shopee PayLater Payable.": [
    "Pilih sama ada ia adalah Inventory, Kos Jualan, Kos Operasi, atau aset lain. kredit sentiasa Shopee PayLater Berbayar.",
    "Pilih apakah itu Inventory, Biaya Penjualan, Biayanya Operasi, atau aset lain. kredit selalu Shopee PayLater Payable."
  ],
  "Choose which bookkeeping section should finish this bank row. The row will appear on that page, separate from the transaction ledger, until you save the final entry.": [
    "Pilih bahagian penjagaan buku mana yang hendak selesai baris bank ini. baris akan muncul pada halaman itu, berasingan daripada baris transaksi, sehingga anda menyimpan entri akhir.",
    "Pilih bagian penjagaan buku mana yang harus menyelesaikan baris bank ini. baris akan muncul di halaman itu, terpisah dari daftar transaksi, sampai Anda menyimpan entri akhir."
  ],
  "Choose which inventory item was rejected.": [
    "Pilih item inventori mana yang ditolak.",
    "Pilih item inventory mana yang ditolak."
  ],
  "Classic Plushie": [
    "Plushie Klasik",
    "Plushie Klasik"
  ],
  "Classic plushies": [
    "Plushie klasik",
    "Plushie klasik"
  ],
  "Classics · one code": [
    "Classics · satu kod",
    "Classics · one code"
  ],
  "Classification": [
    "Pengelasan",
    "Klasifikasi"
  ],
  "Classify": [
    "Kelaskan",
    "Klasifikasikan"
  ],
  "Clear": [
    "Kosongkan",
    "Kosongkan"
  ],
  "Click a row to load its date, description, amount, and bank details into the form below.": [
    "Klik satu baris untuk memuat naik tarikh, penerangan, jumlah, dan butiran bank ke dalam borang di bawah.",
    "klik satu baris untuk mengunggah tanggal, deskripsi, jumlah, dan rincian bank ke dalam formulir di bawah."
  ],
  "Click or drop an image": [
    "klik atau turun imej",
    "klik atau turun gambar"
  ],
  "Click row to view linked transaction": [
    "Klik baris untuk melihat transaksi yang dipautkan",
    "Klik baris untuk melihat transaksi yang ditautkan"
  ],
  "Click to choose, or drag and drop a file here": [
    "klik untuk memilih, atau menarik dan turun fail di sini",
    "klik untuk memilih, atau menarik dan turun file di sini"
  ],
  "Click to replace it": [
    "klik untuk menggantikannya",
    "klik untuk menggantikan"
  ],
  "Close": [
    "Tutup",
    "Tutup"
  ],
  "Closing cash balance": [
    "menutup keseimbangan tunai",
    "menutup keseimbangan tunai"
  ],
  "Code": [
    "Kod",
    "Kode"
  ],
  "Collect payment when this order is delivered": [
    "Pembayaran yang dikumpulkan apabila pesanan ini dihantar",
    "Pembayaran yang dikumpulkan saat pesanan ini diserahkan"
  ],
  "Collected from": [
    "Diterima daripada",
    "Diterima dari"
  ],
  "Collection instruction": [
    "Pengajaran Koleksi",
    "Koleksi instruksi"
  ],
  "Collection totals come from the fulfilment sales report. When Stripe, Xendit, or TikTok pays out, record the payout here: debit Bank, credit the payment processor.": [
    "Total pengumpulan datang daripada laporan jualan pemenuhan. apabila Stripe, Xendit, atau TikTok membayar keluar, rekod pembayaran di sini: bank debit, kredit pemproses pembayaran.",
    "Total pengumpulan datang dari laporan penjualan pemenuhan.Ketika Stripe, Xendit, atau TikTok membayar keluar, catat pembayaran di sini: bank debit, kredit prosesor pembayaran."
  ],
  "Commission": [
    "Komisen",
    "Komisi"
  ],
  "Commission management": [
    "Pengurusan Jawatankuasa",
    "Kedudukan Komisi"
  ],
  "Commission rate": [
    "Kadar Komisen",
    "Tim Komisi"
  ],
  "Commission rate %": [
    "peratusan kadar komisen",
    "peratusan komisi"
  ],
  "Commission to pay": [
    "Commission to Pay",
    "Commission to Pay"
  ],
  "Commissions": [
    "Komisen",
    "Komisi"
  ],
  "Configured in Vercel": [
    "Ditetapkan dalam Vercel",
    "Diatur di Vercel"
  ],
  "Confirm AI import": [
    "Pengesahan AI Import",
    "Confirm AI import"
  ],
  "Connect Supabase before using this workspace.": [
    "Sambungkan Supabase sebelum menggunakan ruang kerja ini.",
    "Sambung Supabase sebelum menggunakan ruang kerja ini."
  ],
  "Connect your plushies to share photos and voice notes across the distance.": [
    "Sambungkan plushies anda untuk berkongsi gambar dan nota suara di sepanjang jarak.",
    "Sambungkan plushies Anda untuk berbagi foto dan nota suara di jarak."
  ],
  "Content": [
    "Kandungan",
    "Konten"
  ],
  "Content Plan": [
    "Perencanaan Kandungan",
    "Content Plan"
  ],
  "Content calendar": [
    "Content Calendar",
    "Content Calendar"
  ],
  "Content idea deleted.": [
    "Ide kandungan dipadamkan.",
    "Ide konten dihapus"
  ],
  "Content idea saved.": [
    "Ide kandungan diselamatkan.",
    "Ide konten diselamatkan"
  ],
  "Content ideas and references": [
    "Ide dan rujukan kandungan",
    "Ide dan Referensi Konten"
  ],
  "Content plan deleted.": [
    "Rancangan kandungan dihapuskan.",
    "Perencanaan konten dihapus."
  ],
  "Content plan saved.": [
    "Rancangan kandungan disimpan..",
    "Perencanaan konten disimpan."
  ],
  "Content type": [
    "Tipe Kandungan",
    "Tipe Konten"
  ],
  "Control the Print Envelope font, text size, spacing, and name box placement. Names are converted to all caps before printing.": [
    "Tetapkan fon cetakan sampul, saiz teks, jarak dan kedudukan kotak nama. Nama ditukar kepada huruf besar sebelum dicetak.",
    "Atur font cetak amplop, ukuran teks, jarak, dan posisi kotak nama. Nama diubah menjadi huruf besar sebelum dicetak."
  ],
  "Conversion": [
    "Penukaran",
    "Konversi"
  ],
  "Copy Code": [
    "Salin Kod",
    "Salin Kode"
  ],
  "Copy JSON": [
    "Salin JSON",
    "Salin JSON"
  ],
  "Copy Link": [
    "Salin Pautan",
    "Salin Tautan"
  ],
  "Copy Product Code": [
    "Kod Produk Kopi",
    "Copy Product Code"
  ],
  "Copy free order link": [
    "Salin pautan pesanan percuma",
    "Salin tautan pesanan gratis"
  ],
  "Copy link": [
    "Salin pautan",
    "Salin tautan"
  ],
  "Copy message": [
    "Copy Message",
    "Copy Message"
  ],
  "Copy setup command": [
    "Salin arahan persediaan",
    "Salin perintah penyiapan"
  ],
  "Copy this to send the customer back to Shopify.": [
    "Kopi ini untuk menghantar pelanggan kembali ke Shopify.",
    "Kopi ini untuk mengirim kembali pelanggan ke Shopify."
  ],
  "Copy was blocked by the browser. Open the link, then copy it from the address bar.": [
    "Copy telah disekat oleh pelayar.Buka pautan, kemudian salin dari bar alamat.",
    "Copy telah diblokir oleh browser. buka link, kemudian salin dari bar alamat."
  ],
  "Cost of sales": [
    "harga jualan",
    "Cost of Sales"
  ],
  "Could not create Manual Order.": [
    "Tidak boleh membuat pesanan Manual.",
    "Tidak bisa membuat Order Manual."
  ],
  "Could not create a link.": [
    "Tidak boleh membuat pautan.",
    "Tidak bisa membuat link."
  ],
  "Could not create the print PDF.": [
    "Tidak boleh mencipta cetakan PDF.",
    "Jangan bisa membuat cetakan PDF."
  ],
  "Could not delete certificate.": [
    "Tidak boleh memadamkan sijil.",
    "Tidak bisa menghapus sertifikat."
  ],
  "Could not find the transaction to edit.": [
    "Tidak boleh mencari transaksi untuk diedit.",
    "Tidak dapat menemukan transaksi untuk diedit."
  ],
  "Could not load collection submissions.": [
    "Tidak boleh memuatkan pengumpulan subsifat.",
    "Tidak bisa memuat pengumpulan sampel."
  ],
  "Could not load preorders.": [
    "Tidak boleh memuatkan pesanan.",
    "Jangan bisa menanggung preorder."
  ],
  "Could not load that TikTok order file.": [
    "Tidak boleh memuatkan fail pesanan TikTok.",
    "Tidak bisa memuat file pesanan TikTok."
  ],
  "Could not load that font file.": [
    "Tidak boleh memuatkan fail fon itu.",
    "Jangan bisa memuat file font itu."
  ],
  "Could not open document.": [
    "Tidak boleh membuka dokumen.",
    "Tidak bisa membuka dokumen."
  ],
  "Could not open preview.": [
    "Tidak boleh membuka preview.",
    "Tidak bisa membuka preview."
  ],
  "Could not remove shared media.": [
    "tidak boleh menghapuskan media yang dikongsi.",
    "tidak bisa menghapus media yang dikongsi."
  ],
  "Could not replace link.": [
    "Tidak boleh menggantikan pautan.",
    "Tidak bisa menggantikan link."
  ],
  "Could not save account settings.": [
    "Tidak boleh menyimpan tetapan akaun.",
    "Tidak bisa menyimpan pengaturan akun."
  ],
  "Could not save bookkeeping category.": [
    "Tidak boleh menyimpan kategori penjagaan buku.",
    "Tidak bisa menyimpan kategori buku."
  ],
  "Could not save customer page styling.": [
    "Tidak boleh menyimpan gaya halaman pelanggan.",
    "Tidak bisa menyimpan styling halaman pelanggan."
  ],
  "Could not save pair names.": [
    "Tidak boleh menyimpan nama pasangan.",
    "Tidak bisa menyimpan nama pasangan."
  ],
  "Could not save preorder.": [
    "Tidak boleh disimpan preorder.",
    "Tidak bisa menyimpan preorder."
  ],
  "Could not set up chart of accounts.": [
    "Tidak boleh membuat jadual akaun.",
    "Tidak bisa membuat graf akun."
  ],
  "Could not settle payment.": [
    "Tidak boleh diselesaikan pembayaran.",
    "Tidak bisa menyelesaikan pembayaran."
  ],
  "Could not unlink pair.": [
    "Tidak boleh unlink pasangan.",
    "Tidak bisa menghubungkan pasangan."
  ],
  "Could not upload accounting document.": [
    "Tidak boleh memuat naik dokumen perakaunan.",
    "Tidak bisa memuat dokumen akuntansi."
  ],
  "Courier": [
    "Kurier",
    "Kurir"
  ],
  "Create 2 Plush Charm codes": [
    "Cipta 2 kod Plush Charm",
    "Buat 2 kode Plush Charm"
  ],
  "Create Classic Plushie code": [
    "Create Classic Plushie Code",
    "Create Classic Plushie Code"
  ],
  "Create General Journal entry": [
    "Cipta catatan Jurnal Am",
    "Buat entri Jurnal Umum"
  ],
  "Create a bookkeeping transaction from this bank row": [
    "Mengcipta transaksi penjagaan buku dari barisan bank ini",
    "Menghasilkan transaksi penyewaan buku dari baris bank ini"
  ],
  "Create a certificate ID, then copy the secure link to write onto its NFC card.": [
    "Create a certificate ID, then copy the secure link to write on its NFC card.",
    "Create a certificate ID, then copy the secure link to write on its NFC card."
  ],
  "Create account": [
    "Cipta akaun",
    "Buat akun"
  ],
  "Create an NFC link": [
    "Mengcipta pautan NFC",
    "mencipta link NFC"
  ],
  "Create creator logins, assign unique discount codes, and control commission rates.": [
    "Create creator logins, assign unique discount codes, dan control commission rates.",
    "Create creator logins, assign unique discount codes, dan control commission rates."
  ],
  "Create manual order": [
    "Menghasilkan pesanan manual",
    "Menghasilkan pesanan manual"
  ],
  "Create missing code": [
    "Cipta kod yang tiada",
    "Buat kode yang belum ada"
  ],
  "Create new accounts directly from Inventory, Expenses, Assets, or Marketing by choosing + New account in the entry form.": [
    "Mengcipta akaun baru secara langsung daripada Inventory, Perbelanjaan, Aset, atau Pemasaran dengan memilih + Akaun Baru dalam borang kemasukan.",
    "Mengcipta akun baru langsung dari Inventory, Perbelanjaan, Aset, atau Pemasaran dengan memilih + akun baru dalam formulir masuk."
  ],
  "Create new login": [
    "Cipta log masuk baharu",
    "Buat login baru"
  ],
  "Create one from a bookkeeping entry form using + New account.": [
    "Cipta satu daripada borang catatan simpan kira menggunakan + Akaun baharu.",
    "Buat dari formulir entri pembukuan menggunakan + Akun baru."
  ],
  "Create preorder": [
    "Cipta prapesanan",
    "Buat prapesan"
  ],
  "Create secure link": [
    "mencipta pautan yang selamat",
    "mencipta link yang aman"
  ],
  "Create the accounts you want to use in the new Monthly Journal only.": [
    "mencipta akaun yang anda ingin gunakan dalam jurnal bulanan baru sahaja.",
    "mencipta akun yang ingin Anda gunakan di New Monthly Journal hanya."
  ],
  "Create the first manual order on the left.": [
    "mencipta pesanan manual pertama di sebelah kiri.",
    "mencipta pesanan manual pertama di sebelah kiri."
  ],
  "Create your first creator above.": [
    "Cipta pencipta pertama anda di atas.",
    "Buat kreator pertama Anda di atas."
  ],
  "Created": [
    "Dicipta",
    "Dibuat"
  ],
  "Created by": [
    "dicipta oleh",
    "dicipta oleh"
  ],
  "Creating Shopify code...": [
    "Mengcipta kod Shopify...",
    "Creating Shopify code..."
  ],
  "Creating a secure preview link from Supabase.": [
    "mencipta pautan pra-penglihatan yang selamat dari Supabase.",
    "Mengcipta pautan preview yang aman dari Supabase."
  ],
  "Creating...": [
    "Sedang mencipta...",
    "Sedang membuat..."
  ],
  "Creator": [
    "Pencipta",
    "Kreator"
  ],
  "Creator Accounts": [
    "Akaun Pencipta",
    "Creator Accounts"
  ],
  "Creator Dashboard": [
    "Papan Pemuka Pencipta",
    "Dasbor Kreator"
  ],
  "Creator Program": [
    "Program Pencipta",
    "Program Kreator"
  ],
  "Creator Sales": [
    "Jualan Pencipta",
    "Penjualan Kreator"
  ],
  "Creator accounts": [
    "Akaun Pencipta",
    "Creator Accounts"
  ],
  "Creator analytics": [
    "Creator Analytics",
    "Creator Analytics"
  ],
  "Creator code": [
    "Creator Code",
    "Creator Code"
  ],
  "Creator display name": [
    "Nama paparan pencipta",
    "Nama tampilan Creator"
  ],
  "Creator link": [
    "Pautan pencipta",
    "Tautan kreator"
  ],
  "Creator name": [
    "Nama Pencipta",
    "Nama Pencipta"
  ],
  "Creator name or handle": [
    "Nama Pencipta atau Mengendalikan",
    "Nama atau tangan pencipta"
  ],
  "Creator overview": [
    "Creator Overview",
    "Creator Overview"
  ],
  "Creator profile not ready yet": [
    "Profil Pencipta belum siap",
    "Profil Pencipta belum siap"
  ],
  "Creator revenue": [
    "Creator Revenue",
    "Creator Revenue"
  ],
  "Creator sales": [
    "Jualan Pencipta",
    "Penjualan Kreator"
  ],
  "Creator sample codes could not refresh. Please retry.": [
    "Kod sampel pencipta tidak boleh diperbaharui. sila retry.",
    "Code sampel Creator tidak bisa diperbaharui. silakan retry."
  ],
  "Creator view hides customer private details.": [
    "Creator View menyembunyikan maklumat peribadi pelanggan.",
    "Creator view menyembunyikan detail privasi pelanggan."
  ],
  "Credit": [
    "Kredit",
    "Kredit"
  ],
  "Credit Owner Capital": [
    "Kapital Pemilik Kredit",
    "Kredit Owner Capital"
  ],
  "Credit Shopee PayLater Payable": [
    "Kredit Pemiutang Shopee PayLater",
    "Kredit Utang Shopee PayLater"
  ],
  "Credit account": [
    "Kredit Akaun",
    "Kredit Account"
  ],
  "Credit opening balance amount": [
    "Bajet Pembukaan Kredit",
    "Batas Keuangan Pembukaan Kredit"
  ],
  "Current Assets": [
    "Aktiviti semasa",
    "Aktiva Current"
  ],
  "Current earnings": [
    "Penghasilan semasa",
    "Penghasilan saat ini"
  ],
  "Current net profit from saved transactions.": [
    "Kepuasan bersih semasa daripada transaksi disimpan.",
    "Keputusan keuntungan bersih dari transaksi yang disimpan."
  ],
  "Current profit and loss": [
    "Kepentingan dan kerugian semasa",
    "Kepentingan dan kerugian saat ini"
  ],
  "Current status": [
    "Status semasa",
    "status saat ini"
  ],
  "Current tier": [
    "Tingkat semasa",
    "Ternel Current"
  ],
  "Current year earnings": [
    "Penghasilan Tahun Ini",
    "Penghasilan Tahun Ini"
  ],
  "Customer": [
    "Pelanggan",
    "Pelanggan"
  ],
  "Customer Name": [
    "Nama Pelanggan",
    "Nama Pelanggan"
  ],
  "Customer and order": [
    "Pelanggan dan Pesanan",
    "Pelanggan dan Pesanan"
  ],
  "Customer collection submissions": [
    "Pengumpulan Pelanggan Penghantaran",
    "Koleksi Pelanggan"
  ],
  "Customer name": [
    "Nama pelanggan",
    "Nama pelanggan"
  ],
  "Customer page styling saved.": [
    "Styling halaman pelanggan disimpan.",
    "Customer page styling saved."
  ],
  "Customer-page preview opened. It expires in 15 minutes and does not affect the live link.": [
    "Panduan halaman pelanggan dibuka. ia tamat tempoh dalam 15 minit dan tidak menjejaskan pautan langsung.",
    "Predview halaman pelanggan terbuka. ia tamat dalam 15 menit dan tidak mempengaruhi tautan langsung."
  ],
  "DELETE": [
    "PADAM",
    "HAPUS"
  ],
  "DOCUMENT INBOX": [
    "DOKUMEN INBOX",
    "DOCUMENT INBOX"
  ],
  "DONE": [
    "SELESAI",
    "SELESAI"
  ],
  "DRAGON WARRIOR": [
    "NAMA YANG DIKENALI IALAH DRAGON WARRIOR.",
    "DRAGON WARRIOR"
  ],
  "DROP RECEIPT OR OPEN FILES": [
    "DROP RECEIPT ATAU OPEN FILES",
    "DROP RECEIPT ATAU OPEN FILES"
  ],
  "Dashboard": [
    "Papan pemuka",
    "Dasbor"
  ],
  "Database connection:": [
    "Sambungan pangkalan data:",
    "Koneksi basis data:"
  ],
  "Date": [
    "Tarikh",
    "Tanggal"
  ],
  "Date bought": [
    "Data dibeli",
    "Data dibeli"
  ],
  "Date received": [
    "Data yang diterima",
    "Data yang diterima"
  ],
  "Date, Description, Debit, Credit, Balance...": [
    "Tahun, Penerangan, Debit, Kredit, Keseimbangan...",
    "Tanggal, Penerangan, Debit, Kredit, Keseimbangan..."
  ],
  "Deactivate": [
    "Nyahaktifkan",
    "Nonaktifkan"
  ],
  "Debit": [
    "Debit",
    "Debit"
  ],
  "Debit Drawings": [
    "Debit Ambilan",
    "Debit Prive"
  ],
  "Debit Operating Expense": [
    "Pengeluaran Operasi Debit",
    "Pengeluaran Operasi Debit"
  ],
  "Debit Owner Drawings": [
    "Debit Ambilan Pemilik",
    "Debit Prive Pemilik"
  ],
  "Debit account": [
    "Akaun Debit",
    "Akaun Debit"
  ],
  "Debit opening balance amount": [
    "Bajet Pembukaan Debit Jumlah",
    "Batas pembukaan debit"
  ],
  "Delete": [
    "Padam",
    "Hapus"
  ],
  "Deleted account": [
    "Akaun yang dikecualikan",
    "Akaun yang dicintai"
  ],
  "Delivery": [
    "Penghantaran",
    "Pengiriman"
  ],
  "Delivery address": [
    "alamat penghantaran",
    "alamat pengiriman"
  ],
  "Deposit": [
    "Deposit",
    "Deposit"
  ],
  "Deposit Paid": [
    "Deposit Pay",
    "Deposit Pay"
  ],
  "Deposit amount": [
    "jumlah deposit",
    "jumlah deposit"
  ],
  "Deposit paid": [
    "Pembayaran Deposit",
    "Deposit Pay"
  ],
  "Deposit received (RM)": [
    "Deposit diterima (RM)",
    "Deposit diterima (RM)"
  ],
  "Deposit-paid and on-credit transactions will appear here until they are marked paid.": [
    "Transaksi deposit-bayar dan pada kredit akan muncul di sini sehingga mereka ditandakan dibayar.",
    "transaksi deposit-pay dan on-credit akan muncul di sini sampai mereka ditandai dibayar."
  ],
  "Deposits and credit purchases": [
    "Pembelian Deposit dan Kredit",
    "Pembelian Deposit dan Kredit"
  ],
  "Description": [
    "Penerangan",
    "Deskripsi"
  ],
  "Description template": [
    "Templat Penerangan",
    "Description template"
  ],
  "Descriptions appear beside their account in brackets; the journal note is shown below each entry.": [
    "Penerangan muncul di sebelah akaun mereka dalam brackets; nota jurnal ditunjukkan di bawah setiap entri.",
    "Penerangan muncul di samping akun mereka dalam brackets; catatan jurnal ditampilkan di bawah setiap entri."
  ],
  "Details": [
    "Butiran",
    "Detail"
  ],
  "Detected type": [
    "Tipe yang ditemui",
    "Tipe yang ditemui"
  ],
  "Difference": [
    "Perbezaan",
    "Selisih"
  ],
  "Disabled": [
    "Dinyahaktifkan",
    "Dinonaktifkan"
  ],
  "Discard draft": [
    "Rancangan Discard",
    "Rencana Discard"
  ],
  "Discount": [
    "Diskaun",
    "Diskon"
  ],
  "Discount code": [
    "Kod Discount",
    "Diskon Code"
  ],
  "Discount codes are saved uppercase and must be unique.": [
    "Kod diskaun disimpan di atas dan mesti unik.",
    "Kod diskon disimpan di atas dan harus unik."
  ],
  "Discounts": [
    "Diskaun",
    "Diskon"
  ],
  "Dismiss": [
    "Tutup",
    "Tutup"
  ],
  "Display name": [
    "Nama paparan",
    "Nama tampilan"
  ],
  "Document": [
    "Dokumen",
    "Dokumen"
  ],
  "Download CSV": [
    "Muat turun CSV",
    "Unduh CSV"
  ],
  "Download General Journal CSV": [
    "Muat turun CSV Jurnal Am",
    "Unduh CSV Jurnal Umum"
  ],
  "Download TikTok order file": [
    "Download TikTok fail pesanan",
    "Download TikTok file pesanan"
  ],
  "Download customer message": [
    "Muat turun mesej pelanggan",
    "Unduh pesan pelanggan"
  ],
  "Download message": [
    "Muat turun mesej",
    "Unduh pesan"
  ],
  "Drag in the payment receipt first.": [
    "Drag dalam penerimaan pembayaran terlebih dahulu.",
    "Drag di penerimaan pembayaran pertama."
  ],
  "Drag payment PDFs/images here, or choose files": [
    "Drag pembayaran PDF/gambar di sini, atau pilih fail",
    "Drag pembayaran PDF/gambar di sini, atau pilih file"
  ],
  "Drawings": [
    "Ambilan",
    "Prive"
  ],
  "Drop a PDF or CSV statement to start matching transactions from your bank.": [
    "Hantar kenyataan PDF atau CSV untuk memulakan transaksi yang sepadan dari bank anda.",
    "Hantar pernyataan PDF atau CSV untuk memulai transaksi yang sesuai dari bank Anda."
  ],
  "Drop file here": [
    "Seret fail ke sini",
    "Seret file ke sini"
  ],
  "Drop label PDF or open files": [
    "Seret PDF label atau buka fail",
    "Seret PDF label atau buka file"
  ],
  "Drop receipt or screenshot here": [
    "Drop receipt atau screenshot di sini",
    "Drop receipt atau screenshot di sini"
  ],
  "Drop source document here": [
    "Drop sumber dokumen di sini",
    "Drop source document di sini"
  ],
  "Drop the accountant CSV here to validate every row before it touches the book.": [
    "Hantar akauntan CSV di sini untuk mengesahkan setiap baris sebelum ia menyentuh buku.",
    "Hantar akuntan CSV di sini untuk mengevaluasi setiap baris sebelum ia menyentuh buku."
  ],
  "Drop the monthly proof here": [
    "Letakkan bukti bulanan di sini",
    "Let the monthly proof here"
  ],
  "Drop the monthly source document first.": [
    "Penghapus dokumen sumber bulanan terlebih dahulu.",
    "Penghapus dokumen sumber bulanan terlebih dahulu."
  ],
  "Due": [
    "Perlu dibayar",
    "Jatuh tempo"
  ],
  "Due date": [
    "Tahun Dua",
    "Dua tanggal"
  ],
  "Each inventory item is shown by FIFO batch. Sales consume the earliest batch first; rejected inventory is removed as an expense.": [
    "Setiap item inventori ditunjukkan oleh FIFO batch. jualan mengkonsumsi batch yang paling awal terlebih dahulu; inventori yang ditolak dihapuskan sebagai kos.",
    "Setiap item inventori ditunjukkan oleh FIFO batch. penjualan mengkonsumsi batch pertama; inventori yang ditolak dihapus sebagai biaya."
  ],
  "Each paired label prints immediately after its packing slip.": [
    "Setiap label yang dipadankan dicetak selepas slip pembungkusannya.",
    "Setiap label yang dipasangkan dicetak setelah slip pengemasannya."
  ],
  "Each row can be matched to an existing transaction, used to create a new entry, marked as sales already recorded, ignored, or removed.": [
    "Setiap baris boleh disesuaikan dengan transaksi yang sedia ada, digunakan untuk mewujudkan entri baru, ditandakan sebagai jualan yang telah direkodkan, diabaikan, atau dihapuskan.",
    "Setiap baris dapat disesuaikan dengan transaksi yang ada, digunakan untuk membuat entri baru, ditandai sebagai penjualan sudah tercatat, diabaikan, atau dihapus."
  ],
  "East Malaysia": [
    "Melayu Timur",
    "Melayu Timur"
  ],
  "Edit": [
    "Edit",
    "Edit"
  ],
  "Edit account": [
    "Edit Account",
    "Edit Account"
  ],
  "Edit creator": [
    "Edit Creator",
    "Edit Creator"
  ],
  "Edit profile": [
    "Edit Profile",
    "Edit Profile"
  ],
  "Edit transaction": [
    "Edit Transaction",
    "Edit Transaction"
  ],
  "Editable preview": [
    "Pratonton boleh diedit",
    "Pratinjau dapat diedit"
  ],
  "Eligible subtotal": [
    "Suptotal yang boleh dipilih",
    "Eligible subtotal"
  ],
  "Email": [
    "E-mel",
    "Email"
  ],
  "Email / login": [
    "E-mel / log masuk",
    "Email / login"
  ],
  "Enable Meta CAPI purchase tracking": [
    "Aktifkan penjejakan pembelian Meta CAPI",
    "Aktifkan pelacakan pembelian Meta CAPI"
  ],
  "Enter a deposit amount that is more than 0 and less than the total.": [
    "Masukkan jumlah deposit yang lebih daripada 0 dan kurang daripada jumlah.",
    "Masukkan jumlah deposit yang lebih dari 0 dan kurang dari total."
  ],
  "Enter a username, display name, and password of at least 8 characters.": [
    "Masukkan nama pengguna, nama paparan, dan kata laluan sekurang-kurangnya 8 aksara.",
    "Masukkan nama pengguna, nama tampilan, dan kata sandi setidaknya 8 karakter."
  ],
  "Enter a valid document amount.": [
    "Masukkan jumlah dokumen yang sah.",
    "Masukkan jumlah dokumen yang valid."
  ],
  "Enter a valid transaction amount.": [
    "Masukkan jumlah transaksi yang sah.",
    "Mengambil jumlah transaksi yang valid."
  ],
  "Enter an amount and select an account to preview what the system will do.": [
    "Masukkan jumlah dan pilih akaun untuk melihat apa yang akan dilakukan oleh sistem.",
    "Masukkan jumlah dan pilih akun untuk melihat apa yang akan dilakukan sistem."
  ],
  "Enter an amount to preview posting": [
    "Masukkan jumlah untuk posting pra-penglihatan",
    "Masukkan jumlah untuk posting pra-penglihatan"
  ],
  "Enter any 2 fields and the missing one calculates": [
    "Di dalam mana-mana 2 medan dan yang hilang satu mengira",
    "Di dalam 2 medan dan yang hilang satu menghitung"
  ],
  "Enter at least one character quantity and price.": [
    "Masukkan sekurang-kurangnya satu watak kuantiti dan harga.",
    "Tandakan setidaknya satu karakter jumlah dan harga."
  ],
  "Enter how many inventory units are used per sale.": [
    "Di antara berapa banyak unit inventori yang digunakan per jualan.",
    "Di antara berapa banyak unit inventori yang digunakan per jualan."
  ],
  "Enter order IDs or tick orders from the list.": [
    "Masukkan ID pesanan atau tandakan pesanan daripada senarai.",
    "Masukkan ID pesanan atau centang pesanan dari daftar."
  ],
  "Enter order IDs separated by commas or spaces, or select orders from the list below.": [
    "Masukkan ID pesanan dipisahkan dengan koma atau ruang, atau pilih pesanan daripada senarai di bawah.",
    "Masukkan ID pesanan dipisahkan dengan koma atau spasi, atau pilih pesanan dari daftar di bawah."
  ],
  "Enter order IDs, choose a stage, or select every order shown in that stage.": [
    "Masukkan ID pesanan, pilih peringkat atau pilih semua pesanan dalam peringkat itu.",
    "Masukkan ID pesanan, pilih tahap, atau pilih semua pesanan pada tahap tersebut."
  ],
  "Enter order number": [
    "Nombor pesanan Dalam",
    "Nombor Order Enter"
  ],
  "Enter the NFC card password first.": [
    "Masukkan kata laluan kad NFC terlebih dahulu.",
    "Masukkan kata sandi kartu NFC pertama."
  ],
  "Enter the operating cost amount used for the month.": [
    "Di dalam jumlah kos operasi yang digunakan untuk bulan.",
    "Di dalam jumlah biaya operasional yang digunakan untuk bulan."
  ],
  "Enter the order number into a row to pull in the customer name, phone number, and address.": [
    "Masukkan nombor pesanan ke dalam baris untuk menarik dalam nama pelanggan, nombor telefon, dan alamat.",
    "Masukkan nomor pesanan ke dalam baris untuk menarik nama pelanggan, nomor telepon, dan alamat."
  ],
  "Enter tracking number": [
    "Nombor Pengesanan Enter",
    "Nombor Pengesanan Enter"
  ],
  "Entry": [
    "Catatan",
    "Entri"
  ],
  "Envelope print settings": [
    "Tetapan cetakan sampul",
    "Pengaturan cetak amplop"
  ],
  "Envelope print settings could not be saved.": [
    "Pengaturan cetak Envelope tidak boleh disimpan.",
    "Pengaturan cetak Envelope tidak dapat disimpan."
  ],
  "Equity": [
    "Ekuiti",
    "Ekuitas"
  ],
  "Error": [
    "Ralat",
    "Kesalahan"
  ],
  "Event ID": [
    "ID peristiwa",
    "ID peristiwa"
  ],
  "Every Plush Charm order already has an Our Link ID.": [
    "Setiap pesanan Plush Charm sudah mempunyai ID Link Kami.",
    "Setiap pesanan Plush Charm sudah memiliki ID Link Kami."
  ],
  "Every bookkeeping transaction is converted into debit and credit journal lines. This is the formal journal before posting to T accounts.": [
    "Setiap transaksi penjagaan buku ditukar kepada garis jurnal debit dan kredit. ini adalah jurnal rasmi sebelum posting ke akaun T.",
    "Setiap transaksi pendaftaran ditukar ke dalam garis jurnal debit dan kredit. ini adalah jurnal formal sebelum posting ke akun T."
  ],
  "Every imported Shopee receipt is attached automatically. Classify each purchase, or select several and apply a Shopee-only shortcut.": [
    "Setiap penerimaan Shopee yang diimport dilampirkan secara automatik.Belaskan setiap pembelian, atau pilih beberapa dan gunakan singkatan Shopee sahaja.",
    "Setiap resep Shopee yang diimport secara otomatis ditambahkan.Belaskan setiap pembelian, atau pilih beberapa dan gunakan singkatan Shopee saja."
  ],
  "Every money-in and money-out record saved from the bookkeeping category pages.": [
    "Setiap rekod wang masuk dan keluar disimpan daripada halaman kategori buku.",
    "Setiap catatan uang-in dan uang-out disimpan dari halaman kategori buku."
  ],
  "Every order is paired with either its actual shipping label or a clear manual-label instruction page.": [
    "Setiap pesanan dipadankan dengan label penghantaran sebenar atau halaman arahan label manual yang jelas.",
    "Setiap pesanan dipasangkan dengan label pengiriman sebenarnya atau halaman petunjuk label manual yang jelas."
  ],
  "Every receipt, invoice, payment proof, or source document attached to a bookkeeping transaction appears here.": [
    "Semua penerimaan, invois, bukti pembayaran, atau dokumen sumber yang dilampirkan kepada transaksi penjagaan buku muncul di sini.",
    "Semua penerimaan, invois, bukti pembayaran, atau dokumen sumber yang ditambahkan ke transaksi pendaftaran muncul di sini."
  ],
  "Every recorded import, edit, status change, print, and deletion.": [
    "Semua rekod import, edit, perubahan status, cetakan dan pemadaman.",
    "Semua catatan impor, edit, perubahan status, cetak, dan penghapusan."
  ],
  "Example: 123456789012345": [
    "Contoh: 123456789012345",
    "Contoh: 123456789012345"
  ],
  "Example: 124": [
    "Contoh: 124",
    "Contoh: 124"
  ],
  "Example: 1359, 1360, 1361": [
    "Contoh: 1359, 1360, 1361",
    "Contoh: 1359, 1360, 1361"
  ],
  "Example: 1402, 1403, 1404": [
    "Contoh: 1402, 1403, 1404",
    "Contoh: 1402, 1403, 1404"
  ],
  "Example: 1468, 1469, 1470": [
    "Contoh: 1468, 1469, 1470",
    "Contoh: 1468, 1469, 1470"
  ],
  "Example: 1486": [
    "Contoh: 1486",
    "Contoh: 1486"
  ],
  "Example: 6100": [
    "Contoh: 6100",
    "Contoh: 6100"
  ],
  "Example: Carton handling cost, fulfilment materials...": [
    "Sebagai contoh: kos pemprosesan karton, bahan-bahan pengisian...",
    "Sebagai contoh: biaya pengendalian karton, bahan pemenuhan..."
  ],
  "Example: Customer story angle": [
    "Sampai: sudut cerita pelanggan",
    "Sampai: sudut cerita pelanggan"
  ],
  "Example: Father's Day plushie story": [
    "Sebuah contoh: Kisah Plushie Hari Bapa",
    "Sebuah contoh: Kisah Plushie Hari Bapa"
  ],
  "Example: June Billy plush batch": [
    "Sebuah contoh: Jun Billy plush batch",
    "Sampai: Juni Billy plush batch"
  ],
  "Example: Labour, samples, JnT...": [
    "Penggunaan contoh: kerja, sampel, JnT...",
    "Pengalaman, contoh, dan lain sebagainya"
  ],
  "Example: Maybank balance at business start": [
    "Sebuah contoh: keseimbangan Maybank pada permulaan perniagaan",
    "Sebuah contoh: Maybank balance pada awal bisnis"
  ],
  "Example: Meta Ads - July 2026": [
    "Sebagai contoh: Meta Ads - Julai 2026",
    "Sampai: Meta Ads - Juli 2026"
  ],
  "Example: Meta Ads, TikTok Ads...": [
    "Sebagai contoh: Meta Ads, TikTok Ads...",
    "Sampai: Meta Ads, TikTok Ads..."
  ],
  "Example: NFC Cards, Labour, Meta Ads": [
    "Sebagai contoh: NFC Cards, Labour, Meta Ads",
    "Sampai: NFC Kartu, Labour, Meta Ads"
  ],
  "Example: Owner capital injection": [
    "Sejarah: Injeksi modal pemilik",
    "Sampai: Injeksi modal pemilik"
  ],
  "Example: Owner withdrawal for personal use": [
    "Sebuah contoh: Pengunduran diri pemilik untuk kegunaan peribadi",
    "Sampai: Pemilik pengunduran diri untuk kegunaan pribadi"
  ],
  "Example: Packaging": [
    "Sampai contoh: Pembungkusan",
    "Sampai: Pembungkusan"
  ],
  "Example: Packaging from Shopee on {paid_date}": [
    "Sebagai contoh: Pembungkusan daripada Shopee pada {paid_date}",
    "Sampai: Pembungkusan dari Shopee pada {paid_date}"
  ],
  "Example: Pixel installed through Shopify customer events. TikTok tracking not connected yet.": [
    "Contoh: Pixel dipasang melalui peristiwa pelanggan Shopify. Penjejakan TikTok belum disambungkan.",
    "Contoh: Pixel terpasang melalui peristiwa pelanggan Shopify. Pelacakan TikTok belum terhubung."
  ],
  "Example: Plush toy stock, bubble wrap, or Shopify voucher": [
    "Sebagai contoh: stok mainan Plush, bubble wrap, atau Shopify voucher",
    "Sebagai contoh: Plush stok mainan, bubble wrap, atau Shopify voucher"
  ],
  "Example: Pop-up booth sales, manual sales...": [
    "Sebagai contoh: jualan pop-up, jualan manual...",
    "Sampai: Pop-up booth sales, manual sales..."
  ],
  "Example: Printer, heat press machine...": [
    "Sebagai contoh: pencetak, mesin percetakan haba...",
    "Sampai: pencetak, mesin cetak panas..."
  ],
  "Example: Shopee PayLater purchase for packaging": [
    "Sebagai contoh: Shopee PayLater membeli untuk pembungkusan",
    "Sampai: Shopee PayLater pembelian untuk pembungkusan"
  ],
  "Example: Shopee PayLater purchase for {month}": [
    "Contoh: Pembelian Shopee PayLater untuk {month}",
    "Contoh: Pembelian Shopee PayLater untuk {month}"
  ],
  "Example: Shopify subscription - March 2026": [
    "Sebagai contoh: langganan Shopify - Mac 2026",
    "Sampai: langganan Shopify - Maret 2026"
  ],
  "Example: Software": [
    "Software Contoh",
    "Sampai: Software"
  ],
  "Example: Speaker, wax seal, bubble wrap...": [
    "Sebagai contoh: Speaker, wax seal, bubble wrap...",
    "Sampai: Speaker, wax seal, bubble wrap..."
  ],
  "Example: Stripe payout to bank": [
    "Sebuah contoh: Stripe pembayaran kepada bank",
    "Sampai: Stripe pembayaran ke bank"
  ],
  "Example: TikTok hook example": [
    "Sebuah contoh: TikTok Hook contoh",
    "Sampai: TikTok Hook contoh"
  ],
  "Example: Weekend booth sales": [
    "Sejarah: jualan hujung minggu booth",
    "Sampai: Penjualan Booth Weekend"
  ],
  "Existing creator account": [
    "Akaun Pencipta yang Ada",
    "Akaun Pencipta yang Ada"
  ],
  "Existing order numbers are updated without removing status, tracking, notes, or photos.": [
    "Nombor pesanan sedia ada dikemas kini tanpa membuang status, penjejakan, nota atau foto.",
    "Nomor pesanan yang ada diperbarui tanpa menghapus status, pelacakan, catatan, atau foto."
  ],
  "Existing transaction": [
    "transaksi yang sedia ada",
    "transaksi yang ada"
  ],
  "Exit focus": [
    "Exit Focus",
    "Exit Focus"
  ],
  "Exit full screen": [
    "Exit Full Screen",
    "Exit Full Screen"
  ],
  "Expense": [
    "Perbelanjaan",
    "Pengeluaran"
  ],
  "Expense breakdown": [
    "Pengurangan Perbelanjaan",
    "Pengurangan biaya"
  ],
  "Expense categories": [
    "Kategori Perbelanjaan",
    "Kategori Pengeluaran"
  ],
  "Expenses": [
    "Perbelanjaan",
    "Pengeluaran"
  ],
  "Export CSV": [
    "Eksport CSV",
    "Ekspor CSV"
  ],
  "Export manual orders": [
    "pesanan manual eksport",
    "Export manual order"
  ],
  "Export to Shopify": [
    "Eksport ke Shopify",
    "Ekspor ke Shopify"
  ],
  "Exporting...": [
    "Sedang mengeksport...",
    "Sedang mengekspor..."
  ],
  "Express": [
    "Ekspres",
    "Ekspres"
  ],
  "FIFO batch details": [
    "FIFO batch detail",
    "FIFO batch detail"
  ],
  "FINANCIAL POSITION": [
    "POSISI KEWANGAN",
    "POSISI KEUANGAN"
  ],
  "FINANCIAL REPORTING": [
    "RAPORAN KEWANGAN",
    "RAPORAN KEUANGAN"
  ],
  "FINISH CREATING ORDER": [
    "SELESAIKAN PENCIPTAAN PESANAN",
    "SELESAIKAN PEMBUATAN PESANAN"
  ],
  "FREE-IVAN10": [
    "FREE-IVAN10",
    "FREE-IVAN10"
  ],
  "Facebook": [
    "Facebook",
    "Facebook"
  ],
  "Favourite person": [
    "Orang kesayangan",
    "Orang tersayang"
  ],
  "Fees": [
    "Fi",
    "Biaya"
  ],
  "Female": [
    "Perempuan",
    "Perempuan"
  ],
  "File": [
    "Fail",
    "File"
  ],
  "File ready. Drop another file to replace it.": [
    "File ready. drop file lain untuk menggantikannya.",
    "File ready. drop file lain untuk menggantikannya."
  ],
  "Files": [
    "Fail",
    "File"
  ],
  "Files linked to transactions": [
    "File yang dikaitkan dengan transaksi",
    "File yang terhubung dengan transaksi"
  ],
  "Filter by source": [
    "Filter by Source",
    "Filter by Source"
  ],
  "Filter by stage": [
    "Tapis mengikut peringkat",
    "Filter berdasarkan tahap"
  ],
  "Financial Reports": [
    "Raporan Kewangan",
    "Raporan Keuangan"
  ],
  "First plushie": [
    "Plushie Pertama",
    "First Plushie"
  ],
  "Fixed amount": [
    "Amaun tetap",
    "Jumlah tetap"
  ],
  "Focus full screen": [
    "Focus Full Screen",
    "Focus Full Screen"
  ],
  "Follow up": [
    "Follow Up",
    "Follow Up"
  ],
  "Font file": [
    "Font File",
    "Font file"
  ],
  "Font preview": [
    "Pratonton fon",
    "Pratinjau font"
  ],
  "Font size": [
    "Saiz fon",
    "Ukuran font"
  ],
  "Font, size, spacing, and text box placement are managed in Settings / Print Settings.": [
    "Fon, saiz, jarak dan kedudukan kotak teks diurus dalam Tetapan / Tetapan Cetakan.",
    "Font, ukuran, jarak, dan posisi kotak teks diatur di Pengaturan / Pengaturan Cetak."
  ],
  "For": [
    "Untuk",
    "Untuk"
  ],
  "For order numbers longer than 4 characters, use the last 4 letters or numbers. Example: #TT1032 uses 1032.": [
    "Untuk nombor pesanan melebihi 4 aksara, gunakan 4 huruf atau nombor terakhir. Contoh: #TT1032 menggunakan 1032.",
    "Untuk nomor pesanan lebih dari 4 karakter, gunakan 4 huruf atau angka terakhir. Contoh: #TT1032 menggunakan 1032."
  ],
  "Free": [
    "Percuma",
    "Gratis"
  ],
  "Free Creator Sample": [
    "Sampel Pencipta Percuma",
    "Sampel Kreator Gratis"
  ],
  "Free code": [
    "Free Code",
    "Free Code"
  ],
  "Free order code": [
    "Kod Pesanan Bebas",
    "Free Order Code"
  ],
  "Free product": [
    "Produk Bebas",
    "Produk Gratis"
  ],
  "Free product collection": [
    "Kumpulan Produk Bebas",
    "Free Product Collection"
  ],
  "From": [
    "Dari",
    "Dari"
  ],
  "Fulfilment": [
    "Pengurusan Pesanan",
    "Pemenuhan Pesanan"
  ],
  "Fulfilment Settings": [
    "Tetapan Pengurusan Pesanan",
    "Pengaturan Pemenuhan Pesanan"
  ],
  "Fulfilment staff": [
    "Kakitangan pengurusan pesanan",
    "Staf pemenuhan pesanan"
  ],
  "Full screen": [
    "Skrin penuh",
    "Layar penuh"
  ],
  "Fully matched": [
    "Tepat disesuaikan",
    "Total matched"
  ],
  "Funding source": [
    "sumber asas",
    "sumber dasar"
  ],
  "Gender": [
    "Jantina",
    "Jenis kelamin"
  ],
  "General Journal": [
    "Journal Umum",
    "Journal Umum"
  ],
  "Generate": [
    "Jana",
    "Buat"
  ],
  "Generate Our Link IDs": [
    "Jana ID Our Link",
    "Buat ID Our Link"
  ],
  "Generate Shopify link": [
    "Jana pautan Shopify",
    "Buat tautan Shopify"
  ],
  "Generate a paid customer checkout link": [
    "Menghasilkan pautan cek pelanggan berbayar",
    "Menghasilkan link cek pelanggan yang dibayar"
  ],
  "Generated on": [
    "Dijana pada",
    "Dibuat pada"
  ],
  "Generating Our Link IDs...": [
    "Sedang menjana ID Our Link...",
    "Sedang membuat ID Our Link..."
  ],
  "Gross profit": [
    "Gross Profit",
    "Gross Profit"
  ],
  "HUNNIE": [
    "HUNNIE",
    "HUNNIE"
  ],
  "Has transactions": [
    "transaksi mereka",
    "transaksi mereka"
  ],
  "Heading": [
    "Tajuk",
    "Judul"
  ],
  "Hide": [
    "Sembunyikan",
    "Sembunyikan"
  ],
  "History": [
    "Sejarah",
    "Riwayat"
  ],
  "How this works": [
    "Bagaimana ini berfungsi",
    "Bagaimana hal ini bekerja"
  ],
  "ID Website Link": [
    "Pautan laman web ID",
    "Tautan situs web ID"
  ],
  "ID website link": [
    "Pautan laman web ID",
    "Tautan situs web ID"
  ],
  "IDEA BRAINSTORMING": [
    "SUMBANG SARAN IDEA",
    "CURAH PENDAPAT IDE"
  ],
  "IMPORT PDF STATEMENT": [
    "IMPORT PENYATA PDF",
    "IMPOR REKENING KORAN PDF"
  ],
  "INCOME STATEMENT": [
    "RELATOR INCOME",
    "INCOME STATEMENT"
  ],
  "Idea Brainstorming": [
    "Sumbang Saran Idea",
    "Curah Pendapat Ide"
  ],
  "Idea moved to Planned Content.": [
    "Ide dipindahkan ke Kandungan yang dirancang.",
    "Ide yang dipindahkan ke Konten yang direncanakan."
  ],
  "Idea title": [
    "Idea Title",
    "Idea Title"
  ],
  "Identifier": [
    "Pengenal",
    "Pengenal"
  ],
  "If a card was locked before rewriting, enter the password and tap the card on your USB reader. For order cards, the password is usually the last 4 letters or numbers of the order number.": [
    "Jika kad dikunci sebelum ditulis semula, masukkan kata laluan dan letakkan kad pada pembaca USB. Kata laluan kad pesanan biasanya ialah 4 huruf atau nombor terakhir nombor pesanan.",
    "Jika kartu terkunci sebelum ditulis ulang, masukkan kata sandi dan tempelkan kartu pada pembaca USB. Kata sandi kartu pesanan biasanya adalah 4 huruf atau angka terakhir nomor pesanan."
  ],
  "Ignore": [
    "Abaikan",
    "Abaikan"
  ],
  "Ignored": [
    "Diabaikan",
    "Diabaikan"
  ],
  "Import CSV": [
    "Import CSV",
    "Impor CSV"
  ],
  "Import PDF Statement": [
    "Import Penyata PDF",
    "Impor Rekening Koran PDF"
  ],
  "Import Shopify exports": [
    "Import fail eksport Shopify",
    "Impor file ekspor Shopify"
  ],
  "Import TikTok Shop orders": [
    "Import pesanan TikTok Shop",
    "Impor pesanan TikTok Shop"
  ],
  "Import TikTok Shop orders first, or choose another stage.": [
    "Import pesanan TikTok Shop dahulu atau pilih peringkat lain.",
    "Impor pesanan TikTok Shop terlebih dahulu atau pilih tahap lain."
  ],
  "Import WhatsApp leads CSV": [
    "Import WhatsApp membawa CSV",
    "Import WhatsApp membawa CSV"
  ],
  "Import a CSV of WhatsApp texters. The app matches phone numbers against Manual Orders, so you can see which leads became buyers and keep notes for follow-up.": [
    "Import CSV daripada teks WhatsApp. aplikasi sepadan nombor telefon terhadap Pesanan manual, jadi anda boleh melihat mana yang membawa menjadi pembeli dan menyimpan nota untuk mengikuti.",
    "Import CSV dari teks WhatsApp. aplikasi ini sepadan dengan nomor telepon terhadap Pesanan Manual, sehingga Anda dapat melihat mana yang menjadi pembeli dan menyimpan catatan untuk follow-up."
  ],
  "Import a Shopify orders CSV and its payment methods will appear here.": [
    "Import CSV pesanan Shopify dan kaedah pembayarannya akan dipaparkan di sini.",
    "Impor CSV pesanan Shopify dan metode pembayarannya akan muncul di sini."
  ],
  "Import a bank statement": [
    "Import penyata bank",
    "Impor rekening koran"
  ],
  "Import a bank statement first, then the monthly reference will appear here.": [
    "Import laporan bank terlebih dahulu, kemudian rujukan bulanan akan muncul di sini.",
    "Impor laporan bank pertama, kemudian referensi bulanan akan muncul di sini."
  ],
  "Import bank rows, then decide row by row": [
    "Import bank baris, kemudian memutuskan baris mengikut baris.",
    "Import bank rantai, kemudian memutuskan rantai per rantai"
  ],
  "Import bank statement": [
    "penyata bank Import",
    "Import Bank Statement"
  ],
  "Import pasted CSV": [
    "Import CSV yang ditampal",
    "Impor CSV yang ditempel"
  ],
  "Import preview": [
    "Import Preview",
    "Import Preview"
  ],
  "Import shipping-label PDF": [
    "Import PDF label penghantaran",
    "Impor PDF label pengiriman"
  ],
  "Import transactions automatically": [
    "Transaksi Import secara automatik",
    "transaksi impor secara otomatis"
  ],
  "Imported": [
    "Diimport",
    "Diimpor"
  ],
  "Imported from Shopee receipt": [
    "Dilimport dari penerimaan Shopee",
    "Dipertak dari penerimaan Shopee"
  ],
  "Importing labels...": [
    "Sedang mengimport label...",
    "Sedang mengimpor label..."
  ],
  "Importing...": [
    "Sedang mengimport...",
    "Sedang mengimpor..."
  ],
  "In progress": [
    "In Progress",
    "In Progress"
  ],
  "In progress bank rows": [
    "In Progress Bank Races",
    "In Progress Bank Races"
  ],
  "Inactive": [
    "Tidak aktif",
    "Tidak aktif"
  ],
  "Income": [
    "Pendapatan",
    "Pendapatan"
  ],
  "Income Statement": [
    "Kenyataan Pendapatan",
    "Reklarasi Pendapatan"
  ],
  "Income account": [
    "Akaun Pendapatan",
    "Income Account"
  ],
  "Influencer": [
    "Pempengaruh",
    "Influencer"
  ],
  "Influencer free order link": [
    "Pautan pesanan percuma pempengaruh",
    "Tautan pesanan gratis influencer"
  ],
  "Initial stock": [
    "Stok awal",
    "Stok awal"
  ],
  "Instagram": [
    "Instagram",
    "Instagram"
  ],
  "Instagram URL": [
    "URL Instagram",
    "URL Instagram"
  ],
  "Internal notes": [
    "Nota dalaman",
    "Nota internal"
  ],
  "Internal record only. The Shopify checkout link remains unchanged.": [
    "Satu-satunya rekod dalaman. pautan cek Shopify kekal tidak berubah.",
    "Satu-satunya rekaman internal. link cek Shopify tetap tidak berubah."
  ],
  "Internal transfer": [
    "Penghantaran dalaman",
    "Transfer internal"
  ],
  "Internal transfer excluded. Import the other bank statement later if you want it visibly paired.": [
    "Penghantaran dalaman dikecualikan. mengimport penyata bank lain kemudian jika anda mahu ia jelas dibayar.",
    "Transfer internal dikecualikan. impor lain rekening koran kemudian jika Anda ingin ia terlihat dibayar."
  ],
  "Internal transfer paired and excluded from income/expenses.": [
    "Penghantaran dalaman yang dibayar dan dikecualikan daripada pendapatan / perbelanjaan.",
    "Transfer internal yang dibayar dan dikecualikan dari pendapatan / biaya."
  ],
  "Inventory": [
    "Inventori",
    "Persediaan"
  ],
  "Inventory account used": [
    "Akaun inventori digunakan",
    "Akun persediaan digunakan"
  ],
  "Inventory item": [
    "Item inventori",
    "Item persediaan"
  ],
  "Inventory item overview": [
    "Gambaran keseluruhan item inventori",
    "Ikhtisar item persediaan"
  ],
  "Inventory items": [
    "Item inventori",
    "Item persediaan"
  ],
  "Inventory purchases": [
    "Pembelian inventori",
    "Pembelian persediaan"
  ],
  "Inventory used": [
    "Inventori digunakan",
    "Persediaan digunakan"
  ],
  "Invoice number": [
    "Nombor Invoice",
    "Nombor Invoice"
  ],
  "Issue": [
    "Masalah",
    "Masalah"
  ],
  "Issue / AI reason": [
    "Issue / AI alasan",
    "Issue / AI reason"
  ],
  "Issued NFC identities": [
    "Identiti NFC yang dikeluarkan",
    "Identitas NFC yang dikeluarkan"
  ],
  "Issues": [
    "Masalah",
    "Masalah"
  ],
  "Item": [
    "Item",
    "Item"
  ],
  "Items tracked": [
    "Sistem yang diikuti",
    "Items Tracked"
  ],
  "J&T Express": [
    "Nama yang sama ialah J&T Express.",
    "Nama yang sama adalah J&T Express."
  ],
  "J&T Shopify labels pair from the Remark order number; TikTok labels pair from the top-left Order ID.": [
    "Label J&T Shopify dipadankan melalui nombor pesanan pada Catatan; label TikTok melalui ID Pesanan di kiri atas.",
    "Label J&T Shopify dipasangkan melalui nomor pesanan pada Catatan; label TikTok melalui ID Pesanan di kiri atas."
  ],
  "Journal credits": [
    "Kredit Akhbar",
    "Journal Credits"
  ],
  "Journal debits": [
    "Hutang Akhbar",
    "Journal Debit"
  ],
  "Journal entries": [
    "Pendaftaran Akhbar",
    "Journal entries"
  ],
  "Journal note": [
    "Nota Akhbar",
    "Journal Note"
  ],
  "Journal note template": [
    "Templat nota jurnal",
    "Templat catatan jurnal"
  ],
  "June supplier invoice": [
    "Jun pembekal invoice",
    "June supplier invoice"
  ],
  "LINKED TRANSACTIONS": [
    "TRANSAKSI TERHUBUNG",
    "TRANSAKSI TERHUBUNG"
  ],
  "Language": [
    "Bahasa",
    "Bahasa"
  ],
  "Last added, newest first": [
    "Terakhir ditambah, terbaharu dahulu",
    "Terakhir ditambahkan, terbaru dahulu"
  ],
  "Last added, oldest first": [
    "Terakhir ditambah, terlama dahulu",
    "Terakhir ditambahkan, terlama dahulu"
  ],
  "Last edited, newest first": [
    "Pengeditan Terakhir, Terkini Pertama",
    "Last edited, newest first"
  ],
  "Last edited, oldest first": [
    "Terakhir diedit, terlama dahulu",
    "Terakhir diedit, terlama dahulu"
  ],
  "Last selected:": [
    "Pilih Terakhir :",
    "Last selected:"
  ],
  "Last updated": [
    "Terakhir dikemas kini",
    "Terakhir diperbarui"
  ],
  "Latest generated link": [
    "Link Terkini yang Dihasilkan",
    "LINK TERKENYA"
  ],
  "Latest unit cost": [
    "Kadar unit terkini",
    "Unit Last Cost"
  ],
  "Lead": [
    "Bakal pelanggan",
    "Calon pelanggan"
  ],
  "Lead records": [
    "Lead Records",
    "Lead records"
  ],
  "Lead updated.": [
    "Lead updated",
    "Lead updated"
  ],
  "Leads": [
    "Bakal pelanggan",
    "Calon pelanggan"
  ],
  "Ledger Posting": [
    "Catatan Lejar",
    "Pencatatan Buku Besar"
  ],
  "Ledger posting": [
    "Catatan Lejar",
    "Pencatatan Buku Besar"
  ],
  "Less: Cost of Goods Sold": [
    "Tolak: Kos Barang Dijual",
    "Dikurangi: Harga Pokok Penjualan"
  ],
  "Less: Operating Expenses": [
    "Less: Operating Costs",
    "Less: Operating Costs"
  ],
  "Letter spacing": [
    "Lebih mudah untuk melancap",
    "Lebih mudah untuk melancap"
  ],
  "Liabilities": [
    "Liabiliti",
    "Liabilitas"
  ],
  "Liability": [
    "Liabiliti",
    "Liabilitas"
  ],
  "Lifetime": [
    "Sepanjang masa",
    "Sepanjang waktu"
  ],
  "Lifetime sales": [
    "Lifetime Sales",
    "Lifetime Sales"
  ],
  "Line height": [
    "Line ketinggian",
    "Line Height"
  ],
  "Link the bank row to an existing unlinked transaction within +/- 3 days": [
    "Link baris bank kepada transaksi yang tidak terhubung dalam +/- 3 hari.",
    "Link bank line ke transaksi yang tidak terhubung dalam +/- 3 hari"
  ],
  "Linked source documents": [
    "dokumen sumber yang dihubungkan",
    "dokumen sumber terhubung"
  ],
  "Linked total": [
    "Jumlah dipautkan",
    "Total ditautkan"
  ],
  "Linked transaction": [
    "Transaksi Terhubung",
    "Transaksi Terhubung"
  ],
  "Linked transaction summary": [
    "Sumber transaksi yang dihubungkan",
    "Sumber transaksi terhubung"
  ],
  "Linked transactions": [
    "transaksi yang berkaitan",
    "transaksi terhubung"
  ],
  "Live": [
    "Langsung",
    "Langsung"
  ],
  "Live in Supabase": [
    "Aktif dalam Supabase",
    "Aktif di Supabase"
  ],
  "Load next 100 orders": [
    "Muatkan 100 pesanan seterusnya",
    "Muat 100 pesanan berikutnya"
  ],
  "Loading file...": [
    "Mengecas fail...",
    "Lading file..."
  ],
  "Loading more orders...": [
    "Sedang memuatkan pesanan tambahan...",
    "Sedang memuat pesanan tambahan..."
  ],
  "Loading shared orders from Supabase...": [
    "Sedang memuatkan pesanan daripada Supabase...",
    "Sedang memuat pesanan dari Supabase..."
  ],
  "Loading workspace data...": [
    "Sedang memuatkan data ruang kerja...",
    "Sedang memuat data ruang kerja..."
  ],
  "Loading…": [
    "Sedang memuatkan…",
    "Sedang memuat…"
  ],
  "Lock column": [
    "Lock Column",
    "Lock Column"
  ],
  "Lost": [
    "Hilang",
    "Hilang"
  ],
  "MANUAL ENTRY": [
    "MANUAL ENTRY",
    "MANUAL ENTRY"
  ],
  "MANUAL ORDERS": [
    "PESANAN MANUAL",
    "PESANAN MANUAL"
  ],
  "MEANINGFUL PLUSHIES": [
    "MEANINGFUL PLUSHIES",
    "MEANINGFUL PLUSHIES"
  ],
  "MONEY IN": [
    "MONEY IN",
    "MONEY IN"
  ],
  "MONTHLY ADS": [
    "IKLAN BULANAN",
    "IKLAN BULANAN"
  ],
  "MP": [
    "MP",
    "MP"
  ],
  "Manual (legacy)": [
    "Manual (versi lama)",
    "Manual (versi lama)"
  ],
  "Manual Order details": [
    "Pengaturan manual butiran",
    "Detail Pesanan manual"
  ],
  "Manual Orders": [
    "Pesanan Manual",
    "Pesanan Manual"
  ],
  "Manual and document-linked entries.": [
    "Pendaftaran manual dan dokumen-dokumen yang berkaitan.",
    "Pendaftaran manual dan terhubung dengan dokumen"
  ],
  "Manual order cancelled.": [
    "pesanan manual dibatalkan.",
    "pesanan manual dibatalkan."
  ],
  "Manual order character": [
    "Karakter pesanan manual",
    "Manual Order character"
  ],
  "Manual order link created.": [
    "Link pesanan manual yang dicipta.",
    "Link pesanan manual dibuat"
  ],
  "Manual order product family": [
    "Keluarga Produk Pesanan Manual",
    "Keluarga Produk Pesanan Manual"
  ],
  "Manual order records": [
    "Rekod pesanan manual",
    "Rekor order manual"
  ],
  "Manual order speaker length": [
    "Jangka Panjang Pembicara pesanan Manual",
    "Jarak pembicara manual"
  ],
  "Manual orders are already up to date.": [
    "Pesan manual sudah terkini.",
    "Pesan manual sudah terbatas."
  ],
  "Manual orders export started. Buyers are marked BOUGHT and linked to their Shopify order.": [
    "pesanan manual eksport bermula. pembeli ditandakan BOUGHT dan dikaitkan dengan pesanan Shopify mereka.",
    "pesanan manual mulai ekspor. pembeli ditandai dengan BOUGHT dan terikat dengan pesanan Shopify mereka."
  ],
  "Manual review": [
    "Pengkajian manual",
    "Manual Review"
  ],
  "Map each sold character to the inventory it consumes. COGS follows FIFO: the earliest batch price is used first, then the next batch once it runs out.": [
    "Map setiap watak yang dijual kepada inventori yang ia makan. COGS mengikuti FIFO: harga batch pertama digunakan, kemudian batch seterusnya apabila ia keluar.",
    "Map setiap karakter yang dijual ke inventori yang dikonsumsi. COGS mengikuti FIFO: harga batch pertama digunakan, kemudian batch berikutnya setelah itu keluar."
  ],
  "Mark customer bank-transfer sales as already recorded from fulfilment": [
    "Mark pelanggan bank-transfer jualan seperti yang telah direkodkan dari pemenuhan",
    "Mark customer bank transfer sales seperti yang sudah tercatat dari pemenuhan"
  ],
  "Mark issue": [
    "Masalah Mark",
    "Mark issue"
  ],
  "Mark paid": [
    "Mark Pay",
    "Mark Pay"
  ],
  "Mark paid & create Manual Order": [
    "Tandakan dibayar & cipta Pesanan Manual",
    "Tandai dibayar & buat Pesanan Manual"
  ],
  "Mark planned items as done after posting.": [
    "Mark item yang dirancang seperti yang dilakukan selepas posting.",
    "Mark item yang dirancang seperti dilakukan setelah posting."
  ],
  "Mark posted": [
    "Tandakan direkodkan",
    "Tandai tercatat"
  ],
  "Marked as bank-transfer sales already recorded.": [
    "Dapat ditandakan sebagai jualan pemindahan bank telah direkodkan.",
    "Marked as bank-transfer sales already recorded"
  ],
  "Marketing": [
    "Pemasaran",
    "Pemasaran"
  ],
  "Marketing categories": [
    "Kategori Pemasaran",
    "Kategori Pemasaran"
  ],
  "Match": [
    "Padankan",
    "Cocokkan"
  ],
  "Match and update amount": [
    "Match dan update jumlah",
    "Match dan update amount"
  ],
  "Match existing transaction": [
    "Metakan transaksi yang sedia ada",
    "Metakan transaksi yang ada"
  ],
  "Matched": [
    "Dipadankan",
    "Dicocokkan"
  ],
  "Matched Order": [
    "pesanan yang diselesaikan",
    "Matched Order"
  ],
  "Matching bank row": [
    "Matching bank ronde",
    "Matching bank row"
  ],
  "Meaningful Message": [
    "Mesej Bermakna",
    "Pesan Bermakna"
  ],
  "Meaningful Note": [
    "Nota Bermakna",
    "Catatan Bermakna"
  ],
  "Meaningful Plush Charms V1": [
    "Meaningful Plush Charms V1",
    "Meaningful Plush Charms V1"
  ],
  "Meaningful Plushies": [
    "Meaningful Plushies",
    "Meaningful Plushies"
  ],
  "Meaningful Plushies (Classics)": [
    "Meaningful Plushies (Klasik)",
    "Meaningful Plushies (Klasik)"
  ],
  "Meaningful message": [
    "Mesej Bermakna",
    "Pesan Bermakna"
  ],
  "Meaningful note": [
    "Nota bermakna",
    "Catatan bermakna"
  ],
  "Message": [
    "Mesej",
    "Pesan"
  ],
  "Meta Ads and TikTok Ads are handled by month. Existing ad charges are grouped below, and one source document can be attached to the whole month.": [
    "Meta Ads dan TikTok Ads diuruskan setiap bulan. yuran iklan yang sedia ada dikumpulkan di bawah, dan satu dokumen sumber boleh dilampirkan ke sepanjang bulan.",
    "Meta Ads dan TikTok Ads diproses per bulan. biaya iklan yang ada dikategorikan di bawah, dan satu dokumen sumber dapat ditambahkan ke seluruh bulan."
  ],
  "Meta CAPI": [
    "Meta CAPI",
    "Meta CAPI"
  ],
  "Meta CAPI settings saved.": [
    "Meta CAPI seting disimpan.",
    "Meta CAPI seting disimpan."
  ],
  "Meta Pixel ID": [
    "ID Meta Pixel",
    "ID Meta Pixel"
  ],
  "Meta, TikTok, agency...": [
    "Meta, TikTok, agensi...",
    "Meta, TikTok, agen..."
  ],
  "Minimum size": [
    "Skala Minimum",
    "Minimum size"
  ],
  "Missing": [
    "Tiada",
    "Tidak tersedia"
  ],
  "Mochi": [
    "Mochi",
    "Mochi"
  ],
  "Money in": [
    "Dunia dalam",
    "Uang di dalam"
  ],
  "Money in type": [
    "Uang dalam jenis",
    "Uang dalam Jenis"
  ],
  "Money out": [
    "Uang keluar",
    "Uang keluar"
  ],
  "Money received into": [
    "Uang yang diterima",
    "Uang yang diterima"
  ],
  "Money taken from business": [
    "Uang yang diambil daripada perniagaan",
    "Uang yang diambil dari bisnis"
  ],
  "Month": [
    "Bulan",
    "Bulan"
  ],
  "Month / date used": [
    "bulan / tarikh digunakan",
    "bulan / tanggal yang digunakan"
  ],
  "Monthly Journal": [
    "Journal bulanan",
    "Monthly Journal"
  ],
  "Monthly Meta/TikTok totals": [
    "Jumlah Meta/TikTok bulanan",
    "Total Meta/TikTok bulanan"
  ],
  "Monthly source document": [
    "Dokumen Sumber Bulan",
    "dokumen sumber bulanan"
  ],
  "Monthly statement view": [
    "Pandangan Pernyataan Bulan",
    "Pandangan bulanan"
  ],
  "Monthly total": [
    "Total bulanan",
    "Total bulanan"
  ],
  "Move": [
    "Pindahkan",
    "Pindahkan"
  ],
  "Move ideas here or add posts in Planned Content.": [
    "Pindahkan idea ke sini atau tambah siaran dalam Kandungan Dirancang.",
    "Pindahkan ide ke sini atau tambah postingan di Konten Terencana."
  ],
  "Move ideas into the calendar": [
    "Mengalihkan idea ke dalam kalendar.",
    "Mengalihkan ide ke dalam kalender"
  ],
  "Move to": [
    "Pindahkan ke",
    "Pindahkan ke"
  ],
  "Move to done": [
    "Move to do",
    "Move to do"
  ],
  "Move to in progress": [
    "Move to progress",
    "Move to Progress"
  ],
  "Move to planned": [
    "Move to Planned",
    "Move to Planned"
  ],
  "Moved to Shopee. Use the row to create the final Shopee Pay transaction.": [
    "Moved to Shopee. gunakan baris untuk mencipta transaksi pembayaran akhir Shopee.",
    "Moved to Shopee. gunakan baris untuk membuat transaksi pembayaran akhir Shopee."
  ],
  "NEW ACCOUNT": [
    "AKAUN BARU",
    "AKAUN BARU"
  ],
  "NEW SHOPEE SHORTCUT": [
    "NEW SHOP SHORTCUT",
    "NEW SHOP SHORTCUT"
  ],
  "NFC CARD": [
    "KAD NFC",
    "KARTU NFC"
  ],
  "NFC Card": [
    "Kad NFC",
    "Kartu NFC"
  ],
  "NFC LINKS": [
    "PAUTAN NFC",
    "TAUTAN NFC"
  ],
  "NFC card password": [
    "Kata laluan kad NFC",
    "Kata sandi kartu NFC"
  ],
  "NFC card unlocked. You can write it again now.": [
    "Kartu NFC dibuka, anda boleh menulisnya lagi sekarang.",
    "Kartu NFC tertutup, Anda dapat menulisnya lagi sekarang."
  ],
  "NFC helper setup command copied. Open the repo folder, run it once, then the Start NFC Helper button can open the helper.": [
    "NFC helper setup command copy. buka folder repo, berjalan sekali, kemudian butang Start NFC Helper boleh membuka helper.",
    "NFC helper setup command copy. open the repo folder, run it once, then the Start NFC Helper button can open the helper."
  ],
  "NO CODE": [
    "TIDAK KOD",
    "TIDAK KODE"
  ],
  "Nama Plushie - Mochi\nJantina Plushie- Female\nTarikh Lahir Plushie - 28/6/2025\nTempat Lahir Plushie - Perak\nOrang Kegemaran Plushie - Panda shomel\nMainan lembut itu milik... Ayangku\nNota bermakna - Ayangku mochi ni adik pda oreo otey.": [
    "Nama Plushie - Mochi\nJantina Plushie- Female\nTarikh Lahir Plushie - 28/6/2025\nTempat Lahir Plushie - Perak\nOrang Kegemaran Plushie - Panda shomel\nMainan lembut itu milik... Ayangku\nNota bermakna - Ayangku mochi ni adik pda oreo otey.",
    "Nama Plushie - Mochi\nJantina Plushie- Female\nTarikh Lahir Plushie - 28/6/2025\nTempat Lahir Plushie - Perak\nOrang Kegemaran Plushie - Panda shomel\nMainan lembut itu milik... Ayangku\nNota bermakna - Ayangku mochi ni adik pda oreo otey."
  ],
  "Name": [
    "Nama",
    "Nama"
  ],
  "Name on account": [
    "Nama pada akaun",
    "Nama di akun"
  ],
  "Name, Email, Financial Status, Lineitem name...": [
    "Name, Email, Financial Status, Lineitem name...",
    "Name, Email, Financial Status, Lineitem name..."
  ],
  "Needs classification": [
    "Klassifkan keperluan",
    "Necess Classification"
  ],
  "Needs follow-up": [
    "Neds follow-up",
    "Necess follow-up"
  ],
  "Net": [
    "Bersih",
    "Bersih"
  ],
  "Net amount received": [
    "jumlah bersih yang diterima",
    "jumlah bersih yang diterima"
  ],
  "Net cash from": [
    "Cash from",
    "Cash from"
  ],
  "Net increase / (decrease) in cash": [
    "Pertumbuhan bersih / (penurunan) dalam wang tunai",
    "Night increase / (decrease) in cash"
  ],
  "Net owner equity movement": [
    "Pergerakan ekuiti pemilik bersih",
    "Pergerakan ekuitas pemilik bersih"
  ],
  "Net profit": [
    "Kebolehan bersih",
    "Net Profit"
  ],
  "Net profit / (loss)": [
    "Net Profit / (Kematian)",
    "Net Profit / (Kalah)"
  ],
  "New": [
    "Baharu",
    "Baru"
  ],
  "New Order": [
    "Pesanan Baharu",
    "Pesanan Baru"
  ],
  "New Shopify payment methods appear here automatically. Set a percentage, a fixed RM amount, both, or leave both at zero for no fee.": [
    "Kaedah pembayaran Shopify baharu dipaparkan di sini secara automatik. Tetapkan peratusan, amaun RM tetap, kedua-duanya atau biarkan kedua-duanya sifar untuk tiada fi.",
    "Metode pembayaran Shopify baru muncul di sini secara otomatis. Atur persentase, jumlah RM tetap, keduanya, atau biarkan keduanya nol agar tanpa biaya."
  ],
  "New actions will appear here.": [
    "Tindakan baharu akan dipaparkan di sini.",
    "Tindakan baru akan muncul di sini."
  ],
  "New creator": [
    "New Creator",
    "New Creator"
  ],
  "New document": [
    "dokumen baru",
    "dokumen baru"
  ],
  "New idea": [
    "Ide Baru",
    "Ide Baru"
  ],
  "New link": [
    "Link Baru",
    "New Link"
  ],
  "New monthly ad record": [
    "Rekod Iklan Bulan Baru",
    "Rekod iklan bulanan baru"
  ],
  "New orders": [
    "pesanan Baru",
    "New Order"
  ],
  "New other income sale": [
    "Penjualan pendapatan lain yang baru",
    "New Other Income Sale"
  ],
  "New owner's equity record": [
    "Rekod Saham Pemilik Baru",
    "Rekod Aksi Pemilik Baru"
  ],
  "New password": [
    "New Password",
    "New Password"
  ],
  "New password (optional)": [
    "Kata laluan baharu (pilihan)",
    "Kata sandi baru (opsional)"
  ],
  "New sample record": [
    "Rekod sampel baru",
    "New sample record"
  ],
  "New secure link ready": [
    "Laman yang selamat baru siap",
    "New Safe Link Ready"
  ],
  "Next": [
    "Seterusnya",
    "Berikutnya"
  ],
  "Next FIFO batch": [
    "Kelompok FIFO seterusnya",
    "Kelompok FIFO berikutnya"
  ],
  "Next tier progress": [
    "Next Level Progress",
    "Next Level Progress"
  ],
  "No": [
    "Tidak",
    "Tidak"
  ],
  "No AI Accountant CSV loaded yet": [
    "Tiada AI Accountant CSV dimuat turun sehingga kini",
    "Tidak ada AI Accountant CSV yang diisi lagi"
  ],
  "No COGS mappings for": [
    "Tiada peta COGS untuk",
    "Tidak ada peta COGS untuk"
  ],
  "No CSV loaded yet": [
    "Tidak ada CSV yang dimuat turun lagi",
    "Tidak ada CSV yang diisi lagi"
  ],
  "No Meta events yet": [
    "Belum ada peristiwa Meta",
    "Belum ada peristiwa Meta"
  ],
  "No Monthly Journal entries yet.": [
    "Tidak ada surat khabar bulanan yang masuk.",
    "Tidak ada surat kabar bulanan yang masuk."
  ],
  "No Plush Charm orders found": [
    "Tiada pesanan Plush Charm ditemui",
    "Tidak ada pesanan Plush Charm ditemukan"
  ],
  "No Shopee purchases match these filters.": [
    "Tiada pembelian Shopee yang sepadan dengan penapis ini.",
    "Tiada pembelian Shopee sesuai dengan filter ini."
  ],
  "No TikTok file uploaded": [
    "Tidak ada fail TikTok yang dimuat naik",
    "Tidak ada file TikTok yang diunggah"
  ],
  "No TikTok orders in this stage": [
    "Tiada pesanan TikTok dalam peringkat ini",
    "Tidak ada pesanan TikTok pada tahap ini"
  ],
  "No WhatsApp leads found.": [
    "Tidak ada WhatsApp yang boleh didapati.",
    "Tidak ada WhatsApp yang dapat ditemukan."
  ],
  "No account selected.": [
    "Tidak ada akaun yang dipilih.",
    "Tidak ada akun yang dipilih."
  ],
  "No accounts are configured for this category yet.": [
    "Tidak ada akaun yang dikonfigurasi untuk kategori ini.",
    "Tidak ada akun yang dikonfigurasi untuk kategori ini sampai sekarang."
  ],
  "No accounts yet.": [
    "Tidak ada akaun lagi",
    "Tidak ada akun lagi"
  ],
  "No activity recorded yet": [
    "Belum ada aktiviti direkodkan",
    "Belum ada aktivitas tercatat"
  ],
  "No ad transactions found for this month.": [
    "Tidak ada transaksi iklan yang ditemui untuk bulan ini.",
    "Tidak ada transaksi iklan yang ditemukan untuk bulan ini."
  ],
  "No assets recorded": [
    "Tiada aset yang disenaraikan",
    "Tidak ada aset yang tercatat"
  ],
  "No attributed creator orders yet.": [
    "Tidak ada pesanan pencipta yang diperuntukkan sehingga kini.",
    "Tidak ada pesanan pencipta yang diperuntukkan sampai sekarang."
  ],
  "No attributed creator sales yet. Shopify orders need a matching discount code.": [
    "Tidak ada penjualan pencipta yang ditugaskan. pesanan Shopify memerlukan kod diskaun yang sepadan.",
    "Tidak ada penjualan kreator yang ditugaskan. pesanan Shopify membutuhkan kode diskon yang sesuai."
  ],
  "No bank statement rows could be detected. Check the file has date, description, and amount/debit/credit columns.": [
    "Tiada baris penyata bank boleh dideteksi. semak fail mempunyai tarikh, penerangan, dan jumlah / hutang / lajur kredit.",
    "Tidak ada baris rekening koran yang dapat dikesan. cek file memiliki tanggal, deskripsi, dan jumlah/debit/kredit kolom."
  ],
  "No brainstorm ideas yet": [
    "Tidak ada idea brainstorm lagi",
    "Tidak ada ide brainstorm sampai sekarang."
  ],
  "No brainstorming ideas yet": [
    "Tidak ada idea yang bergelombang otak lagi",
    "Tidak ada ide yang menggelegak."
  ],
  "No cash movements recorded": [
    "Tiada pergerakan tunai yang dicatatkan",
    "Tidak ada pergerakan tunai yang tercatat"
  ],
  "No character": [
    "Tiada karakter",
    "Tidak ada karakter"
  ],
  "No character data in the selected orders.": [
    "Tiada data karakter dalam pesanan yang dipilih.",
    "Tidak ada data karakter dalam pesanan yang dipilih."
  ],
  "No content planned yet": [
    "Tidak ada kandungan yang dirancang sehingga kini",
    "Tidak ada konten yang direncanakan sampai sekarang"
  ],
  "No cost of goods sold recorded": [
    "Tiada kos barang yang dijual disenaraikan",
    "Tidak ada biaya barang yang dijual tercatat"
  ],
  "No creator profiles yet.": [
    "Tidak ada profil pencipta lagi.",
    "Tidak ada profil pencipta sampai sekarang."
  ],
  "No credit entries.": [
    "Tidak ada entri kredit",
    "Tidak ada entri kredit"
  ],
  "No customer": [
    "Tiada pelanggan",
    "Tidak ada pelanggan"
  ],
  "No debit entries.": [
    "Tidak ada entri debit",
    "Tidak ada entri debit"
  ],
  "No discount codes yet.": [
    "Tidak ada kod diskaun lagi.",
    "Tidak ada kode diskon lagi."
  ],
  "No documents uploaded yet": [
    "Tidak ada dokumen yang diunggah sehingga kini",
    "Tidak ada dokumen yang diunggah sampai sekarang"
  ],
  "No email login": [
    "Tidak ada login email",
    "No email login"
  ],
  "No exact opposite row found within 1 day. Import the other bank statement first, or ignore manually.": [
    "Tidak ada baris yang bertentangan yang ditemui dalam tempoh 1 hari. mengimport penyata bank lain terlebih dahulu, atau mengabaikan secara manual.",
    "Tidak ada baris yang bertentangan yang ditemukan dalam 1 hari. mengimport rekening koran lain terlebih dahulu, atau mengabaikan secara manual."
  ],
  "No expenses recorded": [
    "Tiada perbelanjaan yang disenaraikan",
    "Tidak ada biaya yang tercatat"
  ],
  "No expenses yet": [
    "Tidak ada kos lagi",
    "Tidak ada biaya lagi"
  ],
  "No file attached": [
    "Tiada fail yang disertakan",
    "Tidak ada file yang terikat"
  ],
  "No free creator samples logged yet.": [
    "Tiada sampel pencipta percuma yang log masuk sehingga kini.",
    "Tidak ada sampel kreator gratis yang terdaftar sampai sekarang."
  ],
  "No fulfilment orders found": [
    "Tiada pesanan pengurusan ditemui",
    "Tidak ada pesanan pemenuhan ditemukan"
  ],
  "No inventory accounts found yet. Add inventory items in Book Keeping first.": [
    "Tidak ada akaun inventori yang ditemui.Tambah item inventori dalam Book Keeping terlebih dahulu.",
    "Tidak ada akun inventori ditemukan.Tambahkan item inventori di Book Keeping terlebih dahulu."
  ],
  "No inventory purchase batches found for this period.": [
    "Tidak ada paket pembelian inventori yang ditemui untuk tempoh ini.",
    "Tidak ada paket pembelian inventori yang ditemukan untuk periode ini."
  ],
  "No journal entries in this period": [
    "Tidak ada entri jurnal dalam tempoh ini",
    "Tidak ada jurnal entri dalam periode ini"
  ],
  "No ledger entries found for this transaction.": [
    "Tiada entri ledger yang ditemui untuk transaksi ini.",
    "Tidak ada entri ledger ditemukan untuk transaksi ini."
  ],
  "No link generated yet": [
    "Tidak ada pautan yang dihasilkan sehingga kini",
    "Tidak ada link yang dihasilkan sampai sekarang"
  ],
  "No linked source documents yet": [
    "Tidak ada dokumen sumber yang dikaitkan lagi",
    "Tidak ada dokumen sumber yang terhubung."
  ],
  "No locked column": [
    "Tiada lajur tertutup",
    "Tidak ada kolom tertutup"
  ],
  "No manual orders found.": [
    "Tidak ada pesanan manual yang ditemui.",
    "Tidak ada pesanan manual ditemukan."
  ],
  "No matching order found": [
    "Tidak ada pesanan yang sepadan ditemui",
    "Tidak ada pesanan yang sesuai ditemukan"
  ],
  "No matching order numbers were found.": [
    "Tidak ada nombor pesanan yang sepadan ditemui.",
    "Tidak ditemukan nomor pesanan yang sesuai"
  ],
  "No monthly ad totals yet": [
    "Tidak ada jumlah iklan bulanan setakat ini",
    "Tidak ada total iklan bulanan sampai sekarang"
  ],
  "No monthly reference yet": [
    "Tidak ada rujukan bulanan lagi",
    "Tidak ada referensi bulanan sampai sekarang"
  ],
  "No orders found": [
    "Tiada pesanan ditemui",
    "Tidak ada pesanan ditemukan"
  ],
  "No orders in this report": [
    "Tiada pesanan dalam laporan ini",
    "Tidak ada pesanan dalam laporan ini"
  ],
  "No orders selected": [
    "Tiada pesanan dipilih",
    "Tidak ada pesanan dipilih"
  ],
  "No paid collection orders yet.": [
    "Tidak ada pesanan pengumpulan yang dibayar sehingga kini.",
    "Tidak ada pesanan pengumpulan yang dibayar sampai sekarang."
  ],
  "No payment methods discovered yet": [
    "Belum ada kaedah pembayaran ditemui",
    "Belum ada metode pembayaran ditemukan"
  ],
  "No payout history yet.": [
    "Tidak ada sejarah pembayaran lagi.",
    "Tidak ada sejarah pembayaran sampai sekarang."
  ],
  "No payout method": [
    "Tidak ada kaedah pembayaran",
    "Tidak ada metode pembayaran"
  ],
  "No payouts recorded yet.": [
    "Tidak ada pembayaran yang dicatatkan.",
    "Tidak ada pembayaran yang dicatat."
  ],
  "No photo uploaded": [
    "Tidak ada gambar yang diunggah",
    "Tidak ada foto yang diunggah"
  ],
  "No planned content waiting": [
    "Tiada kandungan yang dirancang menunggu",
    "Tidak ada konten yang direncanakan menunggu"
  ],
  "No plushies are paired yet.": [
    "Tidak ada plushi belum dibayar.",
    "Tidak ada plushi belum dibayar."
  ],
  "No posted Monthly Journal entries yet.": [
    "Tidak ada entri bulanan yang diterbitkan.",
    "Tidak ada posting bulanan jurnal entri."
  ],
  "No posted content yet": [
    "Tidak ada kandungan yang diterbitkan lagi",
    "Tidak ada konten yang diposting sampai sekarang"
  ],
  "No posted entries for this accounting month.": [
    "Tidak ada entri yang diterbitkan untuk bulan ini.",
    "Tidak ada entri yang diposting untuk bulan akuntansi ini."
  ],
  "No posted transactions for this account yet.": [
    "Tidak ada transaksi yang diterbitkan untuk akaun ini sehingga kini.",
    "Tidak ada transaksi yang diposting untuk akun ini sampai sekarang."
  ],
  "No preorders yet.": [
    "Tidak ada prasangka lagi.",
    "Tidak ada preorder lagi."
  ],
  "No proof": [
    "Tidak ada bukti",
    "Tidak ada bukti"
  ],
  "No purchase details match this item and period.": [
    "Tiada butiran pembelian sepadan dengan item ini dan tempoh.",
    "Tidak ada detail pembelian yang sepadan dengan item dan periode ini."
  ],
  "No receipt was uploaded.": [
    "Tidak ada penerimaan yang dimuat naik.",
    "Tidak ada penerimaan yang diunggah."
  ],
  "No recent activity yet.": [
    "Belum ada aktiviti terkini.",
    "Belum ada aktivitas terbaru."
  ],
  "No revenue recorded": [
    "Tidak ada pendapatan yang dicatatkan",
    "Tidak ada pendapatan yang tercatat"
  ],
  "No saved category accounts yet": [
    "Tidak ada akaun kategori yang disimpan lagi",
    "Tidak ada kategori yang disimpan akun sampai sekarang"
  ],
  "No source document linked to these transactions.": [
    "Tiada dokumen sumber yang dikaitkan dengan transaksi ini.",
    "Tidak ada dokumen sumber yang terkait dengan transaksi ini."
  ],
  "No source document yet": [
    "Tidak ada dokumen sumber lagi",
    "Tidak ada dokumen sumber sampai sekarang"
  ],
  "No stock batch left": [
    "Tiada stok batch tersisa",
    "Tidak ada stok batch tersisa"
  ],
  "No transactions yet": [
    "Tidak ada transaksi lagi",
    "Tidak ada transaksi lagi"
  ],
  "No unlinked transactions found within +/- 3 days.": [
    "Tidak ada transaksi yang tidak terhubung ditemui dalam tempoh +/- 3 hari.",
    "Tidak ada transaksi yang tidak terhubung ditemukan dalam +/- 3 hari."
  ],
  "No unsaved changes": [
    "Tidak ada perubahan yang tidak diselamatkan",
    "Tidak ada perubahan yang tidak diselamatkan"
  ],
  "No unsettled payments": [
    "Tiada pembayaran yang tidak disenaraikan",
    "Tidak ada pembayaran yang tidak terdaftar"
  ],
  "No username": [
    "Tiada nama pengguna",
    "Tidak ada nama pengguna"
  ],
  "No voice file is available for this submission.": [
    "Tiada fail suara tersedia untuk penyerahan ini.",
    "Tidak ada file suara tersedia untuk penyerahan ini."
  ],
  "No voice message has been uploaded for this order.": [
    "Tiada mesej suara telah dimuat naik untuk pesanan ini.",
    "Tidak ada pesan suara yang diunggah untuk pesanan ini."
  ],
  "Normal order price": [
    "Harga pesanan biasa",
    "Normal Order Price"
  ],
  "Not bought": [
    "Tidak dibeli",
    "Tidak dibeli"
  ],
  "Not created yet": [
    "Tidak dicipta lagi",
    "Tidak diciptakan sampai sekarang"
  ],
  "Not provided": [
    "Tidak disediakan",
    "Tidak disediakan"
  ],
  "Nota bermakna...": [
    "Nota bermakna...",
    "Nota bermakna..."
  ],
  "Note": [
    "Nota",
    "Catatan"
  ],
  "Notes": [
    "Nota",
    "Catatan"
  ],
  "OPENING BALANCE": [
    "BALANSI BUKAN DENGAN",
    "BALANSI TERBAHAGI"
  ],
  "OPENING DETAILS...": [
    "MENGEMBALIKAN RINCIAN...",
    "MENGUNGKAPKAN DETAIL..."
  ],
  "OPERATING COST": [
    "KOS OPERASI",
    "BIAYA OPERASIONAL"
  ],
  "ORDER DETAIL": [
    "DETAIL PESANAN",
    "DETAIL ORDER"
  ],
  "ORDER FOUND": [
    "ORDER FOUND",
    "ORDER FOUND"
  ],
  "OUR LINK": [
    "LINK KAMI",
    "LINK KAMI"
  ],
  "OWNER'S EQUITY": [
    "KESETARAAN DI BAWAH",
    "EQUITY OF THE DOWN"
  ],
  "On Credit": [
    "Di atas kredit",
    "Di atas kredit"
  ],
  "One one-use code for a Classic plushie, including free shipping.": [
    "Satu kod satu penggunaan untuk plushie klasik, termasuk penghantaran percuma.",
    "Satu kode satu penggunaan untuk plushie klasik, termasuk pengiriman gratis."
  ],
  "Only RM0/manual-payment Shopify orders": [
    "Hanya pesanan Shopify RM0/pembayaran manual",
    "Hanya pesanan Shopify RM0/pembayaran manual"
  ],
  "Only Shopify orders can be refreshed from Shopify.": [
    "Hanya pesanan Shopify boleh dibersihkan daripada Shopifya.",
    "Hanya pesanan Shopify dapat dibersihkan dari Shopifya."
  ],
  "Only TikTok Shop orders can be refreshed from TikTok.": [
    "Hanya pesanan TikTok Shop boleh diperbaharui daripada TikTOK.",
    "Hanya pesanan TikTok Shop dapat diperbarui dari TikTOK."
  ],
  "Open": [
    "Buka",
    "Buka"
  ],
  "Open / follow up": [
    "Open/follow up",
    "Open/follow up"
  ],
  "Open Link": [
    "Buka Pautan",
    "Buka Tautan"
  ],
  "Open WhatsApp": [
    "WhatsApp Terbuka",
    "WhatsApp Terbuka"
  ],
  "Open a safe preview, create a replacement link, or remove unused certificates.": [
    "Buka pandangan hadapan yang selamat, buat pautan penggantian, atau menghapuskan sijil yang tidak digunakan.",
    "Buka preview yang aman, buat link penggantian, atau menghapus sertifikat yang tidak digunakan."
  ],
  "Open audio file": [
    "File audio terbuka",
    "Open Audio File"
  ],
  "Open customer message": [
    "Mesej Pelanggan Terbuka",
    "Mesej Pelanggan Terbuka"
  ],
  "Open customer page": [
    "Pejabat Pelanggan Terbuka",
    "Page pelanggan terbuka"
  ],
  "Open file": [
    "File Terbuka",
    "File Terbuka"
  ],
  "Open in new tab": [
    "Buka dalam tab baru",
    "Buka di tab baru"
  ],
  "Open message": [
    "Buka mesej",
    "Buka pesan"
  ],
  "Open settings": [
    "Buka tetapan",
    "Buka pengaturan"
  ],
  "Open your space": [
    "Buka ruang anda",
    "Buka Ruang Anda"
  ],
  "Opening Windows NFC helper. If Chrome asks for permission, allow it. If nothing opens, run the one-time setup shown below.": [
    "Buka Windows NFC pembantu.Jika Chrome meminta kebenaran, biarkan ia.Jangan membuka apa-apa, berjalan seting satu kali yang ditunjukkan di bawah.",
    "Buka Windows NFC helper.Jika Chrome meminta izin, biarkan.Jangan buka apa-apa, jalankan setup satu kali yang ditunjukkan di bawah ini."
  ],
  "Opening balance T account": [
    "Buka akaun keseimbangan T",
    "Buka akun T keseimbangan"
  ],
  "Opening cash balance": [
    "Mengembalikan Keseimbangan tunai",
    "Buka Keuangan Keuasan"
  ],
  "Opening date": [
    "Tandatangan Terbuka",
    "Tanggal Terbuka"
  ],
  "Opening helper...": [
    "Sedang membuka pembantu...",
    "Sedang membuka helper..."
  ],
  "Opening workspace...": [
    "Sedang membuka ruang kerja...",
    "Sedang membuka ruang kerja..."
  ],
  "Operating Cost": [
    "Kos Operasi",
    "Biaya Operasional"
  ],
  "Operating cost": [
    "Kos operasi",
    "Biaya operasional"
  ],
  "Operating cost released into expenses.": [
    "Biaya Operasi yang dikeluarkan dalam perbelanjaan.",
    "Perkembangan biaya yang dikeluarkan dalam biaya."
  ],
  "Operating expenses": [
    "Pengeluaran Operasi",
    "Pengeluaran Operasi"
  ],
  "Optional": [
    "Pilihan",
    "Opsional"
  ],
  "Optional Meta test event code": [
    "Kod peristiwa ujian Meta (pilihan)",
    "Kode peristiwa uji Meta (opsional)"
  ],
  "Optional if the TikTok order already exists. Order ID, Variation, Order Amount, Buyer Username...": [
    "Pilihan jika pesanan TikTok sudah wujud. Order ID, Variation, Order Amount, Buyer Username...",
    "Opsional jika pesanan TikTok sudah ada. Order ID, Variation, Order Amount, Buyer Username..."
  ],
  "Optional note": [
    "Nota Pilihan",
    "Optional Note"
  ],
  "Optional, but recommended": [
    "Pilihan, tetapi disyorkan",
    "Opsional, tetapi disarankan"
  ],
  "Or paste CSV content": [
    "atau paste CSV kandungan",
    "atau paste CSV content"
  ],
  "Order": [
    "Pesanan",
    "Pesanan"
  ],
  "Order #": [
    "Pesanan #",
    "Pesanan #"
  ],
  "Order GID, Order name, Metafield value...": [
    "Order GID, Order name, Metafield value...",
    "Order GID, Order name, Metafield value..."
  ],
  "Order ID": [
    "ID pesanan",
    "ID pesanan"
  ],
  "Order ID, for example 584697260225955022": [
    "ID pesanan, contoh 584697260225955022",
    "ID pesanan, contoh 584697260225955022"
  ],
  "Order actions": [
    "Tindakan Tindakan",
    "Tindakan Tugas"
  ],
  "Order amount": [
    "jumlah pesanan",
    "jumlah pesanan"
  ],
  "Order date": [
    "Tarikh pesanan",
    "Tanggal pesanan"
  ],
  "Order metafields CSV detected and moved to the metafields side.": [
    "pesanan metafields CSV dikesan dan dipindahkan ke sisi metafield.",
    "pesanan metafields CSV dideteksi dan dipindahkan ke sisi metafield."
  ],
  "Order metafields CSV loaded.": [
    "pesanan metafields CSV dimuat turun.",
    "Order metafields CSV loaded."
  ],
  "Order metafields export": [
    "Eksport metafield pesanan",
    "Ekspor metafield pesanan"
  ],
  "Order number": [
    "Nombor pesanan",
    "Nomor pesanan"
  ],
  "Order number, ascending": [
    "Nombor Tintah, naik",
    "Nombor Order, Ascending"
  ],
  "Order number, descending": [
    "Nombor pesanan, menurun",
    "Nomor pesanan, menurun"
  ],
  "Order status": [
    "status pesanan",
    "status pesanan"
  ],
  "Orders": [
    "Pesanan",
    "Pesanan"
  ],
  "Orders attributed to creator discount codes. Creators only see their own rows.": [
    "pesanan yang ditugaskan kepada kod diskaun pencipta. penciptaan hanya melihat baris mereka sendiri.",
    "pesanan yang ditugaskan kepada kode diskon pencipta. penciptaan hanya melihat baris mereka sendiri."
  ],
  "Orders by date range": [
    "Pesanan mengikut julat tarikh",
    "Pesanan berdasarkan rentang tanggal"
  ],
  "Orders could not be deleted.": [
    "pesanan tidak boleh dipadamkan.",
    "pesanan tidak dapat dihapus."
  ],
  "Orders could not be saved.": [
    "pesanan tidak boleh diselamatkan.",
    "pesanan tidak dapat diselamatkan."
  ],
  "Other": [
    "Lain-lain",
    "Lainnya"
  ],
  "Other Income": [
    "Penghasilan Lain",
    "Income"
  ],
  "Other account": [
    "Akaun lain",
    "Akaun Lain"
  ],
  "Other income": [
    "Penghasilan Lain",
    "Penghasilan Lain"
  ],
  "Other income account": [
    "Akaun Pendapatan Lain",
    "Akaun Pendapatan Lain"
  ],
  "Other income accounts": [
    "Akaun pendapatan lain",
    "Akaun Pendapatan Lain"
  ],
  "Other income added.": [
    "Penghasilan tambahan",
    "Ada pendapatan tambahan"
  ],
  "Our Link": [
    "Link kami",
    "Link kami"
  ],
  "Our Link IDs could not be generated.": [
    "ID Link kami tidak boleh dihasilkan.",
    "ID Link kami tidak dapat dihasilkan."
  ],
  "Our Link Settings": [
    "Tetapan Our Link",
    "Pengaturan Our Link"
  ],
  "Out of balance": [
    "Out of Balance",
    "out of balance"
  ],
  "Outstanding": [
    "Belum dibayar",
    "Belum dibayar"
  ],
  "Outstanding RM": [
    "Rm yang luar biasa",
    "Rm yang luar biasa"
  ],
  "Overview": [
    "Gambaran keseluruhan",
    "Ikhtisar"
  ],
  "Owed now": [
    "Owed Now",
    "Owed Now"
  ],
  "Owner Capital": [
    "Pemilik modal",
    "Owner Capital"
  ],
  "Owner Drawings": [
    "Ambilan Pemilik",
    "Prive Pemilik"
  ],
  "Owner capital": [
    "Kapital Pemilik",
    "Kapital Pemilik"
  ],
  "Owner capital put in": [
    "Kapital Pemilik yang dimasukkan ke dalam",
    "Kapital Pemilik yang Terapkan"
  ],
  "Owner drawings": [
    "Ambilan Pemilik",
    "Prive Pemilik"
  ],
  "Owner drawings taken out": [
    "Gambar pemilik diambil keluar",
    "Rencana Pemilik yang Diperoleh"
  ],
  "Owner's Equity": [
    "Equity of Owners",
    "Equity of Owners"
  ],
  "Owner's equity accounts": [
    "Akaun Saham Pemilik",
    "Akaun ekuitas pemilik"
  ],
  "PACKAGING": [
    "PEMBUNGKUSAN",
    "PENGEMASAN"
  ],
  "PAYMENT RECEIPT": [
    "PAYMENT RECIPE",
    "PAYMENT RECIPE"
  ],
  "PDF or CSV from your bank": [
    "PDF atau CSV daripada bank anda",
    "PDF atau CSV dari bank Anda"
  ],
  "PLANNED CONTENT": [
    "PERENCANAAN PERKHIDMATAN",
    "PERENCANAAN KONTEN"
  ],
  "POSTED ENTRIES": [
    "CATATAN DIREKODKAN",
    "ENTRI TERCATAT"
  ],
  "PREORDERS": [
    "PRAPESANAN",
    "PRAPESAN"
  ],
  "PROFIT & LOSS": [
    "PROFIT & LOSS",
    "PROFIT & LOSS"
  ],
  "Packed": [
    "Dibungkus",
    "Dikemas"
  ],
  "Packing Slips": [
    "Slip Pembungkusan",
    "Slip Pengemasan"
  ],
  "Packing slip + label": [
    "Slip pembungkusan + label",
    "Slip pengemasan + label"
  ],
  "Packing slips": [
    "Slip pembungkusan",
    "Slip pengemasan"
  ],
  "Paid": [
    "Dibayar",
    "Dibayar"
  ],
  "Paid In Full": [
    "Pay in Full",
    "Pay in Full"
  ],
  "Paid before": [
    "Pay Before",
    "Pay Before"
  ],
  "Paid commission": [
    "Pay Commission",
    "Pay Commission"
  ],
  "Paid date": [
    "Tarikh Pembayaran",
    "Pay Date"
  ],
  "Paid from": [
    "Pay from",
    "Pay from"
  ],
  "Paid in full": [
    "Pay in full",
    "Pay in full"
  ],
  "Paid into prepaid": [
    "Payed In Prepaid",
    "Payed In Prepaid"
  ],
  "Pair": [
    "Padankan",
    "Pasangkan"
  ],
  "Pair internal bank transfer": [
    "Penghantaran bank dalaman berbayar",
    "Pay internal bank transfer"
  ],
  "Pair internal transfer": [
    "Penghantaran dalaman berbayar",
    "Pembayaran internal yang dibayar"
  ],
  "Pair names saved.": [
    "Nama yang betul diselamatkan.",
    "Nama yang benar diselamatkan."
  ],
  "Pair selected rows": [
    "Satu baris yang dipilih",
    "Satu baris yang dipilih"
  ],
  "Pair unlinked.": [
    "Pair unlinked",
    "Pair unlinked"
  ],
  "Paired": [
    "Dipadankan",
    "Dipasangkan"
  ],
  "Paired customer info": [
    "Informasi Pelanggan yang Diperolehi",
    "Payred customer info"
  ],
  "Paired plushies": [
    "Plushie berpasangan",
    "Plushie berpasangan"
  ],
  "Panda shomel": [
    "Panda shomel",
    "Panda shomel"
  ],
  "Parent": [
    "Induk",
    "Induk"
  ],
  "Partially matched": [
    "Bahagian-bahagian yang disesuaikan",
    "Bagian-bahagian yang sesuai"
  ],
  "Partner": [
    "Rakan kongsi",
    "Mitra"
  ],
  "Partner ·": [
    "Partner ·",
    "Partner"
  ],
  "Password": [
    "Kata laluan",
    "Kata sandi"
  ],
  "Password (8+ characters)": [
    "Kata laluan (8+ aksara)",
    "Kata sandi (8+ karakter)"
  ],
  "Past 30 days": [
    "30 hari yang lepas",
    "30 hari"
  ],
  "Past 7 days": [
    "Tujuh Hari Berhenti",
    "Past 7 Days"
  ],
  "Paste customer details": [
    "Tampal butiran pelanggan",
    "Tempel detail pelanggan"
  ],
  "Pay this creator": [
    "Bayar pencipta ini",
    "Bayar kreator ini"
  ],
  "Payment": [
    "Pembayaran",
    "Pembayaran"
  ],
  "Payment Processing Fees": [
    "Pengurusan Bayaran Pembayaran",
    "Payment Processing Fees"
  ],
  "Payment marked as paid and recorded in the book.": [
    "Pembayaran ditandakan sebagai dibayar dan disenaraikan dalam buku.",
    "Pembayaran ditandai sebagai dibayar dan tertulis dalam buku."
  ],
  "Payment method": [
    "Kaedah pembayaran",
    "Metode pembayaran"
  ],
  "Payment processing fees": [
    "Penggunaan Bayaran Pembayaran",
    "Payment Processing Fees"
  ],
  "Payment processor": [
    "Pengendali Pembayaran",
    "Payment Processor"
  ],
  "Payment processor fees": [
    "Fi pemproses pembayaran",
    "Biaya pemroses pembayaran"
  ],
  "Payment processor payouts": [
    "Pembayaran pemproses pembayaran",
    "Payment Processor Payments"
  ],
  "Payment proof": [
    "Pembayaran bukti",
    "Payment Proof"
  ],
  "Payment proof stays attached to this preorder.": [
    "Pembayaran bukti tetap disertakan dengan pra-pesanan ini.",
    "Pembayaran bukti tetap terikat dengan preorder ini."
  ],
  "Payment receipt": [
    "Pembayaran menerima",
    "Payment receipt"
  ],
  "Payment receipt files (PDF or images)": [
    "File penerimaan pembayaran (PDF atau imej)",
    "File penerima pembayaran (PDF atau gambar)"
  ],
  "Payment receipt —": [
    "Pembayaran menerima –",
    "Payment receipt –"
  ],
  "Payment receipts remain attached to the preorder and its generated Manual Order.": [
    "Penggunaan pembayaran tetap disertakan dengan pra-pesanan dan pesanan manual yang dihasilkan.",
    "Pembayaran penerimaan tetap terikat dengan preorder dan yang dihasilkan manual order."
  ],
  "Payment ref": [
    "Rujukan pembayaran",
    "Referensi pembayaran"
  ],
  "Payment reference": [
    "Pembayaran rujukan",
    "Payment Reference"
  ],
  "Payment status": [
    "Status Pembayaran",
    "Status Pembayaran"
  ],
  "Payment type": [
    "Tipe Pembayaran",
    "Tipe Pembayaran"
  ],
  "Payout history": [
    "Sejarah Pembayaran",
    "Sejarah Pembayaran"
  ],
  "Payout info": [
    "Payment Info",
    "Payment Information"
  ],
  "Payout method": [
    "Metode Pembayaran",
    "Metode Pembayaran"
  ],
  "Payout month": [
    "bulan pembayaran",
    "bulan pembayaran"
  ],
  "Payouts": [
    "Bayaran",
    "Pembayaran"
  ],
  "Pending": [
    "Menunggu",
    "Menunggu"
  ],
  "Pending commission": [
    "Pending Commission",
    "Pending Commission"
  ],
  "Perak": [
    "Perak",
    "Perak"
  ],
  "Percentage": [
    "Peratusan",
    "Persentase"
  ],
  "Permanently delete this unused account": [
    "Selalu memadamkan akaun yang tidak digunakan ini",
    "Selalu menghapus akun yang tidak digunakan ini"
  ],
  "Phone": [
    "Telefon",
    "Telepon"
  ],
  "Phone Number": [
    "Nombor Telefon",
    "Nomor Telepon"
  ],
  "Photo": [
    "Foto",
    "Foto"
  ],
  "Pixel ID": [
    "ID Pixel",
    "ID Pixel"
  ],
  "Pixel ID can be saved here. Vercel env is still supported.": [
    "ID Pixel boleh disimpan di sini. Pemboleh ubah persekitaran Vercel masih disokong.",
    "ID Pixel dapat disimpan di sini. Variabel lingkungan Vercel tetap didukung."
  ],
  "Plan a content item": [
    "Perencanaan item kandungan",
    "Plan a content item"
  ],
  "Plan date": [
    "Plan Date",
    "Plan Date"
  ],
  "Plan what to post, keep notes for each idea, and mark each item as posted once it goes live.": [
    "Rancang apa yang perlu diposkan, simpan nota untuk setiap idea, dan menandakan setiap item seperti yang diterbitkan sebaik sahaja ia pergi hidup.",
    "Plan apa yang harus diposting, simpan catatan untuk setiap ide, dan menandakan setiap item seperti yang diposting sekali ia pergi hidup."
  ],
  "Plan, brainstorm, and finish content": [
    "Plan, Brainstorm, dan finish content",
    "Plan, brainstorm, dan finish content"
  ],
  "Planned Content": [
    "Planed Content",
    "Planed Content"
  ],
  "Planned content": [
    "Kandungan yang dirancang",
    "Planed Content"
  ],
  "Planned date": [
    "Tarikh yang dirancang",
    "Planed Date"
  ],
  "Platform": [
    "Platform",
    "Platform"
  ],
  "Play voice again": [
    "Play Voice Again",
    "Play Voice Again"
  ],
  "Please choose a TikTok order file smaller than 5 MB.": [
    "Sila pilih fail pesanan TikTok yang lebih kecil daripada 5 MB.",
    "Sila pilih file pesanan TikTok yang lebih kecil dari 5 MB."
  ],
  "Please upload a .otf or .ttf font file. PDF generation cannot reliably embed woff or woff2 files.": [
    "Sila upload fail font.otf atau.ttf. pengeluaran PDF tidak boleh dipercayai dimasukkan ke dalam fail woff atau woff2.",
    "Tolong upload file font.otf atau.ttf. PDF generasi tidak dapat dipercaya terintegrasi woff atau woff2 file."
  ],
  "Plush Charm": [
    "Plush Charm",
    "Plush Charm"
  ],
  "Plush Charm Orders": [
    "Pesanan Plush Charm",
    "Pesanan Plush Charm"
  ],
  "Plush Charm orders": [
    "Pesanan Plush Charm",
    "Pesanan Plush Charm"
  ],
  "Plush Charms V1": [
    "Plush Charms V1",
    "Plush Charms V1"
  ],
  "Plush Name": [
    "Nama plushie",
    "Nama plushie"
  ],
  "Plush charms only": [
    "Plush Charm sahaja",
    "Hanya Plush Charm"
  ],
  "Plush name": [
    "Nama plushie",
    "Nama plushie"
  ],
  "Plushie": [
    "Plushie",
    "Plushie"
  ],
  "Plushie Belongs to": [
    "Plushie milik",
    "Plushie milik"
  ],
  "Plushie details": [
    "Plushie detail",
    "Plushie detail"
  ],
  "Plushie pairs connected": [
    "Plushie Pairs Connected",
    "Plushie Pairs Connected"
  ],
  "Plushie's Birth Date": [
    "Tarikh Lahir Plushie",
    "Tanggal Lahir Plushie"
  ],
  "Plushie's Birth Place": [
    "Tempat Lahir Plushie",
    "Tempat Lahir Plushie"
  ],
  "Plushie's Favourite Person": [
    "Orang Kesayangan Plushie",
    "Orang Tersayang Plushie"
  ],
  "Plushie's Gender": [
    "Jantina Plushie",
    "Jenis Kelamin Plushie"
  ],
  "Plushie's Name": [
    "Nama Plushie",
    "Nama Plushie"
  ],
  "Possible duplicate": [
    "Posible duplicate",
    "Posible duplicate"
  ],
  "Post": [
    "Siaran",
    "Postingan"
  ],
  "Post opening balance": [
    "Post Open Balance",
    "Post opening balance"
  ],
  "Post to Monthly Journal": [
    "Rekodkan ke Jurnal Bulanan",
    "Catat ke Jurnal Bulanan"
  ],
  "Posted": [
    "Direkodkan",
    "Dicatat"
  ],
  "Posted content": [
    "Posting Content",
    "Posting Content"
  ],
  "Posted to Shopee PayLater": [
    "Dilencongkan kepada Shopee PayLater",
    "Dilencongkan ke Shopee PayLater"
  ],
  "Posting": [
    "Perekodan",
    "Pencatatan"
  ],
  "Posting preview": [
    "Pratonton perekodan",
    "Pratinjau pencatatan"
  ],
  "Posting…": [
    "Sedang merekodkan…",
    "Sedang mencatat…"
  ],
  "Pre-paid operating costs": [
    "Biaya operasi yang dibayar terlebih dahulu",
    "Pengeluaran Operasi yang dibayar sebelumnya"
  ],
  "Preorder details": [
    "Pengaturan Terperinci",
    "Pertama detail"
  ],
  "Preorder records": [
    "Rekod Permohonan",
    "Rekod Preorder"
  ],
  "Preorder saved.": [
    "Predorder diselamatkan",
    "Preorder Saved"
  ],
  "Preorders": [
    "Prapesanan",
    "Prapesan"
  ],
  "Prepaid operating cost added": [
    "Pengeluaran tambahan kos operasi yang dibayar terlebih dahulu",
    "Pengeluaran biaya operasional yang ditambahkan"
  ],
  "Prepaid remaining": [
    "Pembayaran Sedia",
    "Pembayaran Terlebih"
  ],
  "Preview": [
    "Pratonton",
    "Pratinjau"
  ],
  "Preview not available for this file type": [
    "Preview tidak tersedia untuk jenis fail ini",
    "Preview tidak tersedia untuk jenis file ini"
  ],
  "Previous": [
    "Sebelumnya",
    "Sebelumnya"
  ],
  "Price": [
    "Harga",
    "Harga"
  ],
  "Price each": [
    "harga setiap",
    "harga masing-masing"
  ],
  "Print / Save PDF": [
    "Cetak / Simpan PDF",
    "Cetak / Simpan PDF"
  ],
  "Print Envelope": [
    "Cetak Sampul",
    "Cetak Amplop"
  ],
  "Print settings": [
    "Tetapan cetakan",
    "Pengaturan cetak"
  ],
  "Processing fee could not be saved.": [
    "Biaya pemprosesan tidak boleh disimpan.",
    "Biaya pemrosesan tidak dapat diselamatkan."
  ],
  "Processor": [
    "Pemproses",
    "Pemroses"
  ],
  "Processor fee": [
    "Fi pemproses",
    "Biaya pemroses"
  ],
  "Processor fees": [
    "Fi pemproses",
    "Biaya pemroses"
  ],
  "Product": [
    "Produk",
    "Produk"
  ],
  "Product discounts": [
    "Produk diskaun",
    "Produk diskon"
  ],
  "Product name": [
    "Nama Produk",
    "Nama Produk"
  ],
  "Product or order number": [
    "Nombor Produk atau Pesanan",
    "Produk atau nomor pesanan"
  ],
  "Product type": [
    "Jenis produk",
    "Jenis produk"
  ],
  "Profit & Loss": [
    "Profit & Loss",
    "Profit & Amp; Loss"
  ],
  "Profit & Loss uses the selected accounting month. Trial Balance and Balance Sheet show balances up to that month-end.": [
    "Profit & Loss menggunakan bulan perakaunan yang dipilih.Test Balance dan Balance Sheet menunjukkan keseimbangan sehingga akhir bulan itu.",
    "Profit & Loss menggunakan bulan akuntansi yang dipilih.Test Balance dan Balance Sheet menunjukkan keseimbangan sampai akhir bulan itu."
  ],
  "Proof": [
    "Bukti",
    "Bukti"
  ],
  "Purchase date": [
    "Tarikh Pembelian",
    "Tarikh Pembelian"
  ],
  "Purchase month": [
    "Bulan Pembelian",
    "Beli bulan"
  ],
  "Quantity": [
    "Kuantiti",
    "Jumlah"
  ],
  "Quantity bought": [
    "Kumpulan yang dibeli",
    "Kantitatif yang dibeli"
  ],
  "Quantity left": [
    "Kebanyakan yang tersisa",
    "Kombinasi yang tersisa"
  ],
  "Quantity left is calculated after FIFO sales and rejected inventory removals.": [
    "Kumpulan yang tersisa dikira selepas jualan FIFO dan penarikan inventori yang ditolak.",
    "Kantit yang tersisa dikira setelah penjualan FIFO dan penarikan inventori yang ditolak."
  ],
  "Quantity rejected": [
    "Banyak yang ditolak",
    "Kombinasi ditolak"
  ],
  "Quantity sold": [
    "Banyak yang dijual",
    "Kombinasi yang Dijual"
  ],
  "Quick actions": [
    "Tindakan Cepat",
    "Aksi Cepat"
  ],
  "REMOVING...": [
    "SEDANG MEMBUANG...",
    "SEDANG MENGHAPUS..."
  ],
  "RESTORE TO FULFILMENT": [
    "KEMBALI KE FULFILMENT",
    "RESTORE TO FULFILMENT"
  ],
  "RESTORING...": [
    "SEDANG MEMULIHKAN...",
    "SEDANG MEMULIHKAN..."
  ],
  "RM": [
    "RM",
    "RM"
  ],
  "RM 0.00": [
    "RM 0.00",
    "RM 0.00"
  ],
  "Rate": [
    "Kadar",
    "Tarif"
  ],
  "Reading file...": [
    "Baca fail...",
    "Baca file..."
  ],
  "Ready": [
    "Sedia",
    "Siap"
  ],
  "Ready to create": [
    "Sedia untuk mencipta",
    "Siap untuk menciptakan"
  ],
  "Ready to post": [
    "Sedia untuk posting",
    "Siap untuk posting"
  ],
  "Ready to scan": [
    "Sedia untuk Scan",
    "Siap untuk scan"
  ],
  "Ready to send": [
    "Sedia untuk dihantar",
    "Siap untuk dikirim"
  ],
  "Ready. Click Write beside an order, then tap an NFC card.": [
    "Sedia. Klik Tulis di sebelah pesanan, kemudian letakkan kad NFC pada pembaca.",
    "Siap. Klik Tulis di samping pesanan, lalu tempelkan kartu NFC pada pembaca."
  ],
  "Ready. Enter the password, click unlock, then tap the NFC card.": [
    "Sedia. Masukkan kata laluan, klik buka kunci, kemudian letakkan kad NFC pada pembaca.",
    "Siap. Masukkan kata sandi, klik buka kunci, lalu tempelkan kartu NFC pada pembaca."
  ],
  "Reason": [
    "Sebab",
    "Alasan"
  ],
  "Receipt": [
    "Resit",
    "Bukti pembayaran"
  ],
  "Receipt & order": [
    "Pengambilan & Pesanan",
    "Receipt & Order"
  ],
  "Receipt / invoice / payment slip": [
    "Pengambilan / invoice / pembayaran slip",
    "Receipt / invoice / payment slip"
  ],
  "Receipt attached": [
    "Resit dilampirkan",
    "Bukti pembayaran terlampir"
  ],
  "Receipt attached — click to view": [
    "Receipt attached - klik untuk melihat",
    "Receipt attached - click to view"
  ],
  "Receipts": [
    "Resit",
    "Bukti pembayaran"
  ],
  "Receipts, invoices, and statements uploaded.": [
    "Pengambilan, invois dan pernyataan yang dimuat naik.",
    "Receipt, invoices, dan statements uploaded"
  ],
  "Received": [
    "Diterima",
    "Diterima"
  ],
  "Recent Meta events": [
    "Peristiwa Meta terkini",
    "Peristiwa Meta terbaru"
  ],
  "Recent activity": [
    "Aktiviti Baru",
    "Aktivitas Baru"
  ],
  "Recent attributed orders": [
    "pesanan yang baru-baru ini ditugaskan",
    "pesanan yang baru ditugaskan"
  ],
  "Recent changes": [
    "Perubahan Baru",
    "Perubahan Baru"
  ],
  "Reconciliation to cash accounts": [
    "Penyelesaian kepada akaun tunai",
    "Penyelesaian dengan Akun Keuangan"
  ],
  "Record a business event to start the ledger.": [
    "Rekodkan acara perniagaan untuk memulakan ledger.",
    "Rekord acara bisnis untuk memulai ledger."
  ],
  "Record a customer deposit": [
    "Rekod deposit pelanggan",
    "Rekord deposit pelanggan"
  ],
  "Record a purchase": [
    "Rekod pembelian",
    "Rekord A Purchasing"
  ],
  "Record a simple bookkeeping transaction with source document proof.": [
    "Mengcatat transaksi penyimpanan buku mudah dengan bukti dokumen sumber.",
    "Mengcatat transaksi penutupan buku sederhana dengan bukti dokumen sumber."
  ],
  "Record creator payout": [
    "Rekod Pencipta Pembayaran",
    "Rekord Creator Payment"
  ],
  "Record money you put into the business, and money you take out from the business. These go to equity, not sales or expenses.": [
    "Rekod wang yang anda masukkan ke dalam perniagaan, dan wang yang diambil daripada perniagaan.Ini pergi ke ekuiti, bukan jualan atau perbelanjaan.",
    "Rekord uang yang Anda masukkan ke dalam bisnis, dan uang yang anda ambil dari bisnis. ini pergi ke ekuitas, bukan jualan atau biaya."
  ],
  "Record operating-cost purchases as prepaid first. At month end, enter the amount used to move it into Operating Expense.": [
    "Rekod pembelian kos operasi sebagai prabayar terlebih dahulu. pada akhir bulan, masukkan jumlah yang digunakan untuk memindahkannya ke Kos Operasi.",
    "Rekord biaya operasi pembelian sebagai prepaid pertama. pada akhir bulan, masukkan jumlah yang digunakan untuk memindahkannya ke biaya operasi."
  ],
  "Record payment received": [
    "Rekod pembayaran diterima",
    "Rekord pembayaran diterima"
  ],
  "Record payout money received from payment processors or sales reports.": [
    "Rekod pembayaran wang yang diterima daripada pemproses pembayaran atau laporan jualan.",
    "Rekord pembayaran uang yang diterima dari pemrosesan pembayaran atau laporan penjualan."
  ],
  "Record sales that were not keyed into Shopify. These entries post as income and consume inventory through FIFO like normal sales.": [
    "Rekod jualan yang tidak tertakluk kepada Shopify. entri ini dipaparkan sebagai pendapatan dan menghabiskan inventori melalui FIFO seperti jualan biasa.",
    "Rekord penjualan yang tidak terikat di Shopify. entri ini diposting sebagai pendapatan dan konsumsi inventory melalui FIFO seperti penjualan normal."
  ],
  "Record stock bought by batch. Quantity updates the inventory stock settings after saving.": [
    "Rekod stok dibeli oleh batch. kuantiti mengemas kini tetapan stok inventori selepas simpanan.",
    "Rekord stok dibeli oleh batch. kuantitas memperbarui pengaturan stok inventori setelah simpanan."
  ],
  "Record what happened": [
    "Rekodkan apa yang berlaku",
    "Rekord apa yang terjadi"
  ],
  "Recorded events": [
    "Peristiwa yang dicatatkan",
    "Peristiwa yang Tercatat"
  ],
  "Recording…": [
    "Sedang merakam…",
    "Sedang merekam…"
  ],
  "Reel": [
    "Reel",
    "Reel"
  ],
  "Reference": [
    "Rujukan",
    "Referensi"
  ],
  "Reference link": [
    "Rujukan Link",
    "Refes link"
  ],
  "Reference links": [
    "Rujukan rujukan",
    "Refes Link"
  ],
  "Reference name": [
    "Nama rujukan",
    "Nama Referensi"
  ],
  "References": [
    "Rujukan",
    "Referensi"
  ],
  "Refresh": [
    "Muat semula",
    "Muat ulang"
  ],
  "Refresh Status": [
    "Muat Semula Status",
    "Muat Ulang Status"
  ],
  "Refresh logs": [
    "Muat semula log",
    "Muat ulang log"
  ],
  "Refreshing...": [
    "Sedang memuat semula...",
    "Sedang memuat ulang..."
  ],
  "Region": [
    "Wilayah",
    "Wilayah"
  ],
  "Rejected item": [
    "item yang ditolak",
    "item yang ditolak"
  ],
  "Release monthly operating cost": [
    "Pengeluaran kos operasi bulanan",
    "Pengeluaran biaya operasional bulanan"
  ],
  "Release to expense": [
    "Pengeluaran untuk perbelanjaan",
    "Pengeluaran untuk biaya"
  ],
  "Released to expense": [
    "Dibarkan untuk perbelanjaan",
    "Dibarkan untuk biaya"
  ],
  "Remaining": [
    "Baki",
    "Tersisa"
  ],
  "Remaining amount": [
    "Barang kekal jumlah",
    "menjaga jumlah"
  ],
  "Remark": [
    "Catatan",
    "Catatan"
  ],
  "Remove": [
    "Buang",
    "Hapus"
  ],
  "Remove photo": [
    "Buang foto",
    "Hapus foto"
  ],
  "Remove voice": [
    "Remove Voice",
    "Remove Voice"
  ],
  "Rename a pair, clear shared media, or unlink it when needed.": [
    "menamakan pasangan, media yang dibahagikan dengan jelas, atau mengalih keluarnya apabila perlu.",
    "menamakan pasangan, media yang dibagi dengan jelas, atau mengalihkannya ketika diperlukan."
  ],
  "Rendering envelope names, then generating the A4 PDF...": [
    "Rendering nama amplop, kemudian menghasilkan A4 PDF...",
    "Rendering nama amplop, kemudian menghasilkan A4 PDF..."
  ],
  "Replace TikTok file": [
    "Tukar fail TikTok",
    "Tukar file TikTok"
  ],
  "Replace or add source document": [
    "Tukar atau menambah dokumen sumber",
    "Tukar atau tambahkan dokumen sumber"
  ],
  "Replace photo": [
    "Penggantian Gambar",
    "Sebuah Foto"
  ],
  "Replacement link created. Copy it before leaving this page.": [
    "Link penggantian yang dicipta. salin sebelum meninggalkan halaman ini.",
    "Link pengganti dibuat. menyalin sebelum meninggalkan halaman ini."
  ],
  "Reporting month": [
    "Bulan Laporan",
    "Raporan Bulan"
  ],
  "Reports": [
    "Laporan",
    "Laporan"
  ],
  "Required": [
    "Diperlukan",
    "Wajib"
  ],
  "Required column: phone. Optional columns: name, source, campaign, ad_name, first_message_date, notes.": [
    "Lembaran yang diperlukan: telefon.Lembar pilihan: nama, sumber, kempen, ad_name, first_message_date, nota.",
    "Satu kolom yang diperlukan: telepon. kolom pilihan: nama, sumber, kampanye, ad_name, first_message_date, catatan."
  ],
  "Reset": [
    "Tetapkan semula",
    "Atur ulang"
  ],
  "Resolve issue": [
    "Mengatasi Masalah",
    "Mengatasi Masalah"
  ],
  "Response": [
    "Respons",
    "Respons"
  ],
  "Restore fulfilment orders": [
    "Mengembalikan pesanan pematuhan",
    "Restore fulfillment order"
  ],
  "Retainer": [
    "Bayaran tetap",
    "Honor tetap"
  ],
  "Retry": [
    "Cuba semula",
    "Coba lagi"
  ],
  "Retry Shopify order numbers": [
    "Cuba semula nombor pesanan Shopify",
    "Coba lagi nomor pesanan Shopify"
  ],
  "Retry accounting sync": [
    "Cuba semula penyegerakan perakaunan",
    "Coba lagi sinkronisasi akuntansi"
  ],
  "Retry selected orders": [
    "Cuba semula pesanan yang dipilih",
    "Coba lagi pesanan yang dipilih"
  ],
  "Retrying...": [
    "Sedang mencuba semula...",
    "Sedang mencoba lagi..."
  ],
  "Revenue": [
    "Hasil",
    "Pendapatan"
  ],
  "Review the attached receipt alongside the approval time.": [
    "Mengkaji semula penerimaan yang disertakan bersama-sama dengan masa kelulusan.",
    "Mengawali penerimaan yang disertakan bersama dengan waktu kelulusan."
  ],
  "Row": [
    "Baris",
    "Baris"
  ],
  "Rows will move here when you mark or pair them.": [
    "Rows akan bergerak di sini apabila anda menandakan atau menggabungkan mereka.",
    "Rows akan bergerak di sini ketika Anda menandai atau berpasangan mereka."
  ],
  "Run a test event or wait for a matching Shopify order.": [
    "Jalankan peristiwa ujian atau tunggu pesanan Shopify yang sepadan.",
    "Jalankan peristiwa uji atau tunggu pesanan Shopify yang cocok."
  ],
  "SAVING SHIPPING...": [
    "SAVING SHIPPING...",
    "SAVING SHIPPING..."
  ],
  "SEPARATE ACCOUNTING WORKSPACE": [
    "RUANG KERJA PERAKAUNAN BERASINGAN",
    "RUANG KERJA AKUNTANSI TERPISAH"
  ],
  "SHARED VOICE UNITS": [
    "UNIT SUARA DIKONGSI",
    "UNIT SUARA BERSAMA"
  ],
  "SHOPEE PAYLATER INBOX": [
    "SHOOP PAYER INBOX",
    "SHOOP PAYER INBOX"
  ],
  "SNUGGLEBEAR": [
    "SNUGGLEBEAR",
    "SNUGGLEBEAR"
  ],
  "SOURCE DOCUMENT": [
    "DOKUMEN SUMBER",
    "SOURCE DOCUMENT"
  ],
  "SOURCE DOCUMENTS": [
    "DOKUMEN SUMBER",
    "SOURCE DOCUMENTS"
  ],
  "STAFF PORTAL": [
    "PORTAL KAKITANGAN",
    "PORTAL STAF"
  ],
  "START HERE": [
    "BARTA DI SINI",
    "START HERE"
  ],
  "Safe repeat imports": [
    "Import berulang yang selamat",
    "Impor berulang yang aman"
  ],
  "Salary": [
    "Gaji",
    "Gaji"
  ],
  "Sale price": [
    "Harga jualan",
    "Harga jual"
  ],
  "Sales": [
    "Jualan",
    "Penjualan"
  ],
  "Sales Report": [
    "Laporan Jualan",
    "Laporan Penjualan"
  ],
  "Sales consumption mapping removed.": [
    "Pemasaran penggunaan peta dihapuskan.",
    "Pemasaran konsumsi peta dihapus."
  ],
  "Sales consumption mapping saved.": [
    "Pemasaran penggunaan peta disimpan.",
    "Pemasaran konsumsi peta disimpan."
  ],
  "Sales reporting": [
    "Laporan jualan",
    "Laporan penjualan"
  ],
  "Sales source": [
    "Sumber jualan",
    "Sumber penjualan"
  ],
  "Same day or 1 day apart": [
    "hari yang sama atau hari yang berbeza",
    "hari yang sama atau hari yang berbeda"
  ],
  "Sample code ledger": [
    "Sample Code Ledger",
    "Sample Code Ledger"
  ],
  "Sarah Lim": [
    "Nama yang sama ialah Sarah Lim..",
    "Nama yang sama adalah Sarah Lim. Le nom de Sarah Lim"
  ],
  "Save": [
    "Simpan",
    "Simpan"
  ],
  "Save Meta settings": [
    "Simpan tetapan Meta",
    "Simpan pengaturan Meta"
  ],
  "Save Notes": [
    "Simpan Nota",
    "Simpan Catatan"
  ],
  "Save Shopee shortcut": [
    "Simpan pintasan Shopee",
    "Simpan pintasan Shopee"
  ],
  "Save account": [
    "Save Account",
    "Save Account"
  ],
  "Save account changes": [
    "Save Account Changes",
    "Save account changes"
  ],
  "Save appearance": [
    "Save appearan",
    "Save appearance"
  ],
  "Save changes": [
    "Simpan perubahan",
    "Simpan perubahan"
  ],
  "Save creator": [
    "Save Creator",
    "Save Creator"
  ],
  "Save idea": [
    "Save Idea",
    "Save Idea"
  ],
  "Save ideas here first, then move the best ones into Planned Content when you are ready.": [
    "Save ideas here first, then move the best into Planned Content when you are ready.",
    "Save ideas here first, then move the best into Planned Content when you are ready."
  ],
  "Save monthly ad record": [
    "Save Monthly Ad Record",
    "Save Monthly Ad Record"
  ],
  "Save names": [
    "Save Name",
    "Save names"
  ],
  "Save note": [
    "Save Note",
    "Save Note"
  ],
  "Save other income": [
    "Save Other Income",
    "Save Other Income"
  ],
  "Save owner's equity record": [
    "Simpan rekod ekuiti pemilik",
    "Simpan catatan ekuitas pemilik"
  ],
  "Save payout": [
    "Save Payment",
    "Save Payment"
  ],
  "Save payout info": [
    "Save Payment Info",
    "Save Payment Info"
  ],
  "Save preorder": [
    "Save Preorder",
    "Save Preorder"
  ],
  "Save prepaid cost": [
    "Simpan kos prabayar",
    "Simpan biaya dibayar di muka"
  ],
  "Save the Meta Pixel ID here, then use server-side Meta CAPI to check whether purchase tracking is working. Other tracking notes can live here too.": [
    "Simpan ID Meta Pixel di sini, kemudian gunakan Meta CAPI pada pelayan untuk menyemak penjejakan pembelian. Nota penjejakan lain juga boleh disimpan di sini.",
    "Simpan ID Meta Pixel di sini, lalu gunakan Meta CAPI pada server untuk memeriksa pelacakan pembelian. Catatan pelacakan lain juga dapat disimpan di sini."
  ],
  "Save this classification": [
    "Simpan pengelasan ini",
    "Simpan klasifikasi ini"
  ],
  "Save to book": [
    "Save to Book",
    "Save to Book"
  ],
  "Save transaction": [
    "Save Transaction",
    "Save Transaction"
  ],
  "Save transaction changes": [
    "Save Transaction Changes",
    "Save Transaction Changes"
  ],
  "Saved accounts": [
    "Akaun yang diselamatkan",
    "Akaun yang diselamatkan"
  ],
  "Saved category accounts": [
    "Akaun Kategori diselamatkan",
    "Konto kategori yang diselamatkan"
  ],
  "Saved imported rows in the original statement format for checking and PDF reference.": [
    "Simpan baris yang diimport dalam format pernyataan asal untuk pemeriksaan dan rujukan PDF.",
    "Save imported rows in the original statement format for checking and PDF reference"
  ],
  "Saved review queue": [
    "Save Review Queue",
    "Save Review Queue"
  ],
  "Saving as paid will mark the creator's pending and approved commissions as paid.": [
    "Menghantar sebagai dibayar akan menandakan komisen yang ditangguhkan dan diluluskan oleh pencipta sebagai dibayarkan.",
    "Menjual sebagai yang dibayar akan menandakan komisi yang ditunggu dan disetujui oleh pencipta sebagai yang terbayar."
  ],
  "Saving...": [
    "Sedang menyimpan...",
    "Sedang menyimpan..."
  ],
  "Scan & Play": [
    "Imbas & Main",
    "Pindai & Putar"
  ],
  "Scan a packing-slip barcode to immediately play that plushie's saved voice message.": [
    "Scan barcode packing-slip untuk segera memainkan yang plushie's disimpan mesej suara.",
    "Scan sebuah kode bar yang memutar-menarik untuk segera memainkan pesan suara yang disimpan oleh plushie."
  ],
  "Scan any new packing slip to check the plushie's voice before packing.": [
    "Scan apa-apa pelekat pembungkusan baru untuk memeriksa suara plushie sebelum pembungkus.",
    "Scan setiap slip pembungkusan baru untuk memeriksa suara plushie sebelum pembungkus."
  ],
  "Scan barcode or enter the order code": [
    "Scan barcode atau masukkan kod pesanan",
    "Scan barcode atau masukkan kode pesanan"
  ],
  "Scan now…": [
    "Scan Now...",
    "Scan Now..."
  ],
  "Search by name, phone, discount code, or Shopify order.": [
    "Cari mengikut nama, telefon, kod diskaun, atau pesanan Shopify.",
    "Pencarian dengan nama, telepon, kode diskon, atau pesanan Shopify."
  ],
  "Search by name, phone, source, notes, or matched order.": [
    "Cari mengikut nama, telefon, sumber, nota, atau pesanan yang sepadan.",
    "Pencarian berdasarkan nama, telepon, sumber, catatan, atau pesanan yang sepadan."
  ],
  "Search leads...": [
    "Cari bakal pelanggan...",
    "Cari calon pelanggan..."
  ],
  "Search manual orders...": [
    "Pencarian manual pesanan...",
    "Pencarian manual pesanan..."
  ],
  "Search order, character, customer or phone...": [
    "Cari pesanan, karakter, pelanggan atau telefon...",
    "Cari pesanan, karakter, pelanggan, atau telepon..."
  ],
  "Search order, customer, phone or tracking...": [
    "Cari pesanan, pelanggan, telefon atau penjejakan...",
    "Cari pesanan, pelanggan, telepon, atau pelacakan..."
  ],
  "Search order, plush name, character, customer or phone...": [
    "Cari pesanan, nama plushie, karakter, pelanggan atau telefon...",
    "Cari pesanan, nama plushie, karakter, pelanggan, atau telepon..."
  ],
  "Search purchase": [
    "Pencarian Pembelian",
    "Pencarian Pembelian"
  ],
  "Second plushie": [
    "Second Plushie",
    "Plushi Kedua"
  ],
  "Section": [
    "Bahagian",
    "Bagian"
  ],
  "Secure link copied.": [
    "Sekur link disalin",
    "Secure link copied"
  ],
  "See how much each creator made, how much is owed, and record paid payouts with proof.": [
    "Lihat berapa banyak setiap pencipta dibuat, berapa banyak yang dihutang, dan rekod pembayaran yang dibayar dengan bukti.",
    "Lihat berapa banyak setiap pencipta dibuat, berapa banyak yang dihutang, dan catatan pembayaran yang dibayar dengan bukti."
  ],
  "See planned posts and raw ideas in one place. Move good ideas into the calendar, then mark planned content as done once it has been posted.": [
    "Lihat posting yang dirancang dan idea mentah di satu tempat.Mengalihkan idea-idea yang baik ke dalam kalendar, kemudian menandakan kandungan yang dirancangan seperti yang dilakukan sebaik sahaja ia telah diposting.",
    "Lihat posting yang direncanakan dan ide mentah di satu tempat.Mengalihkan ide-ide baik ke dalam kalender, kemudian tanda konten yang direnang seperti dilakukan setelah diterbitkan."
  ],
  "See the latest updates to your secure customer links.": [
    "Lihat kemas kini terkini untuk pautan pelanggan yang selamat.",
    "Lihat update terbaru untuk tautan pelanggan yang aman."
  ],
  "Select an account": [
    "Pilih akaun",
    "Pilih akun"
  ],
  "Select an account above": [
    "Pilih akaun di atas",
    "Pilih akun di atas"
  ],
  "Select at least one Shopify order to refresh.": [
    "Pilih sekurang-kurangnya satu pesanan Shopify untuk memperbaharui.",
    "Pilih setidaknya satu pesanan Shopify untuk memperbaharui."
  ],
  "Select at least one TikTok order before exporting to Shopify.": [
    "Pilih sekurang-kurangnya satu pesanan TikTok sebelum mengeksport ke Shopify.",
    "Pilih setidaknya satu pesanan TikTok sebelum mengekspor ke Shopify."
  ],
  "Select at least one TikTok order to refresh.": [
    "Pilih sekurang-kurangnya satu pesanan TikTok untuk memperbaharui.",
    "Pilih setidaknya satu pesanan TikTok untuk memperbaharui."
  ],
  "Select at least one order before printing.": [
    "Pilih sekurang-kurangnya satu pesanan sebelum mencetak.",
    "Pilih setidaknya satu pesanan sebelum mencetak."
  ],
  "Select at least one order first.": [
    "Pilih sekurang-kurangnya satu pesanan terlebih dahulu.",
    "Pilih setidaknya satu pesanan terlebih dahulu."
  ],
  "Select at least one transaction first.": [
    "Pilih sekurang-kurangnya satu transaksi terlebih dahulu.",
    "Pilih setidaknya satu transaksi terlebih dahulu."
  ],
  "Select shown": [
    "Pilih yang dipaparkan",
    "Pilih yang ditampilkan"
  ],
  "Select visible fulfilment orders": [
    "Pilih pesanan pengurusan yang dipaparkan",
    "Pilih pesanan pemenuhan yang ditampilkan"
  ],
  "Select visible orders": [
    "Pilih pesanan yang dipaparkan",
    "Pilih pesanan yang ditampilkan"
  ],
  "Select visible transactions": [
    "Pilih transaksi yang kelihatan",
    "Pilih transaksi yang terlihat"
  ],
  "Selected orders are converted into certificate JSON.": [
    "Pesanan yang dipilih ditukar kepada JSON sijil.",
    "Pesanan yang dipilih diubah menjadi JSON sertifikat."
  ],
  "Send mode": [
    "Mod penghantaran",
    "Mode pengiriman"
  ],
  "Send to in progress": [
    "Pindahkan ke sedang diproses",
    "Pindahkan ke sedang diproses"
  ],
  "Sending unlock request. Hold the locked NFC card on the USB reader.": [
    "Hantar permintaan pembukaan. simpan kad NFC tertutup pada pembaca USB.",
    "Menghantar permintaan pembukaan.Tahan kartu NFC tertutup pada pembaca USB."
  ],
  "Sending...": [
    "Sedang menghantar...",
    "Sedang mengirim..."
  ],
  "Sent for Sewing": [
    "Dihantar untuk Jahitan",
    "Dikirim untuk Dijahit"
  ],
  "Sent for sewing": [
    "Dihantar untuk jahitan",
    "Dikirim untuk dijahit"
  ],
  "Sent link, waiting for order, etc.": [
    "Tuliskan pautan, tunggu pesanan, dan sebagainya",
    "Tulis link, menunggu pesanan, dll"
  ],
  "Server purchase event rules": [
    "Peraturan peristiwa pembelian pelayan",
    "Aturan peristiwa pembelian server"
  ],
  "Set a starting balance": [
    "Mengatur keseimbangan permulaan",
    "Set a starting balance"
  ],
  "Set indicator": [
    "Set Indikator",
    "Set Indikator"
  ],
  "Set up secure NFC links and manage each shared plushie space.": [
    "Mengatur pautan NFC yang selamat dan menguruskan setiap ruang plushie yang dikongsi.",
    "Set up safe NFC links and manage each shared plushie space."
  ],
  "Settings": [
    "Tetapan",
    "Pengaturan"
  ],
  "Shared voice inventory": [
    "Inventori suara dikongsi",
    "Persediaan suara bersama"
  ],
  "Shipped": [
    "Dihantar",
    "Dikirim"
  ],
  "Shipping": [
    "Penghantaran",
    "Pengiriman"
  ],
  "Shipping discounts": [
    "Shipping diskaun",
    "Shipping diskon"
  ],
  "Shipping labels": [
    "Label penghantaran",
    "Label pengiriman"
  ],
  "Shipping method": [
    "Kaedah penghantaran",
    "Metode pengiriman"
  ],
  "Shipping region": [
    "Shipping Region",
    "Shipping Region"
  ],
  "Shopee": [
    "Shopee",
    "Shopee"
  ],
  "Shopee Pay": [
    "Shopee Pay",
    "Shopee Pay"
  ],
  "Shopee PayLater": [
    "Shopee PayLater",
    "Shopee PayLater"
  ],
  "Shopee purchases": [
    "Pembelian Shopee",
    "Pembelian Shopee"
  ],
  "Shopify": [
    "Shopify",
    "Shopify"
  ],
  "Shopify Order": [
    "Pesanan Shopify",
    "Pesanan Shopify"
  ],
  "Shopify fee": [
    "Fi Shopify",
    "Biaya Shopify"
  ],
  "Shopify fee (Stripe and Xendit)": [
    "Fi Shopify (Stripe dan Xendit)",
    "Biaya Shopify (Stripe dan Xendit)"
  ],
  "Shopify fee could not be saved.": [
    "Biaya Shopify tidak boleh disimpan.",
    "Biaya Shopify tidak dapat disimpan."
  ],
  "Shopify fee saved.": [
    "Pengeluaran harga disimpan",
    "Shopify fee saved."
  ],
  "Shopify fees": [
    "Fi Shopify",
    "Biaya Shopify"
  ],
  "Shopify order": [
    "Pesanan Shopify",
    "Pesanan Shopify"
  ],
  "Shopify order could not be refreshed.": [
    "pesanan Shopify tidak boleh diperbaharui.",
    "pesanan Shopify tidak dapat diperbaharui."
  ],
  "Shopify order export": [
    "Eksport pesanan Shopify",
    "Ekspor pesanan Shopify"
  ],
  "Shopify order pending": [
    "Pengaturan Shopify yang ditangguhkan",
    "Shopify order pendengaran"
  ],
  "Shopify orders CSV detected and moved to the orders side.": [
    "Shopify pesanan CSV dikesan dan dipindahkan ke sisi pesanan.",
    "Shopify pesanan CSV dideteksi dan dipindahkan ke sisi pesanan."
  ],
  "Shopify orders CSV loaded.": [
    "Shopify pesanan CSV dimuat turun.",
    "Shopify pesanan CSV dimuat."
  ],
  "Shopify, Meta, supplier name...": [
    "Shopify, Meta, nama pembekal...",
    "Shopify, Meta, nama pemasok..."
  ],
  "Short note for the book": [
    "Nota Pendek untuk Buku",
    "Nota Pendek untuk Buku"
  ],
  "Shortcuts": [
    "Pintasan",
    "Pintasan"
  ],
  "Show": [
    "Tunjukkan",
    "Tampilkan"
  ],
  "Showing": [
    "Memaparkan",
    "Menampilkan"
  ],
  "Showing unlinked bookkeeping transactions within +/- 3 days of this bank row. You can correct the selected transaction amount before matching.": [
    "Menglihatkan transaksi penyimpanan tanpa pautan dalam +/- 3 hari berturut-turut bank ini. anda boleh membetulkan jumlah transaksi yang dipilih sebelum memenuhi",
    "Memlihat transaksi penjagaan uang yang tidak terhubung dalam +/- 3 hari dari urutan bank ini. Anda dapat memperbaiki jumlah transaksi yang dipilih sebelum memenuhi"
  ],
  "Shows the last 100 server-side purchase attempts.": [
    "Memaparkan 100 percubaan pembelian pelayan yang terakhir.",
    "Menampilkan 100 percobaan pembelian server terakhir."
  ],
  "Sign in": [
    "Log masuk",
    "Masuk"
  ],
  "Sign in failed.": [
    "Log masuk gagal.",
    "Gagal masuk."
  ],
  "Sign in with the account created by your administrator.": [
    "Log masuk menggunakan akaun yang dicipta oleh pentadbir anda.",
    "Masuk dengan akun yang dibuat oleh administrator Anda."
  ],
  "Sign out": [
    "Log keluar",
    "Keluar"
  ],
  "Signed in as Staff. You can only move orders to the next stage.": [
    "Diterima sebagai Staf. anda hanya boleh memindahkan pesanan ke peringkat seterusnya.",
    "Diterdaftar sebagai staf. Anda hanya dapat memindahkan pesanan ke tahap berikutnya."
  ],
  "Signing in...": [
    "Sedang log masuk...",
    "Sedang masuk..."
  ],
  "Simple bookkeeping CSV": [
    "Sederhana buku penyimpanan CSV",
    "Sederhana buku-buku CSV"
  ],
  "Software Expenses": [
    "Pengeluaran Perisian",
    "Pengeluaran Software"
  ],
  "Some data in this workspace could not load. Your last loaded data is kept. Retry to refresh it.": [
    "Beberapa data dalam ruang kerja ini tidak boleh dimuat naik. data terakhir anda dimuatkan disimpan. Kembali untuk memperbaharui.",
    "Beberapa data di ruang kerja ini tidak dapat dimuat. data terakhir yang dimuatkan Anda disimpan. Retry untuk memperbarui."
  ],
  "Sort orders": [
    "Sort Order",
    "Sort Order"
  ],
  "Sort transaction history": [
    "Seri sejarah transaksi",
    "Sort Transaction History"
  ],
  "Source": [
    "Sumber",
    "Sumber"
  ],
  "Source document": [
    "dokumen sumber",
    "dokumen sumber"
  ],
  "Speaker": [
    "Pembesar suara",
    "Speaker"
  ],
  "Staff": [
    "Kakitangan",
    "Staf"
  ],
  "Staff accounts can only move orders to the next stage.": [
    "Akaun kakitangan hanya boleh memindahkan pesanan ke peringkat seterusnya.",
    "Akaun staf hanya dapat memindahkan pesanan ke tahap berikutnya."
  ],
  "Start NFC Helper": [
    "Mulakan Pembantu NFC",
    "Mulai Helper NFC"
  ],
  "Start by uploading documents, adding transactions, then review the Profit & Loss page.": [
    "Mulai dengan memuat naik dokumen, menambah transaksi, kemudian ulasan halaman Profit & Loss.",
    "Mulai dengan memuat dokumen, menambahkan transaksi, kemudian ulangi halaman Profit & Loss."
  ],
  "Start the helper before unlocking cards from this browser.": [
    "Mulakan pembantu sebelum membuka kunci kad daripada pelayar ini.",
    "Mulai helper sebelum membuka kunci kartu dari browser ini."
  ],
  "Start the helper before writing NFC cards from this browser.": [
    "Mulakan pembantu sebelum menulis kad NFC daripada pelayar ini.",
    "Mulai helper sebelum menulis kartu NFC dari browser ini."
  ],
  "Status": [
    "Status",
    "Status"
  ],
  "Status change could not be saved.": [
    "Perubahan status tidak boleh diselamatkan.",
    "Perubahan status tidak dapat diselamatkan."
  ],
  "Status history": [
    "Status History",
    "Status History"
  ],
  "Step 1: Choose category": [
    "Langkah 1: Pilih kategori",
    "Langkah 1: Pilih kategori"
  ],
  "Step 2: Select item / account": [
    "Langkah 2: Pilih item / akaun",
    "Langkah 2: Pilih item / akun"
  ],
  "Step 3: Transaction details": [
    "Langkah 3: Maklumat transaksi",
    "Langkah 3: Detail transaksi"
  ],
  "Step 4: Payment terms": [
    "Langkah 4: Syarat Pembayaran",
    "Langkah 4: Syarat Pembayaran"
  ],
  "Step 5: Posting preview": [
    "Langkah 5: Posting preview",
    "Langkah 5: Posting preview"
  ],
  "Stock Count": [
    "Kiraan Stok",
    "Hitung Stok"
  ],
  "Stock could not be saved.": [
    "Stock tidak boleh diselamatkan.",
    "Stock tidak bisa diselamatkan."
  ],
  "Story": [
    "Cerita",
    "Cerita"
  ],
  "Stripe": [
    "Stripe",
    "Stripe"
  ],
  "Stripe collected": [
    "Stripe Collected",
    "Stripe Collected"
  ],
  "Stripe payout": [
    "Stripe Payment",
    "Stripe Payment"
  ],
  "Stripe, Xendit, TikTok Shop...": [
    "Stripe, Xendit, TikTok Shop...",
    "Stripe, Xendit, TikTok Shop..."
  ],
  "Submitted": [
    "Dihantar",
    "Dikirim"
  ],
  "Suggested account": [
    "Akaun yang disyorkan",
    "Akaun yang disarankan"
  ],
  "Supabase is not configured. Add the public Supabase URL and anon key in Vercel.": [
    "Supabase tidak dikonfigurasi.Tambah URL awam Supabase dan kunci anon dalam Vercel.",
    "Supabase tidak terkonfigurasi.Tambahkan URL Public Supabase dan kunci anon di Vercel."
  ],
  "Supplier": [
    "Pembekal",
    "Pemasok"
  ],
  "Supplier / customer": [
    "Penyedia / Pelanggan",
    "Penyedia / Pelanggan"
  ],
  "Supplier / source": [
    "Supplier/Source",
    "Supplier / Source"
  ],
  "Supplier name": [
    "Nama Pembekal",
    "Supplier Name"
  ],
  "Supplier or source": [
    "Penyedia atau Sumber",
    "Supplier atau sumber"
  ],
  "Supplier terms": [
    "Supplier Terma",
    "Supplier Terma"
  ],
  "Supplier, customer, platform...": [
    "Penyedia, Pelanggan, Platform...",
    "Penyedia, Pelanggan, Platform..."
  ],
  "Suspended": [
    "Digantung",
    "Ditangguhkan"
  ],
  "Sync": [
    "Segerakkan",
    "Sinkronkan"
  ],
  "Sync local samples": [
    "Sync sampel tempatan",
    "Sync sampel lokal"
  ],
  "Syncing this device...": [
    "Syncing peranti ini...",
    "Syncing perangkat ini..."
  ],
  "Syncing...": [
    "Sedang menyegerakkan...",
    "Sedang menyinkronkan..."
  ],
  "T Accounts": [
    "T Akaun",
    "T Akun"
  ],
  "T account": [
    "T akaun",
    "T account"
  ],
  "T-account": [
    "Akaun T",
    "Akun T"
  ],
  "TOOTSIE": [
    "TOOTSIE",
    "TOOTSIE"
  ],
  "TRANSACTION ENTRY ENGINE": [
    "TRANSACTION ENTRY ENGINE",
    "TRANSACTION ENTRY ENGINE"
  ],
  "Tailor / packing photo": [
    "Pakaian / Foto Pakaian",
    "Tailor / packing photo"
  ],
  "Tax": [
    "Cukai",
    "Pajak"
  ],
  "Test RM0/manual payment": [
    "Uji RM0/pembayaran manual",
    "Uji RM0/pembayaran manual"
  ],
  "Test and retry": [
    "Uji dan cuba semula",
    "Uji dan coba lagi"
  ],
  "Test event code": [
    "Kod peristiwa ujian",
    "Kode peristiwa uji"
  ],
  "Test events": [
    "Peristiwa ujian",
    "Peristiwa uji"
  ],
  "Test events use fake order data. Retry sends real saved Shopify order numbers again and updates the order-level Meta status.": [
    "Peristiwa ujian menggunakan data pesanan rekaan. Cuba semula menghantar nombor pesanan Shopify sebenar yang disimpan dan mengemas kini status Meta pesanan.",
    "Peristiwa uji menggunakan data pesanan contoh. Coba lagi mengirim nomor pesanan Shopify sebenarnya yang tersimpan dan memperbarui status Meta pesanan."
  ],
  "Test normal Shopify purchase": [
    "Uji pembelian Shopify biasa",
    "Uji pembelian Shopify biasa"
  ],
  "That AI Accountant CSV does not have enough rows to import.": [
    "Ia AI Accountant CSV tidak mempunyai baris yang mencukupi untuk diimport.",
    "Ia AI Accountant CSV tidak memiliki baris yang cukup untuk diimport."
  ],
  "That CSV does not have enough rows to import.": [
    "Kes ini CSV tidak mempunyai baris yang mencukupi untuk diimport.",
    "T CSV tidak memiliki baris yang cukup untuk diimport."
  ],
  "The AI Accountant CSV is missing required columns. Fix the file before importing.": [
    "Pengurus AI CSV kekurangan lajur yang diperlukan.Sila simpan fail sebelum mengimport.",
    "The AI Accountant CSV sedang hilang kolom yang diperlukan. memperbaiki file sebelum mengimport."
  ],
  "The COD Shopify order could not be created.": [
    "pesanan COD Shopify tidak boleh dicipta.",
    "pesanan COD Shopify tidak bisa dibuat."
  ],
  "The Manual Order could not be deleted.": [
    "pesanan manual tidak boleh dipadamkan.",
    "pesanan manual tidak dapat dihapus."
  ],
  "The Pixel ID is safe to save here. Access tokens stay in Vercel because they are private keys.": [
    "ID Pixel selamat disimpan di sini. Token akses kekal dalam Vercel kerana ia kunci peribadi.",
    "ID Pixel aman disimpan di sini. Token akses tetap di Vercel karena merupakan kunci pribadi."
  ],
  "The Shopify order could not be created.": [
    "pesanan Shopify tidak boleh dibuat.",
    "pesanan Shopify tidak bisa dibuat."
  ],
  "The Shopify shipping address could not be saved.": [
    "Ada alamat penghantaran Shopify tidak boleh disimpan.",
    "Ada alamat pengiriman Shopify tidak dapat disimpan."
  ],
  "The app creates one 100% product discount. It expires after 14 days and can only be used once.": [
    "App mewujudkan diskaun produk 100%. ia tamat tempoh selepas 14 hari dan hanya boleh digunakan sekali.",
    "App menciptakan diskon produk 100%. ia tamat setelah 14 hari dan hanya dapat digunakan sekali."
  ],
  "The fulfilment restoration could not be completed.": [
    "Pembaharuan pemenuhan tidak boleh selesai.",
    "Restoran pemenuhan tidak dapat diselesaikan."
  ],
  "The full submission details could not be loaded.": [
    "Detail lengkap tidak boleh dimuat turun.",
    "Detail lengkap penyerahan tidak dapat dimuat"
  ],
  "The order has changed. Your draft is shown above. Discard the draft to review the latest saved values before editing again.": [
    "pesanan telah berubah. rancangan anda dipaparkan di atas. lepaskan rancangan untuk meninjau nilai terkini disimpan sebelum mengedit semula.",
    "pesanan telah berubah. rancangan Anda ditunjukkan di atas. lepaskan rancangan untuk meninjau nilai terkini disimpan sebelum mengedit lagi."
  ],
  "The selected orders are already at their final stage.": [
    "pesanan yang dipilih sudah dalam fasa akhir mereka.",
    "Order yang dipilih sudah berada di tahap akhir mereka."
  ],
  "There are no valid CSV rows to import.": [
    "Tidak ada baris CSV yang sah untuk diimport.",
    "Tidak ada baris CSV yang valid untuk diimport."
  ],
  "These orders are separated from classic plushies to make packing safer.": [
    "Pesanan ini diasingkan daripada plushie klasik untuk pembungkusan yang lebih selamat.",
    "Pesanan ini dipisahkan dari plushie klasik agar pengemasan lebih aman."
  ],
  "These totals are added up from the existing ad transactions. Attach one invoice/report to the whole month without creating a duplicate expense.": [
    "Total ini ditambah daripada transaksi iklan yang sedia ada.Tambahkan satu invois / laporan sepanjang bulan tanpa mewujudkan kos dua kali ganda.",
    "Total ini ditambahkan dari transaksi iklan yang ada.Tambah satu invois / laporan untuk seluruh bulan tanpa menciptakan biaya duplikat."
  ],
  "This bank line has no amount to match.": [
    "Lin bank ini tidak mempunyai jumlah untuk disesuaikan.",
    "Line bank ini tidak memiliki jumlah untuk disesuaikan."
  ],
  "This bank line has no amount to pair.": [
    "Lin bank ini tidak mempunyai jumlah untuk pasangan.",
    "Linya bank ini tidak memiliki jumlah untuk pasangan."
  ],
  "This date range is shared by General Journal, T Accounts, Unit Costs, and Financial Reports.": [
    "Jadual tarikh ini dikongsi oleh General Journal, T Accounts, Unit Kos, dan Laporan Kewangan.",
    "Jurnal Umum, Akun T, Biaya Unit, dan Laporan Keuangan."
  ],
  "This earlier attachment is unavailable. Upload it again below.": [
    "Panduan sebelum ini tidak tersedia. muat naik lagi di bawah.",
    "Tandatangan sebelumnya ini tidak tersedia. muat naik lagi di bawah."
  ],
  "This is the all-caps style that will become the envelope name image.": [
    "Ini adalah gaya all-caps yang akan menjadi imej nama amplop.",
    "Ini adalah gaya all-caps yang akan menjadi gambar nama amplop."
  ],
  "This is the code printed on the packing slip.": [
    "Ini adalah kod yang dicetak pada pelekat pembungkusan.",
    "Ini adalah kode yang dicetak pada slip pembungkusan."
  ],
  "This month": [
    "bulan ini",
    "bulan ini"
  ],
  "This month's commission": [
    "Jawatankuasa Bulan Ini",
    "Komisi bulan ini"
  ],
  "This month's sales": [
    "Pemasaran bulan ini",
    "Pemasaran Bulan Ini"
  ],
  "This payment is already settled.": [
    "Pembayaran ini telah diselesaikan.",
    "Pembayaran ini sudah diselesaikan."
  ],
  "This reduces": [
    "Ini mengurangkan",
    "Ini mengurangi"
  ],
  "This row": [
    "Rangkaian ini",
    "Rangkaian ini"
  ],
  "This transaction is already linked to this bank row.": [
    "Transaksi ini sudah dikaitkan dengan barisan bank ini.",
    "transaksi ini sudah terikat dengan urutan bank ini."
  ],
  "This will update the selected transaction from": [
    "Ini akan mengemas kini transaksi yang dipilih daripada",
    "Ini akan memperbarui transaksi yang dipilih dari"
  ],
  "Threads": [
    "Threads",
    "Threads"
  ],
  "Tier": [
    "Tahap",
    "Tingkat"
  ],
  "Tier 1": [
    "Tahap 1",
    "Tingkat 1"
  ],
  "Tier 2": [
    "Tahap 2",
    "Tingkat 2"
  ],
  "Tier 3": [
    "Tahap 3",
    "Tingkat 3"
  ],
  "Tier 4": [
    "Tahap 4",
    "Tingkat 4"
  ],
  "TikTok": [
    "TikTok",
    "TikTok"
  ],
  "TikTok Shop": [
    "TikTok Shop",
    "TikTok Shop"
  ],
  "TikTok Shop CSV loaded.": [
    "TikTok Shop CSV dimuat turun.",
    "TikTok Shop CSV diisi."
  ],
  "TikTok Shop JSON": [
    "JSON TikTok Shop",
    "JSON TikTok Shop"
  ],
  "TikTok Shop import": [
    "Import TikTok Shop",
    "Impor TikTok Shop"
  ],
  "TikTok Shop order export": [
    "Eksport pesanan TikTok Shop",
    "Ekspor pesanan TikTok Shop"
  ],
  "TikTok URL": [
    "URL TikTok",
    "URL TikTok"
  ],
  "TikTok certificate data": [
    "Data sijil TikTok",
    "Data sertifikat TikTok"
  ],
  "TikTok order could not be synced.": [
    "pesanan TikTok tidak boleh disinkronkan.",
    "TikTok order tidak bisa disinkronkan."
  ],
  "TikTok order file": [
    "File pesanan TikTok",
    "File order TikTok"
  ],
  "TikTok order message": [
    "Mesej pesanan TikTok",
    "Pesan pesanan TikTok"
  ],
  "TikTok orders": [
    "Pesanan TikTok",
    "Pesanan TikTok"
  ],
  "TikTok payout": [
    "TikTok pembayaran",
    "TikTok Payment"
  ],
  "TikTok plushie details": [
    "Butiran plushie TikTok",
    "Detail plushie TikTok"
  ],
  "Tip": [
    "Petua",
    "Tips"
  ],
  "Title": [
    "Tajuk",
    "Judul"
  ],
  "To": [
    "Hingga",
    "Hingga"
  ],
  "To be paid": [
    "untuk dibayar",
    "untuk dibayar"
  ],
  "Today": [
    "Hari ini",
    "Hari ini"
  ],
  "Top X": [
    "X atas",
    "X atas"
  ],
  "Top Y": [
    "Y atas",
    "Y atas"
  ],
  "Total": [
    "Jumlah",
    "Total"
  ],
  "Total amount": [
    "jumlah keseluruhan",
    "jumlah total"
  ],
  "Total assets": [
    "Total Assets",
    "Total Assets"
  ],
  "Total batch cost": [
    "Jumlah kos kelompok",
    "Total biaya kelompok"
  ],
  "Total cash after fees": [
    "Jumlah tunai selepas fi",
    "Total tunai setelah biaya"
  ],
  "Total collected": [
    "Total Collected",
    "Total Collected"
  ],
  "Total cost of goods sold": [
    "Jumlah kos barang yang dijual",
    "Total cost of goods sold"
  ],
  "Total credits": [
    "Total Credit",
    "Total Credit"
  ],
  "Total debits": [
    "Total Debit",
    "Total Debit"
  ],
  "Total equity": [
    "Total Equity",
    "Total Equity"
  ],
  "Total equity and liabilities": [
    "Total Equity and Liabilities",
    "Total Equity and Liabilities"
  ],
  "Total expenses": [
    "Total expenses",
    "Total Costs"
  ],
  "Total fees": [
    "Jumlah fi",
    "Total biaya"
  ],
  "Total leads": [
    "Total Leads",
    "Total Leads"
  ],
  "Total liabilities & equity": [
    "Jumlah liabiliti & ekuiti",
    "Total liabilitas & ekuitas"
  ],
  "Total made": [
    "Total Made",
    "Total Made"
  ],
  "Total monthly spend": [
    "Total Monthly Spending",
    "Total Monthly Spending"
  ],
  "Total orders": [
    "Jumlah pesanan",
    "Total pesanan"
  ],
  "Total preorder price": [
    "Total Preorder Price",
    "Total Preorder Price"
  ],
  "Total revenue": [
    "Total Revenue",
    "Total Revenue"
  ],
  "Total sales": [
    "Jumlah jualan",
    "Total penjualan"
  ],
  "Track every creator who received a free sample code, then pair the row to the order once they claim it.": [
    "Tangkap setiap pencipta yang menerima kod sampel percuma, kemudian berkongsi baris kepada pesanan sekali mereka menuntutnya.",
    "Tangkap setiap pencipta yang menerima kode sampel gratis, kemudian pasang baris ke pesanan sekali mereka menuntutnya."
  ],
  "Track voice, production, packing and delivery from one simple workspace.": [
    "Jejak audio, pengeluaran, pembungkusan dan penghantaran dalam satu ruang kerja yang mudah.",
    "Pantau audio, produksi, pengemasan, dan pengiriman dalam satu ruang kerja yang mudah."
  ],
  "Track who texted you and who bought": [
    "Tonton siapa yang menulis anda dan siapa yang membeli.",
    "Tonton siapa yang menulis Anda dan siapa yang membeli"
  ],
  "Track your creator code, sales, commission, and payout history.": [
    "Tangkap kod pencipta, jualan, komisen, dan sejarah pembayaran anda.",
    "Tangkap kode pencipta, penjualan, komisi, dan sejarah pembayaran."
  ],
  "Tracking notes": [
    "Nota penjejakan",
    "Catatan pelacakan"
  ],
  "Tracking number": [
    "Nombor penjejakan",
    "Nomor pelacakan"
  ],
  "Tracking setup": [
    "Persediaan penjejakan",
    "Penyiapan pelacakan"
  ],
  "Transaction": [
    "Transaksi",
    "Transaksi"
  ],
  "Transaction added.": [
    "Transaksi ditambah",
    "Transaksi ditambahkan"
  ],
  "Transaction history": [
    "Sejarah Perdagangan",
    "Tradition History"
  ],
  "Transaction ledger": [
    "Transaction Ledger",
    "Transaction Ledger"
  ],
  "Transaction table": [
    "Jadual Perdagangan",
    "Tabel Transaksi"
  ],
  "Transaction type": [
    "Tipe Transaksi",
    "Tipe Transaksi"
  ],
  "Transaction updated.": [
    "Transaction updated",
    "Transaction updated"
  ],
  "Transactions stay here until the remaining payment is marked paid. Upload the payment proof when you settle it.": [
    "Transaksi kekal di sini sehingga bayaran yang tersisa ditandakan dibayar. muat naik bukti pembayaran apabila anda menyelesaikannya.",
    "Transaksi tinggal di sini sampai pembayaran yang tersisa ditandai dibayar. upload bukti pembayaran ketika Anda menyelesaikannya."
  ],
  "Transfer within accounts": [
    "Penghantaran dalam akaun",
    "Transfer dalam akun"
  ],
  "Trial Balance": [
    "Imbangan Duga",
    "Neraca Saldo"
  ],
  "Try another search or status filter.": [
    "Cuba carian atau penapis status lain.",
    "Coba pencarian atau filter status lain."
  ],
  "Two codes · one charm each": [
    "Tiga kod · satu daya tarikan masing-masing",
    "Tiga kode · satu daya tarik masing-masing"
  ],
  "Two names are placed on each page using your uploaded font and envelope settings.": [
    "Dua nama diletakkan pada setiap halaman menggunakan fon yang dimuat naik dan tetapan sampul anda.",
    "Dua nama ditempatkan pada setiap halaman menggunakan font yang diunggah dan pengaturan amplop Anda."
  ],
  "Type": [
    "Jenis",
    "Jenis"
  ],
  "UNSETTLED PAYMENTS": [
    "PEMBAYARAN YANG TIDAK TERDAFTAR",
    "PAYMENTS YANG TIDAK TERDAFTAR"
  ],
  "Uncategorised": [
    "Tidak dikategorikan",
    "Belum dikategorikan"
  ],
  "Unit Costs": [
    "Kos Seunit",
    "Biaya per Unit"
  ],
  "Unit cost": [
    "Unit Cost",
    "Unit Cost"
  ],
  "Unit price": [
    "Unit Price",
    "Unit price"
  ],
  "Units left": [
    "Unit berbaki",
    "Unit tersisa"
  ],
  "Units per sale": [
    "Unit setiap jualan",
    "Unit per penjualan"
  ],
  "Units used per sale": [
    "Units yang digunakan untuk jualan",
    "Units yang digunakan untuk dijual"
  ],
  "Unlink pair": [
    "Buang pautan pasangan",
    "Lepaskan tautan pasangan"
  ],
  "Unlock card": [
    "Buka kunci kad",
    "Buka kunci kartu"
  ],
  "Unlock password-protected NFC cards": [
    "Buka kunci kad NFC yang dilindungi kata laluan",
    "Buka kunci kartu NFC yang dilindungi kata sandi"
  ],
  "Unlocking...": [
    "Sedang membuka kunci...",
    "Sedang membuka kunci..."
  ],
  "Unmatched": [
    "Belum dipadankan",
    "Belum dicocokkan"
  ],
  "Unnamed": [
    "Tanpa nama",
    "Tanpa nama"
  ],
  "Unnamed plushie": [
    "Plushie tanpa nama",
    "Plushie tanpa nama"
  ],
  "Unpaired": [
    "Belum dipadankan",
    "Belum dipasangkan"
  ],
  "Unsaved changes": [
    "Perubahan belum disimpan",
    "Perubahan belum disimpan"
  ],
  "Unsettled Payments": [
    "Pembayaran yang tidak dibayar",
    "Pembayaran yang tidak dibayar"
  ],
  "Unused certificate deleted.": [
    "Sertifikat yang tidak digunakan dipadamkan",
    "Sertifikat yang tidak digunakan dihapus."
  ],
  "Update TikTok details": [
    "Kemas kini butiran TikTok",
    "Perbarui detail TikTok"
  ],
  "Update the transaction details or attach a replacement source document.": [
    "Mengemas kini butiran transaksi atau melampirkan dokumen sumber penggantian.",
    "Memperbarui rincian transaksi atau tambahkan dokumen sumber pengganti."
  ],
  "Updated": [
    "Dikemas kini",
    "Diperbarui"
  ],
  "Updating...": [
    "Sedang mengemas kini...",
    "Sedang memperbarui..."
  ],
  "Upload TikTok file": [
    "Muat naik fail TikTok",
    "Unggah file TikTok"
  ],
  "Upload a CSV to preview the bookkeeping entries before importing.": [
    "Mengunggah CSV untuk melihat terlebih dahulu entri penjagaan buku sebelum mengimport.",
    "Mengunggah CSV untuk melihat entri buku sebelum mengimport."
  ],
  "Upload a font to see the preview here.": [
    "Mengunggah font untuk melihat preview di sini.",
    "Mengunggah font untuk melihat preview di sini."
  ],
  "Upload accounting documents": [
    "Mengunggah dokumen perakaunan",
    "Mengunggah dokumen akuntansi"
  ],
  "Upload any font, then tune the size and text box placement. Names are rendered as all caps before the PDF is created.": [
    "Mengunggah setiap fon, kemudian tunai saiz dan kedudukan kotak teks. nama-nama dipaparkan seperti semua cap sebelum PDF dicipta.",
    "Mengunggah setiap font, kemudian tun ukuran dan penempatan kotak teks. nama diputar seperti semua kap sebelum PDF dibuat."
  ],
  "Upload document": [
    "Dokumen yang diunggah",
    "Upload Document"
  ],
  "Upload documents or add expense transactions to build this report.": [
    "Mengunggah dokumen atau menambah transaksi kos untuk membina laporan ini.",
    "Mengunggah dokumen atau menambahkan transaksi biaya untuk membangun laporan ini."
  ],
  "Upload either the simple bookkeeping CSV or the strict AI Accountant CSV. The AI import never guesses categories: uncertain rows go to review.": [
    "Mengunggah sama ada CSV yang mudah atau CSV Akuntan AI yang ketat. import AI tidak pernah meneka kategori: baris yang tidak pasti akan dipertimbangkan.",
    "Mengunggah baik CSV yang sederhana atau CSV Akuntansi AI yang ketat. impor AI tidak pernah meneka kategori: baris yang tidak pasti akan dipertimbangkan."
  ],
  "Upload or paste the CSV files into either side. The app auto-detects the Shopify orders export and the metafields export, then matches line items with each Product block.": [
    "Muat naik atau tampal fail CSV pada mana-mana bahagian. Aplikasi mengesan eksport pesanan Shopify dan metafield secara automatik, kemudian memadankan item dengan setiap blok Product.",
    "Unggah atau tempel file CSV pada salah satu bagian. Aplikasi mendeteksi ekspor pesanan Shopify dan metafield secara otomatis, lalu mencocokkan item dengan setiap blok Product."
  ],
  "Upload payment proof": [
    "Penghantaran bukti pembayaran",
    "Pembayaran bukti"
  ],
  "Upload photo": [
    "Muat naik foto",
    "Unggah foto"
  ],
  "Upload proof": [
    "Muat naik bukti",
    "Unggah bukti"
  ],
  "Upload receipts, invoices, bank statements, or expense proof. Each upload also creates a transaction.": [
    "Mengunggah pendapatan, invois, penyata bank, atau bukti kos. Setiap upload juga mewujudkan transaksi.",
    "Mengunggah penerimaan, invois, rekening koran, atau bukti biaya.Setiap upload juga menciptakan transaksi."
  ],
  "Upload the AI Accountant CSV first.": [
    "Mengunggah AI Accountant CSV terlebih dahulu.",
    "Mengunggah AI Accountant CSV terlebih dahulu."
  ],
  "Upload the TikTok Shop order export to create new orders, or paste plushie details with an Order ID to update existing TikTok orders. The editable preview is what gets saved.": [
    "Muat naik eksport pesanan TikTok Shop untuk mencipta pesanan baharu atau tampal butiran plushie bersama ID Pesanan untuk mengemas kini pesanan sedia ada. Pratonton yang boleh diedit akan disimpan.",
    "Unggah ekspor pesanan TikTok Shop untuk membuat pesanan baru atau tempel detail plushie beserta ID Pesanan untuk memperbarui pesanan yang ada. Pratinjau yang dapat diedit akan disimpan."
  ],
  "Upload the font you want to use before generating envelopes.": [
    "Mengunggah font yang anda ingin gunakan sebelum menghasilkan amplop.",
    "Mengunggah font yang ingin Anda gunakan sebelum menghasilkan amplop."
  ],
  "Uploaded by the customer": [
    "Dilencongkan oleh Pelanggan",
    "Dibuat oleh pelanggan"
  ],
  "Uploaded documents": [
    "dokumen yang diunggah",
    "dokumen yang diunggah"
  ],
  "Uploaded voice message": [
    "Mesej suara yang diunggah",
    "Mesej suara yang diunggah"
  ],
  "Uploading Audio": [
    "Memuat Naik Audio",
    "Mengunggah Audio"
  ],
  "Uploading audio": [
    "Memuat naik audio",
    "Mengunggah audio"
  ],
  "Use .otf or .ttf. Click or drop the font here.": [
    "Use.otf atau.ttf. klik atau turun font di sini.",
    "Use.otf atau.ttf. Klik atau turun font di sini."
  ],
  "Use all matching": [
    "Gunakan semua yang sepadan",
    "Gunakan semua yang cocok"
  ],
  "Use any of these common headers. Extra columns are ignored.": [
    "Menggunakan mana-mana tajuk biasa ini. lajur tambahan diabaikan.",
    "Menggunakan salah satu dari judul umum ini. kolom tambahan diabaikan."
  ],
  "Use normal business language. The system creates the accounting entries behind the scenes.": [
    "Menggunakan bahasa perniagaan biasa. sistem mewujudkan entri perakaunan di belakang adegan.",
    "Menggunakan bahasa bisnis normal. sistem menciptakan entri akuntansi di belakang adegan."
  ],
  "Use row": [
    "Use Rue",
    "Use Rue"
  ],
  "Use the Order ID as the identifier. If you have the full username, paste it in the detail box as Username.": [
    "Gunakan ID Pesanan sebagai pengenal. Jika ada nama pengguna penuh, tampalkannya dalam kotak butiran sebagai Username.",
    "Gunakan ID Pesanan sebagai pengenal. Jika ada nama pengguna lengkap, tempelkan pada kotak detail sebagai Username."
  ],
  "Use the accountant template with exact columns. Create, match, ignore, internal transfer, and manual review rows are handled separately.": [
    "Menggunakan templat akauntan dengan lajur yang tepat. mencipta, bertanding, mengabaikan, pemindahan dalaman, dan baris ulasan manual diuruskan secara berasingan.",
    "Menggunakan template akuntan dengan kolom yang tepat. membuat, mematuhi, mengabaikan, transfer internal, dan baris review manual diproses secara terpisah."
  ],
  "Use the balance on the day Monthly Journal starts. It posts against Opening Balance Equity, not sales or expenses.": [
    "Menggunakan keseimbangan pada hari bulanan Journal bermula. ia menandatangani terhadap Opening Balance Equity, bukan jualan atau perbelanjaan.",
    "Menggunakan keseimbangan pada hari bulanan Journal dimulai. ia menandatangani terhadap Opening Balance Equity, bukan penjualan atau perbelanjaan."
  ],
  "Use the form to upload the first receipt or invoice.": [
    "Menggunakan borang untuk memuat naik penerimaan pertama atau invois.",
    "Menggunakan formulir untuk mengunggah penerimaan pertama atau invois."
  ],
  "Use the left menu to manage creator accounts, sales, commissions, and analytics.": [
    "Menggunakan menu kiri untuk menguruskan akaun pencipta, jualan, komisen, dan analisis.",
    "Menggunakan menu kiri untuk mengelola akun pencipta, penjualan, komisi, dan analisis."
  ],
  "Use the same customer and product details as Manual Orders, then add the deposit, balance due date, and payment proof.": [
    "Menggunakan butiran pelanggan dan produk yang sama seperti Pesanan manual, kemudian tambahkan deposit, tarikh baki, dan bukti pembayaran.",
    "Menggunakan rincian pelanggan dan produk yang sama dengan Pesanan manual, kemudian tambahkan deposit, tanggal saldo, dan bukti pembayaran."
  ],
  "Use this after creating the matching 100% Shopify discount code.": [
    "Menggunakan ini selepas mencipta kod diskaun 100% Shopify yang sepadan.",
    "Menggunakan ini setelah membuat kode diskon 100% Shopify yang sepadan."
  ],
  "Use this for future purchases that should post to the same debit account.": [
    "Menggunakan ini untuk pembelian masa depan yang perlu diposkan ke akaun debit yang sama.",
    "Menggunakan ini untuk pembelian masa depan yang harus diposting ke akun debit yang sama."
  ],
  "Use this if no saved account applies": [
    "Menggunakan ini jika tiada akaun disimpan terpakai",
    "Menggunakan ini jika tidak ada akun yang disimpan berlaku"
  ],
  "Use this link after your free creator discount has been activated by the admin.": [
    "Menggunakan pautan ini selepas diskaun pencipta percuma anda telah diaktifkan oleh admin.",
    "Menggunakan link ini setelah diskon kreator gratis Anda telah diaktifkan oleh admin."
  ],
  "Use this when someone already paid you by WhatsApp, bank transfer, or another manual method. Shopify still collects their Upload-Lift details, but the customer pays RM0 at checkout.": [
    "Menggunakan ini apabila seseorang telah membayar anda melalui WhatsApp, pemindahan bank, atau kaedah manual yang lain. Shopify masih mengumpul butiran Upload-Lift mereka, tetapi pelanggan membayar RM0 pada cek.",
    "Menggunakan ini ketika seseorang sudah membayar Anda melalui WhatsApp, transfer bank, atau metode manual lainnya. Shopify masih mengumpulkan detail Upload-Lift mereka, tetapi pelanggan membayar RM0 pada cek."
  ],
  "Use this while checking Meta Events Manager.": [
    "Gunakan ini semasa menyemak Meta Events Manager.",
    "Gunakan ini saat memeriksa Meta Events Manager."
  ],
  "Used": [
    "Digunakan",
    "Digunakan"
  ],
  "Used by": [
    "Dibuat oleh",
    "Dibuat oleh"
  ],
  "Username": [
    "Nama pengguna",
    "Nama pengguna"
  ],
  "Uses the exact AI accountant import template": [
    "Menggunakan templat import akauntan AI yang tepat",
    "Menggunakan template impor akuntan AI yang tepat"
  ],
  "VIEW DETAILS": [
    "LIHAT BUTIRAN",
    "LIHAT DETAIL"
  ],
  "VIEW RECEIPT": [
    "VIEW RECEPT",
    "VIEW RECEPT"
  ],
  "Validate and import orders": [
    "Sahkan dan import pesanan",
    "Validasi dan impor pesanan"
  ],
  "Value": [
    "Nilai",
    "Nilai"
  ],
  "Verify & play": [
    "Verify & Play",
    "Verify & Play"
  ],
  "Video": [
    "Video",
    "Video"
  ],
  "View": [
    "Lihat",
    "Lihat"
  ],
  "View all": [
    "Lihat semua",
    "Lihat semua"
  ],
  "View file": [
    "View File",
    "View file"
  ],
  "View source document": [
    "Dokumen Sumber Lihat",
    "View Source Document"
  ],
  "Voice": [
    "Suara",
    "Suara"
  ],
  "Voice length": [
    "Jangka Panjang Suara",
    "panjang suara"
  ],
  "Voice message": [
    "Mesej suara",
    "Pesan suara"
  ],
  "Voice message ready — playing now.": [
    "Surat suara siap - bermain sekarang.",
    "Surat suara siap - bermain sekarang."
  ],
  "Voice upload": [
    "Muat naik suara",
    "Unggah suara"
  ],
  "WAX SEAL": [
    "WAX SEAL",
    "WAX SEAL"
  ],
  "WHATSAPP LEADS": [
    "BAKAL PELANGGAN WHATSAPP",
    "CALON PELANGGAN WHATSAPP"
  ],
  "WORKSPACE": [
    "RUANG KERJA",
    "RUANG KERJA"
  ],
  "Waiting for balance payment": [
    "Tunggu untuk pembayaran baki",
    "menunggu untuk pembayaran keseimbangan"
  ],
  "Warnings": [
    "Amaran",
    "Peringatan"
  ],
  "We will create -1 and -2 automatically.": [
    "Kami akan mencipta -1 dan -2 secara automatik.",
    "Kami akan membuat -1 dan -2 secara otomatis."
  ],
  "Weighted avg unit cost": [
    "Beban unit berat avg kos",
    "Beban unit biaya avg berat"
  ],
  "Welcome back": [
    "Selamat kembali",
    "Selamat datang kembali"
  ],
  "West Malaysia": [
    "Semenanjung Malaysia",
    "Malaysia Barat"
  ],
  "What is this for?": [
    "Apa maksudnya?",
    "Untuk apa ini?"
  ],
  "What this entry is for": [
    "Apa yang entri ini dimaksudkan untuk",
    "Apa yang masuknya untuk"
  ],
  "WhatsApp": [
    "WhatsApp",
    "WhatsApp"
  ],
  "When Meta Ads or TikTok Ads transactions are recorded, they will appear here grouped by month.": [
    "Apabila transaksi Meta Ads atau TikTok Ads direkodkan, mereka akan muncul di sini dikumpulkan setiap bulan.",
    "Apabila transaksi Meta Ads atau TikTok Ads direkodkan, mereka akan muncul di sini dikumpulkan per bulan."
  ],
  "When the balance is fully paid, choose Mark paid in the preorder records below. A Manual Order checkout link will then be created automatically.": [
    "Apabila baki dibayar sepenuhnya, pilih Tandakan dibayar dalam rekod prapesanan di bawah. Pautan pembayaran Pesanan Manual akan dicipta secara automatik.",
    "Saat saldo telah dibayar penuh, pilih Tandai dibayar pada catatan prapesan di bawah. Tautan pembayaran Pesanan Manual akan dibuat secara otomatis."
  ],
  "Which plushie / character?": [
    "Apa plushie / watak?",
    "Plugie / karakter apa?"
  ],
  "Windows NFC Helper": [
    "Pembantu NFC Windows",
    "Helper NFC Windows"
  ],
  "Windows NFC helper is not running yet. Click Start NFC Helper, or run the one-time setup first.": [
    "Windows NFC Helper belum berjalan. klik Start NFC Helpper, atau jalankan setup satu kali terlebih dahulu.",
    "Windows NFC Helper belum berjalan. klik Start NFC Helpper, atau jalankan setup satu kali pertama."
  ],
  "Windows NFC helper is running.": [
    "Windows NFC Helper sedang berjalan.",
    "Windows NFC Helper berjalan."
  ],
  "With CSV, new TikTok orders are created. Without CSV, existing TikTok orders are updated from the editable preview using the Order ID.": [
    "Dengan CSV, pesanan TikTok baharu dicipta. Tanpa CSV, pesanan sedia ada dikemas kini daripada pratonton yang boleh diedit menggunakan ID Pesanan.",
    "Dengan CSV, pesanan TikTok baru dibuat. Tanpa CSV, pesanan yang ada diperbarui dari pratinjau yang dapat diedit menggunakan ID Pesanan."
  ],
  "Workspace": [
    "Ruang kerja",
    "Ruang kerja"
  ],
  "Write": [
    "Tulis",
    "Tulis"
  ],
  "Write down the idea first.": [
    "menuliskan idea terlebih dahulu.",
    "menuliskan ide terlebih dahulu."
  ],
  "Write the hook, concept, caption angle, shot list, or rough thought...": [
    "Tuliskan sudut, konsep, tajuk, senarai tembakan, atau pemikiran kasar...",
    "Tuliskan sudut, konsep, caption angle, daftar tembakan, atau pikiran kasar..."
  ],
  "Writing...": [
    "Sedang menulis...",
    "Sedang menulis..."
  ],
  "Xendit": [
    "Xendit",
    "Xendit"
  ],
  "Xendit collected": [
    "Xendit dikumpulkan",
    "Xendit dikumpulkan"
  ],
  "Xendit payout": [
    "Xendit Payment",
    "Xendit Payment"
  ],
  "You": [
    "Anda",
    "Anda"
  ],
  "You are recording:": [
    "Anda sedang merakam :",
    "Anda sedang mencatat:"
  ],
  "You can still open or download the source document.": [
    "Anda masih boleh membuka atau muat turun dokumen sumber.",
    "Anda masih dapat membuka atau men-download dokumen sumber."
  ],
  "You can still open the source document in a new tab.": [
    "Anda masih boleh membuka dokumen sumber dalam tab baru.",
    "Anda masih dapat membuka dokumen sumber dalam tab baru."
  ],
  "You ·": [
    "Anda",
    "Anda"
  ],
  "Your base code will create two one-use codes, ending in -1 and -2.": [
    "Kod asas anda akan mencipta dua kod satu penggunaan, berakhir dalam -1 dan -2.",
    "Kode dasar Anda akan membuat dua kode satu penggunaan, berakhir dalam -1 dan -2."
  ],
  "Your free plushie order link": [
    "Link pesanan plushie percuma anda",
    "Link pesanan gratis Anda"
  ],
  "Your new accounting workspace. It does not change Book Keeping or Accounting.": [
    "Tempat kerja perakaunan baru anda. ia tidak mengubah Perpustakaan atau Perakaunan.",
    "Tempat kerja akuntansi baru Anda. tidak mengubah Book Keeping atau Akuntansi."
  ],
  "accounts": [
    "akaun",
    "akun"
  ],
  "accounts yet": [
    "Akaun masih",
    "Akaun Masih"
  ],
  "actions": [
    "tindakan",
    "tindakan"
  ],
  "active": [
    "Aktif",
    "Aktif"
  ],
  "activities": [
    "aktiviti",
    "aktivitas"
  ],
  "added up": [
    "ditambah",
    "ditambah"
  ],
  "amount, total, debit, credit": [
    "jumlah, jumlah, debit, kredit",
    "jumlah, total, debit, kredit"
  ],
  "and records the amount as Operating Expense.": [
    "dan mencatat jumlah sebagai Perbelanjaan Operasi.",
    "dan mencatat jumlah sebagai Biaya Operasi."
  ],
  "attached:": [
    "dilampirkan:",
    "terlampir:"
  ],
  "batches": [
    "Kelompok",
    "Kelompok"
  ],
  "before matching.": [
    "sebelum bertanding",
    "sebelum berpasangan"
  ],
  "by": [
    "oleh",
    "oleh"
  ],
  "categories": [
    "kategori",
    "kategori"
  ],
  "category, account, item": [
    "kategori, akaun, item",
    "kategori, akun, item"
  ],
  "chosen account": [
    "Akaun yang dipilih",
    "Akaun yang dipilih"
  ],
  "creator@email.com": [
    "creator@email.com",
    "creator@email.com"
  ],
  "creators": [
    "pencipta",
    "kreator"
  ],
  "credit": [
    "Kredit",
    "Kredit"
  ],
  "date, transaction date": [
    "Tarikh, tarikh transaksi",
    "data, tanggal transaksi"
  ],
  "debit": [
    "Debit",
    "Debit"
  ],
  "description, memo, notes": [
    "description, memo, nota",
    "description, memo, notes"
  ],
  "documents": [
    "dokumen",
    "dokumen"
  ],
  "done": [
    "Selesai",
    "Selesai"
  ],
  "file": [
    "Fail",
    "File"
  ],
  "files": [
    "Fail",
    "File"
  ],
  "idea": [
    "idea",
    "ide"
  ],
  "ideas": [
    "idea",
    "ide"
  ],
  "imported row": [
    "Imported Range",
    "Imported Range"
  ],
  "importedAt:asc": [
    "importedAt:asc",
    "importedAt:asc"
  ],
  "importedAt:desc": [
    "importedAt:desc",
    "importedAt:desc"
  ],
  "initial stock": [
    "Stok awal",
    "Stok awal"
  ],
  "items": [
    "item",
    "item"
  ],
  "lead": [
    "Bakal pelanggan",
    "Calon pelanggan"
  ],
  "lines": [
    "baris",
    "baris"
  ],
  "linked": [
    "dipautkan",
    "ditautkan"
  ],
  "logs": [
    "log",
    "log"
  ],
  "manual order": [
    "pesanan manual",
    "Order manual"
  ],
  "matched": [
    "Dipadankan",
    "Dicocokkan"
  ],
  "matched order records": [
    "rekod pesanan yang sepadan",
    "rekod pesanan yang sesuai"
  ],
  "matched |": [
    "berlawanan dengan",
    "berlawanan dengan"
  ],
  "money in": [
    "Uang dalam",
    "dunia dalam"
  ],
  "money out": [
    "Uang keluar",
    "Uang keluar"
  ],
  "more": [
    "lagi",
    "lagi"
  ],
  "none": [
    "tiada",
    "tidak ada"
  ],
  "of": [
    "daripada",
    "dari"
  ],
  "or click to select a receipt, invoice, PDF, or image": [
    "atau klik untuk memilih penerimaan, invois, PDF, atau imej",
    "atau klik untuk memilih penerimaan, invois, PDF, atau gambar"
  ],
  "or paste the CSV content below": [
    "atau letakkan kandungan CSV di bawah",
    "atau ketik konten CSV di bawahnya"
  ],
  "order": [
    "Pesanan",
    "Pesanan"
  ],
  "order records": [
    "rekod pesanan",
    "catatan pesanan"
  ],
  "orderNumber:asc": [
    "orderNumber:asc",
    "orderNumber:asc"
  ],
  "orderNumber:desc": [
    "orderNumber:desc",
    "orderNumber:desc"
  ],
  "orders": [
    "pesanan",
    "pesanan"
  ],
  "owed": [
    "perlu dibayar",
    "terutang"
  ],
  "pages": [
    "halaman",
    "halaman"
  ],
  "paired of": [
    "dipenuhi",
    "dipenuhi"
  ],
  "payment processor": [
    "Prosessor Pembayaran",
    "Payment Processor"
  ],
  "pending": [
    "Menunggu",
    "Menunggu"
  ],
  "planned": [
    "dirancang",
    "direncanakan"
  ],
  "posted": [
    "Direkodkan",
    "Dicatat"
  ],
  "posted entries": [
    "CATATAN DIREKODKAN",
    "ENTRI TERCATAT"
  ],
  "preorder": [
    "prapesanan",
    "prapesan"
  ],
  "prepaid left": [
    "selepas bayaran",
    "prepaid left"
  ],
  "processors": [
    "pemproses",
    "pemroses"
  ],
  "quantity, unit cost": [
    "Kuantiti, kos unit",
    "Kuantitas, biaya unit"
  ],
  "record": [
    "rekod",
    "catatan"
  ],
  "records": [
    "rekod",
    "catatan"
  ],
  "row": [
    "Baris",
    "Baris"
  ],
  "rows": [
    "baris",
    "baris"
  ],
  "rows yet": [
    "Rows yet",
    "Rows yet"
  ],
  "s": [
    "",
    ""
  ],
  "s sold": [
    "unit dijual",
    "unit terjual"
  ],
  "sales": [
    "jualan",
    "penjualan"
  ],
  "saved": [
    "Disimpan",
    "Disimpan"
  ],
  "selected": [
    "dipilih",
    "dipilih"
  ],
  "shown from": [
    "dipaparkan daripada",
    "ditampilkan dari"
  ],
  "sold": [
    "dijual",
    "terjual"
  ],
  "sold from": [
    "dijual daripada",
    "terjual dari"
  ],
  "to": [
    "Hingga",
    "Hingga"
  ],
  "to next status": [
    "ke status seterusnya",
    "ke status berikutnya"
  ],
  "total content item": [
    "Total Content item",
    "Total Content item"
  ],
  "total sold from": [
    "jumlah dijual daripada",
    "total terjual dari"
  ],
  "transaction": [
    "Transaksi",
    "Transaksi"
  ],
  "transactions": [
    "transaksi",
    "transaksi"
  ],
  "unit": [
    "unit",
    "unit"
  ],
  "unmatched": [
    "Belum dipadankan",
    "Belum dicocokkan"
  ],
  "unsettled": [
    "belum diselesaikan",
    "belum diselesaikan"
  ],
  "updatedAt:asc": [
    "updatedAt:asc",
    "updatedAt:asc"
  ],
  "updatedAt:desc": [
    "updatedAt:desc",
    "updatedAt:desc"
  ],
  "username": [
    "Nama pengguna",
    "Nama pengguna"
  ],
  "were held back because they need manual checking, looked duplicated, or had an error.": [
    "dipenuhi kerana mereka memerlukan pemeriksaan manual, kelihatan duplikat, atau mempunyai kesilapan.",
    "dipenuhi kembali karena mereka membutuhkan pemeriksaan manual, terlihat duplikasi, atau memiliki kesalahan."
  ],
  "will be counted as sold for FIFO inventory.": [
    "akan dikira sebagai dijual untuk inventori FIFO.",
    "akan dikira sebagai dijual untuk inventori FIFO."
  ],
  "x": [
    "x",
    "x"
  ],
  "yet": [
    "lagi",
    "lagi"
  ],
  "{workspace} workspace": [
    "Ruang kerja {workspace}",
    "Ruang kerja {workspace}"
  ],
  "| Row": [
    "Row",
    "Row"
  ],
  "| planned": [
    "Rancangan yang dirancang",
    "Rancangan yang dirancang"
  ],
  "· Created": [
    "· Dicipta",
    "· diciptakan"
  ],
  "· Voice": [
    "· Suara",
    "· Voice"
  ]
};
