# The Forgotten City – Türkçe Yama

The Forgotten City için Türkçe çeviri ve yerelleştirme: menüler, konuşmalar, görev ve eşya metinleri Türkçe olur, başlıklardaki **İ** harfi de doğru çizilir. Tek pencereden kurulur, aynı pencereden kaldırılır.

<p align="center">
  <a href="https://github.com/vechiron/ForgottenCity-TR/releases/latest/download/ForgottenCityTR-Yukleyici.zip"><img src="gorseller/dugme-indir.png" width="210" alt="Yamayı indir"></a>
</p>

<p align="center">
  ForgottenCityTR-Yukleyici.zip, 34 MB · <a href="https://github.com/vechiron/ForgottenCity-TR/releases">Tüm sürümler</a>
</p>

<p align="center">
  Hazırlayan: <b>Vechiron</b>
</p>

<p align="center">
  <a href="https://kick.com/vechiron"><img src="gorseller/dugme-kick.png" width="104" alt="Kick"></a>
  <a href="https://www.youtube.com/@vechiron"><img src="gorseller/dugme-youtube.png" width="134" alt="YouTube"></a>
  <a href="https://discord.gg/pGhysmFGEE"><img src="gorseller/dugme-discord.png" width="128" alt="Discord"></a>
</p>

## Kurulum

1. [ForgottenCityTR-Yukleyici.zip](https://github.com/vechiron/ForgottenCity-TR/releases/latest/download/ForgottenCityTR-Yukleyici.zip) dosyasını indirin ve Program Files dışında bir klasöre çıkarın.
2. Oyun kapalıyken `Yukle.exe`yi çalıştırın.
3. Steam'deki oyun otomatik bulunur. Bulunamazsa "Oyun klasörünü seç…" ile
   oyunun klasörünü gösterin (içinde `ModernStoryteller01` klasörü olan klasör).
4. "Yamayı kur"a basın.
5. Oyunda Ayarlar > Arayüz > Dil satırından "Türkçe"yi seçin.

Kaldırmak için `Yukle.exe` > "Yamayı kaldır".

## Güvenlik

- Oyun dosyalarını değiştirmez; `Content/Paks` klasörüne yalnızca
  `pakchunk0-WindowsNoEditor_P.pak` adlı tek dosya ekler. O dosya silinirse oyun
  eski hâline döner.
- İnternete bağlanmaz, kayıtlarınıza ve ayarlarınıza dokunmaz.
- Oyun açıkken kurmaz; oyun sürümü sınananla aynı değilse hiçbir şey kurmaz.
- Yama paketi sizin bilgisayarınızda, sizin oyun dosyalarınızdan üretilir.
  Bu depoda ve yükleyici paketinde oyundan türeyen dosya yoktur.
- Program dijital olarak imzalı olmadığı için Windows uyarı gösterebilir: **Ek bilgi > Yine de çalıştır** deyin. Kaynak kodu bu depoda.

## Denenen sürüm

Yalnızca Windows 10, Steam sürümü, yapı numarası 9300715. Epic, GOG ve başka
sürümler denenmedi.

<details>
<summary><b>Geliştiriciler ve meraklılar için</b></summary>

### Depodaki dizin

| yol | içerik |
|---|---|
| `ceviri/` | Türkçe çeviri parçaları (`parca-NN.json`), oyun sürüm parmak izi |
| `tools/` | yama üreten ve kuran Node betikleri |
| `yukleyici/` | pencere (C# WinForms) ve paketleme |

Paket üretmek için: `node tools/yukleyici-paketle.mjs` (çıktı `dist/`).
Betikler oyunun kendi dosyalarına hiç yazmaz.

</details>

## Sorun bildirme

Yanlış, tuhaf ya da eksik bir metin görürseniz veya kurulumda sorun yaşarsanız [Discord sunucumdan](https://discord.gg/pGhysmFGEE), mümkünse ekran görüntüsüyle bildirin. Bu depo yorumlara ve bildirimlere kapalı.

## Destek

Yama ücretsiz olarak herkesin kullanımına açık. Beğenip destek olmak isteyenler [Kick kanalıma](https://kick.com/vechiron) abone olabilir. Yaptığım öteki Türkçe yamalar [GitHub sayfamda](https://github.com/vechiron?tab=repositories).

## İletişim

**Ahmet Gürkan** (Vechiron) · [vechiron@gmail.com](mailto:vechiron@gmail.com)

Oyunun yapımcıları ya da hak sahipleri bu yamayla ilgili her türlü isteği, kaldırılması dahil, bu adrese yazabilir.

*To the developers and rights holders: this is a free, non-commercial fan project. If you would like anything changed or removed, please write to the address above.*

## Lisans

Araçlar ve yükleyici: MIT (`LICENSE`). Türkçe çeviri: CC BY-NC 4.0
(`LICENSE-CEVIRI`). Oyun ve oyunun metni yapımcılarına aittir.
