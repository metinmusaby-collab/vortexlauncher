# Vortex Network Launcher

Vortex Network icin ozel Minecraft launcher'i. Electron ile yazildi, resmi
Microsoft hesabi ile giris yapar ve Mojang'in resmi dosyalarini indirerek
oyunu baslatir (crack/korsan giris YOKTUR - oyunu Microsoft hesabinda
sahip olman gerekir).

## Kurulum

1. Bilgisayarina [Node.js](https://nodejs.org) (LTS surumu) kur.
2. Bu klasorde bir terminal ac.
3. Bagimliliklari yukle:
   ```
   npm install
   ```
4. Launcher'i calistir:
   ```
   npm start
   ```

## Yapı

```
vortex-launcher/
  main.js          -> Electron ana surec: giris, indirme, baslatma mantigi
  preload.js        -> renderer <-> main arasi guvenli kopru
  servers.json       -> sunucu listesi (Vortex Network sabit, en ustte)
  src/
    index.html        -> arayuz
    style.css          -> ozel fontlar + vortex tema
    renderer.js         -> arayuz mantigi
  package.json
```

## Nasil calisir

- **Giris**: Sol alttaki hesap kartina tiklayinca gercek bir Microsoft
  giris penceresi acilir (`msmc` paketi). Basarili giristen sonra hesap
  bilgisi yerel olarak (`electron-store`) saklanir.
- **Oynama**: "OYNA" butonu `minecraft-launcher-core` paketini kullanarak
  secili surumu indirir (ilk seferde biraz uzun surer) ve Java ile oyunu
  baslatir. Gunluk ve ilerleme çubuğu ekranda gorunur.
- **Sunucu listesi**: `servers.json` dosyasindan okunur. `pinned: true`
  olan sunucu her zaman en ustte, buyuk kartta gosterilir. Vortex Network
  zaten IP `gold-way.gl.joinmc.link` ile sabitlenmis durumda.
- **Sosyal menu**: Ust sagdaki Instagram / Discord / YouTube ikonlari
  `src/index.html` icindeki `data-url` degerlerini acar - kendi gercek
  linklerinle degistirebilirsin.
- **Ayarlar**: Minecraft surumu ve RAM (min/maks GB) sekmesi.

## .exe olarak paketlemek

### Yontem 1 - GitHub Actions ile otomatik derleme (onerilen)

Bu klasorde `.github/workflows/build.yml` hazir - GitHub'in kendi Windows
sunucusunda exe'yi senin icin derler, kendi bilgisayaninda hicbir sey
kurmana gerek kalmaz.

1. GitHub'da yeni, **bos** bir repo olustur (ornegin `vortex-launcher`).
2. Bu klasordeki tum dosyalari o repoya yukle:
   ```
   git init
   git add .
   git commit -m "ilk surum"
   git branch -M main
   git remote add origin https://github.com/KULLANICI_ADIN/vortex-launcher.git
   git push -u origin main
   ```
3. GitHub'da reponun **Actions** sekmesine git - "Build Vortex Network
   Launcher" is akisinin otomatik basladigini goreceksin (push sonrasi
   tetiklenir).
4. Is akisi bitince (birkac dakika surer) o calisma sayfasinin altindaki
   **Artifacts** bolumunden `vortex-network-launcher-windows` dosyasini
   indir - icinde gercek `.exe` var.
5. **Kalici bir surum/Release** olarak yayinlamak istersen, bir etiket
   (tag) push et:
   ```
   git tag v1.0.0
   git push origin v1.0.0
   ```
   Bu durumda is akisi otomatik olarak repona bir **Release** acar ve
   exe'yi oraya ekler - herkes Releases sayfasindan indirebilir.

Not: Bu repoyu **public** yaparsan GitHub Actions ucretsizdir. Private
yaparsan da aylik ucretsiz dakika kotana dahildir (genelde yeterli olur).

### Yontem 2 - Kendi bilgisayaninda derleme

Internet erisimi olan herhangi bir bilgisayarda:

```
npm install
npm run dist
```

`dist/` klasoru icinde `Vortex Network Launcher Setup <surum>.exe` olusur.

## PvP modlari

`mods.json` icinde tanimli, Modrinth'ten otomatik indirilen modlar
sadece **adil performans/QoL modlaridir** (Sodium, Lithium, Krypton,
ImmediatelyFast, Entity Culling + gerekli Fabric API). Reach, killaura,
autoclicker, x-ray gibi hile modlari bilerek eklenmedi - cogu sunucuda
yasaktir ve ban sebebidir. "OYNA" butonuna basildiginda launcher once
Fabric loader profilini indirir, sonra bu modlari `minecraft/mods`
klasorune kurar, ardindan oyunu baslatir.

## Sonra yapilacaklar

- `servers.json` icine gercek diger sunucularini ekle.
- Sosyal medya linklerini kendi hesaplarinla degistir (`src/index.html`
  icinde `data-url` alanlari).
- "Modlar" sekmesindeki Vortex Core mod'unu birlikte yapilandiracagiz -
  su an sadece yer tutucu.
- Uygulamayi `.exe` / `.dmg` / `.AppImage` olarak paketlemek icin:
  ```
  npm run dist
  ```
  (electron-builder kullanir, internet baglantisi gerektirir)

## Not

Bu klasor bir gelistirici ortaminda (kendi bilgisayarinda, internet
erisimiyle) `npm install` calistirilmadan acilmaz - buradaki sohbet
ortaminda internet erisimi olmadigi icin paketler onceden indirilip
test edilemedi. Kod dogru ve calisir yapida yazildi; ilk `npm install`
ve `npm start` calistirmasinda hata cikarsa bana yapistir, birlikte
duzeltiriz.
