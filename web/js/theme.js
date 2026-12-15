/* ====== ธีมสี + โลโก้ (เปลี่ยนสีได้ / ดึงสีจากโลโก้ได้) ====== */
const THEME_PRESETS = {
  cocoa:      { name: 'โกโก้คาราเมล', bg: '#FFF6E6', primary: '#5B3A29', accent: '#C98B4A', soft: '#F4CFC4', text: '#3B2417' },
  strawberry: { name: 'สตรอว์เบอร์รี', bg: '#FFF4F3', primary: '#8E2F4A', accent: '#E8758A', soft: '#FFD6DD', text: '#46202C' },
  matcha:     { name: 'มัทฉะ',         bg: '#F7F5E8', primary: '#3F5A3A', accent: '#A7B65A', soft: '#DDE6BF', text: '#26331F' },
  blueberry:  { name: 'บลูเบอร์รี',     bg: '#F4F5FC', primary: '#2F3A78', accent: '#7C8CE0', soft: '#D9DEFA', text: '#1C2248' },
  honey:      { name: 'น้ำผึ้ง',        bg: '#FFF9E3', primary: '#7A4B10', accent: '#E3A21A', soft: '#FFE3A1', text: '#3D2708' }
};

const Theme = {
  load() { return DB.get('theme', THEME_PRESETS.cocoa); },
  apply(t) {
    const r = document.documentElement.style;
    r.setProperty('--bg', t.bg); r.setProperty('--primary', t.primary); r.setProperty('--accent', t.accent);
    r.setProperty('--soft', t.soft); r.setProperty('--text', t.text);
    r.setProperty('--on-primary', Theme.lum(t.primary) > 0.5 ? '#2b1a10' : '#ffffff');
    r.setProperty('--on-accent', Theme.lum(t.accent) > 0.55 ? '#2b1a10' : '#ffffff');
    const m = document.querySelector('meta[name=theme-color]') || Object.assign(document.head.appendChild(document.createElement('meta')), { name: 'theme-color' });
    m.content = t.primary;
  },
  save(t) { DB.set('theme', t); Theme.apply(t); },
  hexToRgb(h) { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; },
  rgbToHex(r, g, b) { return '#' + [r, g, b].map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join(''); },
  lum(hex) { const [r, g, b] = Theme.hexToRgb(hex).map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * r + .7152 * g + .0722 * b; },
  rgbToHsl(r, g, b) {
    r /= 255; g /= 255; b /= 255; const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let h = 0, s = 0; const l = (mx + mn) / 2;
    if (mx !== mn) { const d = mx - mn; s = l > .5 ? d / (2 - mx - mn) : d / (mx + mn); h = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; h *= 60; }
    return [h, s, l];
  },
  hslToHex(h, s, l) {
    h = ((h % 360) + 360) % 360; const a = s * Math.min(l, 1 - l);
    const f = n => { const k = (n + h / 30) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); };
    return Theme.rgbToHex(f(0) * 255, f(8) * 255, f(4) * 255);
  },
  /* ดึงสีเด่นจากรูปโลโก้ แล้วสร้างชุดสีของเว็บ */
  fromImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        const c = document.createElement('canvas'); const S = 80; c.width = c.height = S;
        const x = c.getContext('2d'); x.drawImage(img, 0, 0, S, S);
        const data = x.getImageData(0, 0, S, S).data; const buckets = {};
        for (let i = 0; i < data.length; i += 4) {
          const [r, g, b, a] = [data[i], data[i + 1], data[i + 2], data[i + 3]]; if (a < 140) continue;
          const [, s, l] = Theme.rgbToHsl(r, g, b); if (l > .93 || l < .05) continue;
          const k = (r >> 5) + ',' + (g >> 5) + ',' + (b >> 5);
          const w = 1 + s * 1.5;
          const bk = buckets[k] || (buckets[k] = { n: 0, r: 0, g: 0, b: 0 });
          bk.n += w; bk.r += r; bk.g += g; bk.b += b;
        }
        const items = Object.entries(buckets).map(([k, b]) => {
          const [kr, kg, kb] = k.split(',').map(Number); return { n: b.n, rgb: [kr * 32 + 16, kg * 32 + 16, kb * 32 + 16] };
        }).sort((a, b) => b.n - a.n);
        if (!items.length) return reject(new Error('no color'));
        let [h, s, l] = Theme.rgbToHsl(...items[0].rgb);
        const primary = Theme.hslToHex(h, Math.min(1, Math.max(s, .25)), Math.min(l, .32));
        let acc = items.find(it => { const [h2, s2] = Theme.rgbToHsl(...it.rgb); const dh = Math.min(Math.abs(h2 - h), 360 - Math.abs(h2 - h)); return s2 > .25 && dh > 20; });
        let ah, as, al;
        if (acc) { [ah, as, al] = Theme.rgbToHsl(...acc.rgb); al = Math.min(.68, Math.max(.45, al)); as = Math.min(.85, Math.max(.4, as)); }
        else { ah = h + 25; as = .6; al = .55; }
        const t = {
          primary,
          accent: Theme.hslToHex(ah, as, al),
          bg: Theme.hslToHex(h, .6, .95),
          soft: Theme.hslToHex(ah, .6, .87),
          text: Theme.hslToHex(h, Math.min(.5, Math.max(s, .25)), .15)
        };
        resolve(t);
      };
      img.onerror = reject; img.src = src;
    });
  },
  logo() { return DB.get('logo', null); },
  logoHTML(cls = '') {
    const l = Theme.logo();
    return l ? `<img class="logo-img ${cls}" src="${l}" alt="${esc(SHOP.name)}">` : `<span class="logo-mark ${cls}">${logoMarkSVG()}</span>`;
  }
};

function setupThemePanel() {
  const panel = document.getElementById('themePanel'), fab = document.getElementById('themeFab');
  const keys = [['primary', 'สีหลัก'], ['accent', 'สีตกแต่ง'], ['soft', 'สีเสริม'], ['bg', 'พื้นหลัง'], ['text', 'ตัวอักษร']];
  const render = () => {
    const t = Theme.load();
    panel.innerHTML = `
      <div class="tp-head"><strong>ปรับสี &amp; โลโก้</strong><button class="icon-btn" data-act="theme-close" aria-label="ปิด">${ICON.x}</button></div>
      <p class="muted sm">เลือกชุดสีสำเร็จรูป หรืออัปโหลดโลโก้แล้วให้เว็บดึงสีจากโลโก้ให้อัตโนมัติ</p>
      <div class="tp-presets">${Object.entries(THEME_PRESETS).map(([k, p]) => `<button class="swatch" data-act="theme-preset" data-k="${k}" title="${p.name}"><i style="background:${p.primary}"></i><i style="background:${p.accent}"></i><i style="background:${p.soft}"></i><em>${p.name}</em></button>`).join('')}</div>
      <div class="tp-colors">${keys.map(([k, n]) => `<label><span>${n}</span><input type="color" data-theme-key="${k}" value="${t[k]}"></label>`).join('')}</div>
      <div class="tp-logo">
        <label class="btn btn-soft btn-sm" for="logoFile">${ICON.upload} อัปโหลดโลโก้</label>
        <input id="logoFile" type="file" accept="image/*" hidden>
        ${Theme.logo() ? `<button class="btn btn-ghost btn-sm" data-act="theme-extract">ดึงสีจากโลโก้</button><button class="btn btn-ghost btn-sm" data-act="logo-remove">ลบโลโก้</button>` : ''}
      </div>
      <button class="btn btn-ghost btn-sm" data-act="theme-reset">รีเซ็ตเป็นค่าเริ่มต้น</button>`;
  };
  fab.addEventListener('click', () => { panel.hidden = !panel.hidden; if (!panel.hidden) render(); });
  panel.addEventListener('input', e => {
    const k = e.target.dataset.themeKey; if (!k) return;
    const t = { ...Theme.load(), [k]: e.target.value }; Theme.save(t);
  });
  panel.addEventListener('change', e => {
    if (e.target.id !== 'logoFile' || !e.target.files[0]) return;
    const f = e.target.files[0];
    const rd = new FileReader();
    rd.onload = () => {
      const img = new Image();
      img.onload = async () => {
        const c = document.createElement('canvas'); const sc = Math.min(1, 400 / Math.max(img.width, img.height));
        c.width = img.width * sc; c.height = img.height * sc; c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        const url = c.toDataURL('image/png'); DB.set('logo', url);
        try { const t = await Theme.fromImage(url); Theme.save(t); toast('อัปโหลดโลโก้และปรับสีตามโลโก้แล้ว'); } catch (er) { toast('อัปโหลดโลโก้แล้ว', 'ok'); }
        render(); renderHeader(); renderFooter();
      };
      img.src = rd.result;
    };
    rd.readAsDataURL(f);
  });
  panel._render = render;
}
