// Pencere ile The Forgotten City yamasının çekirdeği (lib/yukleyici.mjs) arasındaki bağ. Pencerenin beklediği satırlar:
//   ADIM <günlüğe yazılacak söz> · ILERLEME <şimdi> <hedef> <saniye> · en sonda JSON {…}
//   node tools/pencere-kur.mjs durum|kur|geri-al --oyun <klasör> --json [--ayar-kok <klasör>] [--sahte-oyun-acik <dosya>]
// --ayar-kok kayıt ve günlük klasörüdür, yoksa %LOCALAPPDATA%\ForgottenCityTR (1.0.0 sürümüyle aynı yer: onun kurduğu da
// buradan kaldırılır). --sahte-oyun-acik yalnızca sınama içindir: dosya varken oyun açık sayılır.
// Oyunun hiçbir dosyası programda yok: yama paketi oyuncunun kendi oyunundan üretilir (ceviri-kaynak.mjs, yama-uret.mjs),
// oyunun paketlerinin yanına tek dosya olarak konur; oyunun kendi dosyalarına yazılmaz.
// Durumlar: yol · ozgun · kurulu · yabanci (o adda bizim olmayan bir yama var: dokunulmaz)
// Göremez: oyunun sürümünü durum sorulunca (oyunun metni ancak kurarken okunur, tutmazsa kurulmaz).
// Çıkış: 0 iş oldu · 1 olmadı (nedeni JSON'da "hata").
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { execFileSync, spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { OYUN_SURECLERI, acikSurecler, kaldir, kayitOku, kur as cekirdekKur, oyunDogrula, sha256Bayt, sha256Dosya } from './lib/yukleyici.mjs';
import { YAMA_PAK_ADI } from './lib/yama.mjs';

const BILINEN = ['6C185A3CCD3066A6641796ABA33E60A3B83A9C4EAE06FD5D4148C40E5F6B0C9F']; // yayınlanan sürümlerin ürettiği paket (1.0.0, 1.1.0)
const BURASI = path.dirname(fileURLToPath(import.meta.url));
const args = process.argv.slice(2);
const sec = (ad) => { const i = args.indexOf(ad); return i >= 0 ? args[i + 1] : undefined; };
const komut = args[0], oyun = path.resolve(sec('--oyun') || '.');
const VERI = path.resolve(sec('--ayar-kok') ?? path.join(process.env.LOCALAPPDATA || os.homedir(), 'ForgottenCityTR'));
const HEDEF = path.join(oyun, 'ModernStoryteller01', 'Content', 'Paks', YAMA_PAK_ADI);
const yaz = (s) => process.stdout.write(s + '\n');
const adim = (s) => yaz('ADIM ' + s), ilerle = (a, b, sn) => yaz(`ILERLEME ${a} ${b} ${sn}`);
const bitir = (o, kod = 0) => { yaz('JSON ' + JSON.stringify(o)); process.exitCode = kod; };
const ayrinti = [`--- ${new Date().toISOString()} ${komut} ---`, `oyun: ${oyun}`];

class Sorun extends Error {} // oyuncuya olduğu gibi gösterilen
const ACIKLAMA = {
  yol: 'Bu klasörde The Forgotten City yok. Göz At ile içinde ModernStoryteller01 klasörü olan klasörü seçin.',
  ozgun: "Oyun hazır. Kur'a basın, oyun Türkçe olsun.",
  kurulu: "Oyunu açın. Türkçe değilse Ayarlar > Arayüz > Dil satırından Türkçeyi seçin.",
  yabanci: `Oyunun klasöründe aynı adla başka bir yama var (${YAMA_PAK_ADI}). Bu programın kurduğu dosya değil, dokunulmadı.`,
};
const YABANCI = `Onu kuran programla kaldırın ya da dosyayı elle silin: ${HEDEF}. Sonra Yenile'ye basın.`;
const SURUM = "Oyunun sürümü bu yamanın hazırlandığı sürümle aynı değil, hiçbir şey kurulmadı. Steam'de oyuna sağ tıklayıp Özellikler > Yüklü Dosyalar > \"Oyun dosyalarının bütünlüğünü doğrula\" deyin, sonra yeniden deneyin. Düzelmezse yamanın yeni sürümü gerekir.";

function acikOlanlar() {
  const sahte = sec('--sahte-oyun-acik');
  if (sahte) return fs.existsSync(sahte) ? [OYUN_SURECLERI[0]] : [];
  try { return acikSurecler([...execFileSync('tasklist', ['/NH', '/FO', 'CSV'], { encoding: 'latin1', stdio: ['ignore', 'pipe', 'ignore'], windowsHide: true, maxBuffer: 1 << 24 }).matchAll(/^"([^"]+)"/gm)].map((m) => m[1])); }
  catch { return []; } // tasklist koşmadı: oyun dosyayı tutuyorsa yerine geçirme ve silme zaten hata verir
}

function olc() {
  if (!oyunDogrula(oyun).ok) return 'yol';
  if (!fs.existsSync(HEDEF)) return 'ozgun';
  const s = sha256Dosya(HEDEF);
  return BILINEN.includes(s) || kayitOku(VERI)?.sha256 === s ? 'kurulu' : 'yabanci';
}

function durum() {
  const d = olc();
  return { tamam: true, durum: d, aciklama: ACIKLAMA[d], oyunAcik: d === 'yol' ? [] : acikOlanlar(), ...(d === 'yabanci' ? { ayrinti: YABANCI } : {}), ...(d === 'kurulu' ? { tarih: fs.statSync(HEDEF).mtime.toISOString() } : {}) };
}

/** Üretim araçlarını ayrı süreçte koşar; ayrıntı günlüğe gider, oyuncuya `hata` gösterilir. */
function arac(betik, secenekler, hata) {
  const r = spawnSync(process.execPath, [path.join(BURASI, betik), '--oyun', oyun, ...secenekler], { encoding: 'utf8', windowsHide: true, maxBuffer: 1 << 26 });
  ayrinti.push(`${betik}: çıkış ${r.status}`, (r.stdout || '').trim(), (r.stderr || '').trim());
  if (r.status !== 0) throw new Sorun(hata);
}

function kur() {
  const gecici = fs.mkdtempSync(path.join(os.tmpdir(), 'fctr-')), kaynak = path.join(gecici, 'kaynak');
  try {
    cekirdekKur({
      oyun, surecler: [], kayitKlasoru: VERI, gunlukle: (m) => ayrinti.push(m),
      kaynakUret() {
        adim('Oyunun metinleri okunuyor, sürümü denetleniyor …'); ilerle(5, 45, 4);
        arac('ceviri-kaynak.mjs', ['--cikti', kaynak], `Oyunun metinleri okunamadı. ${SURUM}`);
        const i = JSON.parse(fs.readFileSync(path.join(kaynak, 'indeks.json'), 'utf8')), iz = sha256Bayt(Buffer.from(JSON.stringify(i.eslesme), 'utf8'));
        if (iz !== JSON.parse(fs.readFileSync(path.join(BURASI, '..', 'ceviri', 'oyun-parmak-izi.json'), 'utf8')).parmakIzi) { ayrinti.push(`oyunun metni farklı: ${iz} (yapı ${i.build})`); throw new Sorun(SURUM); }
        return { parmakIzi: iz, build: i.build };
      },
      pakUret() {
        adim('Türkçe paket oyunun kendi dosyalarından hazırlanıyor …'); ilerle(45, 90, 4);
        arac('yama-uret.mjs', ['--kaynak', kaynak, '--cikti', path.join(gecici, 'yama')], 'Türkçe paket bu bilgisayarda hazırlanamadı, oyuna dokunulmadı.');
        adim('Paket oyunun yanına konuyor …'); ilerle(90, 98, 1);
        return path.join(gecici, 'yama', YAMA_PAK_ADI);
      },
    });
  } finally { try { fs.rmSync(gecici, { recursive: true, force: true }); } catch { /* geçici klasör sonra da silinir */ } }
  if (olc() !== 'kurulu') throw new Sorun('Paket yazıldı ama geri okununca tutmadı. Kaldırıp yeniden kurun.');
  adim('Paket yazıldı ve denetlendi.'); ilerle(100, 100, 1);
  return "Türkçe kuruldu. Oyunu açın, Ayarlar > Arayüz > Dil satırından Türkçeyi seçin.";
}

function geriAl(d) {
  if (d === 'ozgun') return 'Türkçe zaten kurulu değil.';
  adim('Türkçe paket siliniyor …'); ilerle(10, 90, 1);
  // Kayıt başka bir kurulumunkiyse (oyun taşınmış, yeniden kurulmuş) çekirdek silmez; paket bizim olduğu olc()'ta ölçüldü.
  const k = kayitOku(VERI);
  if (k && k.sha256 !== sha256Dosya(HEDEF)) fs.rmSync(path.join(VERI, 'kurulum.json'), { force: true });
  kaldir({ oyun, surecler: [], kayitKlasoru: VERI, gunlukle: (m) => ayrinti.push(m) });
  ilerle(100, 100, 1);
  return 'Türkçe kaldırıldı. Oyun ilk hâline döndü.';
}

const cumle = (e) => e instanceof Sorun ? e.message
  : ['EPERM', 'EACCES'].includes(e.code) ? 'Oyunun klasörüne yazılamadı. Oyun açıksa kapatın; olmazsa programa sağ tıklayıp "Yönetici olarak çalıştır" ile yeniden deneyin.'
    : e.code === 'EBUSY' ? 'Dosya kullanımda: oyun ya da başka bir program açık olabilir. Kapatıp yeniden deneyin.'
      : e.code === 'ENOSPC' ? 'Diskte yer kalmadı, oyuna dokunulmadı.' : `Beklenmeyen bir hata: ${e.message}`;
try {
  if (komut === 'durum') bitir(durum());
  else if (komut === 'kur' || komut === 'geri-al') {
    const d = olc();
    if (d === 'yol') throw new Sorun(ACIKLAMA.yol);
    if (acikOlanlar().length) throw new Sorun('Oyun açık. Önce oyunu kapatın.');
    if (d === 'yabanci') throw new Sorun(`${ACIKLAMA.yabanci} ${YABANCI}`);
    try { bitir({ tamam: true, mesaj: komut === 'kur' ? kur() : geriAl(d) }); } finally { fs.rmSync(`${HEDEF}.kurulum-gecici`, { force: true }); }
  } else throw new Sorun('kullanım: pencere-kur.mjs durum|kur|geri-al --oyun <klasör> --json');
} catch (e) { ayrinti.push(`HATA: ${e.stack}`); bitir({ tamam: false, hata: cumle(e) }, 1); }
if (komut !== 'durum') try { fs.mkdirSync(VERI, { recursive: true }); fs.appendFileSync(path.join(VERI, 'kurulum.log'), ayrinti.filter(Boolean).join('\n') + '\n'); } catch { /* günlük yazılamadı: işin sonucu değişmez */ }
