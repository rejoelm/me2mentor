#!/usr/bin/env node
/* Verifikasi Me2Mentor dari ujung ke ujung: uji backend, lalu pendaftaran mentor di peramban sungguhan.
   Memakai mode contoh (/daftar?demo), jadi tidak ada data yang dikirim ke Google atau ke mana pun.
   Jalankan dari akar repo: node .claude/skills/verify/scripts/verifikasi.cjs [folder-tangkapan-layar]
   Butuh paket playwright dan Chrome atau Chromium. */
'use strict';
const fs = require('fs'), path = require('path'), http = require('http'), os = require('os');
const { spawnSync, execSync } = require('child_process');
const AKAR = path.resolve(__dirname, '../../../..');
const HASIL = path.resolve(process.argv[2] || path.join(os.tmpdir(), 'me2mentor-verify'));

function muatPlaywright() {
  try { return require('playwright'); } catch (e) { /* coba pemasangan global */ }
  try { return require(path.join(execSync('npm root -g').toString().trim(), 'playwright')); }
  catch (e) { console.error('Paket playwright tidak ada. Pasang dengan: npm i -g playwright && npx playwright install chromium'); process.exit(2); }
}

const JENIS = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.png': 'image/png', '.ico': 'image/x-icon', '.webmanifest': 'application/manifest+json' };
function server() { // alamat bersih seperti GitHub Pages: /daftar → daftar.html
  return http.createServer((q, r) => {
    let p = decodeURIComponent(q.url.split('?')[0]);
    if (p.endsWith('/')) p += 'index.html';
    let f = path.join(AKAR, p);
    if (!path.extname(f)) f += '.html';
    if (!f.startsWith(AKAR + path.sep) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
    r.writeHead(200, { 'Content-Type': JENIS[path.extname(f)] || 'application/octet-stream' });
    fs.createReadStream(f).pipe(r);
  });
}

let gagal = 0;
function cek(nama, benar, rinci) { if (!benar) gagal++; console.log((benar ? '  ok     ' : '  GAGAL  ') + nama + (benar || !rinci ? '' : ': ' + rinci)); }

async function layar(browser, asal, nama, lebar, tinggi, tema) {
  console.log('\n' + nama);
  const ctx = await browser.newContext({ viewport: { width: lebar, height: tinggi }, colorScheme: tema, locale: 'id-ID', timezoneId: 'Asia/Jakarta', reducedMotion: 'reduce' });
  const h = await ctx.newPage(), galat = [], keluar = [];
  h.on('console', m => { if (m.type() === 'error') galat.push(m.text()); });
  h.on('pageerror', e => galat.push(e.message));
  h.on('request', q => { if (!q.url().startsWith(asal) && !q.url().startsWith('data:')) keluar.push(q.url()); });
  h.on('response', r => { if (r.status() >= 400) galat.push(r.status() + ' ' + r.url()); });
  h.setDefaultTimeout(10000);
  const foto = async l => { await h.evaluate(() => scrollTo(0, 0)); await h.screenshot({ path: path.join(HASIL, nama + '-' + l + '.png'), fullPage: true }); };
  const pas = async l => cek(l + ': tidak ada geser ke samping', await h.evaluate(() => document.documentElement.scrollWidth <= innerWidth));

  for (const hal of ['/', '/kode-etik', '/privasi']) { await h.goto(asal + hal); cek(hal + ' punya judul', await h.locator('h1').first().isVisible()); await pas(hal); }

  await h.goto(asal + '/daftar?demo');
  await h.click('#mm-masuk-contoh');
  await h.waitForSelector('#v-form:not([hidden])');

  await h.click('#mm-simpan');
  const salah = await h.locator('#v-form .galat:visible').count();
  cek('formulir kosong ditolak dengan pesan', salah >= 8 && await h.locator('#v-status').isHidden(), salah + ' pesan');
  await foto('1-kosong');

  await h.fill('#nama', 'Uji Verifikasi');
  await h.selectOption('#tahunLulus', '2018');
  await h.fill('#kota', 'Medan'); await h.fill('#negara', 'Indonesia');
  await h.selectOption('#zonaWaktu', 'Asia/Jakarta');
  await h.fill('#pekerjaan', 'Dokter umum'); await h.fill('#institusi', 'RSUD Contoh');
  await h.fill('#jalur', 'Kuliah kedokteran lalu bekerja di daerah selama dua tahun.');
  await h.click('label[for=bidang-4]');
  await h.fill('#bisaBantu', 'memilih jurusan kedokteran dan menyiapkan ujian masuk');
  await h.click('label[for=kuota-2]');
  if (!await h.locator('#mm-slot select').count()) await h.click('#mm-slot-tambah');
  await h.check('#setujuKodeEtik');

  await h.click('#mm-simpan');
  cek('tanpa persetujuan privasi tetap ditolak', await h.locator('#e-setujuPrivasi').isVisible() && await h.locator('#v-status').isHidden());
  await h.check('#setujuPrivasi');
  await foto('2-terisi'); await pas('formulir');

  await h.click('#mm-simpan');
  await h.waitForSelector('#v-status:not([hidden])');
  cek('status menunggu verifikasi', (await h.textContent('#mm-status-h')) === 'Menunggu verifikasi');
  const kartu = await h.textContent('#mm-pratinjau');
  cek('kartu memuat isian', ['Uji Verifikasi', 'Angkatan IV', 'Kedokteran dan kesehatan', '2 sesi'].every(t => kartu.includes(t)), kartu);
  await foto('3-menunggu'); await pas('status');

  await h.reload(); await h.waitForSelector('#v-status:not([hidden]), #v-masuk:not([hidden])');
  if (await h.locator('#v-masuk').isVisible()) { await h.click('#mm-masuk-contoh'); await h.waitForSelector('#v-status:not([hidden])'); }
  cek('pendaftaran masih ada setelah dimuat ulang', (await h.textContent('#mm-pratinjau')).includes('Uji Verifikasi'));

  await h.click('button[aria-label="Setujui Uji Verifikasi"]');
  await h.waitForFunction(() => document.getElementById('mm-status').dataset.status === 'terverifikasi');
  cek('verifikator bisa menyetujui', (await h.textContent('#mm-status-h')) === 'Anda terdaftar sebagai mentor');
  await foto('4-disetujui');

  await h.click('#mm-hapus'); await h.click('#mm-hapus-ya');
  await h.waitForSelector('#v-form:not([hidden])');
  cek('akun bisa dihapus', (await h.textContent('#mm-info')).includes('sudah dihapus'));

  cek('tidak ada galat di konsol', !galat.length, galat.join(' | '));
  cek('tidak ada permintaan ke luar situs', !keluar.length, keluar.join(' | '));
  await ctx.close();
}

(async () => {
  console.log('Uji backend');
  const uji = spawnSync(process.execPath, [path.join(AKAR, 'tools/uji.js')], { encoding: 'utf8' });
  cek((uji.stdout || '').trim().split('\n').pop() || 'tools/uji.js', uji.status === 0, uji.stdout + uji.stderr);

  fs.mkdirSync(HASIL, { recursive: true });
  const s = server(); await new Promise(ok => s.listen(0, '127.0.0.1', ok));
  const asal = 'http://127.0.0.1:' + s.address().port, { chromium } = muatPlaywright();
  const b = await chromium.launch({ channel: 'chrome' }).catch(() => chromium.launch());
  try {
    await layar(b, asal, 'hp-terang', 390, 844, 'light');
    await layar(b, asal, 'hp-gelap', 390, 844, 'dark');
    await layar(b, asal, 'desktop-terang', 1280, 900, 'light');
    await layar(b, asal, 'desktop-gelap', 1280, 900, 'dark');
  } finally { await b.close(); s.close(); }
  console.log('\nTangkapan layar: ' + HASIL + '\n' + (gagal ? gagal + ' GAGAL' : 'SEMUA LULUS'));
  process.exit(gagal ? 1 : 0);
})().catch(e => { console.error('GAGAL: ' + e.message); process.exit(1); });
