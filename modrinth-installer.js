const fs = require('fs');
const path = require('path');
const https = require('https');

function downloadFile(url, destPath) {
  return new Promise((resolve, reject) => {
    const file = fs.createWriteStream(destPath);
    https.get(url, { headers: { 'User-Agent': 'vortex-network-launcher/1.0' } }, (res) => {
      if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
        file.close();
        fs.unlinkSync(destPath);
        return downloadFile(res.headers.location, destPath).then(resolve).catch(reject);
      }
      if (res.statusCode !== 200) {
        file.close();
        return reject(new Error(`Indirme basarisiz (${res.statusCode}): ${url}`));
      }
      res.pipe(file);
      file.on('finish', () => file.close(resolve));
    }).on('error', (err) => {
      file.close();
      reject(err);
    });
  });
}

/**
 * mods.json'daki her mod icin, verilen mc surumune ve fabric loader'ina
 * uygun en guncel dosyayi Modrinth API'sinden bulup gameRoot/mods icine
 * indirir. Zaten indirilmis olan dosyalari atlar.
 */
async function installMods(modsList, mcVersion, gameRoot, onLog) {
  const log = onLog || (() => {});
  const modsDir = path.join(gameRoot, 'mods');
  fs.mkdirSync(modsDir, { recursive: true });

  for (const mod of modsList) {
    try {
      log(`${mod.name} kontrol ediliyor...`);
      const url = `https://api.modrinth.com/v2/project/${mod.slug}/version?loaders=["fabric"]&game_versions=["${mcVersion}"]`;
      const res = await fetch(url, { headers: { 'User-Agent': 'vortex-network-launcher/1.0' } });
      if (!res.ok) {
        log(`Uyari: ${mod.name} icin ${mcVersion} surumune uygun dosya bulunamadi, atlaniyor.`);
        continue;
      }
      const versions = await res.json();
      if (!versions.length) {
        log(`Uyari: ${mod.name} icin ${mcVersion} surumune uygun dosya yok, atlaniyor.`);
        continue;
      }
      const file = versions[0].files.find((f) => f.primary) || versions[0].files[0];
      const destPath = path.join(modsDir, file.filename);

      if (fs.existsSync(destPath)) {
        log(`${mod.name} zaten kurulu.`);
        continue;
      }

      log(`${mod.name} indiriliyor...`);
      await downloadFile(file.url, destPath);
      log(`${mod.name} kuruldu.`);
    } catch (err) {
      log(`Uyari: ${mod.name} kurulamadi (${err.message}), atlaniyor.`);
    }
  }
}

module.exports = { installMods };
