/**
 * ME2MENTOR — backend untuk me2mentor.delfolks.org
 * ------------------------------------------------------------
 * Proyek Apps Script milik akun Google Del Folks, terpisah dari proyek studi di delfolks.org.
 * Datanya disimpan di spreadsheet rahasia milik akun itu. Lihat apps-script/README.md.
 *
 * Tahap 1 (dibuka 4 Januari 2027): pendaftaran alumni, sebagai mentee, mentor, atau keduanya.
 *   Satu akun per alumni (tab Anggota). Profil mentor (tab Mentor) dan kebutuhan mentee (tab Kebutuhan)
 *   menempel pada akun itu, jadi verifikasi cukup sekali.
 *   - Alumni masuk dengan Google di me2mentor.delfolks.org/daftar (Google Identity Services).
 *     Halaman mengirim ID token; skrip ini memeriksanya ke Google sebelum melakukan apa pun.
 *   - Mentee mengisi nama dan tahun lulus, lalu boleh menulis satu kebutuhan sambil menunggu verifikasi.
 *   - Mentor mengisi profil dan jadwal ketersediaan.
 *   - Verifikator angkatan (tab Peran) menyetujui, bisa beberapa sekaligus, atau menolak dari halaman yang sama.
 *     Mereka dikabari lewat satu email ringkasan per hari (ringkasanHarian), bukan satu email per pendaftar.
 * Tahap 2 (pilot 1 Februari 2027) menambah permintaan sesi, Papan Kebutuhan, dan undangan Meet.
 *
 * Script Properties (Project Settings → Script Properties):
 *   GOOGLE_CLIENT_ID   wajib  OAuth Client ID jenis "Web application" (origin https://me2mentor.delfolks.org)
 *   ADMIN_EMAILS       wajib  email Google para admin, dipisah koma; ditulis ke tab Peran oleh setup()
 *   SPREADSHEET_ID     diisi otomatis oleh setup()
 *   CALENDAR_ID        diisi otomatis oleh setup() (kalender "Del Folks Me2Mentor", dipakai Tahap 2)
 *   PENDAFTARAN_AKTIF  opsional, "tidak" untuk menutup pendaftaran baru (bawaan: ya)
 *   PENDAFTARAN_MENTEE opsional, "tidak" untuk menutup pendaftaran mentee saja (bawaan: ya)
 *   SITUS_URL          opsional, bawaan https://me2mentor.delfolks.org/daftar
 *   NAMA_PENGIRIM      opsional, bawaan "Del Folks Me2Mentor"
 */

var M2M = {
  TAHAP: 1,
  PENCOCOKAN_DIBUKA: '1 Februari 2027',
  TAHUN_PERTAMA: 2015, // lulus 2015 = Angkatan I
  BIDANG: [
    'Kuliah S1 di dalam negeri',
    'Studi lanjut dan beasiswa luar negeri',
    'Karier pertama (CV dan wawancara)',
    'Pindah karier',
    'Kedokteran dan kesehatan',
    'Teknik dan teknologi',
    'Pemerintahan, ASN, dan BUMN',
    'Wirausaha dan startup',
    'Riset dan akademik',
    'Merantau dan hidup di kota atau negara baru'
  ],
  KUOTA_MAKS: 4,
  SLOT_MAKS: 14,
  SKEMA: {
    Anggota: ['email', 'nama', 'tahunLulus', 'status', 'dibuat', 'diperbarui', 'diverifikasiOleh', 'diverifikasiPada', 'alasanTolak',
      'zonaWaktu', 'usia18', 'setujuKodeEtik', 'setujuPrivasi'],
    Mentor: ['email', 'kota', 'negara', 'zonaWaktu', 'pekerjaan', 'institusi', 'jalur', 'bidang', 'bisaBantu', 'kuota',
      'ketersediaan', 'tampilFoto', 'foto', 'setujuKodeEtik', 'setujuPrivasi', 'diperbarui'],
    Kebutuhan: ['id', 'email', 'bidang', 'judul', 'konteks', 'status', 'dibuat', 'diperbarui'],
    Peran: ['email', 'peran', 'tahunLulus', 'nama', 'catatan'],
    DaftarAlumni: ['email', 'tahunLulus', 'nama'],
    Log: ['waktu', 'pengguna', 'aksi', 'rincian']
  }
};

var ROMAWI_ = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII', 'XIII', 'XIV', 'XV',
  'XVI', 'XVII', 'XVIII', 'XIX', 'XX', 'XXI', 'XXII', 'XXIII', 'XXIV', 'XXV'];

// ===================== PINTU MASUK =====================

function doPost(e) {
  var d;
  try {
    d = JSON.parse((e && e.postData && e.postData.contents) || '{}');
  } catch (err) {
    return keluar_({ ok: false, pesan: 'Permintaan tidak bisa dibaca.' });
  }
  try {
    var aksi = String(d.aksi || '');
    if (aksi === 'ping') return keluar_(ping_());
    var p = periksaToken_(d.token);
    if (aksi === 'saya') return keluar_(saya_(p));
    if (aksi === 'daftar') return keluar_(daftar_(p, d.data || {}));
    if (aksi === 'daftarMentee') return keluar_(daftarMentee_(p, d.data || {}));
    if (aksi === 'simpanKebutuhan') return keluar_(simpanKebutuhan_(p, d.data || {}));
    if (aksi === 'hapusKebutuhan') return keluar_(hapusKebutuhan_(p));
    if (aksi === 'hapus') return keluar_(hapus_(p));
    if (aksi === 'antrean') return keluar_(antrean_(p));
    if (aksi === 'verifikasi') return keluar_(verifikasi_(p, d.data || {}));
    return keluar_({ ok: false, pesan: 'Aksi tidak dikenal.' });
  } catch (err) {
    if (err && err.pengguna) return keluar_({ ok: false, pesan: err.message, kode: err.kode || '', kolom: err.kolom || [] });
    console.error(err && err.stack ? err.stack : err);
    return keluar_({ ok: false, pesan: 'Terjadi kesalahan di server. Coba lagi sebentar lagi.' });
  }
}

// Dibuka langsung di peramban: hanya keterangan singkat, tanpa data.
function doGet() {
  return keluar_({ ok: true, layanan: 'Me2Mentor Del Folks', tahap: M2M.TAHAP });
}

function keluar_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

// Galat yang pesannya aman ditampilkan ke pengguna.
function Galat_(pesan, kode, kolom) {
  var e = new Error(pesan);
  e.pengguna = true;
  e.kode = kode || '';
  e.kolom = kolom || [];
  return e;
}

// ===================== AKSI =====================

function ping_() {
  return { ok: true, aktif: aktif_(), aktifMentee: aktifMentee_(), tahap: M2M.TAHAP, pencocokanDibuka: M2M.PENCOCOKAN_DIBUKA };
}

function saya_(p) {
  var ss = buku_();
  var a = cari_(tabel_(ss, 'Anggota'), 'email', p.email);
  var m = cari_(tabel_(ss, 'Mentor'), 'email', p.email);
  return {
    ok: true,
    email: p.email,
    aktif: aktif_(),
    aktifMentee: aktifMentee_(),
    anggota: a ? anggotaKeluar_(a) : null,
    mentor: m ? mentorKeluar_(m) : null,
    kebutuhan: kebutuhanKeluar_(cari_(tabel_(ss, 'Kebutuhan'), 'email', p.email)),
    peran: peran_(ss, p.email)
  };
}

// Membuat atau memperbarui akun alumni (tab Anggota). Dipakai kedua peran, di dalam kunci tulis.
// Verifikasi diulang hanya bila tahun lulus berganti atau akun sebelumnya ditolak.
function simpanAnggota_(ss, email, v, boleh) {
  var ta = tabel_(ss, 'Anggota');
  var a = cari_(ta, 'email', email);
  var baru = !a, kini = new Date();
  if (baru && !boleh) throw Galat_('Pendaftaran sedang ditutup. Hubungi narahubung Del Folks.', 'tutup');
  if (baru) a = { email: email, dibuat: kini, status: '' };
  if (baru || Number(a.tahunLulus) !== v.tahunLulus || a.status === 'ditolak') {
    var cocok = alumniCocok_(ss, email, v.tahunLulus);
    a.status = cocok ? 'terverifikasi' : 'menunggu';
    a.diverifikasiOleh = cocok ? 'DaftarAlumni' : '';
    a.diverifikasiPada = cocok ? kini : '';
    a.alasanTolak = '';
  }
  a.nama = v.nama;
  a.tahunLulus = v.tahunLulus;
  if (v.zonaWaktu) a.zonaWaktu = v.zonaWaktu;
  a.usia18 = a.usia18 || kini;
  a.setujuKodeEtik = a.setujuKodeEtik || kini;
  a.setujuPrivasi = a.setujuPrivasi || kini;
  a.diperbarui = kini;
  tulis_(ta, a);
  return { baru: baru, status: a.status };
}

function denganKunci_(kerja) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(20000)) throw Galat_('Server sedang sibuk. Coba simpan lagi sebentar lagi.', 'sibuk');
  try { return kerja(); } finally { lock.releaseLock(); }
}

function daftar_(p, data) {
  var ss = buku_();
  batasLaju_('daftar_' + p.email, 30, 'Terlalu banyak perubahan dalam satu jam. Coba lagi nanti.');
  var v = validasi_(data);
  if (v.kolom.length) throw Galat_(v.pesan.join(' '), 'validasi', v.kolom);
  var akun, mentorBaru;
  denganKunci_(function () {
    akun = simpanAnggota_(ss, p.email, v, aktif_());
    var tm = tabel_(ss, 'Mentor'), kini = new Date();
    var m = cari_(tm, 'email', p.email);
    mentorBaru = !m;
    if (mentorBaru && !aktif_()) throw Galat_('Pendaftaran mentor sedang ditutup. Hubungi narahubung Del Folks.', 'tutup');
    m = m || { email: p.email };
    m.kota = v.kota; m.negara = v.negara; m.zonaWaktu = v.zonaWaktu;
    m.pekerjaan = v.pekerjaan; m.institusi = v.institusi; m.jalur = v.jalur;
    m.bidang = v.bidang.join('; '); m.bisaBantu = v.bisaBantu; m.kuota = v.kuota;
    m.ketersediaan = JSON.stringify(v.ketersediaan);
    m.tampilFoto = v.tampilFoto ? 'ya' : 'tidak';
    m.foto = v.tampilFoto ? fotoAman_(p.foto) : '';
    m.setujuKodeEtik = m.setujuKodeEtik || kini;
    m.setujuPrivasi = m.setujuPrivasi || kini;
    m.diperbarui = kini;
    tulis_(tm, m);
    catat_(ss, p.email, mentorBaru ? 'daftar-mentor' : 'ubah-mentor', 'status: ' + akun.status);
  });
  var hasil = saya_(p);
  hasil.baru = mentorBaru;
  return hasil;
}

function daftarMentee_(p, data) {
  var ss = buku_();
  batasLaju_('daftar_' + p.email, 30, 'Terlalu banyak perubahan dalam satu jam. Coba lagi nanti.');
  var v = { nama: teks_(data.nama, 80), tahunLulus: Math.floor(Number(data.tahunLulus)), zonaWaktu: zonaSah_(data.zonaWaktu) };
  var salah = salahAkun_(v, data);
  if (salah.kolom.length) throw Galat_(salah.pesan.join(' '), 'validasi', salah.kolom);
  var akun;
  denganKunci_(function () {
    akun = simpanAnggota_(ss, p.email, v, aktifMentee_());
    catat_(ss, p.email, akun.baru ? 'daftar-mentee' : 'ubah-akun', 'status: ' + akun.status);
  });
  var hasil = saya_(p);
  hasil.baru = akun.baru;
  return hasil;
}

// Satu kebutuhan per akun sebelum pencocokan dibuka. Belum terlihat oleh siapa pun selain admin.
function simpanKebutuhan_(p, data) {
  var ss = buku_();
  batasLaju_('butuh_' + p.email, 30, 'Terlalu banyak perubahan dalam satu jam. Coba lagi nanti.');
  var v = { bidang: pilihanSah_(data.bidang, M2M.BIDANG), judul: teks_(data.judul, 120), konteks: teks_(data.konteks, 500) };
  var kolom = [], pesan = [];
  if (!v.bidang) { kolom.push('bidang'); pesan.push('Pilih satu bidang.'); }
  if (v.judul.length < 10) { kolom.push('judul'); pesan.push('Tulis pertanyaan Anda dalam satu kalimat (minimal 10 huruf).'); }
  if (kolom.length) throw Galat_(pesan.join(' '), 'validasi', kolom);
  denganKunci_(function () {
    if (!cari_(tabel_(ss, 'Anggota'), 'email', p.email)) throw Galat_('Daftar dulu sebelum menulis kebutuhan.', 'tidak-ada');
    var tk = tabel_(ss, 'Kebutuhan'), kini = new Date();
    var k = cari_(tk, 'email', p.email) || { id: Utilities.getUuid(), email: p.email, status: 'tersimpan', dibuat: kini };
    k.bidang = v.bidang; k.judul = v.judul; k.konteks = v.konteks; k.diperbarui = kini;
    tulis_(tk, k);
    catat_(ss, p.email, 'kebutuhan', v.bidang);
  });
  return saya_(p);
}

function hapusKebutuhan_(p) {
  var ss = buku_();
  denganKunci_(function () { hapusBaris_(tabel_(ss, 'Kebutuhan'), p.email); catat_(ss, p.email, 'hapus-kebutuhan', ''); });
  return saya_(p);
}

function hapusBaris_(t, email) {
  t.baris.filter(function (b) { return sama_(b.email, email); })
    .map(function (b) { return b._baris; }).sort(function (x, y) { return y - x; })
    .forEach(function (r) { t.sh.deleteRow(r); });
}

function hapus_(p) {
  var ss = buku_();
  denganKunci_(function () {
    ['Kebutuhan', 'Mentor', 'Anggota'].forEach(function (nama) { hapusBaris_(tabel_(ss, nama), p.email); });
    // Log tidak menyimpan email orang yang menghapus akunnya, hanya sidiknya.
    catat_(ss, 'sidik:' + sidik_(p.email).slice(0, 12), 'hapus', 'akun, profil, dan kebutuhan dihapus oleh pemiliknya');
  });
  return { ok: true, dihapus: true };
}

function antrean_(p) {
  var ss = buku_();
  var r = peran_(ss, p.email);
  if (!r.admin && !r.angkatan.length) throw Galat_('Akun ini bukan verifikator Me2Mentor.', 'peran');
  var tm = tabel_(ss, 'Mentor');
  var daftar = tabel_(ss, 'Anggota').baris
    .filter(function (a) { return a.status === 'menunggu' && boleh_(r, a.tahunLulus); })
    .map(function (a) {
      var m = cari_(tm, 'email', a.email);
      var mentor = !!m;
      m = m || {};
      return {
        mentor: mentor,
        email: String(a.email), nama: String(a.nama), tahunLulus: Number(a.tahunLulus), angkatan: angkatan_(a.tahunLulus),
        pekerjaan: String(m.pekerjaan || ''), institusi: String(m.institusi || ''),
        kota: String(m.kota || ''), negara: String(m.negara || ''), dibuat: iso_(a.dibuat)
      };
    })
    .sort(function (x, y) { return x.dibuat < y.dibuat ? -1 : 1; });
  return { ok: true, peran: r, daftar: daftar };
}

var VERIFIKASI_MAKS = 50;

// Menyetujui satu atau beberapa pendaftar (emails), atau menolak satu pendaftar dengan alasan.
function verifikasi_(p, data) {
  var ss = buku_();
  var r = peran_(ss, p.email);
  var daftar = (Array.isArray(data.emails) ? data.emails : [data.email])
    .map(function (e) { return String(e || '').trim().toLowerCase(); })
    .filter(function (e, i, semua) { return e && semua.indexOf(e) === i; });
  var keputusan = String(data.keputusan || '');
  var alasan = teks_(data.alasan, 200);
  if (keputusan !== 'setuju' && keputusan !== 'tolak') throw Galat_('Keputusan tidak dikenal.', 'validasi');
  if (!daftar.length) throw Galat_('Pilih minimal satu pendaftar.', 'validasi');
  if (daftar.length > VERIFIKASI_MAKS) throw Galat_('Paling banyak ' + VERIFIKASI_MAKS + ' pendaftar sekaligus.', 'validasi');
  if (keputusan === 'tolak' && daftar.length > 1) throw Galat_('Penolakan dikirim satu per satu, dengan alasannya.', 'validasi');
  if (keputusan === 'tolak' && alasan.length < 5) throw Galat_('Tulis alasan singkat penolakan (minimal 5 huruf).', 'validasi', ['alasan']);

  var diputuskan = [];
  denganKunci_(function () {
    var ta = tabel_(ss, 'Anggota'), tm = tabel_(ss, 'Mentor');
    // Semua diperiksa dulu, baru ditulis, supaya tidak ada yang setengah jadi.
    var baris = daftar.map(function (target) {
      var a = cari_(ta, 'email', target);
      if (!a) throw Galat_('Pendaftar tidak ditemukan. Mungkin akunnya sudah dihapus. Muat ulang antrean.', 'tidak-ada');
      if (!boleh_(r, a.tahunLulus)) throw Galat_('Anda hanya bisa memverifikasi angkatan Anda sendiri.', 'peran');
      if (!r.admin && sama_(target, p.email)) throw Galat_('Pendaftaran Anda sendiri diverifikasi oleh verifikator lain atau admin.', 'peran');
      return a;
    });
    var menunggu = baris.filter(function (a) { return a.status === 'menunggu'; });
    if (!menunggu.length) throw Galat_('Pendaftar ini sudah diputuskan sebelumnya.', 'sudah');
    menunggu.forEach(function (a) {
      a.status = keputusan === 'setuju' ? 'terverifikasi' : 'ditolak';
      a.diverifikasiOleh = p.email;
      a.diverifikasiPada = new Date();
      a.alasanTolak = keputusan === 'tolak' ? alasan : '';
      tulis_(ta, a);
      catat_(ss, p.email, 'verifikasi', a.email + ' → ' + a.status);
      diputuskan.push({ email: String(a.email), nama: String(a.nama), mentor: !!cari_(tm, 'email', a.email) });
    });
  });
  diputuskan.forEach(function (x) { kabariPendaftar_(ss, x, keputusan, alasan); });
  var hasil = antrean_(p);
  hasil.diputuskan = diputuskan.length;
  return hasil;
}

function situs_() { return prop_('SITUS_URL') || 'https://me2mentor.delfolks.org/daftar'; }

function kabariPendaftar_(ss, x, keputusan, alasan) {
  if (keputusan === 'setuju') {
    kirim_(ss, [x.email], 'Akun Me2Mentor Anda sudah diverifikasi',
      'Halo ' + x.nama + ',\n\n' +
      (x.mentor
        ? 'Pendaftaran Anda sebagai mentor Me2Mentor Del Folks sudah diverifikasi. Terima kasih sudah bersedia berbagi waktu.\n\n' +
          'Pencocokan dengan mentee dibuka ' + M2M.PENCOCOKAN_DIBUKA + '. Sebelum itu Anda bisa memperbarui profil dan jadwal di ' + situs_() + '.'
        : 'Akun Me2Mentor Del Folks Anda sudah diverifikasi.\n\n' +
          'Anda bisa memilih mentor dan jamnya mulai ' + M2M.PENCOCOKAN_DIBUKA + '. Sebelum itu, tulis atau perbaiki hal yang ingin Anda tanyakan di ' + situs_() + '.') +
      '\n\nSalam,\nDel Folks Me2Mentor');
  } else {
    kirim_(ss, [x.email], 'Pendaftaran Me2Mentor Anda belum bisa diverifikasi',
      'Halo ' + x.nama + ',\n\n' +
      'Pendaftaran Me2Mentor Del Folks Anda belum bisa kami verifikasi.\n' +
      'Catatan verifikator: ' + alasan + '\n\n' +
      'Anda bisa memperbaiki data di ' + situs_() + ' lalu menyimpannya lagi, atau menghubungi narahubung Del Folks.\n\n' +
      'Salam,\nDel Folks Me2Mentor');
  }
}

// ===================== VALIDASI =====================

function validasi_(d) {
  var pesan = [], kolom = [];
  function salah(k, p) { kolom.push(k); pesan.push(p); }
  var out = {
    nama: teks_(d.nama, 80),
    tahunLulus: Math.floor(Number(d.tahunLulus)),
    kota: teks_(d.kota, 60),
    negara: teks_(d.negara, 60),
    zonaWaktu: zonaSah_(d.zonaWaktu),
    pekerjaan: teks_(d.pekerjaan, 80),
    institusi: teks_(d.institusi, 80),
    jalur: teks_(d.jalur, 300),
    bidang: [],
    bisaBantu: teks_(d.bisaBantu, 200),
    kuota: Math.floor(Number(d.kuota)),
    ketersediaan: [],
    tampilFoto: d.tampilFoto === true
  };
  var akun = salahAkun_(out, d);
  akun.kolom.forEach(function (k, i) { salah(k, akun.pesan[i]); });
  if (out.kota.length < 2) salah('kota', 'Tulis kota tempat Anda tinggal sekarang.');
  if (out.negara.length < 2) salah('negara', 'Tulis negara tempat Anda tinggal sekarang.');
  if (!out.zonaWaktu) salah('zonaWaktu', 'Pilih zona waktu Anda.');
  if (out.pekerjaan.length < 2) salah('pekerjaan', 'Tulis pekerjaan atau peran Anda sekarang.');
  if (out.jalur.length < 10) salah('jalur', 'Ceritakan jalur yang pernah Anda lalui dalam satu-dua kalimat.');

  var bidang = Array.isArray(d.bidang) ? d.bidang : [];
  bidang.forEach(function (b) {
    var sah = pilihanSah_(b, M2M.BIDANG);
    if (sah && out.bidang.indexOf(sah) < 0) out.bidang.push(sah);
  });
  if (out.bidang.length < 1 || out.bidang.length > 3) salah('bidang', 'Pilih 1 sampai 3 bidang.');
  if (out.bisaBantu.length < 15) salah('bisaBantu', 'Lengkapi kalimat "Saya bisa bantu soal…" (minimal 15 huruf).');
  if (!(out.kuota >= 1 && out.kuota <= M2M.KUOTA_MAKS)) salah('kuota', 'Pilih kuota sesi per bulan.');

  var slot = Array.isArray(d.ketersediaan) ? d.ketersediaan.slice(0, M2M.SLOT_MAKS + 1) : [];
  var slotSah = true;
  slot.forEach(function (s) {
    var hari = Math.floor(Number(s && s.hari));
    var mulai = menit_(s && s.mulai), selesai = menit_(s && s.selesai);
    if (!(hari >= 1 && hari <= 7) || mulai < 0 || selesai < 0 || selesai - mulai < 30 || mulai % 30 || selesai % 30) { slotSah = false; return; }
    out.ketersediaan.push({ hari: hari, mulai: jam_(mulai), selesai: jam_(selesai) });
  });
  out.ketersediaan.sort(function (x, y) { return x.hari - y.hari || (x.mulai < y.mulai ? -1 : 1); });
  for (var i = 1; i < out.ketersediaan.length; i++) {
    var s0 = out.ketersediaan[i - 1], s1 = out.ketersediaan[i];
    if (s0.hari === s1.hari && s1.mulai < s0.selesai) { slotSah = false; break; }
  }
  if (!slotSah) salah('ketersediaan', 'Periksa jadwal: setiap waktu minimal 30 menit, dalam kelipatan 30 menit, dan tidak saling tumpang tindih.');
  else if (out.ketersediaan.length < 1) salah('ketersediaan', 'Tambahkan minimal satu waktu ketersediaan.');
  else if (out.ketersediaan.length > M2M.SLOT_MAKS) salah('ketersediaan', 'Paling banyak ' + M2M.SLOT_MAKS + ' waktu ketersediaan.');

  out.pesan = pesan; out.kolom = kolom;
  return out;
}

// Isian akun yang sama untuk mentee dan mentor.
function salahAkun_(v, d) {
  var kolom = [], pesan = [];
  function salah(k, p) { kolom.push(k); pesan.push(p); }
  if (v.nama.length < 3) salah('nama', 'Tulis nama lengkap Anda.');
  if (!(v.tahunLulus >= M2M.TAHUN_PERTAMA && v.tahunLulus <= new Date().getFullYear())) salah('tahunLulus', 'Pilih tahun lulus.');
  if (d.usia18 !== true) salah('usia18', 'Me2Mentor untuk alumni berusia 18 tahun ke atas.');
  if (d.setujuKodeEtik !== true) salah('setujuKodeEtik', 'Centang persetujuan kode etik.');
  if (d.setujuPrivasi !== true) salah('setujuPrivasi', 'Centang persetujuan pemberitahuan privasi.');
  return { kolom: kolom, pesan: pesan };
}

function zonaSah_(z) {
  z = String(z || '').trim();
  return z === 'UTC' || (z.length <= 40 && /^[A-Za-z]+(\/[A-Za-z0-9_+\-]+){1,2}$/.test(z)) ? z : '';
}

// "19:30" → 1170; selain HH:MM yang sah → -1
function menit_(s) {
  var m = /^(\d{2}):(\d{2})$/.exec(String(s || ''));
  if (!m) return -1;
  var h = Number(m[1]), n = Number(m[2]);
  if (h > 24 || n > 59 || (h === 24 && n > 0)) return -1;
  return h * 60 + n;
}

function jam_(menit) {
  var h = Math.floor(menit / 60), n = menit % 60;
  return (h < 10 ? '0' : '') + h + ':' + (n < 10 ? '0' : '') + n;
}

function teks_(s, maks) {
  s = String(s == null ? '' : s).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '');
  s = s.replace(/\r\n?/g, '\n').replace(/[ \t]+/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
  return s.length > maks ? s.slice(0, maks) : s;
}

function pilihanSah_(nilai, daftar) {
  nilai = String(nilai || '').trim().toLowerCase();
  for (var i = 0; i < daftar.length; i++) if (daftar[i].toLowerCase() === nilai) return daftar[i];
  return '';
}

// Hanya foto profil dari server Google yang disimpan.
function fotoAman_(url) {
  url = String(url || '');
  return /^https:\/\/lh\d\.googleusercontent\.com\/[A-Za-z0-9_\-\/=.]+$/.test(url) && url.length < 500 ? url : '';
}

// ===================== LOGIN GOOGLE =====================

// Memeriksa ID token dari Google Identity Services. Hasil pemeriksaan disimpan di cache
// selama token masih berlaku (paling lama 10 menit) supaya tidak bertanya ke Google tiap klik.
function periksaToken_(token) {
  token = String(token || '');
  if (!token || token.length > 4096) throw Galat_('Silakan masuk dengan Google terlebih dahulu.', 'login');
  var clientId = prop_('GOOGLE_CLIENT_ID');
  if (!clientId) throw Galat_('Me2Mentor belum selesai dipasang. Hubungi narahubung Del Folks.', 'konfigurasi');
  var cache = CacheService.getScriptCache();
  var kunci = 'tok_' + sidik_(token);
  var simpan = cache.get(kunci);
  var info;
  if (simpan) {
    info = JSON.parse(simpan);
  } else {
    var r = UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token=' + encodeURIComponent(token), { muteHttpExceptions: true });
    if (r.getResponseCode() !== 200) throw Galat_('Sesi masuk sudah berakhir. Silakan masuk lagi.', 'login');
    info = JSON.parse(r.getContentText());
  }
  var detik = Math.floor(Date.now() / 1000);
  if (String(info.aud) !== clientId) throw Galat_('Token masuk ini bukan untuk Me2Mentor.', 'login');
  if (info.iss !== 'accounts.google.com' && info.iss !== 'https://accounts.google.com') throw Galat_('Token masuk tidak sah.', 'login');
  if (String(info.email_verified) !== 'true' || !info.email) throw Galat_('Email akun Google ini belum terverifikasi.', 'login');
  if (!(Number(info.exp) > detik)) throw Galat_('Sesi masuk sudah berakhir. Silakan masuk lagi.', 'login');
  if (!simpan) {
    var sisa = Math.min(600, Number(info.exp) - detik);
    if (sisa > 5) {
      cache.put(kunci, JSON.stringify({
        aud: info.aud, iss: info.iss, email: info.email, email_verified: String(info.email_verified),
        exp: info.exp, name: info.name || '', picture: info.picture || '', sub: info.sub
      }), sisa);
    }
  }
  return { email: String(info.email).toLowerCase(), nama: String(info.name || ''), foto: String(info.picture || ''), sub: String(info.sub || '') };
}

// ===================== PERAN DAN VERIFIKASI =====================

function peran_(ss, email) {
  var hasil = { admin: false, angkatan: [] };
  tabel_(ss, 'Peran').baris.forEach(function (b) {
    if (!sama_(b.email, email)) return;
    var jenis = String(b.peran).trim().toLowerCase();
    if (jenis === 'admin') hasil.admin = true;
    if (jenis === 'verifikator') {
      var y = Number(b.tahunLulus);
      if (y && hasil.angkatan.indexOf(y) < 0) hasil.angkatan.push(y);
    }
  });
  hasil.angkatan.sort();
  return hasil;
}

function boleh_(peran, tahunLulus) {
  return peran.admin || peran.angkatan.indexOf(Number(tahunLulus)) >= 0;
}

// Email ada di tab DaftarAlumni (dan tahun lulusnya sama, bila diisi) → lolos tanpa antre.
function alumniCocok_(ss, email, tahunLulus) {
  return tabel_(ss, 'DaftarAlumni').baris.some(function (b) {
    return sama_(b.email, email) && (!b.tahunLulus || Number(b.tahunLulus) === Number(tahunLulus));
  });
}

/**
 * Dijalankan pemicu harian (dibuat setup(), sekitar pukul 07.00 WIB): satu email per verifikator berisi
 * semua pendaftar yang menunggu di angkatannya. Admin menerima angkatan yang belum punya verifikator
 * dan pendaftar yang sudah menunggu lebih dari 3 hari. Tidak ada antrean, tidak ada email.
 */
function ringkasanHarian() {
  var ss = buku_();
  var menunggu = tabel_(ss, 'Anggota').baris.filter(function (a) { return a.status === 'menunggu'; });
  if (!menunggu.length) return 0;
  var peran = {}, berverifikator = {};
  tabel_(ss, 'Peran').baris.forEach(function (b) {
    var email = String(b.email).trim().toLowerCase(), jenis = String(b.peran).trim().toLowerCase();
    if (!email) return;
    peran[email] = peran[email] || { admin: false, angkatan: [] };
    if (jenis === 'admin') peran[email].admin = true;
    if (jenis === 'verifikator' && Number(b.tahunLulus)) {
      peran[email].angkatan.push(Number(b.tahunLulus));
      berverifikator[Number(b.tahunLulus)] = true;
    }
  });
  var batas = Date.now() - 3 * 864e5, terkirim = 0;
  Object.keys(peran).forEach(function (email) {
    var r = peran[email];
    var bagian = menunggu.filter(function (a) {
      var y = Number(a.tahunLulus);
      return r.angkatan.indexOf(y) >= 0 || (r.admin && (!berverifikator[y] || new Date(a.dibuat).getTime() < batas));
    });
    if (!bagian.length) return;
    var baris = bagian.slice(0, 30).map(function (a) { return '- ' + a.nama + ', Angkatan ' + angkatan_(a.tahunLulus) + ' (lulus ' + a.tahunLulus + ')'; });
    if (bagian.length > 30) baris.push('- dan ' + (bagian.length - 30) + ' orang lagi');
    if (kirim_(ss, [email], bagian.length + ' pendaftar Me2Mentor menunggu verifikasi Anda',
      'Pendaftar yang menunggu:\n\n' + baris.join('\n') + '\n\n' +
      'Buka ' + situs_() + ', masuk dengan akun Google Anda, lalu centang nama yang Anda kenal dan setujui sekaligus. ' +
      'Mohon diputuskan paling lambat 3 hari sejak pendaftaran.\n\nDel Folks Me2Mentor')) terkirim++;
  });
  return terkirim;
}

// ===================== EMAIL =====================

function kirim_(ss, penerima, subjek, isi) {
  try {
    if (MailApp.getRemainingDailyQuota() < penerima.length) {
      catat_(ss, '', 'email-gagal', 'kuota habis: ' + subjek);
      return false;
    }
    MailApp.sendEmail({ to: penerima.join(','), subject: subjek, body: isi, name: prop_('NAMA_PENGIRIM') || 'Del Folks Me2Mentor' });
    return true;
  } catch (err) {
    catat_(ss, '', 'email-gagal', subjek + ': ' + (err && err.message));
    return false;
  }
}

// ===================== DATA =====================

function buku_() {
  var id = prop_('SPREADSHEET_ID');
  if (!id) throw Galat_('Me2Mentor belum selesai dipasang. Hubungi narahubung Del Folks.', 'konfigurasi');
  return SpreadsheetApp.openById(id);
}

function tabel_(ss, nama) {
  var sh = ss.getSheetByName(nama);
  if (!sh) throw Galat_('Tab ' + nama + ' tidak ada. Jalankan setup() sekali lagi.', 'konfigurasi');
  var v = sh.getDataRange().getValues();
  var kepala = (v[0] || []).map(function (k) { return String(k).trim(); });
  var baris = [];
  for (var i = 1; i < v.length; i++) {
    var o = { _baris: i + 1 };
    for (var j = 0; j < kepala.length; j++) o[kepala[j]] = v[i][j];
    baris.push(o);
  }
  return { sh: sh, kepala: kepala, baris: baris };
}

function cari_(t, kolom, nilai) {
  for (var i = 0; i < t.baris.length; i++) if (sama_(t.baris[i][kolom], nilai)) return t.baris[i];
  return null;
}

// Menulis satu baris: memperbarui baris yang sudah ada (obj._baris) atau menambah baris baru.
function tulis_(t, obj) {
  var row = t.kepala.map(function (k) { return aman_(obj[k]); });
  if (obj._baris) {
    t.sh.getRange(obj._baris, 1, 1, row.length).setValues([row]);
  } else {
    t.sh.appendRow(row);
    obj._baris = t.sh.getLastRow();
    t.baris.push(obj);
  }
}

// Teks yang diawali = + - @ diberi tanda kutip supaya tidak dibaca Sheets sebagai rumus.
function aman_(v) {
  if (v == null) return '';
  if (typeof v === 'string' && /^[=+\-@\t\r]/.test(v)) return "'" + v;
  return v;
}

function catat_(ss, pengguna, aksi, rincian) {
  try {
    ss.getSheetByName('Log').appendRow([new Date(), aman_(String(pengguna || '')), aksi, aman_(String(rincian || '').slice(0, 300))]);
  } catch (err) { console.error(err); }
}

function anggotaKeluar_(a) {
  return {
    nama: String(a.nama), tahunLulus: Number(a.tahunLulus), angkatan: angkatan_(a.tahunLulus),
    status: String(a.status), dibuat: iso_(a.dibuat), alasanTolak: String(a.alasanTolak || '')
  };
}

function kebutuhanKeluar_(k) {
  return k ? { bidang: String(k.bidang), judul: String(k.judul), konteks: String(k.konteks || ''), diperbarui: iso_(k.diperbarui) } : null;
}

function mentorKeluar_(m) {
  var slot = [];
  try { slot = JSON.parse(m.ketersediaan || '[]'); } catch (err) { slot = []; }
  return {
    kota: String(m.kota), negara: String(m.negara), zonaWaktu: String(m.zonaWaktu),
    pekerjaan: String(m.pekerjaan), institusi: String(m.institusi || ''), jalur: String(m.jalur),
    bidang: String(m.bidang || '').split(/\s*;\s*/).filter(String), bisaBantu: String(m.bisaBantu),
    kuota: Number(m.kuota), ketersediaan: slot, tampilFoto: m.tampilFoto === 'ya', foto: String(m.foto || ''),
    diperbarui: iso_(m.diperbarui)
  };
}

// ===================== UTILITAS =====================

function prop_(k) {
  return PropertiesService.getScriptProperties().getProperty(k) || '';
}

function aktif_() {
  return !/^tidak$/i.test(prop_('PENDAFTARAN_AKTIF').trim());
}

function aktifMentee_() {
  return aktif_() && !/^tidak$/i.test(prop_('PENDAFTARAN_MENTEE').trim());
}

function sama_(x, y) {
  return String(x || '').trim().toLowerCase() === String(y || '').trim().toLowerCase();
}

function angkatan_(tahunLulus) {
  var i = Number(tahunLulus) - M2M.TAHUN_PERTAMA;
  return ROMAWI_[i] || String(i + 1);
}

function iso_(t) {
  if (!t) return '';
  var d = t instanceof Date ? t : new Date(t);
  return isNaN(d) ? '' : d.toISOString();
}

function sidik_(s) {
  return Utilities.base64EncodeWebSafe(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(s), Utilities.Charset.UTF_8));
}

function batasLaju_(kunci, maks, pesan) {
  var cache = CacheService.getScriptCache();
  var k = 'laju_' + sidik_(kunci).slice(0, 40);
  var n = Number(cache.get(k) || 0);
  if (n >= maks) throw Galat_(pesan, 'laju');
  cache.put(k, String(n + 1), 3600);
}

// ===================== PEMASANGAN =====================

/**
 * Jalankan sekali dari editor (pilih setup → Run) setelah Script Properties GOOGLE_CLIENT_ID dan
 * ADMIN_EMAILS diisi. Aman dijalankan ulang: hanya menambah yang belum ada.
 */
function setup() {
  var props = PropertiesService.getScriptProperties();
  var id = props.getProperty('SPREADSHEET_ID');
  var ss = id ? SpreadsheetApp.openById(id) : SpreadsheetApp.create('Me2Mentor Del Folks — data (rahasia)');
  props.setProperty('SPREADSHEET_ID', ss.getId());

  Object.keys(M2M.SKEMA).forEach(function (nama) {
    var kolom = M2M.SKEMA[nama];
    var sh = ss.getSheetByName(nama) || ss.insertSheet(nama);
    if (sh.getLastRow() === 0) {
      sh.getRange(1, 1, 1, kolom.length).setValues([kolom]).setFontWeight('bold');
      sh.setFrozenRows(1);
    } else {
      var ada = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String);
      kolom.forEach(function (k) {
        if (ada.indexOf(k) < 0) { sh.getRange(1, sh.getLastColumn() + 1).setValue(k).setFontWeight('bold'); ada.push(k); }
      });
    }
  });
  ss.getSheets().forEach(function (sh) {
    if (!M2M.SKEMA[sh.getName()] && sh.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(sh);
  });

  var admins = String(props.getProperty('ADMIN_EMAILS') || '').split(',')
    .map(function (x) { return x.trim().toLowerCase(); }).filter(String);
  var tp = tabel_(ss, 'Peran');
  admins.forEach(function (email) {
    var ada = tp.baris.some(function (b) { return sama_(b.email, email) && String(b.peran).toLowerCase() === 'admin'; });
    if (!ada) tulis_(tp, { email: email, peran: 'admin', tahunLulus: '', nama: '', catatan: 'dari ADMIN_EMAILS' });
  });

  if (!props.getProperty('CALENDAR_ID')) {
    var cal = CalendarApp.createCalendar('Del Folks Me2Mentor', {
      summary: 'Sesi Kopi 30 Menit Me2Mentor Del Folks', timeZone: 'Asia/Jakarta'
    });
    props.setProperty('CALENDAR_ID', cal.getId());
  }

  var adaPemicu = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === 'ringkasanHarian'; });
  if (!adaPemicu) ScriptApp.newTrigger('ringkasanHarian').timeBased().everyDays(1).atHour(6).nearMinute(50).inTimezone('Asia/Jakarta').create();

  Logger.log('Spreadsheet: ' + ss.getUrl());
  Logger.log('Kalender: ' + props.getProperty('CALENDAR_ID'));
  Logger.log('Admin: ' + (admins.join(', ') || '(belum ada — isi ADMIN_EMAILS lalu jalankan lagi)'));
  if (!props.getProperty('GOOGLE_CLIENT_ID')) Logger.log('PERINGATAN: GOOGLE_CLIENT_ID belum diisi.');
}
