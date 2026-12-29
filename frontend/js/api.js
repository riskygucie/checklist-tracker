window.TrackerAPI = {
  getUrl() {
    return localStorage.getItem(APP_CONFIG.STORAGE_KEYS.API_URL) || '';
  },

  setUrl(url) {
    if (url) localStorage.setItem(APP_CONFIG.STORAGE_KEYS.API_URL, url.trim());
    else localStorage.removeItem(APP_CONFIG.STORAGE_KEYS.API_URL);
  },

  loadLocal() {
    try {
      const raw = localStorage.getItem(APP_CONFIG.STORAGE_KEYS.DATA);
      return raw ? JSON.parse(raw) : structuredClone(APP_CONFIG.DEFAULT_DATA);
    } catch {
      return structuredClone(APP_CONFIG.DEFAULT_DATA);
    }
  },

  saveLocal(data) {
    localStorage.setItem(APP_CONFIG.STORAGE_KEYS.DATA, JSON.stringify(data));
  },

  async fetchAll() {
    const url = this.getUrl();
    if (!url) return { ok: false, source: 'local', data: this.loadLocal() };

    const res = await fetch(url);
    const json = await res.json();
    if (json.status === 'ok') {
      const data = { plant: json.plant || [], fish: json.fish || [] };
      this.saveLocal(data);
      return { ok: true, source: 'sheets', data };
    }
    throw new Error(json.message || 'Gagal membaca data Sheets');
  },

  async sendAction(payload) {
    const url = this.getUrl();
    if (!url) return { status: 'local' };

    const res = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload)
    });
    return res.json();
  }
};
