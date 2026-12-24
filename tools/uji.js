#!/usr/bin/env node
/* Uji backend Me2Mentor (apps-script/Me2Mentor.gs) tanpa Google.
   Layanan Apps Script diganti tiruan di memori, lalu doPost() dipanggil seperti dari situs.
   Jalankan: node tools/uji.js */
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const crypto = require('crypto');
const assert = require('assert');

// ---------- tiruan Spreadsheet ----------
class Range {
  constructor(sh, r, c, nr, nc) { Object.assign(this, { sh, r, c, nr: nr || 1, nc: nc || 1 }); }
  setValues(v) { v.forEach((row, i) => row.forEach((x, j) => this.sh.set(this.r + i, this.c + j, x))); return this; }
  setValue(x) { this.sh.set(this.r, this.c, x); return this; }
  getValues() { const out = []; for (let i = 0; i < this.nr; i++) { const row = []; for (let j = 0; j < this.nc; j++) row.push(this.sh.get(this.r + i, this.c + j)); out.push(row); } return out; }
  setFontWeight() { return this; }
}
class Sheet {
  constructor(name) { this.name = name; this.rows = []; this.mentah = []; }
  getName() { return this.name; }
  set(r, c, x) {
    while (this.rows.length < r) this.rows.push([]);
    this.mentah.push(x);
    // Sheets menyimpan teks berawalan ' tanpa tanda kutipnya
    this.rows[r - 1][c - 1] = typeof x === 'string' && x[0] === "'" ? x.slice(1) : x;
  }
  get(r, c) { const v = (this.rows[r - 1] || [])[c - 1]; return v === undefined ? '' : v; }
  getLastRow() { return this.rows.length; }
  getLastColumn() { return Math.max(0, ...this.rows.map(r => r.length)); }
  getDataRange() { return new Range(this, 1, 1, Math.max(1, this.getLastRow()), Math.max(1, this.getLastColumn())); }
  getRange(r, c, nr, nc) { return new Range(this, r, c, nr, nc); }
  appendRow(row) { this.getRange(this.rows.length + 1, 1, 1, row.length).setValues([row]); }
  deleteRow(r) { this.rows.splice(r - 1, 1); }
  setFrozenRows() {}
}
class Spreadsheet {
  constructor() { this.sheets = [new Sheet('Sheet1')]; }
  getId() { return 'ss1'; }
  getUrl() { return 'https://docs.google.com/spreadsheets/d/ss1'; }
  getSheetByName(n) { return this.sheets.find(s => s.name === n) || null; }
  insertSheet(n) { const s = new Sheet(n); this.sheets.push(s); return s; }
  getSheets() { return this.sheets.slice(); }
  deleteSheet(s) { this.sheets = this.sheets.filter(x => x !== s); }
}

function lingkungan() {
  const ss = new Spreadsheet();
  const props = {};
  const cache = {};
  const outbox = [];
  const tokens = {};
  let kuotaEmail = 100;
  const ctx = {
    console,
    SpreadsheetApp: { openById: () => ss, create: () => ss },
    PropertiesService: { getScriptProperties: () => ({ getProperty: k => (k in props ? props[k] : null), setProperty: (k, v) => { props[k] = String(v); } }) },
    CacheService: { getScriptCache: () => ({ get: k => (k in cache ? cache[k] : null), put: (k, v) => { cache[k] = v; } }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock: () => {} }) },
    UrlFetchApp: {
      fetch(url) {
        const tok = decodeURIComponent(url.split('id_token=')[1]);
        const info = tokens[tok];
        return { getResponseCode: () => (info ? 200 : 400), getContentText: () => JSON.stringify(info || { error: 'invalid_token' }) };
      }
    },
    MailApp: { getRemainingDailyQuota: () => kuotaEmail, sendEmail: o => { outbox.push(o); } },
    ContentService: { MimeType: { JSON: 'json' }, createTextOutput: s => ({ s, setMimeType() { return this; } }) },
    Utilities: {
      DigestAlgorithm: { SHA_256: 'sha256' }, Charset: { UTF_8: 'utf8' },
      computeDigest: (alg, s) => Array.from(crypto.createHash('sha256').update(String(s)).digest()),
      getUuid: () => crypto.randomUUID(),
      base64EncodeWebSafe: b => Buffer.from(b.map(x => x & 255)).toString('base64url')
    },
    ScriptApp: (() => { const semua = []; const buat = f => { const b = { timeBased: () => b, everyDays: () => b, atHour: () => b, nearMinute: () => b, inTimezone: () => b, create: () => { semua.push({ getHandlerFunction: () => f }); } }; return b; }; return { getProjectTriggers: () => semua, newTrigger: buat }; })(),
    CalendarApp: { createCalendar: () => ({ getId: () => 'kalender-me2mentor@group.calendar.google.com' }) },
    Logger: { log: () => {} },
    Date, JSON, Math, Number, String, Array, Object, Error, isNaN, encodeURIComponent, decodeURIComponent
  };
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'apps-script', 'Me2Mentor.gs'), 'utf8'), ctx);
  const detik = Math.floor(Date.now() / 1000);
  function token(email, opsi) {
    const t = 'tok-' + email + '-' + Object.keys(tokens).length;
    tokens[t] = Object.assign({ aud: 'cid', iss: 'https://accounts.google.com', email, email_verified: 'true', exp: String(detik + 3000), name: 'Nama ' + email, picture: 'https://lh3.googleusercontent.com/a/abc123=s96-c', sub: '1' }, opsi || {});
    return t;
  }
  function post(aksi, tok, data) {
    const out = ctx.doPost({ postData: { contents: JSON.stringify({ aksi, token: tok, data }) } });
    return JSON.parse(out.s);
  }
  return { ctx, ss, props, cache, outbox, token, post, setKuota: n => { kuotaEmail = n; } };
}

function dataSah(lebih) {
  return Object.assign({
    nama: 'Rina Simanjuntak', tahunLulus: 2018, kota: 'Jakarta', negara: 'Indonesia', zonaWaktu: 'Asia/Jakarta',
    pekerjaan: 'Dokter umum', institusi: 'RS Contoh', jalur: 'FK UI lalu internsip di Sumatera Utara.',
    bidang: ['Kedokteran dan kesehatan', 'Studi lanjut dan beasiswa luar negeri'],
    bisaBantu: 'Persiapan masuk FK dan memilih tempat internsip.', kuota: 2,
    ketersediaan: [{ hari: 2, mulai: '19:00', selesai: '21:00' }, { hari: 6, mulai: '09:00', selesai: '10:30' }],
    tampilFoto: true, usia18: true, setujuKodeEtik: true, setujuPrivasi: true
  }, lebih || {});
}

function jalankan() {
  let lulus = 0;
  function uji(nama, f) {
    try { f(); lulus++; console.log('  ok  ' + nama); }
    catch (e) { console.error('  GAGAL  ' + nama + '\n        ' + (e && e.message)); process.exitCode = 1; }
  }
  
  console.log('Me2Mentor backend');
  const L = lingkungan();
  const { post, token, props, ss, outbox, ctx } = L;
  
  uji('ping menjawab tanpa login', () => {
    const r = post('ping');
    assert.strictEqual(r.ok, true); assert.strictEqual(r.aktif, true); assert.strictEqual(r.tahap, 1);
  });
  
  uji('sebelum setup: pesan konfigurasi', () => {
    props.GOOGLE_CLIENT_ID = 'cid';
    const r = post('saya', token('a@gmail.com'));
    assert.strictEqual(r.ok, false); assert.strictEqual(r.kode, 'konfigurasi');
  });
  
  uji('setup membuat tab, admin, dan kalender', () => {
    props.ADMIN_EMAILS = 'Admin@Gmail.com, admin2@gmail.com';
    ctx.setup();
    ctx.setup(); // aman dijalankan ulang
    assert.strictEqual(ctx.ScriptApp.getProjectTriggers().length, 1);
    ['Anggota', 'Mentor', 'Kebutuhan', 'Peran', 'DaftarAlumni', 'Log'].forEach(n => assert.ok(ss.getSheetByName(n), n));
    assert.strictEqual(ss.getSheetByName('Sheet1'), null);
    assert.strictEqual(ss.getSheetByName('Peran').getLastRow(), 3);
    assert.ok(props.CALENDAR_ID);
    assert.strictEqual(props.SPREADSHEET_ID, 'ss1');
  });
  
  uji('token palsu, aud lain, email belum terverifikasi, dan kedaluwarsa ditolak', () => {
    assert.strictEqual(post('saya', 'bukan-token').kode, 'login');
    assert.strictEqual(post('saya', '').kode, 'login');
    assert.strictEqual(post('saya', token('x@gmail.com', { aud: 'lain' })).kode, 'login');
    assert.strictEqual(post('saya', token('x@gmail.com', { email_verified: 'false' })).kode, 'login');
    assert.strictEqual(post('saya', token('x@gmail.com', { exp: '1000' })).kode, 'login');
    assert.strictEqual(post('saya', token('x@gmail.com', { iss: 'evil.com' })).kode, 'login');
  });
  
  const tA = token('A@gmail.com');
  uji('pengguna baru: belum punya profil', () => {
    const r = post('saya', tA);
    assert.strictEqual(r.ok, true); assert.strictEqual(r.email, 'a@gmail.com');
    assert.strictEqual(r.anggota, null); assert.strictEqual(r.mentor, null);
    assert.deepStrictEqual(r.peran, { admin: false, angkatan: [] });
  });
  
  uji('isian kosong ditolak dengan daftar kolom', () => {
    const r = post('daftar', tA, {});
    assert.strictEqual(r.ok, false); assert.strictEqual(r.kode, 'validasi');
    ['nama', 'tahunLulus', 'kota', 'negara', 'zonaWaktu', 'pekerjaan', 'jalur', 'bidang', 'bisaBantu', 'kuota', 'ketersediaan', 'usia18', 'setujuKodeEtik', 'setujuPrivasi']
      .forEach(k => assert.ok(r.kolom.includes(k), k));
    assert.ok(!r.kolom.includes('institusi'));
  });
  
  uji('jadwal tumpang tindih, bukan kelipatan 30 menit, atau terlalu singkat ditolak', () => {
    const salah = [
      [{ hari: 1, mulai: '19:00', selesai: '21:00' }, { hari: 1, mulai: '20:00', selesai: '22:00' }],
      [{ hari: 1, mulai: '19:15', selesai: '20:15' }],
      [{ hari: 1, mulai: '19:00', selesai: '19:00' }],
      [{ hari: 8, mulai: '19:00', selesai: '20:00' }],
      [{ hari: 1, mulai: '25:00', selesai: '26:00' }]
    ];
    salah.forEach(k => assert.deepStrictEqual(post('daftar', tA, dataSah({ ketersediaan: k })).kolom, ['ketersediaan']));
    assert.deepStrictEqual(post('daftar', tA, dataSah({ bidang: ['a', 'b'] })).kolom, ['bidang']);
    assert.deepStrictEqual(post('daftar', tA, dataSah({ bidang: ['Pindah karier', 'Riset dan akademik', 'Wirausaha dan startup', 'Teknik dan teknologi'] })).kolom, ['bidang']);
    assert.deepStrictEqual(post('daftar', tA, dataSah({ kuota: 9 })).kolom, ['kuota']);
    assert.deepStrictEqual(post('daftar', tA, dataSah({ tahunLulus: 2014 })).kolom, ['tahunLulus']);
    assert.deepStrictEqual(post('daftar', tA, dataSah({ zonaWaktu: 'bukan zona' })).kolom, ['zonaWaktu']);
  });
  
  uji('pendaftaran sah: menunggu verifikasi, tanpa email seketika', () => {
    outbox.length = 0;
    const r = post('daftar', tA, dataSah({ pekerjaan: '=HYPERLINK("http://jahat")' }));
    assert.strictEqual(r.ok, true, r.pesan); assert.strictEqual(r.baru, true);
    assert.strictEqual(r.anggota.status, 'menunggu'); assert.strictEqual(r.anggota.angkatan, 'IV');
    assert.deepStrictEqual(r.mentor.bidang, ['Kedokteran dan kesehatan', 'Studi lanjut dan beasiswa luar negeri']);
    assert.strictEqual(r.mentor.ketersediaan.length, 2); assert.strictEqual(r.mentor.ketersediaan[0].hari, 2);
    assert.strictEqual(r.mentor.foto, 'https://lh3.googleusercontent.com/a/abc123=s96-c');
    assert.strictEqual(outbox.length, 0);
  });
  
  uji('teks berawalan = disimpan sebagai teks, bukan rumus', () => {
    const tm = ss.getSheetByName('Mentor');
    assert.ok(tm.mentah.includes('\'=HYPERLINK("http://jahat")'));
    assert.strictEqual(post('saya', tA).mentor.pekerjaan, '=HYPERLINK("http://jahat")');
  });
  
  uji('simpan ulang tanpa ganti angkatan: tidak mengabari lagi, status tetap', () => {
    outbox.length = 0;
    const r = post('daftar', tA, dataSah({ pekerjaan: 'Dokter umum', tampilFoto: false }));
    assert.strictEqual(r.baru, false); assert.strictEqual(r.anggota.status, 'menunggu');
    assert.strictEqual(r.mentor.foto, ''); assert.strictEqual(r.mentor.tampilFoto, false);
    assert.strictEqual(outbox.length, 0);
    assert.strictEqual(ss.getSheetByName('Anggota').getLastRow(), 2);
  });
  
  // verifikator angkatan IV (2018) dan pendaftar dari DaftarAlumni
  ss.getSheetByName('Peran').appendRow(['v4@gmail.com', 'verifikator', 2018, 'Verifikator IV', '']);
  ss.getSheetByName('DaftarAlumni').appendRow(['c@gmail.com', 2019, 'C']);
  const tB = token('b@gmail.com'), tC = token('c@gmail.com'), tD = token('d@gmail.com'), tV = token('v4@gmail.com'), tAdm = token('admin@gmail.com');
  
  uji('ringkasan harian: satu email per verifikator, admin hanya menerima angkatan tanpa verifikator', () => {
    assert.strictEqual(post('daftar', tB, dataSah({ nama: 'Budi', tahunLulus: 2018 })).anggota.status, 'menunggu');
    outbox.length = 0;
    assert.strictEqual(ctx.ringkasanHarian(), 1);
    assert.deepStrictEqual(outbox.map(o => o.to), ['v4@gmail.com']);
    assert.ok(/^2 pendaftar/.test(outbox[0].subject)); assert.ok(/Rina Simanjuntak/.test(outbox[0].body) && /Budi/.test(outbox[0].body));
    // lewat 3 hari: admin ikut dikabari
    const ta = ss.getSheetByName('Anggota'), kol = ta.rows[0].indexOf('dibuat');
    const asli = ta.rows[1][kol]; ta.rows[1][kol] = new Date(Date.now() - 4 * 864e5);
    outbox.length = 0; ctx.ringkasanHarian();
    assert.deepStrictEqual(outbox.map(o => o.to).sort(), ['admin2@gmail.com', 'admin@gmail.com', 'v4@gmail.com']);
    assert.ok(/^1 pendaftar/.test(outbox.find(o => o.to === 'admin@gmail.com').subject));
    ta.rows[1][kol] = asli;
  });
  
  uji('email ada di DaftarAlumni dengan tahun yang sama: langsung terverifikasi', () => {
    outbox.length = 0;
    assert.strictEqual(post('daftar', tC, dataSah({ nama: 'Citra', tahunLulus: 2019 })).anggota.status, 'terverifikasi');
    assert.strictEqual(outbox.length, 0);
  });
  
  uji('antrean hanya untuk verifikator atau admin, sesuai angkatannya', () => {
    post('daftar', tD, dataSah({ nama: 'Dedi', tahunLulus: 2020 }));
    assert.strictEqual(post('antrean', tA).kode, 'peran');
    const v = post('antrean', tV);
    assert.deepStrictEqual(v.daftar.map(x => x.nama), ['Rina Simanjuntak', 'Budi']);
    assert.deepStrictEqual(v.peran.angkatan, [2018]);
    const adm = post('antrean', tAdm);
    assert.deepStrictEqual(adm.daftar.map(x => x.nama), ['Rina Simanjuntak', 'Budi', 'Dedi']);
  });
  
  uji('verifikasi: tolak tanpa alasan, angkatan lain, dan diri sendiri ditolak', () => {
    assert.deepStrictEqual(post('verifikasi', tV, { email: 'b@gmail.com', keputusan: 'tolak' }).kolom, ['alasan']);
    assert.strictEqual(post('verifikasi', tV, { email: 'd@gmail.com', keputusan: 'setuju' }).kode, 'peran');
    assert.strictEqual(post('verifikasi', tV, { email: 'x@gmail.com', keputusan: 'setuju' }).kode, 'tidak-ada');
    assert.strictEqual(post('verifikasi', tA, { email: 'a@gmail.com', keputusan: 'setuju' }).kode, 'peran');
    assert.strictEqual(post('verifikasi', tV, { email: 'a@gmail.com', keputusan: 'entah' }).kode, 'validasi');
  });
  
  uji('verifikasi setuju dan tolak: status berubah, pendaftar dikabari', () => {
    outbox.length = 0;
    const r1 = post('verifikasi', tV, { email: 'A@gmail.com', keputusan: 'setuju' });
    assert.strictEqual(r1.ok, true, r1.pesan); assert.deepStrictEqual(r1.daftar.map(x => x.nama), ['Budi']);
    const r2 = post('verifikasi', tV, { email: 'b@gmail.com', keputusan: 'tolak', alasan: 'Tidak ada di daftar Angkatan IV.' });
    assert.strictEqual(r2.daftar.length, 0);
    assert.strictEqual(post('saya', tA).anggota.status, 'terverifikasi');
    const b = post('saya', tB).anggota;
    assert.strictEqual(b.status, 'ditolak'); assert.strictEqual(b.alasanTolak, 'Tidak ada di daftar Angkatan IV.');
    assert.deepStrictEqual(outbox.map(o => o.to), ['a@gmail.com', 'b@gmail.com']);
    assert.ok(/Tidak ada di daftar/.test(outbox[1].body));
    assert.strictEqual(post('verifikasi', tV, { email: 'a@gmail.com', keputusan: 'setuju' }).kode, 'sudah');
  });
  
  uji('kirim ulang setelah ditolak atau ganti angkatan: kembali menunggu', () => {
    outbox.length = 0;
    assert.strictEqual(post('daftar', tB, dataSah({ nama: 'Budi', tahunLulus: 2018 })).anggota.status, 'menunggu');
    assert.strictEqual(post('saya', tB).anggota.alasanTolak, '');
    assert.strictEqual(post('daftar', tA, dataSah({ tahunLulus: 2017 })).anggota.status, 'menunggu');
    assert.strictEqual(outbox.length, 0);
  });
  
  uji('pendaftaran ditutup: pendaftar baru ditolak, pendaftar lama tetap bisa mengubah profil', () => {
    props.PENDAFTARAN_AKTIF = 'tidak';
    assert.strictEqual(post('ping').aktif, false);
    assert.strictEqual(post('daftar', token('e@gmail.com'), dataSah()).kode, 'tutup');
    assert.strictEqual(post('daftar', tC, dataSah({ nama: 'Citra S', tahunLulus: 2019 })).ok, true);
    props.PENDAFTARAN_AKTIF = 'ya';
  });
  
  uji('hapus akun: baris anggota dan mentor hilang, log tanpa email', () => {
    const sebelum = ss.getSheetByName('Anggota').getLastRow();
    assert.strictEqual(post('hapus', tB).dihapus, true);
    assert.strictEqual(ss.getSheetByName('Anggota').getLastRow(), sebelum - 1);
    assert.strictEqual(post('saya', tB).anggota, null);
    assert.strictEqual(post('saya', tB).mentor, null);
    assert.strictEqual(post('saya', tA).anggota.nama, 'Rina Simanjuntak');
    const log = ss.getSheetByName('Log').rows;
    const terakhir = log[log.length - 1];
    assert.strictEqual(terakhir[2], 'hapus'); assert.ok(/^sidik:/.test(terakhir[1]));
  });
  
  uji('kuota email habis: pendaftaran tetap tersimpan, kegagalan dicatat', () => {
    const r = post('daftar', token('f@gmail.com'), dataSah({ nama: 'Fani', tahunLulus: 2021 }));
    assert.strictEqual(r.ok, true);
    L.setKuota(0); outbox.length = 0;
    assert.strictEqual(post('verifikasi', tAdm, { email: 'f@gmail.com', keputusan: 'setuju' }).ok, true);
    assert.strictEqual(outbox.length, 0); assert.strictEqual(post('saya', token('f@gmail.com')).anggota.status, 'terverifikasi');
    const log = ss.getSheetByName('Log').rows;
    assert.ok(log.some(b => b[2] === 'email-gagal'));
    L.setKuota(100);
  });
  
  // ---------- mentee ----------
  const akun = lebih => Object.assign({ nama: 'Mira Hutapea', tahunLulus: 2024, zonaWaktu: 'Asia/Jakarta', usia18: true, setujuKodeEtik: true, setujuPrivasi: true }, lebih || {});
  const butuh = lebih => Object.assign({ bidang: 'Pindah karier', judul: 'Lebih baik S2 dulu atau kerja dulu?', konteks: 'Baru lulus S1.' }, lebih || {});
  const tM = token('mira@gmail.com');

  uji('mentee: isian akun diperiksa, termasuk usia 18 tahun', () => {
    assert.deepStrictEqual(post('daftarMentee', tM, {}).kolom, ['nama', 'tahunLulus', 'usia18', 'setujuKodeEtik', 'setujuPrivasi']);
    assert.deepStrictEqual(post('daftarMentee', tM, akun({ usia18: false })).kolom, ['usia18']);
    assert.strictEqual(post('saya', tM).anggota, null);
  });

  uji('mentee: kebutuhan hanya bisa ditulis setelah punya akun', () => {
    assert.strictEqual(post('simpanKebutuhan', tM, butuh()).kode, 'tidak-ada');
  });

  uji('mentee: akun dibuat tanpa profil mentor dan masuk antrean', () => {
    const r = post('daftarMentee', tM, akun());
    assert.strictEqual(r.ok, true, r.pesan); assert.strictEqual(r.baru, true);
    assert.strictEqual(r.anggota.status, 'menunggu'); assert.strictEqual(r.mentor, null); assert.strictEqual(r.kebutuhan, null);
    const x = post('antrean', tAdm).daftar.find(d => d.email === 'mira@gmail.com');
    assert.strictEqual(x.mentor, false); assert.strictEqual(x.nama, 'Mira Hutapea');
    assert.ok(!('kebutuhan' in x));
  });

  uji('mentee: kebutuhan disimpan, diperbarui di baris yang sama, dan diperiksa', () => {
    assert.deepStrictEqual(post('simpanKebutuhan', tM, { bidang: 'entah', judul: 'pendek' }).kolom, ['bidang', 'judul']);
    assert.strictEqual(post('simpanKebutuhan', tM, butuh()).kebutuhan.bidang, 'Pindah karier');
    const r = post('simpanKebutuhan', tM, butuh({ judul: '=1+1 apakah ini rumus?', konteks: 'x'.repeat(900) }));
    assert.strictEqual(r.kebutuhan.judul, '=1+1 apakah ini rumus?'); assert.strictEqual(r.kebutuhan.konteks.length, 500);
    assert.strictEqual(ss.getSheetByName('Kebutuhan').getLastRow(), 2);
    assert.ok(ss.getSheetByName('Kebutuhan').mentah.includes("'=1+1 apakah ini rumus?"));
    assert.strictEqual(post('hapusKebutuhan', tM).kebutuhan, null);
    assert.strictEqual(post('simpanKebutuhan', tM, butuh()).ok, true);
  });

  uji('verifikasi beberapa sekaligus: semua atau tidak sama sekali, satu email per orang', () => {
    ['h1', 'h2', 'h3'].forEach((n, i) => post('daftarMentee', token(n + '@gmail.com'), akun({ nama: 'Orang ' + n, tahunLulus: i < 2 ? 2018 : 2020 })));
    outbox.length = 0;
    assert.strictEqual(post('verifikasi', tV, { emails: ['h1@gmail.com', 'h3@gmail.com'], keputusan: 'setuju' }).kode, 'peran');
    assert.strictEqual(post('saya', token('h1@gmail.com')).anggota.status, 'menunggu');
    assert.strictEqual(post('verifikasi', tV, { emails: ['h1@gmail.com', 'h2@gmail.com'], keputusan: 'tolak', alasan: 'alasan' }).kode, 'validasi');
    assert.strictEqual(post('verifikasi', tV, { emails: [], keputusan: 'setuju' }).kode, 'validasi');
    const r = post('verifikasi', tV, { emails: ['h1@gmail.com', 'H1@gmail.com', 'h2@gmail.com'], keputusan: 'setuju' });
    assert.strictEqual(r.diputuskan, 2); assert.deepStrictEqual(outbox.map(o => o.to), ['h1@gmail.com', 'h2@gmail.com']);
    assert.ok(/memilih mentor/.test(outbox[0].body) && !/sebagai mentor/.test(outbox[0].body));
  });

  uji('mentee yang terverifikasi bisa jadi mentor tanpa verifikasi ulang, kebutuhannya tetap', () => {
    post('verifikasi', tAdm, { email: 'mira@gmail.com', keputusan: 'setuju' });
    const r = post('daftar', tM, dataSah({ nama: 'Mira Hutapea', tahunLulus: 2024 }));
    assert.strictEqual(r.anggota.status, 'terverifikasi'); assert.strictEqual(r.baru, true);
    assert.strictEqual(r.mentor.kuota, 2); assert.strictEqual(r.kebutuhan.bidang, 'Pindah karier');
    assert.strictEqual(post('daftarMentee', tM, akun({ tahunLulus: 2023 })).anggota.status, 'menunggu');
  });

  uji('pendaftaran mentee bisa ditutup sendiri; mentor tetap buka', () => {
    props.PENDAFTARAN_MENTEE = 'tidak';
    const s = post('ping'); assert.strictEqual(s.aktif, true); assert.strictEqual(s.aktifMentee, false);
    assert.strictEqual(post('daftarMentee', token('i@gmail.com'), akun()).kode, 'tutup');
    assert.strictEqual(post('daftar', token('j@gmail.com'), dataSah()).ok, true);
    props.PENDAFTARAN_MENTEE = 'ya';
  });

  uji('hapus akun ikut menghapus kebutuhan', () => {
    post('hapus', tM);
    assert.strictEqual(ss.getSheetByName('Kebutuhan').getLastRow(), 1);
    assert.strictEqual(post('saya', tM).anggota, null);
  });

  uji('batas 30 perubahan per jam per akun', () => {
    const t = token('g@gmail.com');
    let r;
    for (let i = 0; i < 31; i++) r = post('daftar', t, dataSah({ nama: 'Gita', tahunLulus: 2022 }));
    assert.strictEqual(r.kode, 'laju');
  });
  
  uji('aksi tidak dikenal dan JSON rusak dijawab rapi', () => {
    assert.strictEqual(post('entah', tA).ok, false);
    assert.strictEqual(JSON.parse(ctx.doPost({ postData: { contents: '{rusak' } }).s).ok, false);
  });
  
  console.log(lulus + ' uji lulus' + (process.exitCode ? ', ada yang gagal' : ''));
}

if (require.main === module) jalankan();
else module.exports = { lingkungan, dataSah };
