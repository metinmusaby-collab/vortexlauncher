const navItems = document.querySelectorAll('.nav-item');
const views = document.querySelectorAll('.view');
const viewTitle = document.getElementById('view-title');

const titles = {
  servers: 'Sunucu Listesi',
  news: 'Haberler',
  mods: 'Modlar',
  settings: 'Ayarlar'
};

navItems.forEach((item) => {
  item.addEventListener('click', () => {
    navItems.forEach((n) => n.classList.remove('active'));
    views.forEach((v) => v.classList.remove('active'));
    item.classList.add('active');
    const key = item.dataset.view;
    document.getElementById('view-' + key).classList.add('active');
    viewTitle.textContent = titles[key];
  });
});

document.querySelectorAll('.social-btn').forEach((btn) => {
  btn.addEventListener('click', () => window.vortex.openExternal(btn.dataset.url));
});

document.getElementById('copy-ip-btn').addEventListener('click', (e) => {
  const ip = document.getElementById('feat-ip').textContent;
  navigator.clipboard.writeText(ip);
  const btn = e.target;
  const old = btn.textContent;
  btn.textContent = 'KOPYALANDI';
  setTimeout(() => (btn.textContent = old), 1500);
});

/* ----- Hesap / giris ----- */
const accCard = document.getElementById('acc-card');
const accName = document.getElementById('acc-name');
const accSub = document.getElementById('acc-sub');
const playBtn = document.getElementById('play-btn');
const logBox = document.getElementById('log-box');
const statStatus = document.getElementById('stat-status');

function log(msg) {
  logBox.textContent += '\n' + msg;
  logBox.scrollTop = logBox.scrollHeight;
}

async function refreshAccount() {
  const settings = await window.vortex.getSettings();
  if (settings.account) {
    accName.textContent = settings.account.name;
    accSub.textContent = 'ÇEVRİM İÇİ · ÇIKIŞ İÇİN TIKLA';
  } else {
    accName.textContent = 'Giris yapilmadi';
    accSub.textContent = 'TIKLA VE GIRIS YAP';
  }
}

accCard.addEventListener('click', async () => {
  const settings = await window.vortex.getSettings();
  if (settings.account) {
    await window.vortex.logout();
    await refreshAccount();
    return;
  }
  accSub.textContent = 'GIRIS PENCERESI ACILIYOR...';
  const res = await window.vortex.login();
  if (res.ok) {
    log('Microsoft ile giris basarili: ' + res.name);
  } else {
    log('Giris basarisiz: ' + res.error);
  }
  await refreshAccount();
});

/* ----- Oyunu baslat ----- */
playBtn.addEventListener('click', async () => {
  playBtn.disabled = true;
  statStatus.textContent = 'Baslatiliyor';
  log('Oyun baslatiliyor, dosyalar indiriliyor olabilir...');
  const res = await window.vortex.launchGame();
  if (!res.ok) {
    log('Hata: ' + res.error);
    statStatus.textContent = 'Hata';
    playBtn.disabled = false;
  }
});

window.vortex.onLaunchLog((msg) => log(msg));
window.vortex.onLaunchProgress((data) => {
  const fill = document.getElementById('progress-fill');
  if (data && data.total) {
    const pct = Math.min(100, Math.round((data.task / data.total) * 100));
    fill.style.width = pct + '%';
  }
});
window.vortex.onLaunchClosed((code) => {
  log('Oyun kapandi (kod: ' + code + ')');
  statStatus.textContent = 'Hazır';
  playBtn.disabled = false;
  document.getElementById('progress-fill').style.width = '0%';
});

/* ----- Sunucu listesi ----- */
async function loadServers() {
  const servers = await window.vortex.getServers();
  const pinned = servers.find((s) => s.pinned);
  const others = servers.filter((s) => !s.pinned);

  if (pinned) {
    document.getElementById('feat-name').textContent = pinned.name;
    document.getElementById('feat-desc').textContent = pinned.description || '';
    document.getElementById('feat-ip').textContent = pinned.ip;
  }

  const list = document.getElementById('other-servers');
  list.innerHTML = '';
  others.forEach((s, i) => {
    const row = document.createElement('div');
    row.className = 'server-row';
    row.innerHTML = `
      <div class="icon">${String(i + 2).padStart(2, '0')}</div>
      <div>
        <div class="name">${s.name}</div>
        <div class="ip mono">${s.ip}</div>
      </div>
      <div class="status">YAKINDA</div>
    `;
    list.appendChild(row);
  });
}

/* ----- Ayarlar ----- */
async function loadSettings() {
  const settings = await window.vortex.getSettings();
  document.getElementById('set-version').value = settings.mcVersion;
  document.getElementById('set-min-mem').value = settings.minMemoryGB;
  document.getElementById('set-max-mem').value = settings.maxMemoryGB;
  document.getElementById('stat-version').textContent = settings.mcVersion;
}

document.getElementById('save-settings-btn').addEventListener('click', async () => {
  await window.vortex.saveSettings({
    mcVersion: document.getElementById('set-version').value,
    minMemoryGB: Number(document.getElementById('set-min-mem').value),
    maxMemoryGB: Number(document.getElementById('set-max-mem').value)
  });
  await loadSettings();
  log('Ayarlar kaydedildi.');
});

/* ----- Mod listesi ----- */
async function loadMods() {
  const mods = await window.vortex.getMods();
  const list = document.getElementById('mods-list');
  list.innerHTML = '';
  mods.forEach((m) => {
    const row = document.createElement('div');
    row.className = 'server-row';
    row.innerHTML = `
      <div class="icon">◆</div>
      <div>
        <div class="name">${m.name}</div>
        <div class="ip mono">${m.description}</div>
      </div>
      <div class="status">${m.required ? 'ZORUNLU' : 'OTOMATİK'}</div>
    `;
    list.appendChild(row);
  });
}

refreshAccount();
loadServers();
loadSettings();
loadMods();
