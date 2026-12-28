window.SkifApi = (() => {
  const cfg = window.SKIF_CONFIG || {};
  const baseUrl = String(cfg.API_BASE_URL || '').trim().replace(/\/$/, '');
  const isLive = Boolean(baseUrl && /^https?:\/\//i.test(baseUrl));

  function getInitData() {
    try { return window.Telegram?.WebApp?.initData || ''; } catch { return ''; }
  }

  async function request(path, options = {}) {
    if (!isLive) {
      throw new Error('DEMO_MODE');
    }
    const headers = {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    };
    const initData = getInitData();
    if (initData) headers['X-Telegram-Init-Data'] = initData;

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), options.timeout || 15000);
    try {
      const res = await fetch(`${baseUrl}${path}`, {
        ...options,
        headers,
        signal: controller.signal,
      });
      const json = await res.json().catch(() => ({ ok: false, error: `HTTP ${res.status}` }));
      if (!res.ok) {
        const err = new Error(json.error || `HTTP ${res.status}`);
        err.status = res.status;
        err.code = json.code;
        throw err;
      }
      return json;
    } finally {
      clearTimeout(timer);
    }
  }

  return {
    isLive,
    baseUrl,
    get: (p) => request(p, { method: 'GET' }),
    post: (p, b) => request(p, { method: 'POST', body: JSON.stringify(b || {}) }),
    put: (p, b) => request(p, { method: 'PUT', body: JSON.stringify(b || {}) }),
    patch: (p, b) => request(p, { method: 'PATCH', body: JSON.stringify(b || {}) }),
    del: (p) => request(p, { method: 'DELETE' }),
    async compressImage(file, maxDim = 960, quality = 0.78) {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onerror = () => reject(new Error('Read error'));
        reader.onload = () => {
          const img = new Image();
          img.onerror = () => reject(new Error('Invalid image'));
          img.onload = () => {
            let { width, height } = img;
            if (width > maxDim || height > maxDim) {
              if (width > height) { height = Math.round((height * maxDim) / width); width = maxDim; }
              else { width = Math.round((width * maxDim) / height); height = maxDim; }
            }
            const canvas = document.createElement('canvas');
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0, width, height);
            resolve(canvas.toDataURL('image/jpeg', quality));
          };
          img.src = reader.result;
        };
        reader.readAsDataURL(file);
      });
    },
  };
})();
