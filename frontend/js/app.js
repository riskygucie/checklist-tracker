let state = {
  tab: 'plant',
  view: 'card',
  sort: 'name-asc',
  theme: localStorage.getItem(APP_CONFIG.STORAGE_KEYS.THEME) || 'light',
  data: TrackerAPI.loadLocal(),
  images: JSON.parse(localStorage.getItem(APP_CONFIG.STORAGE_KEYS.IMAGES) || '{}'),
  customLocations: JSON.parse(localStorage.getItem(APP_CONFIG.STORAGE_KEYS.CUSTOM_LOCATIONS) || '{"plant":[],"fish":[]}'),
  totalTargets: JSON.parse(localStorage.getItem(APP_CONFIG.STORAGE_KEYS.TOTAL_TARGETS) || '{"plant":"","fish":""}')
};let state = {
  page: 'home',
  tab: 'plant',
  view: 'card',
  sort: 'name-asc',
  theme: localStorage.getItem(APP_CONFIG.STORAGE_KEYS.THEME) || 'light',
  data: TrackerAPI.loadLocal(),
  images: JSON.parse(localStorage.getItem(APP_CONFIG.STORAGE_KEYS.IMAGES) || '{}'),
  customLocations: JSON.parse(localStorage.getItem(APP_CONFIG.STORAGE_KEYS.CUSTOM_LOCATIONS) || '{"plant":[],"fish":[]}'),
  hiddenLocations: JSON.parse(localStorage.getItem(APP_CONFIG.STORAGE_KEYS.HIDDEN_LOCATIONS) || '{"plant":[],"fish":[]}'),
  customRarities: JSON.parse(localStorage.getItem(APP_CONFIG.STORAGE_KEYS.CUSTOM_RARITIES) || '{"plant":[],"fish":[]}'),
  hiddenRarities: JSON.parse(localStorage.getItem(APP_CONFIG.STORAGE_KEYS.HIDDEN_RARITIES) || '{"plant":[],"fish":[]}'),
  totalTargets: JSON.parse(localStorage.getItem(APP_CONFIG.STORAGE_KEYS.TOTAL_TARGETS) || '{"plant":"","fish":""}'),
  gameCover: localStorage.getItem(APP_CONFIG.STORAGE_KEYS.GAME_COVER) || ''
};

let pendingImageData = null;

const el = id => document.getElementById(id);

function showToast(msg) {
  const t = el('toast');
  t.textContent = msg;
  t.classList.remove('hidden');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => t.classList.add('hidden'), 2600);
}

function makeDefaultGameCover() {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="800" height="450">
      <defs>
        <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#0284c7" />
          <stop offset="100%" stop-color="#0c4a6e" />
        </linearGradient>
      </defs>
      <rect width="800" height="450" fill="url(#g)" />
      <text x="400" y="195" text-anchor="middle" font-size="82">🌿🐟</text>
      <text x="400" y="275" text-anchor="middle" font-family="Inter,sans-serif" font-weight="700" font-size="40" fill="#e0f2fe">Plant &amp; Fish</text>
      <text x="400" y="320" text-anchor="middle" font-family="Inter,sans-serif" font-size="20" fill="#bae6fd">Klik atau drag &amp; drop foto gamemu di sini</text>
    </svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

function renderGameCover() {
  el('gameCoverImg').src = state.gameCover || makeDefaultGameCover();
}

function handleGameCoverFile(file) {
  if (!file || !file.type.startsWith('image/')) {
    showToast('File harus berupa gambar!');
    return;
  }
  const reader = new FileReader();
  reader.onload = ev => {
    const img = new Image();
    img.onload = () => {
      const max = 900;
      let { width, height } = img;
      if (width > max || height > max) {
        if (width > height) { height = Math.round(height * max / width); width = max; }
        else { width = Math.round(width * max / height); height = max; }
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      canvas.getContext('2d').drawImage(img, 0, 0, width, height);
      state.gameCover = canvas.toDataURL('image/webp', 0.85);
      localStorage.setItem(APP_CONFIG.STORAGE_KEYS.GAME_COVER, state.gameCover);
      renderGameCover();
      showToast('Foto game diperbarui!');
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
}

function switchPage(page) {
  state.page = page;
  document.querySelectorAll('.nav-btn').forEach(b => b.classList.toggle('active', b.dataset.page === page));
  el('pageHome').classList.toggle('hidden', page !== 'home');
  el('pageTracker').classList.toggle('hidden', page !== 'tracker');
  el('pageAbout').classList.toggle('hidden', page !== 'about');
  if (page === 'about') renderAboutProgress();
}

function applyTheme() {
  const isDark = state.theme === 'dark';
  document.body.classList.toggle('dark-mode', isDark);
  if (el('btnTheme')) {
    el('btnTheme').textContent = isDark ? '☀️ Light Mode' : '🌙 Dark Mode';
  }
  localStorage.setItem(APP_CONFIG.STORAGE_KEYS.THEME, state.theme);
}

/* ==================== RARITY & LOKASI DINAMIS ==================== */
function getRaritiesForTab(tab = state.tab) {
  const base = tab === 'fish' ? APP_CONFIG.FISH_RARITIES : APP_CONFIG.PLANT_RARITIES;
  const hidden = (state.hiddenRarities[tab] || []).map(x => x.toLowerCase());
  const custom = state.customRarities[tab] || [];

  const map = new Map();
  base.forEach(r => {
    if (!hidden.includes(r.name.toLowerCase())) map.set(r.name.toLowerCase(), r);
  });
  custom.forEach(r => {
    if (!hidden.includes(r.name.toLowerCase())) map.set(r.name.toLowerCase(), r);
  });
  return Array.from(map.values());
}

function addCustomRarity(name, color, bg) {
  const clean = String(name || '').trim();
  if (!clean) return '';
  const tab = state.tab;
  const key = clean.toLowerCase();

  state.hiddenRarities[tab] = (state.hiddenRarities[tab] || []).filter(x => x.toLowerCase() !== key);
  const existingIdx = (state.customRarities[tab] || []).findIndex(x => x.name.toLowerCase() === key);
  const obj = { name: clean, color: color || '#19364C', bg: bg || '#DCEBF7' };
  if (existingIdx !== -1) state.customRarities[tab][existingIdx] = obj;
  else state.customRarities[tab] = [...(state.customRarities[tab] || []), obj];

  localStorage.setItem(APP_CONFIG.STORAGE_KEYS.CUSTOM_RARITIES, JSON.stringify(state.customRarities));
  localStorage.setItem(APP_CONFIG.STORAGE_KEYS.HIDDEN_RARITIES, JSON.stringify(state.hiddenRarities));
  return clean;
}

function removeRarity(name) {
  const tab = state.tab;
  const key = String(name || '').toLowerCase();
  state.customRarities[tab] = (state.customRarities[tab] || []).filter(x => x.name.toLowerCase() !== key);
  if (!(state.hiddenRarities[tab] || []).some(x => x.toLowerCase() === key)) {
    state.hiddenRarities[tab] = [...(state.hiddenRarities[tab] || []), name];
  }
  localStorage.setItem(APP_CONFIG.STORAGE_KEYS.CUSTOM_RARITIES, JSON.stringify(state.customRarities));
  localStorage.setItem(APP_CONFIG.STORAGE_KEYS.HIDDEN_RARITIES, JSON.stringify(state.hiddenRarities));
}

function getLocationsForTab(tab = state.tab) {
  const base = tab === 'fish' ? APP_CONFIG.FISH_LOCATIONS : APP_CONFIG.PLANT_LOCATIONS;
  const hidden = (state.hiddenLocations[tab] || []).map(x => x.toLowerCase());
  const extra = state.customLocations[tab] || [];
  const merged = [...new Set([...base, ...extra])].filter(x => !hidden.includes(x.toLowerCase()));
  return merged.sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
}

function addCustomLocation(name) {
  const clean = String(name || '').trim();
  if (!clean) return '';
  const tab = state.tab;
  const key = clean.toLowerCase();

  state.hiddenLocations[tab] = (state.hiddenLocations[tab] || []).filter(x => x.toLowerCase() !== key);
  if (!(state.customLocations[tab] || []).some(x => x.toLowerCase() === key)) {
    state.customLocations[tab] = [...(state.customLocations[tab] || []), clean];
  }

  localStorage.setItem(APP_CONFIG.STORAGE_KEYS.CUSTOM_LOCATIONS, JSON.stringify(state.customLocations));
  localStorage.setItem(APP_CONFIG.STORAGE_KEYS.HIDDEN_LOCATIONS, JSON.stringify(state.hiddenLocations));
  return clean;
}

function removeLocation(name) {
  const tab = state.tab;
  const key = String(name || '').toLowerCase();
  state.customLocations[tab] = (state.customLocations[tab] || []).filter(x => x.toLowerCase() !== key);
  if (!(state.hiddenLocations[tab] || []).some(x => x.toLowerCase() === key)) {
    state.hiddenLocations[tab] = [...(state.hiddenLocations[tab] || []), name];
  }
  localStorage.setItem(APP_CONFIG.STORAGE_KEYS.CUSTOM_LOCATIONS, JSON.stringify(state.customLocations));
  localStorage.setItem(APP_CONFIG.STORAGE_KEYS.HIDDEN_LOCATIONS, JSON.stringify(state.hiddenLocations));
}

function renderOptionsModal() {
  el('optionsModalTitle').textContent = `Kelola Rarity & Lokasi (${state.tab === 'plant' ? 'Plant' : 'Fish'})`;

  const rarities = getRaritiesForTab(state.tab);
  el('rarityManageList').innerHTML = rarities.map(r => `
    <div class="manage-item">
      <span class="rarity-pill" style="color:${r.color};background:${r.bg}">${r.name}</span>
      <button type="button" class="btn-del-chip" onclick="handleDeleteRarity('${encodeURIComponent(r.name)}')">Hapus</button>
    </div>`).join('') || '<small class="hint">Belum ada pilihan rarity.</small>';

  const locs = getLocationsForTab(state.tab);
  el('locationManageList').innerHTML = locs.map(l => `
    <div class="manage-item">
      <span>${l}</span>
      <button type="button" class="btn-del-chip" onclick="handleDeleteLocation('${encodeURIComponent(l)}')">Hapus</button>
    </div>`).join('') || '<small class="hint">Belum ada pilihan lokasi.</small>';
}

window.handleDeleteRarity = encName => {
  const name = decodeURIComponent(encName);
  removeRarity(name);
  refreshOptionDropdowns();
  renderOptionsModal();
  render();
  showToast(`Rarity "${name}" dihapus dari pilihan`);
};

window.handleDeleteLocation = encName => {
  const name = decodeURIComponent(encName);
  removeLocation(name);
  refreshOptionDropdowns();
  renderOptionsModal();
  render();
  showToast(`Lokasi "${name}" dihapus dari pilihan`);
};

function refreshOptionDropdowns() {
  populateFilters();
  const rarities = getRaritiesForTab(state.tab);
  const locs = getLocationsForTab(state.tab);
  if (el('itemRarity')) {
    const prev = el('itemRarity').value;
    el('itemRarity').innerHTML = '<option value="">(kosong)</option>' + rarities.map(r => `<option value="${r.name}">${r.name}</option>`).join('');
    if (rarities.some(r => r.name === prev)) el('itemRarity').value = prev;
  }
  if (el('itemLocation')) {
    const prev = el('itemLocation').value;
    el('itemLocation').innerHTML = '<option value="">(kosong)</option>' + locs.map(l => `<option value="${l}">${l}</option>`).join('');
    if (locs.includes(prev)) el('itemLocation').value = prev;
  }
}

function getRarityStyle(name, type) {
  const list = getRaritiesForTab(type);
  const base = type === 'fish' ? APP_CONFIG.FISH_RARITIES : APP_CONFIG.PLANT_RARITIES;
  return list.find(r => r.name.toLowerCase() === String(name || '').toLowerCase())
    || base.find(r => r.name.toLowerCase() === String(name || '').toLowerCase())
    || { color: '#4A4A48', bg: '#ECECEB' };
}

function makePlaceholderSvg(item, type) {
  const symbol = type === 'fish' ? '🐟' : '🌿';
  const initials = (item.name || '?').slice(0, 2).toUpperCase();
  const isDark = state.theme === 'dark';
  const bg = isDark ? '#172554' : '#e0f2fe';
  const fg = isDark ? '#bfdbfe' : '#0c4a6e';
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="240" height="120">
      <rect width="240" height="120" fill="${bg}" />
      <text x="120" y="54" text-anchor="middle" font-size="38">${symbol}</text>
      <text x="120" y="92" text-anchor="middle" font-family="Inter,sans-serif" font-weight="700" font-size="14" fill="${fg}">${initials} • ${item.rarity || 'Normal'}</text>
    </svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

function setPreviewImage(src) {
  if (src) {
    el('previewImg').src = src;
    el('dropzonePreview').classList.remove('hidden');
    el('dropzonePlaceholder').classList.add('hidden');
  } else {
    el('previewImg').src = '';
    el('dropzonePreview').classList.add('hidden');
    el('dropzonePlaceholder').classList.remove('hidden');
  }
}

function handleImageFile(file) {
  if (!file || !file.type.startsWith('image/')) {
    showToast('File harus berupa gambar!');
    return;
  }
  const reader = new FileReader();
  reader.onload = ev => {
    const img = new Image();
    img.onload = () => {
      const max = 320;
      let { width, height } = img;
      if (width > max || height > max) {
        if (width > height) { height = Math.round(height * max / width); width = max; }
        else { width = Math.round(width * max / height); height = max; }
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      canvas.getContext('2d').drawImage(img, 0, 0, width, height);
      pendingImageData = canvas.toDataURL('image/webp', 0.8);
      setPreviewImage(pendingImageData);
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
}

function populateFilters() {
  const rarities = getRaritiesForTab(state.tab);
  const locs = getLocationsForTab(state.tab);
  const prevR = el('filterRarity').value;
  const prevL = el('filterLocation').value;

  el('filterRarity').innerHTML = '<option value="">Semua Rarity</option>' + rarities.map(r => `<option value="${r.name}">${r.name}</option>`).join('');
  el('filterLocation').innerHTML = '<option value="">Semua Lokasi</option>' + locs.map(l => `<option value="${l}">${l}</option>`).join('');

  if (rarities.some(r => r.name === prevR)) el('filterRarity').value = prevR;
  if (locs.includes(prevL)) el('filterLocation').value = prevL;
}

function calcProgress(tab) {
  const list = state.data[tab] || [];
  const doneCount = tab === 'plant'
    ? list.filter(x => x.done).length
    : list.filter(x => x.gold || x.albino || x.rainbow).length;
  const rawTarget = Number(state.totalTargets[tab]);
  const hasTarget = Number.isFinite(rawTarget) && rawTarget > 0;
  const pct = hasTarget ? (doneCount / rawTarget) * 100 : 0;
  return {
    doneCount,
    rawTarget: hasTarget ? rawTarget : 0,
    hasTarget,
    pct,
    pctText: hasTarget ? `${pct.toFixed(1)}%` : '0.0%',
    barWidth: hasTarget ? Math.max(0, Math.min(100, pct)) : 0
  };
}

function renderProgress() {
  const isPlant = state.tab === 'plant';
  const p = calcProgress(state.tab);

  el('targetTotalLabel').textContent = isPlant
    ? 'Jumlah keseluruhan tanaman (target manual):'
    : 'Jumlah keseluruhan ikan (target manual):';
  el('targetTotalInput').value = state.totalTargets[state.tab] ?? '';
  el('progressFormulaText').textContent = p.hasTarget
    ? `(${p.doneCount} done / ${p.rawTarget}) × 100%`
    : `Isi jumlah keseluruhan ${isPlant ? 'tanaman' : 'ikan'} (done saat ini: ${p.doneCount})`;
  el('progressPercent').textContent = p.pctText;
  el('progressBarFill').style.width = `${p.barWidth}%`;
}

function renderAboutProgress() {
  const plant = calcProgress('plant');
  const fish = calcProgress('fish');

  el('aboutPlantPct').textContent = plant.pctText;
  el('aboutPlantBar').style.width = `${plant.barWidth}%`;
  el('aboutPlantDetail').textContent = plant.hasTarget
    ? `${plant.doneCount} done dari target ${plant.rawTarget}`
    : `${plant.doneCount} done (target belum diisi)`;

  el('aboutFishPct').textContent = fish.pctText;
  el('aboutFishBar').style.width = `${fish.barWidth}%`;
  el('aboutFishDetail').textContent = fish.hasTarget
    ? `${fish.doneCount} done dari target ${fish.rawTarget}`
    : `${fish.doneCount} done (target belum diisi)`;
}

function renderSummary() {
  const list = state.data[state.tab];
  const box = el('summaryCards');
  if (state.tab === 'plant') {
    const g = list.filter(x => x.gigantic).length;
    const c = list.filter(x => x.celestial).length;
    const d = list.filter(x => x.done).length;
    const col = list.filter(x => x.colossal).length;
    box.innerHTML = `
      <div class="summary-card"><small>Total Plant</small><strong>${list.length}</strong></div>
      <div class="summary-card"><small>Gigantic</small><strong>${g}</strong></div>
      <div class="summary-card"><small>Celestial</small><strong>${c}</strong></div>
      <div class="summary-card"><small>Done</small><strong>${d}</strong></div>
      <div class="summary-card"><small>Colossal</small><strong>${col}</strong></div>`;
  } else {
    const gold = list.filter(x => x.gold).length;
    const alb = list.filter(x => x.albino).length;
    const rbw = list.filter(x => x.rainbow).length;
    box.innerHTML = `
      <div class="summary-card"><small>Total Fish</small><strong>${list.length}</strong></div>
      <div class="summary-card"><small>Gold</small><strong>${gold}</strong></div>
      <div class="summary-card"><small>Albino</small><strong>${alb}</strong></div>
      <div class="summary-card"><small>Rainbow</small><strong>${rbw}</strong></div>`;
  }
}

function getFilteredAndSortedItems() {
  const q = el('searchInput').value.trim().toLowerCase();
  const r = el('filterRarity').value;
  const l = el('filterLocation').value;
  const isFish = state.tab === 'fish';

  const filtered = state.data[state.tab].filter(item => {
    if (q && !item.name.toLowerCase().includes(q)) return false;
    if (r && item.rarity !== r) return false;
    const loc = isFish ? item.location : item.locate;
    if (l && loc !== l) return false;
    return true;
  });

  const cmpText = (a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' });

  return [...filtered].sort((a, b) => {
    const locA = (isFish ? a.location : a.locate) || '';
    const locB = (isFish ? b.location : b.locate) || '';
    switch (state.sort) {
      case 'name-desc': return cmpText(b.name, a.name);
      case 'location-asc': return cmpText(locA, locB) || cmpText(a.name, b.name);
      case 'location-desc': return cmpText(locB, locA) || cmpText(a.name, b.name);
      case 'rarity-asc': return cmpText(a.rarity || '', b.rarity || '') || cmpText(a.name, b.name);
      case 'no-asc': return (Number(a.no) || 0) - (Number(b.no) || 0);
      default: return cmpText(a.name, b.name);
    }
  });
}

function render() {
  el('countPlant').textContent = state.data.plant.length;
  el('countFish').textContent = state.data.fish.length;
  renderProgress();
  renderAboutProgress();
  renderSummary();

  const items = getFilteredAndSortedItems();
  const container = el('itemsContainer');

  if (state.view === 'card') {
    container.className = 'cards-grid';
    container.innerHTML = items.map(item => {
      const st = getRarityStyle(item.rarity, state.tab);
      const imgUrl = state.images[`${state.tab}:${item.name}`] || makePlaceholderSvg(item, state.tab);
      const loc = state.tab === 'fish' ? item.location : item.locate;
      const checks = state.tab === 'plant'
        ? ['gigantic', 'celestial', 'done', 'colossal']
        : ['gold', 'albino', 'rainbow'];

      return `
        <article class="item-card">
          <div class="card-img"><img src="${imgUrl}" alt="${item.name}" /></div>
          <div class="card-body">
            <h3 class="card-title">#${item.no} ${item.name}</h3>
            <div class="meta-row">
              <span class="rarity-pill" style="color:${st.color};background:${st.bg}">${item.rarity || '-'}</span>
              <span>${loc || '-'}</span>
            </div>
            <div class="checks-list">
              ${checks.map(k => `
                <label class="check-chip">
                  <input type="checkbox" ${item[k] ? 'checked' : ''} onchange="toggleCheck('${encodeURIComponent(item.name)}','${k}',this.checked)" />
                  ${k[0].toUpperCase() + k.slice(1)}
                </label>`).join('')}
            </div>
            <div class="card-actions">
              <button onclick="openEdit('${encodeURIComponent(item.name)}')">Edit</button>
              <button onclick="deleteItem('${encodeURIComponent(item.name)}')">Hapus</button>
            </div>
          </div>
        </article>`;
    }).join('');
  } else {
    container.className = 'table-wrap';
    const isPlant = state.tab === 'plant';
    container.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>No</th><th>Nama</th><th>${isPlant ? 'Rarity' : 'Location'}</th><th>${isPlant ? 'Locate' : 'Rarity'}</th>
            ${isPlant ? '<th>Gigantic</th><th>Celestial</th><th>Done</th><th>Colossal</th>' : '<th>Size</th><th>Gold</th><th>Albino</th><th class="rainbow-header">Rainbow</th>'}
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          ${items.map(item => {
            const st = getRarityStyle(item.rarity, state.tab);
            const rarityCell = `<span class="rarity-pill" style="color:${st.color};background:${st.bg}">${item.rarity || '-'}</span>`;
            return `
              <tr>
                <td>${item.no}</td>
                <td><b>${item.name}</b></td>
                <td>${isPlant ? rarityCell : (item.location || '-')}</td>
                <td>${isPlant ? (item.locate || '-') : rarityCell}</td>
                ${isPlant
                  ? ['gigantic', 'celestial', 'done', 'colossal'].map(k => `<td><input type="checkbox" ${item[k] ? 'checked' : ''} onchange="toggleCheck('${encodeURIComponent(item.name)}','${k}',this.checked)"></td>`).join('')
                  : `<td>${item.size || '-'}</td>` + ['gold', 'albino', 'rainbow'].map(k => `<td><input type="checkbox" ${item[k] ? 'checked' : ''} onchange="toggleCheck('${encodeURIComponent(item.name)}','${k}',this.checked)"></td>`).join('')}
                <td><button onclick="openEdit('${encodeURIComponent(item.name)}')">Edit</button></td>
              </tr>`;
          }).join('')}
        </tbody>
      </table>`;
  }
}

window.toggleCheck = async (encName, field, checked) => {
  const name = decodeURIComponent(encName);
  const item = state.data[state.tab].find(x => x.name === name);
  if (!item) return;
  item[field] = checked;
  TrackerAPI.saveLocal(state.data);
  render();
  try {
    await TrackerAPI.sendAction({ action: 'update', type: state.tab, item: { ...item, originalName: item.name } });
    showToast(`${name} diperbarui`);
  } catch (e) {
    showToast('Tersimpan lokal (gagal sinkron)');
  }
};

function openModal(item = null) {
  const isPlant = state.tab === 'plant';
  el('modalTitle').textContent = item ? `Edit ${item.name}` : `Tambah ${isPlant ? 'Plant' : 'Fish'}`;
  el('editOriginalName').value = item ? item.name : '';
  el('itemName').value = item ? item.name : '';
  el('labelLocation').textContent = isPlant ? 'Locate' : 'Location';
  el('fishSizeGroup').classList.toggle('hidden', isPlant);
  el('itemSize').value = item && !isPlant ? (item.size || '') : '';

  pendingImageData = null;
  el('itemImageFile').value = '';
  const existingImg = item ? (state.images[`${state.tab}:${item.name}`] || '') : '';
  setPreviewImage(existingImg);

  const rarities = getRaritiesForTab(state.tab);
  const locs = getLocationsForTab(state.tab);
  el('itemRarity').innerHTML = '<option value="">(kosong)</option>' + rarities.map(r => `<option value="${r.name}">${r.name}</option>`).join('');
  el('itemLocation').innerHTML = '<option value="">(kosong)</option>' + locs.map(l => `<option value="${l}">${l}</option>`).join('');
  el('itemRarity').value = item ? (item.rarity || '') : '';
  el('itemLocation').value = item ? (isPlant ? (item.locate || '') : (item.location || '')) : '';

  const checks = isPlant ? ['gigantic', 'celestial', 'done', 'colossal'] : ['gold', 'albino', 'rainbow'];
  el('checkboxGroup').innerHTML = checks.map(k => `
    <label><input type="checkbox" id="chk_${k}" ${item && item[k] ? 'checked' : ''} /> ${k[0].toUpperCase() + k.slice(1)}</label>`).join('');

  el('itemModal').classList.remove('hidden');
}

window.openEdit = encName => {
  const item = state.data[state.tab].find(x => x.name === decodeURIComponent(encName));
  if (item) openModal(item);
};

window.deleteItem = async encName => {
  const name = decodeURIComponent(encName);
  if (!confirm(`Hapus "${name}"?`)) return;
  state.data[state.tab] = state.data[state.tab].filter(x => x.name !== name);
  state.data[state.tab].forEach((x, i) => x.no = i + 1);
  TrackerAPI.saveLocal(state.data);
  render();
  await TrackerAPI.sendAction({ action: 'delete', type: state.tab, name });
  showToast(`${name} dihapus`);
};

el('itemForm').addEventListener('submit', async e => {
  e.preventDefault();
  const isPlant = state.tab === 'plant';
  const orig = el('editOriginalName').value.trim();
  const name = el('itemName').value.trim();

  const list = state.data[state.tab];
  if (!orig && list.some(x => x.name.toLowerCase() === name.toLowerCase())) {
    showToast(`${name} sudah ada (skip duplikat)!`);
    return;
  }

  const payload = isPlant
    ? {
        name,
        rarity: el('itemRarity').value,
        locate: el('itemLocation').value,
        gigantic: el('chk_gigantic').checked,
        celestial: el('chk_celestial').checked,
        done: el('chk_done').checked,
        colossal: el('chk_colossal').checked
      }
    : {
        name,
        location: el('itemLocation').value,
        rarity: el('itemRarity').value,
        size: el('itemSize').value.trim(),
        gold: el('chk_gold').checked,
        albino: el('chk_albino').checked,
        rainbow: el('chk_rainbow').checked
      };

  const imgKey = `${state.tab}:${name}`;
  if (pendingImageData === '') {
    delete state.images[imgKey];
    localStorage.setItem(APP_CONFIG.STORAGE_KEYS.IMAGES, JSON.stringify(state.images));
  } else if (pendingImageData) {
    state.images[imgKey] = pendingImageData;
    localStorage.setItem(APP_CONFIG.STORAGE_KEYS.IMAGES, JSON.stringify(state.images));
  }

  if (orig) {
    const idx = list.findIndex(x => x.name === orig);
    if (idx !== -1) list[idx] = { ...list[idx], ...payload };
  } else {
    list.push({ no: list.length + 1, ...payload });
  }

  list.sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
  list.forEach((x, i) => x.no = i + 1);

  TrackerAPI.saveLocal(state.data);
  el('itemModal').classList.add('hidden');
  populateFilters();
  render();

  const res = await TrackerAPI.sendAction({
    action: orig ? 'update' : 'add',
    type: state.tab,
    item: orig ? { ...payload, originalName: orig } : payload
  });
  showToast(res.status === 'local' ? 'Tersimpan lokal' : (res.message || 'Tersinkron ke Sheets'));
});

async function syncSheets() {
  try {
    const res = await TrackerAPI.fetchAll();
    state.data = res.data;
    const badge = el('syncStatus');
    badge.textContent = res.source === 'sheets' ? 'Tersinkron Sheets' : 'Lokal';
    badge.classList.toggle('online', res.source === 'sheets');
    populateFilters();
    render();
    if (res.source === 'sheets') showToast('Data berhasil disinkronkan dari Sheets!');
  } catch (err) {
    showToast('Gagal sinkron: ' + err.message);
  }
}

function openQrModal() {
  const sheetUrl = APP_CONFIG.SHEET_URL || TrackerAPI.getUrl();
  if (!sheetUrl) {
    showToast('URL spreadsheet belum diatur di config.js');
    return;
  }
  const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=12&data=${encodeURIComponent(sheetUrl)}`;
  el('qrImage').src = qrApiUrl;
  el('qrUrlText').textContent = sheetUrl;
  el('btnDownloadQr').href = qrApiUrl;
  el('qrModal').classList.remove('hidden');
}

function switchTab(tabName) {
  state.tab = tabName;
  document.querySelectorAll('.tab').forEach(b => b.classList.toggle('active', b.dataset.tab === tabName));
  populateFilters();
  render();
}

/* ==================== EVENT LISTENERS ==================== */
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => switchPage(btn.dataset.page));
});
el('goPlantBtn').addEventListener('click', () => { switchTab('plant'); switchPage('tracker'); });
el('goFishBtn').addEventListener('click', () => { switchTab('fish'); switchPage('tracker'); });

const coverDz = el('gameCoverDropzone');
const coverInput = el('gameCoverInput');
coverDz.addEventListener('click', () => coverInput.click());
coverInput.addEventListener('change', e => handleGameCoverFile(e.target.files[0]));
['dragenter', 'dragover'].forEach(evt => coverDz.addEventListener(evt, e => e.preventDefault()));
coverDz.addEventListener('drop', e => { e.preventDefault(); handleGameCoverFile(e.dataTransfer.files[0]); });

el('btnTheme')?.addEventListener('click', () => {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  applyTheme();
  render();
});

el('targetTotalInput').addEventListener('input', e => {
  state.totalTargets[state.tab] = e.target.value;
  localStorage.setItem(APP_CONFIG.STORAGE_KEYS.TOTAL_TARGETS, JSON.stringify(state.totalTargets));
  renderProgress();
  renderAboutProgress();
});

el('btnManageOptions').addEventListener('click', () => {
  renderOptionsModal();
  el('optionsModal').classList.remove('hidden');
});
el('btnQuickAddRarity').addEventListener('click', () => {
  renderOptionsModal();
  el('optionsModal').classList.remove('hidden');
});
el('closeOptions').addEventListener('click', () => el('optionsModal').classList.add('hidden'));

el('btnSaveNewRarity').addEventListener('click', () => {
  const added = addCustomRarity(el('newRarityName').value, el('newRarityColor').value, el('newRarityBg').value);
  if (!added) return;
  el('newRarityName').value = '';
  refreshOptionDropdowns();
  renderOptionsModal();
  render();
  showToast(`Rarity "${added}" ditambahkan!`);
});

el('btnSaveNewLocation').addEventListener('click', () => {
  const added = addCustomLocation(el('newLocationName').value);
  if (!added) return;
  el('newLocationName').value = '';
  refreshOptionDropdowns();
  renderOptionsModal();
  render();
  showToast(`Lokasi "${added}" ditambahkan & otomatis masuk sort!`);
});

el('btnAddLocation').addEventListener('click', () => {
  const input = prompt(`Tambah lokasi baru untuk ${state.tab === 'plant' ? 'Plant' : 'Fish'}:`);
  const added = addCustomLocation(input);
  if (!added) return;
  refreshOptionDropdowns();
  el('itemLocation').value = added;
  render();
  showToast(`Lokasi "${added}" ditambahkan & otomatis masuk sort`);
});

el('btnQr')?.addEventListener('click', openQrModal);
el('closeQr')?.addEventListener('click', () => el('qrModal').classList.add('hidden'));
el('btnCopySheetUrl')?.addEventListener('click', async () => {
  const sheetUrl = APP_CONFIG.SHEET_URL || TrackerAPI.getUrl();
  try {
    await navigator.clipboard.writeText(sheetUrl);
    showToast('Link spreadsheet disalin!');
  } catch {
    showToast('Gagal menyalin link');
  }
});

document.querySelectorAll('.tab').forEach(btn => {
  btn.addEventListener('click', () => switchTab(btn.dataset.tab));
});

el('searchInput').addEventListener('input', render);
el('filterRarity').addEventListener('change', render);
el('filterLocation').addEventListener('change', render);
el('sortBy').addEventListener('change', e => { state.sort = e.target.value; render(); });
el('viewCard').addEventListener('click', () => { state.view = 'card'; el('viewCard').classList.add('active'); el('viewTable').classList.remove('active'); render(); });
el('viewTable').addEventListener('click', () => { state.view = 'table'; el('viewTable').classList.add('active'); el('viewCard').classList.remove('active'); render(); });
el('btnAdd').addEventListener('click', () => openModal());
el('closeModal').addEventListener('click', () => el('itemModal').classList.add('hidden'));
el('btnCancel').addEventListener('click', () => el('itemModal').classList.add('hidden'));
el('btnSync').addEventListener('click', syncSheets);

const dropzone = el('imageDropzone');
const fileInput = el('itemImageFile');
dropzone.addEventListener('click', e => {
  if (e.target.id === 'btnRemoveImage') return;
  fileInput.click();
});
fileInput.addEventListener('change', e => handleImageFile(e.target.files[0]));
['dragenter', 'dragover'].forEach(evt =>
  dropzone.addEventListener(evt, e => {
    e.preventDefault();
    dropzone.classList.add('dragover');
  })
);
['dragleave', 'drop'].forEach(evt =>
  dropzone.addEventListener(evt, e => {
    e.preventDefault();
    dropzone.classList.remove('dragover');
  })
);
dropzone.addEventListener('drop', e => handleImageFile(e.dataTransfer.files[0]));
el('btnRemoveImage').addEventListener('click', e => {
  e.stopPropagation();
  pendingImageData = '';
  fileInput.value = '';
  setPreviewImage('');
});

el('btnSettings').addEventListener('click', () => { el('apiUrlInput').value = TrackerAPI.getUrl(); el('settingsModal').classList.remove('hidden'); });
el('closeSettings').addEventListener('click', () => el('settingsModal').classList.add('hidden'));
el('btnClearApi').addEventListener('click', () => { TrackerAPI.setUrl(''); el('apiUrlInput').value = ''; syncSheets(); });
el('btnSaveApi').addEventListener('click', () => { TrackerAPI.setUrl(el('apiUrlInput').value); el('settingsModal').classList.add('hidden'); syncSheets(); });

applyTheme();
renderGameCover();
populateFilters();
render();
switchPage('home');
if (TrackerAPI.getUrl()) syncSheets();

let pendingImageData = null;

const el = id => document.getElementById(id);

function showToast(msg) {
  const t = el('toast');
  t.textContent = msg;
  t.classList.remove('hidden');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(() => t.classList.add('hidden'), 2600);
}

function applyTheme() {
  const isDark = state.theme === 'dark';
  document.body.classList.toggle('dark-mode', isDark);
  if (el('btnTheme')) {
    el('btnTheme').textContent = isDark ? '☀️ Light Mode' : '🌙 Dark Mode';
  }
  localStorage.setItem(APP_CONFIG.STORAGE_KEYS.THEME, state.theme);
}

function getLocationsForTab(tab = state.tab) {
  const base = tab === 'fish' ? APP_CONFIG.FISH_LOCATIONS : APP_CONFIG.PLANT_LOCATIONS;
  const extra = state.customLocations[tab] || [];
  const merged = [...new Set([...base, ...extra, ...state.data[tab].map(x => (tab === 'fish' ? x.location : x.locate)).filter(Boolean)])];
  return merged.sort((a, b) => a.toLowerCase().localeCompare(b.toLowerCase()));
}

function addCustomLocation(name) {
  const clean = String(name || '').trim();
  if (!clean) return '';
  const all = getLocationsForTab(state.tab);
  const existing = all.find(x => x.toLowerCase() === clean.toLowerCase());
  if (existing) return existing;

  state.customLocations[state.tab] = [...(state.customLocations[state.tab] || []), clean];
  localStorage.setItem(APP_CONFIG.STORAGE_KEYS.CUSTOM_LOCATIONS, JSON.stringify(state.customLocations));
  return clean;
}

function getRarityStyle(name, type) {
  const list = type === 'fish' ? APP_CONFIG.FISH_RARITIES : APP_CONFIG.PLANT_RARITIES;
  return list.find(r => r.name.toLowerCase() === String(name || '').toLowerCase()) || { color: '#4A4A48', bg: '#ECECEB' };
}

function makePlaceholderSvg(item, type) {
  const symbol = type === 'fish' ? '🐟' : '🌿';
  const initials = (item.name || '?').slice(0, 2).toUpperCase();
  const isDark = state.theme === 'dark';
  const bg = isDark ? '#172554' : '#e0f2fe';
  const fg = isDark ? '#bfdbfe' : '#0c4a6e';
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="240" height="120">
      <rect width="240" height="120" fill="${bg}" />
      <text x="120" y="54" text-anchor="middle" font-size="38">${symbol}</text>
      <text x="120" y="92" text-anchor="middle" font-family="Inter,sans-serif" font-weight="700" font-size="14" fill="${fg}">${initials} • ${item.rarity || 'Normal'}</text>
    </svg>`;
  return 'data:image/svg+xml;utf8,' + encodeURIComponent(svg);
}

function setPreviewImage(src) {
  if (src) {
    el('previewImg').src = src;
    el('dropzonePreview').classList.remove('hidden');
    el('dropzonePlaceholder').classList.add('hidden');
  } else {
    el('previewImg').src = '';
    el('dropzonePreview').classList.add('hidden');
    el('dropzonePlaceholder').classList.remove('hidden');
  }
}

function handleImageFile(file) {
  if (!file || !file.type.startsWith('image/')) {
    showToast('File harus berupa gambar!');
    return;
  }
  const reader = new FileReader();
  reader.onload = ev => {
    const img = new Image();
    img.onload = () => {
      const max = 320;
      let { width, height } = img;
      if (width > max || height > max) {
        if (width > height) { height = Math.round(height * max / width); width = max; }
        else { width = Math.round(width * max / height); height = max; }
      }
      const canvas = document.createElement('canvas');
      canvas.width = width;
      canvas.height = height;
      canvas.getContext('2d').drawImage(img, 0, 0, width, height);
      pendingImageData = canvas.toDataURL('image/webp', 0.8);
      setPreviewImage(pendingImageData);
    };
    img.src = ev.target.result;
  };
  reader.readAsDataURL(file);
}

function populateFilters() {
  const rarities = state.tab === 'fish' ? APP_CONFIG.FISH_RARITIES : APP_CONFIG.PLANT_RARITIES;
  const locs = getLocationsForTab(state.tab);
  const prevR = el('filterRarity').value;
  const prevL = el('filterLocation').value;

  el('filterRarity').innerHTML = '<option value="">Semua Rarity</option>' + rarities.map(r => `<option value="${r.name}">${r.name}</option>`).join('');
  el('filterLocation').innerHTML = '<option value="">Semua Lokasi</option>' + locs.map(l => `<option value="${l}">${l}</option>`).join('');

  if (rarities.some(r => r.name === prevR)) el('filterRarity').value = prevR;
  if (locs.includes(prevL)) el('filterLocation').value = prevL;
}

function renderProgress() {
  const list = state.data[state.tab];
  const isPlant = state.tab === 'plant';
  const doneCount = isPlant
    ? list.filter(x => x.done).length
    : list.filter(x => x.gold || x.albino || x.rainbow).length;

  const rawTarget = Number(state.totalTargets[state.tab]);
  const hasTarget = Number.isFinite(rawTarget) && rawTarget > 0;
  const pct = hasTarget ? (doneCount / rawTarget) * 100 : 0;
  const pctText = hasTarget ? `${pct.toFixed(1)}%` : '0.0%';
  const barWidth = hasTarget ? Math.max(0, Math.min(100, pct)) : 0;

  el('targetTotalLabel').textContent = isPlant
    ? 'Jumlah keseluruhan tanaman (target manual):'
    : 'Jumlah keseluruhan ikan (target manual):';
  el('targetTotalInput').value = state.totalTargets[state.tab] ?? '';
  el('progressFormulaText').textContent = hasTarget
    ? `(${doneCount} done / ${rawTarget}) × 100%`
    : `Isi jumlah keseluruhan ${isPlant ? 'tanaman' : 'ikan'} (done saat ini: ${doneCount})`;
  el('progressPercent').textContent = pctText;
  el('progressBarFill').style.width = `${barWidth}%`;
}

function renderSummary() {
  const list = state.data[state.tab];
  const box = el('summaryCards');
  if (state.tab === 'plant') {
    const g = list.filter(x => x.gigantic).length;
    const c = list.filter(x => x.celestial).length;
    const d = list.filter(x => x.done).length;
    const col = list.filter(x => x.colossal).length;
    box.innerHTML = `
      <div class="summary-card"><small>Total Plant</small><strong>${list.length}</strong></div>
      <div class="summary-card"><small>Gigantic</small><strong>${g}</strong></div>
      <div class="summary-card"><small>Celestial</small><strong>${c}</strong></div>
      <div class="summary-card"><small>Done</small><strong>${d}</strong></div>
      <div class="summary-card"><small>Colossal</small><strong>${col}</strong></div>`;
  } else {
    const gold = list.filter(x => x.gold).length;
    const alb = list.filter(x => x.albino).length;
    const rbw = list.filter(x => x.rainbow).length;
    box.innerHTML = `
      <div class="summary-card"><small>Total Fish</small><strong>${list.length}</strong></div>
      <div class="summary-card"><small>Gold</small><strong>${gold}</strong></div>
      <div class="summary-card"><small>Albino</small><strong>${alb}</strong></div>
      <div class="summary-card"><small>Rainbow</small><strong>${rbw}</strong></div>`;
  }
}

function getFilteredAndSortedItems() {
  const q = el('searchInput').value.trim().toLowerCase();
  const r = el('filterRarity').value;
  const l = el('filterLocation').value;
  const isFish = state.tab === 'fish';

  const filtered = state.data[state.tab].filter(item => {
    if (q && !item.name.toLowerCase().includes(q)) return false;
    if (r && item.rarity !== r) return false;
    const loc = isFish ? item.location : item.locate;
    if (l && loc !== l) return false;
    return true;
  });

  const cmpText = (a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' });

  return [...filtered].sort((a, b) => {
    const locA = (isFish ? a.location : a.locate) || '';
    const locB = (isFish ? b.location : b.locate) || '';
    switch (state.sort) {
      case 'name-desc': return cmpText(b.name, a.name);
      case 'location-asc': return cmpText(locA, locB) || cmpText(a.name, b.name);
      case 'location-desc': return cmpText(locB, locA) || cmpText(a.name, b.name);
      case 'rarity-asc': return cmpText(a.rarity || '', b.rarity || '') || cmpText(a.name, b.name);
      case 'no-asc': return (Number(a.no) || 0) - (Number(b.no) || 0);
      default: return cmpText(a.name, b.name);
    }
  });
}

function render() {
  el('countPlant').textContent = state.data.plant.length;
  el('countFish').textContent = state.data.fish.length;
  renderProgress();
  renderSummary();

  const items = getFilteredAndSortedItems();
  const container = el('itemsContainer');

  if (state.view === 'card') {
    container.className = 'cards-grid';
    container.innerHTML = items.map(item => {
      const st = getRarityStyle(item.rarity, state.tab);
      const imgUrl = state.images[`${state.tab}:${item.name}`] || makePlaceholderSvg(item, state.tab);
      const loc = state.tab === 'fish' ? item.location : item.locate;
      const checks = state.tab === 'plant'
        ? ['gigantic', 'celestial', 'done', 'colossal']
        : ['gold', 'albino', 'rainbow'];

      return `
        <article class="item-card">
          <div class="card-img"><img src="${imgUrl}" alt="${item.name}" /></div>
          <div class="card-body">
            <h3 class="card-title">#${item.no} ${item.name}</h3>
            <div class="meta-row">
              <span class="rarity-pill" style="color:${st.color};background:${st.bg}">${item.rarity || '-'}</span>
              <span>${loc || '-'}</span>
            </div>
            <div class="checks-list">
              ${checks.map(k => `
                <label class="check-chip">
                  <input type="checkbox" ${item[k] ? 'checked' : ''} onchange="toggleCheck('${encodeURIComponent(item.name)}','${k}',this.checked)" />
                  ${k[0].toUpperCase() + k.slice(1)}
                </label>`).join('')}
            </div>
            <div class="card-actions">
              <button onclick="openEdit('${encodeURIComponent(item.name)}')">Edit</button>
              <button onclick="deleteItem('${encodeURIComponent(item.name)}')">Hapus</button>
            </div>
          </div>
        </article>`;
    }).join('');
  } else {
    container.className = 'table-wrap';
    const isPlant = state.tab === 'plant';
    container.innerHTML = `
      <table>
        <thead>
          <tr>
            <th>No</th><th>Nama</th><th>${isPlant ? 'Rarity' : 'Location'}</th><th>${isPlant ? 'Locate' : 'Rarity'}</th>
            ${isPlant ? '<th>Gigantic</th><th>Celestial</th><th>Done</th><th>Colossal</th>' : '<th>Size</th><th>Gold</th><th>Albino</th><th class="rainbow-header">Rainbow</th>'}
            <th>Aksi</th>
          </tr>
        </thead>
        <tbody>
          ${items.map(item => {
            const st = getRarityStyle(item.rarity, state.tab);
            const rarityCell = `<span class="rarity-pill" style="color:${st.color};background:${st.bg}">${item.rarity || '-'}</span>`;
            return `
              <tr>
                <td>${item.no}</td>
                <td><b>${item.name}</b></td>
                <td>${isPlant ? rarityCell : (item.location || '-')}</td>
                <td>${isPlant ? (item.locate || '-') : rarityCell}</td>
                ${isPlant
                  ? ['gigantic', 'celestial', 'done', 'colossal'].map(k => `<td><input type="checkbox" ${item[k] ? 'checked' : ''} onchange="toggleCheck('${encodeURIComponent(item.name)}','${k}',this.checked)"></td>`).join('')
                  : `<td>${item.size || '-'}</td>` + ['gold', 'albino', 'rainbow'].map(k => `<td><input type="checkbox" ${item[k] ? 'checked' : ''} onchange="toggleCheck('${encodeURIComponent(item.name)}','${k}',this.checked)"></td>`).join('')}
                <td><button onclick="openEdit('${encodeURIComponent(item.name)}')">Edit</button></td>
              </tr>`;
          }).join('')}
        </tbody>
      </table>`;
  }
}

window.toggleCheck = async (encName, field, checked) => {
  const name = decodeURIComponent(encName);
  const item = state.data[state.tab].find(x => x.name === name);
  if (!item) return;
  item[field] = checked;
  TrackerAPI.saveLocal(state.data);
  render();
  try {
    await TrackerAPI.sendAction({ action: 'update', type: state.tab, item: { ...item, originalName: item.name } });
    showToast(`${name} diperbarui`);
  } catch (e) {
    showToast('Tersimpan lokal (gagal sinkron)');
  }
};

function openModal(item = null) {
  const isPlant = state.tab === 'plant';
  el('modalTitle').textContent = item ? `Edit ${item.name}` : `Tambah ${isPlant ? 'Plant' : 'Fish'}`;
  el('editOriginalName').value = item ? item.name : '';
  el('itemName').value = item ? item.name : '';
  el('labelLocation').textContent = isPlant ? 'Locate' : 'Location';
  el('fishSizeGroup').classList.toggle('hidden', isPlant);
  el('itemSize').value = item && !isPlant ? (item.size || '') : '';

  pendingImageData = null;
  el('itemImageFile').value = '';
  const existingImg = item ? (state.images[`${state.tab}:${item.name}`] || '') : '';
  setPreviewImage(existingImg);

  const rarities = isPlant ? APP_CONFIG.PLANT_RARITIES : APP_CONFIG.FISH_RARITIES;
  const locs = getLocationsForTab(state.tab);
  el('itemRarity').innerHTML = '<option value="">(kosong)</option>' + rarities.map(r => `<option value="${r.name}">${r.name}</option>`).join('');
  el('itemLocation').innerHTML = '<option value="">(kosong)</option>' + locs.map(l => `<option value="${l}">${l}</option>`).join('');
  el('itemRarity').value = item ? (item.rarity || '') : '';
  el('itemLocation').value = item ? (isPlant ? (item.locate || '') : (item.location || '')) : '';

  const checks = isPlant ? ['gigantic', 'celestial', 'done', 'colossal'] : ['gold', 'albino', 'rainbow'];
  el('checkboxGroup').innerHTML = checks.map(k => `
    <label><input type="checkbox" id="chk_${k}" ${item && item[k] ? 'checked' : ''} /> ${k[0].toUpperCase() + k.slice(1)}</label>`).join('');

  el('itemModal').classList.remove('hidden');
}

window.openEdit = encName => {
  const item = state.data[state.tab].find(x => x.name === decodeURIComponent(encName));
  if (item) openModal(item);
};

window.deleteItem = async encName => {
  const name = decodeURIComponent(encName);
  if (!confirm(`Hapus "${name}"?`)) return;
  state.data[state.tab] = state.data[state.tab].filter(x => x.name !== name);
  state.data[state.tab].forEach((x, i) => x.no = i + 1);
  TrackerAPI.saveLocal(state.data);
  render();
  await TrackerAPI.sendAction({ action: 'delete', type: state.tab, name });
  showToast(`${name} dihapus`);
};

el('itemForm').addEventListener('submit', async e => {
  e.preventDefault();
  const isPlant = state.tab === 'plant';
  const orig = el('editOriginalName').value.trim();
  const name = el('itemName').value.trim();

  const list = state.data[state.tab];
  if (!orig && list.some(x => x.name.toLowerCase() === name.toLowerCase())) {
    showToast(`${name} sudah ada (skip duplikat)!`);
    return;
  }

  const payload = isPlant
    ? {
        name,
        rarity: el('itemRarity').value,
        locate: el('itemLocation').value,
        gigantic: el('chk_gigantic').checked,
        celestial: el('chk_celestial').checked,
        done: el('chk_done').checked,
        colossal: el('chk_colossal').checked
      }
    : {
        name,
        location: el('itemLocation').value,
        rarity: el('itemRarity').value,
        size: el('itemSize').value.trim(),
        gold: el('chk_gold').checked,
        albino: el('chk_albino').checked,
        rainbow: el('chk_rainbow').checked
      };

  const imgKey = `${state.tab}:${name}`;
  if (pendingImageData === '') {
    delete state.images[imgKey];
    localStorage.setItem(APP_CONFIG.STORAGE_KEYS.IMAGES, JSON.stringify(state.images));
  } else if (pendingImageData) {
    state.images[imgKey] = pendingImageData;
    localStorage.setItem(APP_CONFIG.STORAGE_KEYS.IMAGES, JSON.stringify(state.images));
  }

  if (orig) {
    const idx = list.findIndex(x => x.name === orig);
    if (idx !== -1) list[idx] = { ...list[idx], ...payload };
  } else {
    list.push({ no: list.length + 1, ...payload });
  }

  list.sort((a, b) => a.name.toLowerCase().localeCompare(b.name.toLowerCase()));
  list.forEach((x, i) => x.no = i + 1);

  TrackerAPI.saveLocal(state.data);
  el('itemModal').classList.add('hidden');
  populateFilters();
  render();

  const res = await TrackerAPI.sendAction({
    action: orig ? 'update' : 'add',
    type: state.tab,
    item: orig ? { ...payload, originalName: orig } : payload
  });
  showToast(res.status === 'local' ? 'Tersimpan lokal' : (res.message || 'Tersinkron ke Sheets'));
});

async function syncSheets() {
  try {
    const res = await TrackerAPI.fetchAll();
    state.data = res.data;
    const badge = el('syncStatus');
    badge.textContent = res.source === 'sheets' ? 'Tersinkron Sheets' : 'Lokal';
    badge.classList.toggle('online', res.source === 'sheets');
    populateFilters();
    render();
    if (res.source === 'sheets') showToast('Data berhasil disinkronkan dari Sheets!');
  } catch (err) {
    showToast('Gagal sinkron: ' + err.message);
  }
}

function openQrModal() {
  const sheetUrl = APP_CONFIG.SHEET_URL || TrackerAPI.getUrl();
  if (!sheetUrl) {
    showToast('URL spreadsheet belum diatur di config.js');
    return;
  }
  const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&margin=12&data=${encodeURIComponent(sheetUrl)}`;
  el('qrImage').src = qrApiUrl;
  el('qrUrlText').textContent = sheetUrl;
  el('btnDownloadQr').href = qrApiUrl;
  el('qrModal').classList.remove('hidden');
}

el('btnTheme')?.addEventListener('click', () => {
  state.theme = state.theme === 'dark' ? 'light' : 'dark';
  applyTheme();
  render();
});

el('targetTotalInput').addEventListener('input', e => {
  state.totalTargets[state.tab] = e.target.value;
  localStorage.setItem(APP_CONFIG.STORAGE_KEYS.TOTAL_TARGETS, JSON.stringify(state.totalTargets));
  renderProgress();
});

el('btnAddLocation').addEventListener('click', () => {
  const input = prompt(`Tambah lokasi baru untuk ${state.tab === 'plant' ? 'Plant' : 'Fish'}:`);
  const added = addCustomLocation(input);
  if (!added) return;
  populateFilters();
  const locs = getLocationsForTab(state.tab);
  el('itemLocation').innerHTML = '<option value="">(kosong)</option>' + locs.map(l => `<option value="${l}">${l}</option>`).join('');
  el('itemLocation').value = added;
  render();
  showToast(`Lokasi "${added}" ditambahkan & otomatis masuk sort`);
});

el('btnQr')?.addEventListener('click', openQrModal);
el('closeQr')?.addEventListener('click', () => el('qrModal').classList.add('hidden'));
el('btnCopySheetUrl')?.addEventListener('click', async () => {
  const sheetUrl = APP_CONFIG.SHEET_URL || TrackerAPI.getUrl();
  try {
    await navigator.clipboard.writeText(sheetUrl);
    showToast('Link spreadsheet disalin!');
  } catch {
    showToast('Gagal menyalin link');
  }
});

document.querySelectorAll('.tab').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    state.tab = btn.dataset.tab;
    populateFilters();
    render();
  });
});

el('searchInput').addEventListener('input', render);
el('filterRarity').addEventListener('change', render);
el('filterLocation').addEventListener('change', render);
el('sortBy').addEventListener('change', e => { state.sort = e.target.value; render(); });
el('viewCard').addEventListener('click', () => { state.view = 'card'; el('viewCard').classList.add('active'); el('viewTable').classList.remove('active'); render(); });
el('viewTable').addEventListener('click', () => { state.view = 'table'; el('viewTable').classList.add('active'); el('viewCard').classList.remove('active'); render(); });
el('btnAdd').addEventListener('click', () => openModal());
el('closeModal').addEventListener('click', () => el('itemModal').classList.add('hidden'));
el('btnCancel').addEventListener('click', () => el('itemModal').classList.add('hidden'));
el('btnSync').addEventListener('click', syncSheets);

const dropzone = el('imageDropzone');
const fileInput = el('itemImageFile');
dropzone.addEventListener('click', e => {
  if (e.target.id === 'btnRemoveImage') return;
  fileInput.click();
});
fileInput.addEventListener('change', e => handleImageFile(e.target.files[0]));
['dragenter', 'dragover'].forEach(evt =>
  dropzone.addEventListener(evt, e => {
    e.preventDefault();
    dropzone.classList.add('dragover');
  })
);
['dragleave', 'drop'].forEach(evt =>
  dropzone.addEventListener(evt, e => {
    e.preventDefault();
    dropzone.classList.remove('dragover');
  })
);
dropzone.addEventListener('drop', e => handleImageFile(e.dataTransfer.files[0]));
el('btnRemoveImage').addEventListener('click', e => {
  e.stopPropagation();
  pendingImageData = '';
  fileInput.value = '';
  setPreviewImage('');
});

el('btnSettings').addEventListener('click', () => { el('apiUrlInput').value = TrackerAPI.getUrl(); el('settingsModal').classList.remove('hidden'); });
el('closeSettings').addEventListener('click', () => el('settingsModal').classList.add('hidden'));
el('btnClearApi').addEventListener('click', () => { TrackerAPI.setUrl(''); el('apiUrlInput').value = ''; syncSheets(); });
el('btnSaveApi').addEventListener('click', () => { TrackerAPI.setUrl(el('apiUrlInput').value); el('settingsModal').classList.add('hidden'); syncSheets(); });

applyTheme();
populateFilters();
render();
if (TrackerAPI.getUrl()) syncSheets();
