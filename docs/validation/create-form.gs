/**
 * KerjaNyata — Google Form survei mahasiswa (versi singkat, ±1 menit, tinggal klik).
 *
 * Cara pakai:
 * 1. Buka https://script.google.com → New project.
 * 2. Hapus isi Code.gs, paste seluruh file ini, klik Save (ikon disket).
 * 3. Pastikan fungsi `buatForm` terpilih di toolbar, klik Run.
 *    Pertama kali: Review permissions → pilih akunmu → Advanced → Go to project → Allow.
 * 4. Buka "Execution log": ada link EDIT dan link BAGIKAN (yang dibagikan ke responden).
 * 5. Di Form: tab Responses → Link to Sheets, supaya hasilnya bisa diekspor (ada kolom Timestamp).
 */
function buatForm() {
  var form = FormApp.create('Survei 1 Menit: Mahasiswa & Klien Freelance Pertama');
  form.setDescription(
    'Halo! Kami tim Firas Suka Ninja (GDG STACK 2026). 8 pertanyaan, hampir semuanya tinggal klik, ±1 menit.\n' +
    'Anonim, tidak perlu login, hasil hanya dilaporkan secara total di proposal kompetisi.'
  );
  form.setCollectEmail(false);
  try { form.setRequireLogin(false); } catch (e) { /* hanya berlaku di akun Workspace */ }
  form.setProgressBar(false);
  form.setShowLinkToRespondAgain(false);
  form.setConfirmationMessage('Makasih banyak! Jawabanmu sangat membantu 🙏');

  form.addMultipleChoiceItem().setTitle('Kamu mahasiswa tahun ke-?')
    .setChoiceValues(['1', '2', '3', '4', '5+ / sudah lulus']).setRequired(true);

  form.addCheckboxItem().setTitle('Skill digital yang kamu bisa (boleh lebih dari satu)')
    .setChoiceValues([
      'Desain (poster/menu/feed)', 'Foto produk', 'Kelola medsos', 'Bikin website',
      'Copywriting', 'Google Maps / Business Profile', 'Katalog WhatsApp Business', 'Belum ada'
    ]).setRequired(true);

  form.addMultipleChoiceItem().setTitle('Pernah dibayar untuk kerja digital?')
    .setChoiceValues(['Belum pernah', 'Pernah, oleh keluarga/teman', 'Pernah, oleh klien yang belum kukenal'])
    .setRequired(true);

  form.addMultipleChoiceItem().setTitle('Berapa karya untuk klien beneran (bukan tugas kuliah) di portofoliomu?')
    .setChoiceValues(['0', '1–2', '3 atau lebih']).setRequired(true);

  var q5 = form.addCheckboxItem().setTitle('Apa yang bikin susah dapat klien pertama? (maks. 3)')
    .setChoiceValues([
      'Belum ada review/rating', 'Belum ada portofolio kerja nyata', 'Kalah harga sama yang senior',
      'Brief klien nggak jelas', 'Takut nggak dibayar', 'Bingung mulai dari mana', 'Nggak ada waktu'
    ]).showOtherOption(true).setRequired(true);
  q5.setValidation(FormApp.createCheckboxValidation().requireSelectAtMost(3)
    .setHelpText('Pilih maksimal 3 ya.').build());

  form.addScaleItem()
    .setTitle('Tertarik ngerjain tugas kecil berbayar (2–6 jam) dari UMKM dekat kampus, ' +
      'dengan brief jelas + bukti kerja yang diverifikasi pemilik usaha?')
    .setBounds(1, 5).setLabels('Nggak tertarik', 'Tertarik banget').setRequired(true);

  form.addMultipleChoiceItem().setTitle('Fee wajar untuk 1 desain poster promosi (1x revisi)?')
    .setChoiceValues(['< Rp50rb', 'Rp50–100rb', 'Rp100–150rb', 'Rp150–250rb', '> Rp250rb'])
    .setRequired(true);

  form.addTextItem()
    .setTitle('Mau ikut uji coba di Desember? Tulis email/WA kamu (opsional)')
    .setRequired(false);

  Logger.log('EDIT form    : ' + form.getEditUrl());
  Logger.log('BAGIKAN link : ' + form.getPublishedUrl());
}

/**
 * Form untuk pemilik UMKM (8 pertanyaan, ±1 menit, tinggal klik).
 * Jalankan: pilih fungsi `buatFormUMKM` di toolbar → Run. Link muncul di Execution log.
 */
function buatFormUMKM() {
  var form = FormApp.create('Survei 1 Menit untuk Pemilik Usaha Sekitar Kampus');
  form.setDescription(
    'Halo Bapak/Ibu! Kami mahasiswa dari tim Firas Suka Ninja (kompetisi GDG STACK 2026). ' +
    'Kami ingin tahu kebutuhan usaha kecil soal menu, poster, dan Google Maps. ' +
    'Hanya 8 pertanyaan, tinggal klik, ±1 menit. Nama usaha tidak kami sebut tanpa izin.'
  );
  form.setCollectEmail(false);
  try { form.setRequireLogin(false); } catch (e) { }
  form.setShowLinkToRespondAgain(false);
  form.setConfirmationMessage('Terima kasih banyak, Bapak/Ibu! Jawaban ini sangat membantu kami.');

  form.addMultipleChoiceItem().setTitle('Jenis usaha Bapak/Ibu')
    .setChoiceValues(['Makanan / minuman', 'Laundry', 'Fotokopi / percetakan', 'Toko kelontong', 'Jasa lain'])
    .showOtherOption(true).setRequired(true);

  form.addMultipleChoiceItem().setTitle('Sudah berapa lama usaha berjalan?')
    .setChoiceValues(['Kurang dari 1 tahun', '1–3 tahun', '3–5 tahun', 'Lebih dari 5 tahun']).setRequired(true);

  form.addCheckboxItem().setTitle('Yang SUDAH dimiliki usaha Bapak/Ibu (boleh lebih dari satu)')
    .setChoiceValues([
      'Daftar harga / menu tercetak', 'Poster promosi', 'Lokasi di Google Maps',
      'Katalog di WhatsApp Business', 'Akun Instagram usaha', 'Belum punya semuanya'
    ]).setRequired(true);

  form.addMultipleChoiceItem().setTitle('Biasanya siapa yang membuat menu, poster, atau Google Maps-nya?')
    .setChoiceValues(['Saya sendiri', 'Keluarga / kerabat', 'Bayar jasa desain / percetakan', 'Belum pernah membuat'])
    .setRequired(true);

  form.addCheckboxItem().setTitle('Kalau ada yang belum dibuat, apa alasannya? (boleh lebih dari satu)')
    .setChoiceValues([
      'Biaya', 'Tidak sempat', 'Tidak tahu minta tolong ke siapa', 'Takut hasilnya tidak sesuai',
      'Merasa belum perlu', 'Sudah lengkap semua'
    ]).setRequired(true);

  form.addMultipleChoiceItem()
    .setTitle('Kalau ada mahasiswa terverifikasi kampus yang mengerjakan, misalnya daftar harga siap cetak, ' +
      'dengan HARGA TETAP dan daftar cek hasil yang jelas, dan baru dianggap selesai setelah Bapak/Ibu setujui, ' +
      'apakah mau mencoba?')
    .setChoiceValues(['Mau', 'Mungkin', 'Tidak']).setRequired(true);

  form.addMultipleChoiceItem().setTitle('Harga yang wajar untuk 1 daftar harga / menu siap cetak?')
    .setChoiceValues(['Kurang dari Rp50rb', 'Rp50–75rb', 'Rp75–100rb', 'Rp100–150rb', 'Lebih dari Rp150rb'])
    .setRequired(true);

  form.addTextItem()
    .setTitle('Mau ikut uji coba di bulan Desember? Tulis nama usaha + nomor WA (opsional)')
    .setRequired(false);

  Logger.log('UMKM EDIT form    : ' + form.getEditUrl());
  Logger.log('UMKM BAGIKAN link : ' + form.getPublishedUrl());
}
