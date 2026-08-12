const fs = require('fs');
const path = require('path');

/**
 * Verilen Minecraft surumu icin en guncel Fabric loader profilini indirir
 * ve gameRoot/versions altina yazar. MCLC'nin "version.custom" alaninda
 * kullanilacak versiyon klasor adini geri dondurur.
 */
async function installFabric(mcVersion, gameRoot, onLog) {
  const log = onLog || (() => {});

  log(`Fabric loader surumleri kontrol ediliyor (${mcVersion})...`);
  const loadersRes = await fetch(`https://meta.fabricmc.net/v2/versions/loader/${mcVersion}`);
  if (!loadersRes.ok) {
    throw new Error(`Fabric loader listesi alinamadi (${loadersRes.status}). Bu Minecraft surumu Fabric destekli olmayabilir.`);
  }
  const loaders = await loadersRes.json();
  if (!loaders.length) {
    throw new Error(`${mcVersion} icin Fabric loader bulunamadi.`);
  }
  const loaderVersion = loaders[0].loader.version;

  const profileId = `fabric-loader-${loaderVersion}-${mcVersion}`;
  const versionDir = path.join(gameRoot, 'versions', profileId);
  const versionJsonPath = path.join(versionDir, `${profileId}.json`);

  if (fs.existsSync(versionJsonPath)) {
    log(`Fabric profili zaten mevcut: ${profileId}`);
    return profileId;
  }

  log(`Fabric profili indiriliyor: ${profileId}`);
  const profileRes = await fetch(
    `https://meta.fabricmc.net/v2/versions/loader/${mcVersion}/${loaderVersion}/profile/json`
  );
  if (!profileRes.ok) {
    throw new Error(`Fabric profili indirilemedi (${profileRes.status}).`);
  }
  const profileJson = await profileRes.json();

  fs.mkdirSync(versionDir, { recursive: true });
  fs.writeFileSync(versionJsonPath, JSON.stringify(profileJson, null, 2));

  log('Fabric profili hazir.');
  return profileId;
}

module.exports = { installFabric };
