const { app, BrowserWindow, ipcMain, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const Store = require('electron-store');
const { Auth } = require('msmc');
const { Client } = require('minecraft-launcher-core');
const { installFabric } = require('./fabric-installer');
const { installMods } = require('./modrinth-installer');

const store = new Store({
  defaults: {
    gameRoot: path.join(app.getPath('userData'), 'minecraft'),
    minMemoryGB: 2,
    maxMemoryGB: 4,
    mcVersion: '1.21.1',
    account: null
  }
});

const launcher = new Client();
let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1180,
    height: 740,
    minWidth: 980,
    minHeight: 640,
    frame: true,
    backgroundColor: '#0A0814',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  });

  mainWindow.setMenuBarVisibility(false);
  mainWindow.loadFile(path.join(__dirname, 'src', 'index.html'));
}

app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow();
});

/* ---------- Mod listesi ---------- */
ipcMain.handle('get-mods', () => {
  const file = path.join(__dirname, 'mods.json');
  try {
    return JSON.parse(fs.readFileSync(file, 'utf-8'));
  } catch (err) {
    return [];
  }
});

/* ---------- Sunucu listesi ---------- */
ipcMain.handle('get-servers', () => {
  const file = path.join(__dirname, 'servers.json');
  try {
    const raw = fs.readFileSync(file, 'utf-8');
    const list = JSON.parse(raw);
    // sabitlenmis (pinned) sunucu her zaman en ustte
    return list.sort((a, b) => (b.pinned === true) - (a.pinned === true));
  } catch (err) {
    return [];
  }
});

/* ---------- Ayarlar ---------- */
ipcMain.handle('get-settings', () => ({
  gameRoot: store.get('gameRoot'),
  minMemoryGB: store.get('minMemoryGB'),
  maxMemoryGB: store.get('maxMemoryGB'),
  mcVersion: store.get('mcVersion'),
  account: store.get('account')
}));

ipcMain.handle('save-settings', (_evt, settings) => {
  if (settings.minMemoryGB) store.set('minMemoryGB', settings.minMemoryGB);
  if (settings.maxMemoryGB) store.set('maxMemoryGB', settings.maxMemoryGB);
  if (settings.mcVersion) store.set('mcVersion', settings.mcVersion);
  return true;
});

/* ---------- Microsoft ile giris (resmi, sahibi olunan hesap) ---------- */
ipcMain.handle('auth-login', async () => {
  try {
    const authManager = new Auth('select_account');
    // Kullaniciyi gercek Microsoft giris penceresinde oturum acmaya yonlendirir.
    const xboxManager = await authManager.launch('electron');
    const token = await xboxManager.getMinecraft();

    const account = {
      profile: token.mclc(),
      name: token.profile.name,
      uuid: token.profile.id
    };

    store.set('account', account);
    return { ok: true, name: account.name };
  } catch (err) {
    return { ok: false, error: String(err && err.message ? err.message : err) };
  }
});

ipcMain.handle('auth-logout', () => {
  store.set('account', null);
  return true;
});

/* ---------- Oyunu baslat ---------- */
ipcMain.handle('launch-game', async () => {
  const account = store.get('account');
  if (!account) {
    return { ok: false, error: 'Once Microsoft hesabinla giris yapmalisin.' };
  }

  const gameRoot = store.get('gameRoot');
  fs.mkdirSync(gameRoot, { recursive: true });
  const mcVersion = store.get('mcVersion');

  const sendLog = (msg) => mainWindow.webContents.send('launch-log', String(msg));

  let fabricProfileId;
  try {
    sendLog('Fabric mod yukleyicisi hazirlaniyor...');
    fabricProfileId = await installFabric(mcVersion, gameRoot, sendLog);

    sendLog('PvP icin onaylanan modlar kontrol ediliyor...');
    const modsList = JSON.parse(fs.readFileSync(path.join(__dirname, 'mods.json'), 'utf-8'));
    await installMods(modsList, mcVersion, gameRoot, sendLog);
  } catch (err) {
    return { ok: false, error: 'Mod kurulumu basarisiz: ' + (err.message || err) };
  }

  const opts = {
    authorization: account.profile,
    root: gameRoot,
    version: {
      number: mcVersion,
      type: 'release',
      custom: fabricProfileId
    },
    memory: {
      min: `${store.get('minMemoryGB')}G`,
      max: `${store.get('maxMemoryGB')}G`
    }
  };

  launcher.launch(opts);

  launcher.on('debug', (e) => mainWindow.webContents.send('launch-log', String(e)));
  launcher.on('data', (e) => mainWindow.webContents.send('launch-log', String(e)));
  launcher.on('progress', (e) => mainWindow.webContents.send('launch-progress', e));
  launcher.on('close', (code) => mainWindow.webContents.send('launch-closed', code));

  return { ok: true };
});

/* ---------- Sosyal linkler ---------- */
ipcMain.handle('open-external', (_evt, url) => {
  shell.openExternal(url);
});
