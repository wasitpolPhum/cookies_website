/* ====== Router + Event handling (Supabase async) ====== */
const GUARDED = ['cart', 'checkout', 'payment', 'upload', 'orders', 'order', 'profile'];
let slipData = null;
let slipBlob = null;
let lastHash = null;
let routeSeq = 0;
let vtOrigin = { hash: '#/products', pid: null, scrollY: 0 };
let pdOverlayState = { open: false, pid: null, list: [] };

function parseHash(h) {
  const raw = String(h || '').replace(/^#\/?/, '');
  const [pathPart, qs = ''] = raw.split('?');
  const parts = pathPart.split('/').filter(Boolean);
  return { raw, name: parts[0] || 'home', parts, q: Object.fromEntries(new URLSearchParams(qs)) };
}
function clearVTNames() {
  $$('[style*="view-transition-name"]').forEach(el => { el.style.viewTransitionName = ''; });
}
function tagCardVT(card) {
  clearVTNames();
  if (!card) return;
  const img = $('.p-art', card);
  const title = $('.p-name', card);
  const pr = $('.p-price', card);
  if (img) img.style.viewTransitionName = 'product-img';
  if (title) title.style.viewTransitionName = 'product-title';
  if (pr) pr.style.viewTransitionName = 'product-price';
}
function tagDetailVT(scope = document) {
  clearVTNames();
  const hero = $('.pd-ov-hero, .pd-hero', scope);
  if (!hero) return;
  const img = $('.pd-art', hero);
  const title = $('.pd-title', hero);
  const pr = $('.pd-price', hero);
  if (img) img.style.viewTransitionName = 'product-img';
  if (title) title.style.viewTransitionName = 'product-title';
  if (pr) pr.style.viewTransitionName = 'product-price';
}
function lockScrollStable(lock) {
  if (lock) {
    const sbw = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.paddingRight = sbw > 0 ? sbw + 'px' : '';
    document.body.classList.add('no-scroll');
  } else {
    document.body.classList.remove('no-scroll');
    document.body.style.paddingRight = '';
  }
}
function runViewTransition(domUpdate, afterDone) {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (typeof document.startViewTransition === 'function' && !reduce) {
    const vt = document.startViewTransition(() => { domUpdate(); });
    vt.finished.catch(() => {}).finally(() => {
      clearVTNames();
      document.documentElement.style.scrollBehavior = '';
      if (afterDone) afterDone();
    });
  } else {
    domUpdate();
    clearVTNames();
    document.documentElement.style.scrollBehavior = '';
    if (afterDone) afterDone();
  }
}
async function hydrateProductReviews(id) {
  const p = Store.product(id);
  if (!p) return;
  await Store.loadReviews(id);
  const activeHero = $('.pd-ov-hero') || $('.pd-hero');
  const box = $('#pdReviewsBox');
  if (box && activeHero?.dataset.pid === id) {
    box.innerHTML = renderProductReviewsHTML(p);
    const revs = Store.reviews(id);
    const avg = revs.length ? (revs.reduce((n, r) => n + r.rating, 0) / revs.length).toFixed(1) : null;
    const rt = $('#pdRating');
    if (rt && avg) rt.innerHTML = `${ICON.star} ${avg} (${revs.length} รีวิว)`;
  }
}
function visibleProductList() {
  const ids = $$('#app .grid-products .product[data-pid]').map(el => el.dataset.pid);
  const seen = new Set();
  const list = ids.filter(id => !seen.has(id) && seen.add(id)).map(id => Store.product(id)).filter(Boolean);
  return list.length ? list : Store.products().filter(p => p.active);
}
function openProductOverlay(id, triggerEl) {
  const p = Store.product(id);
  if (!p) return;
  const ov = $('#productOverlay');
  if (!ov) return openProductPage(id, triggerEl);

  const list = visibleProductList();
  const idx = Math.max(0, list.findIndex(x => x.id === id));
  const useList = list.some(x => x.id === id) ? list : [p, ...list];
  const useIdx = useList.findIndex(x => x.id === id);

  const srcCard = triggerEl?.closest('.product') || $(`#app .product[data-pid="${id}"]`);
  tagCardVT(srcCard);

  pdOverlayState = { open: true, pid: id, list: useList };

  runViewTransition(() => {
    lockScrollStable(true);
    ov.hidden = false;
    ov.innerHTML = renderProductOverlayHTML(p, useList, useIdx);
    tagDetailVT(ov);
  }, () => {
    const activePill = $('.pd-strip-item.on', ov);
    activePill?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
    hydrateProductReviews(id);
  });
}
function swapProductOverlay(targetId, dir = 1) {
  const ov = $('#productOverlay');
  if (!ov || !pdOverlayState.open) return;
  const list = pdOverlayState.list;
  const idx = list.findIndex(x => x.id === targetId);
  if (idx < 0) return;
  const p = list[idx];
  pdOverlayState.pid = p.id;
  ov.innerHTML = renderProductOverlayHTML(p, list, idx);
  const hero = $('.pd-ov-hero', ov);
  if (hero) hero.classList.add(dir >= 0 ? 'swap-next' : 'swap-prev');
  const activePill = $('.pd-strip-item.on', ov);
  activePill?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  hydrateProductReviews(p.id);
}
function closeProductOverlay(instant = false) {
  const ov = $('#productOverlay');
  if (!ov || !pdOverlayState.open) return;
  const pid = pdOverlayState.pid;
  pdOverlayState.open = false;

  if (instant) {
    ov.hidden = true;
    ov.innerHTML = '';
    lockScrollStable(false);
    clearVTNames();
    return;
  }

  tagDetailVT(ov);
  runViewTransition(() => {
    ov.hidden = true;
    ov.innerHTML = '';
    lockScrollStable(false);
    const card = $(`#app .product[data-pid="${pid}"]`);
    if (card) {
      const r = card.getBoundingClientRect();
      if (r.bottom > 0 && r.top < window.innerHeight) tagCardVT(card);
    }
  });
}
function openProductPage(id, triggerEl) {
  const p = Store.product(id);
  if (!p) return;
  const cur = parseHash(location.hash);
  if (cur.name !== 'product') {
    vtOrigin = { hash: location.hash || '#/products', pid: id, scrollY: window.scrollY };
  } else {
    vtOrigin.pid = id;
  }
  const srcCard = triggerEl?.closest('.product') || $(`.product[data-pid="${id}"]`);
  tagCardVT(srcCard);

  closeModal();
  closeProductOverlay(true);
  stopShowcase();
  Store.unsubscribeOrder();
  history.pushState(null, '', '#/product/' + id);
  lastHash = location.hash;
  Store.trackPage();

  runViewTransition(() => {
    document.documentElement.style.scrollBehavior = 'auto';
    window.scrollTo(0, 0);
    $('#app').classList.remove('fade');
    $('#app').innerHTML = Pages.product([id]);
    renderHeader();
    initEffects(true);
    tagDetailVT();
  }, () => hydrateProductReviews(id));
}
function backFromProduct(pid, useHistoryHash = null) {
  const targetHash = useHistoryHash || vtOrigin.hash || '#/products';
  const targetScroll = (targetHash === vtOrigin.hash) ? (vtOrigin.scrollY || 0) : 0;
  const t = parseHash(targetHash);
  tagDetailVT();

  closeModal();
  closeProductOverlay(true);
  stopShowcase();
  Store.unsubscribeOrder();
  if (!useHistoryHash) {
    history.pushState(null, '', targetHash);
  }
  lastHash = location.hash;
  Store.trackPage();

  runViewTransition(() => {
    document.documentElement.style.scrollBehavior = 'auto';
    $('#app').classList.remove('fade');
    const html = (Pages[t.name] || Pages.products)(t.parts.slice(1), t.q);
    if (html) $('#app').innerHTML = html;
    renderHeader();
    initEffects(true);
    window.scrollTo(0, targetScroll);
    const card = $(`.product[data-pid="${pid}"]`);
    if (card) tagCardVT(card);
  }, () => { Store.loadProducts(); });
}

async function route() {
  const seq = ++routeSeq;
  const parsed = parseHash(location.hash);
  const { raw, name, parts, q } = parsed;

  // Browser Back/Forward View Transition: leaving #/product/:id back to grid
  const activePd = $('.pd-hero');
  if (activePd && (name === 'products' || name === 'home') && Store.products().length) {
    backFromProduct(activePd.dataset.pid, location.hash || '#/products');
    return;
  }
  // Browser Forward View Transition: entering #/product/:id from grid
  if (name === 'product' && parts[1] && $(`.product[data-pid="${parts[1]}"]`) && Store.product(parts[1])) {
    const srcCard = $(`.product[data-pid="${parts[1]}"]`);
    tagCardVT(srcCard);
    closeModal(); stopShowcase(); Store.unsubscribeOrder();
    lastHash = location.hash; Store.trackPage();
    runViewTransition(() => {
      document.documentElement.style.scrollBehavior = 'auto';
      window.scrollTo(0, 0);
      $('#app').classList.remove('fade');
      $('#app').innerHTML = Pages.product([parts[1]]);
      renderHeader();
      initEffects(true);
      tagDetailVT();
    }, () => hydrateProductReviews(parts[1]));
    return;
  }

  if (location.hash !== lastHash) {
    document.documentElement.style.scrollBehavior = 'auto';
    window.scrollTo(0, 0);
    lastHash = location.hash;
    setTimeout(() => { document.documentElement.style.scrollBehavior = ''; }, 50);
  }
  closeModal();
  closeProductOverlay(true);
  stopShowcase();
  Store.unsubscribeOrder();

  if (GUARDED.includes(name) && !Store.me()) {
    DB.set('next', '#/' + raw);
    toast('กรุณาเข้าสู่ระบบหรือสมัครสมาชิกก่อนใช้งาน', 'err');
    go('#/login');
    return;
  }

  Store.trackPage();

  // โหลดข้อมูลสดจาก Supabase ตามหน้า
  if (name === 'products' || name === 'home' || name === 'product') {
    await Store.loadProducts();
  } else if (name === 'checkout') {
    await Promise.all([Store.loadProducts(), Store.loadSlots(), Store.loadDayUsage(16)]);
  } else if (name === 'orders') {
    await Store.loadOrders(false);
  } else if (name === 'order' || name === 'payment' || name === 'upload') {
    if (parts[1]) await Store.loadOrder(parts[1]);
  } else if (name === 'admin' || (name === 'profile' && Store.isAllowedAdmin())) {
    await Store.loadAdminData();
  }
  if (seq !== routeSeq) return; // มีการเปลี่ยนหน้าใหม่ระหว่างโหลด

  const html = (Pages[name] || Pages.home)(parts.slice(1), q);
  renderHeader();
  if (html) {
    $('#app').innerHTML = html;
    $('#app').classList.remove('fade'); void $('#app').offsetWidth; $('#app').classList.add('fade');
    initEffects();
  }
  if (name === 'product' && parts[1]) {
    hydrateProductReviews(parts[1]);
  }
  if (name === 'order' && parts[1]) {
    Store.subscribeOrder(parts[1], () => {
      const updated = Pages.order(parts.slice(1), {});
      if (updated) { $('#app').innerHTML = updated; initEffects(); toast('สถานะคำสั่งซื้ออัปเดตแล้ว'); }
    });
  }
  slipData = null; slipBlob = null;
}

/* ---------- Scroll Reveal, Showcase Vortex Morph & Fly-to-Cart ---------- */
let revealObs = null;
let scTimer = null;
let scState = { idx: 0, busy: false, paused: false };

function stopShowcase() {
  if (scTimer) { clearInterval(scTimer); scTimer = null; }
}

function goShowcase(targetIdx, forcedDir) {
  const root = $('#heroShowcase');
  if (!root || scState.busy) return;
  const total = HERO_SLIDES.length;
  const next = ((targetIdx % total) + total) % total;
  if (next === scState.idx) return;
  const dir = forcedDir || (next > scState.idx ? 1 : -1);
  const prev = scState.idx;
  scState.busy = true;
  scState.idx = next;
  const slide = HERO_SLIDES[next];

  // 1. Background crossfade + glow shift
  root.style.setProperty('--sc-glow', slide.glow);
  $$('[data-sc-bg]', root).forEach((el, i) => el.classList.toggle('is-active', i === next));

  // 2. Masked vertical slot-roll title transition
  const mask = $('#scTitleMask');
  const oldSlot = $('[data-sc-title]', mask);
  const newSlot = document.createElement('div');
  newSlot.className = 'sc-title-slot ' + (dir > 0 ? 'in-next' : 'in-prev');
  newSlot.dataset.scTitle = '';
  newSlot.textContent = slide.lines.join(' ');
  if (oldSlot) {
    oldSlot.removeAttribute('data-sc-title');
    oldSlot.classList.add(dir > 0 ? 'out-next' : 'out-prev');
    setTimeout(() => oldSlot.remove(), 760);
  }
  mask.appendChild(newSlot);

  // 3. Subtitle glide
  const sub = $('#scSub');
  if (sub) {
    sub.classList.add('is-swapping');
    setTimeout(() => { sub.textContent = slide.sub; sub.classList.remove('is-swapping'); }, 220);
  }

  // 4. Center cookie Vortex Spin-Morph + burst rings
  const dishes = $$('[data-sc-dish]', root);
  const outDish = dishes[prev];
  const inDish = dishes[next];
  const vortex = $('#scVortex');
  if (vortex) {
    vortex.classList.remove('burst-next', 'burst-prev');
    void vortex.offsetWidth;
    vortex.classList.add(dir > 0 ? 'burst-next' : 'burst-prev');
  }
  if (outDish) {
    outDish.classList.remove('is-active', 'is-enter-next', 'is-enter-prev', 'is-exit-next', 'is-exit-prev');
    void outDish.offsetWidth;
    outDish.classList.add(dir > 0 ? 'is-exit-next' : 'is-exit-prev');
  }
  if (inDish) {
    inDish.classList.remove('is-active', 'is-exit-next', 'is-exit-prev', 'is-enter-next', 'is-enter-prev');
    void inDish.offsetWidth;
    inDish.classList.add(dir > 0 ? 'is-enter-next' : 'is-enter-prev');
  }

  // 5. Right frosted-glass horizontal card deck slide
  const track = $('#scTrack');
  if (track) track.style.setProperty('--sc-idx', next);
  $$('[data-sc-card]', root).forEach((c, i) => c.classList.toggle('is-active', i === next));

  // 6. Dots & counter
  const dots = $$('.sc-dot', root);
  dots.forEach((d, i) => {
    d.classList.remove('is-active');
    if (i === next) { void d.offsetWidth; d.classList.add('is-active'); }
  });
  const counter = $('#scCounter');
  if (counter) counter.textContent = `0${next + 1} / 0${total}`;

  setTimeout(() => {
    if (outDish) outDish.classList.remove('is-exit-next', 'is-exit-prev');
    if (inDish) { inDish.classList.remove('is-enter-next', 'is-enter-prev'); inDish.classList.add('is-active'); }
    scState.busy = false;
  }, 930);
}

function initShowcase() {
  stopShowcase();
  const root = $('#heroShowcase');
  if (!root) return;
  scState = { idx: 0, busy: false, paused: false };
  const track = $('#scTrack');
  if (track) track.style.setProperty('--sc-idx', 0);

  // Subtle mouse parallax on centerpiece cookie
  const stage = $('#scStage');
  if (stage && !window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    root.addEventListener('mousemove', e => {
      const r = root.getBoundingClientRect();
      const nx = (e.clientX - r.left) / r.width - 0.5;
      const ny = (e.clientY - r.top) / r.height - 0.5;
      const img = $('.sc-dish.is-active img', stage);
      if (img) img.style.transform = `translate3d(${(nx * 22).toFixed(1)}px, ${(ny * 18).toFixed(1)}px, 0) rotate(${(nx * 5).toFixed(1)}deg)`;
    });
    root.addEventListener('mouseleave', () => {
      $$('.sc-dish img', stage).forEach(img => { img.style.transform = ''; });
    });
  }

  // Click peeking card to jump to that flavor
  root.addEventListener('click', e => {
    const card = e.target.closest('[data-sc-card]');
    if (!card || e.target.closest('button, a')) return;
    const i = +card.dataset.scCard;
    if (i !== scState.idx) { resetAuto(); goShowcase(i, i > scState.idx ? 1 : -1); }
  });

  // Touch swipe on mobile
  let sx = 0;
  root.addEventListener('touchstart', e => { sx = e.touches[0].clientX; }, { passive: true });
  root.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - sx;
    if (Math.abs(dx) > 48) { resetAuto(); goShowcase(scState.idx + (dx < 0 ? 1 : -1), dx < 0 ? 1 : -1); }
  }, { passive: true });

  const panel = $('.sc-panel', root);
  if (panel) {
    panel.addEventListener('mouseenter', () => { scState.paused = true; });
    panel.addEventListener('mouseleave', () => { scState.paused = false; });
  }

  const resetAuto = () => {
    stopShowcase();
    scTimer = setInterval(() => {
      if (!scState.paused && !document.hidden && $('#heroShowcase')) goShowcase(scState.idx + 1, 1);
    }, 3800);
  };
  root._resetAuto = resetAuto;
  resetAuto();
}

function initEffects(instant = false) {
  if (revealObs) revealObs.disconnect();
  initShowcase();
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const targets = $$('.sec-head, .cat-card, .product, .feat, .how li, .promo, .cta-band, .order-card, .c-card, .stat', $('#app'));
  if (!targets.length) return;
  const groupCount = new WeakMap();
  targets.forEach(el => {
    const p = el.parentElement;
    const i = groupCount.get(p) || 0;
    groupCount.set(p, i + 1);
    el.classList.add('reveal');
    el.style.setProperty('--d', Math.min(i, 6) * 70 + 'ms');
  });
  if (instant || reduce || typeof IntersectionObserver === 'undefined') {
    targets.forEach(el => el.classList.add('in'));
  } else {
    revealObs = new IntersectionObserver(entries => {
      entries.forEach(en => {
        if (en.isIntersecting) { en.target.classList.add('in'); revealObs.unobserve(en.target); }
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -30px 0px' });
    targets.forEach(el => revealObs.observe(el));
  }
}

function flyToCart(el) {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const target = $('#cartBadge');
  if (!el || !target) return;
  const a = el.getBoundingClientRect();
  const b = target.getBoundingClientRect();
  const p = document.createElement('div');
  p.className = 'fly-cookie';
  p.innerHTML = cookieSVG('#DDA864', '#4A2A1A', 5, 28);
  p.style.left = (a.left + a.width / 2 - 17) + 'px';
  p.style.top = (a.top + a.height / 2 - 17) + 'px';
  document.body.appendChild(p);
  requestAnimationFrame(() => {
    const dx = (b.left + b.width / 2) - (a.left + a.width / 2);
    const dy = (b.top + b.height / 2) - (a.top + a.height / 2);
    p.style.transform = `translate3d(${dx}px, ${dy}px, 0) scale(.35) rotate(240deg)`;
    p.style.opacity = '0.2';
  });
  setTimeout(() => p.remove(), 720);
}

let scrollRaf = false;
function onScroll() {
  if (scrollRaf) return;
  scrollRaf = true;
  requestAnimationFrame(() => {
    scrollRaf = false;
    const h = document.documentElement;
    const max = h.scrollHeight - h.clientHeight;
    const pct = max > 0 ? Math.min(100, (window.scrollY / max) * 100) : 0;
    const bar = $('#scrollBar'); if (bar) bar.style.width = pct + '%';
    const hdr = $('#siteHeader'); if (hdr) hdr.classList.toggle('scrolled', window.scrollY > 24);
  });
}
window.addEventListener('scroll', onScroll, { passive: true });

window._onPresenceUpdate = () => {
  const cur = (location.hash.replace(/^#\/?/, '').split(/[/?]/)[0]) || 'home';
  if (cur === 'admin' && (adminTab === 'dash' || adminTab === 'members') && Store.isAllowedAdmin()) {
    const html = Pages.admin();
    if (html) $('#app').innerHTML = html;
  } else if (cur === 'profile' && Store.isAllowedAdmin()) {
    const box = $('.profile-admin');
    if (box) {
      const tmp = document.createElement('div');
      tmp.innerHTML = profileAdminMiniHTML(Store.me());
      if (tmp.firstElementChild) box.replaceWith(tmp.firstElementChild);
    }
  }
};

window._onAuthReady = () => {
  toast(`ยืนยันอีเมลและเข้าสู่ระบบแล้ว`);
  const cur = (location.hash.replace(/^#\/?/, '').split(/[/?]/)[0]) || 'home';
  if (cur === 'signup' || cur === 'login') afterLogin(); else route();
};
window._onPasswordRecovery = () => {
  openModal(`<h3>ตั้งรหัสผ่านใหม่</h3>
    <p class="muted">กรอกรหัสผ่านใหม่ที่ต้องการใช้งาน</p>
    <form id="resetPwForm" novalidate class="mt-s">
      ${field({ name: 'password', label: 'รหัสผ่านใหม่', type: 'password', hint: 'อย่างน้อย 6 ตัวอักษร' })}
      ${field({ name: 'password2', label: 'ยืนยันรหัสผ่านใหม่', type: 'password' })}
      <button class="btn btn-primary btn-block">บันทึกรหัสผ่านใหม่</button>
    </form>`, 'sm');
};

window._onChatMessage = async (msg) => {
  const drawer = $('#chatDrawer');
  if (msg.sender_role === 'admin') {
    if (drawer && !drawer.hidden) {
      await Store.markChatsRead();
    } else {
      toast(`ข้อความใหม่จากร้าน: ${msg.body.slice(0, 45)}`);
    }
  }
  renderChatWidget();
};

function afterLogin() { const n = DB.get('next', null); DB.del('next'); go(n || '#/home'); }
function requireAuth(msg = 'กรุณาเข้าสู่ระบบหรือสมัครสมาชิกก่อนดำเนินการ', nextHash) {
  if (Store.me()) return true;
  DB.set('next', nextHash || location.hash || '#/home');
  closeProductOverlay(true);
  closeModal();
  toast(msg, 'err');
  go('#/login');
  return false;
}
function setBusy(f, busy) { const b = $('button[type=submit], button:not([type])', f); if (b) b.disabled = busy; }

/* ---------- click ---------- */
const A = {
  'nav-toggle': () => {
    const nav = $('#mainNav'); const btn = $('.burger');
    const open = nav.classList.toggle('open');
    if (btn) btn.classList.toggle('is-open', open);
  },
  'chat-close': () => { const d = $('#chatDrawer'); if (d) d.hidden = true; },
  'theme-close': () => { $('#themePanel').hidden = true; },
  'theme-preset': el => { Theme.save({ ...THEME_PRESETS[el.dataset.k] }); $('#themePanel')._render(); },
  'theme-reset': () => { DB.del('theme'); DB.del('logo'); Theme.apply(Theme.load()); $('#themePanel')._render(); renderHeader(); renderFooter(); },
  'theme-extract': async () => { try { Theme.save(await Theme.fromImage(Theme.logo())); toast('ปรับสีตามโลโก้แล้ว'); $('#themePanel')._render(); } catch (e) { toast('ดึงสีจากโลโก้ไม่สำเร็จ', 'err'); } },
  'logo-remove': () => { DB.del('logo'); $('#themePanel')._render(); renderHeader(); renderFooter(); },
  'modal-close': () => closeModal(),
  'modal-close-bg': (el, e) => { if (e.target === el) closeModal(); },
  'q-inc': el => { const i = $('input', el.closest('.qty')); i.value = Math.min(99, (+i.value || 1) + 1); },
  'q-dec': el => { const i = $('input', el.closest('.qty')); i.value = Math.max(1, (+i.value || 1) - 1); },
  'sc-next': () => { $('#heroShowcase')?._resetAuto?.(); goShowcase(scState.idx + 1, 1); },
  'sc-prev': () => { $('#heroShowcase')?._resetAuto?.(); goShowcase(scState.idx - 1, -1); },
  'sc-go': el => { const i = +el.dataset.i; $('#heroShowcase')?._resetAuto?.(); goShowcase(i, i >= scState.idx ? 1 : -1); },
  'sc-buy': el => {
    if (!requireAuth('กรุณาเข้าสู่ระบบก่อนสั่งซื้อสินค้า')) return;
    const p = Store.product(el.dataset.id);
    if (p && Store.addToCart(p.id, 1)) { flyToCart(el); toast(`เพิ่ม ${p.name} ลงตะกร้าแล้ว`); }
  },
  'add': el => {
    if (!requireAuth('กรุณาเข้าสู่ระบบก่อนสั่งซื้อสินค้า')) return;
    const box = el.closest('.p-buy,.pd-buy'); const i = $('.qty input', box); const qty = Math.max(1, parseInt(i.value) || 1);
    if (Store.addToCart(el.dataset.id, qty)) { flyToCart(el); toast(`เพิ่มลงตะกร้าแล้ว ${qty} ${CATS[Store.product(el.dataset.id).cat].unit}`); i.value = 1; }
  },
  'buy-now': el => {
    if (!requireAuth('กรุณาเข้าสู่ระบบก่อนสั่งซื้อสินค้า')) return;
    const box = el.closest('.p-buy,.pd-buy'); const i = $('.qty input', box); const qty = Math.max(1, parseInt(i?.value) || 1);
    if (Store.addToCart(el.dataset.id, qty)) { closeProductOverlay(true); go('#/checkout'); }
  },
  'p-detail': el => openProductOverlay(el.dataset.id, el),
  'p-back': el => backFromProduct(el.dataset.id),
  'pd-close': () => closeProductOverlay(),
  'pd-close-bg': (el, e) => { if (e.target === el) closeProductOverlay(); },
  'pd-prev': () => {
    const list = pdOverlayState.list; if (list.length < 2) return;
    const i = list.findIndex(x => x.id === pdOverlayState.pid);
    swapProductOverlay(list[(i - 1 + list.length) % list.length].id, -1);
  },
  'pd-next': () => {
    const list = pdOverlayState.list; if (list.length < 2) return;
    const i = list.findIndex(x => x.id === pdOverlayState.pid);
    swapProductOverlay(list[(i + 1) % list.length].id, 1);
  },
  'pd-jump': el => swapProductOverlay(el.dataset.id, +(el.dataset.dir || 1)),
  'cart-inc': el => { if (!requireAuth('กรุณาเข้าสู่ระบบก่อนจัดการตะกร้าสินค้า')) return; const l = Store.cart().find(x => x.id === el.dataset.id); Store.setQty(el.dataset.id, l.qty + 1); route(); },
  'cart-dec': el => { if (!requireAuth('กรุณาเข้าสู่ระบบก่อนจัดการตะกร้าสินค้า')) return; const l = Store.cart().find(x => x.id === el.dataset.id); Store.setQty(el.dataset.id, l.qty - 1); route(); },
  'cart-rm': el => { if (!requireAuth('กรุณาเข้าสู่ระบบก่อนจัดการตะกร้าสินค้า')) return; Store.setQty(el.dataset.id, 0); route(); },
  'to-checkout': () => { if (!requireAuth('กรุณาเข้าสู่ระบบก่อนชำระเงิน', '#/checkout')) return; if (!Store.cartLines().length) return; go('#/checkout'); },
  'copy': el => { navigator.clipboard?.writeText(el.dataset.v).then(() => toast(`คัดลอก ${el.dataset.v} แล้ว`)); },
  'cancel-order': async el => {
    if (!requireAuth('กรุณาเข้าสู่ระบบก่อนดำเนินการ')) return;
    if (!confirm('ต้องการยกเลิกคำสั่งซื้อนี้หรือไม่?')) return;
    const r = await Store.cancelOrder(el.dataset.id);
    if (r.error) { toast(r.error, 'err'); return; }
    toast('ยกเลิกคำสั่งซื้อแล้ว'); go('#/orders');
  },
  'request-cancel': el => {
    if (!requireAuth('กรุณาเข้าสู่ระบบก่อนดำเนินการ')) return;
    openModal(`<h3>ขอยกเลิกคำสั่งซื้อ ${esc(el.dataset.id)}</h3>
      <p class="muted">คำขอของคุณจะถูกส่งไปยังแอดมินเพื่อตรวจสอบและพิจารณาอนุมัติ</p>
      <form id="cancelReqForm" data-id="${esc(el.dataset.id)}" novalidate class="mt-s">
        <label class="field"><span>เหตุผลที่ต้องการยกเลิก <b class="req">*</b></span>
          <textarea name="reason" rows="3" placeholder="เช่น ต้องการเปลี่ยนวันรับสินค้า / สั่งจำนวนผิด" required></textarea>
          <em class="err"></em>
        </label>
        <button class="btn btn-primary btn-block">ส่งคำขอยกเลิกออเดอร์</button>
      </form>`, 'sm');
  },
  'logout': async () => { await Store.logout(); renderHeader(); toast('ออกจากระบบแล้ว'); go('#/home'); },
  'forgot': () => {
    openModal(`<h3>ลืมรหัสผ่าน</h3><p class="muted">กรอกอีเมลที่สมัครสมาชิก ระบบจะส่งลิงก์ตั้งรหัสผ่านใหม่ให้ทางอีเมล</p>
      <form id="forgotForm" novalidate class="mt-s">
        ${field({ name: 'email', label: 'อีเมล', type: 'email', ph: 'name@example.com' })}
        <button class="btn btn-primary btn-block">ส่งลิงก์รีเซ็ตรหัสผ่าน</button>
      </form>
      <p class="muted sm mt-s">หรือติดต่อร้าน: <a href="tel:${SHOP.phoneTel}">${SHOP.phoneDisplay}</a> · <a href="${SHOP.lineUrl}" target="_blank" rel="noopener">LINE ${SHOP.lineId}</a></p>`, 'sm');
  },
  'addr-new': () => { if (!requireAuth('กรุณาเข้าสู่ระบบก่อนจัดการที่อยู่')) return; openAddrModal(); },
  'addr-edit': el => { if (!requireAuth('กรุณาเข้าสู่ระบบก่อนจัดการที่อยู่')) return; openAddrModal(el.dataset.id); },
  'addr-del': async el => { if (!requireAuth('กรุณาเข้าสู่ระบบก่อนจัดการที่อยู่')) return; if (!confirm('ลบที่อยู่นี้?')) return; await Store.deleteAddress(el.dataset.id); route(); },
  'admin-tab': el => { adminTab = el.dataset.k; route(); },
  'admin-refresh': () => { route(); toast('อัปเดตข้อมูลล่าสุดแล้ว'); },
  'admin-filter': el => { adminFilter = el.dataset.k; route(); },
  'admin-open': async el => {
    adminOpen = adminOpen === el.dataset.id ? null : el.dataset.id;
    if (adminOpen) {
      const o = Store.order(adminOpen);
      if (o?.slip?.path) await Store.getSlipUrl(o.slip.path);
    }
    const html = Pages.admin();
    if (html) $('#app').innerHTML = html;
  },
  'admin-status': async el => {
    const r = await Store.adminSetStatus(el.dataset.id, el.dataset.s);
    if (r.error) { toast(r.error, 'err'); return; }
    toast('อัปเดตสถานะแล้ว'); route();
  }
};

document.addEventListener('click', e => {
  const el = e.target.closest('[data-act]'); if (!el) return;
  const fn = A[el.dataset.act]; if (!fn) return;
  if (el.getAttribute('href') === '#') e.preventDefault();
  fn(el, e);
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') {
    if (pdOverlayState.open) { closeProductOverlay(); return; }
    closeModal();
  }
  if (!/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName || '')) {
    if (pdOverlayState.open) {
      if (e.key === 'ArrowRight') Actions_pdNext();
      if (e.key === 'ArrowLeft') Actions_pdPrev();
      return;
    }
    if ($('#heroShowcase')) {
      if (e.key === 'ArrowRight') { $('#heroShowcase')?._resetAuto?.(); goShowcase(scState.idx + 1, 1); }
      if (e.key === 'ArrowLeft') { $('#heroShowcase')?._resetAuto?.(); goShowcase(scState.idx - 1, -1); }
    }
  }
});
function Actions_pdNext() { A['pd-next'](); }
function Actions_pdPrev() { A['pd-prev'](); }

/* ---------- submit ---------- */
const FORMS = {
  async signupForm(f) {
    clearErrs(f); const d = fd(f); let ok = true;
    d.firstName = d.firstName.trim(); d.lastName = d.lastName.trim(); d.email = (d.email || '').trim().toLowerCase();
    if (!d.firstName) { setErr(f, 'firstName', 'กรุณากรอกชื่อ'); ok = false; }
    if (!d.lastName) { setErr(f, 'lastName', 'กรุณากรอกนามสกุล'); ok = false; }
    if (!Store.validEmail(d.email)) { setErr(f, 'email', 'กรุณากรอกอีเมลให้ถูกต้อง (เช่น name@example.com)'); ok = false; }
    if ((d.password || '').length < 6) { setErr(f, 'password', 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร'); ok = false; }
    if (d.password !== d.password2) { setErr(f, 'password2', 'รหัสผ่านไม่ตรงกัน'); ok = false; }
    if (!d.agree) { $('[data-for=agree]', f).textContent = 'กรุณายอมรับเงื่อนไข'; ok = false; } else $('[data-for=agree]', f).textContent = '';
    if (!ok) return firstErr(f);
    setBusy(f, true);
    const r = await Store.register(d);
    setBusy(f, false);
    if (r.error) {
      if (r.field) setErr(f, r.field, r.error);
      toast(r.error, 'err');
      return firstErr(f);
    }
    if (r.needsVerify) {
      toast('ส่งรหัสยืนยันตัวตนไปที่อีเมลของคุณแล้ว');
      openEmailVerifyModal(r.email);
      return;
    }
    renderHeader(); toast(`ยินดีต้อนรับคุณ ${d.firstName}`); afterLogin();
  },
  async loginForm(f) {
    clearErrs(f); const d = fd(f); let ok = true;
    const email = (d.email || '').trim().toLowerCase();
    if (!Store.validEmail(email)) { setErr(f, 'email', 'กรุณากรอกอีเมลให้ถูกต้อง'); ok = false; }
    if (!d.password) { setErr(f, 'password', 'กรุณากรอกรหัสผ่าน'); ok = false; }
    if (!ok) return firstErr(f);
    setBusy(f, true);
    const r = await Store.login(email, d.password);
    setBusy(f, false);
    if (r.unconfirmed) {
      toast(r.error, 'err');
      openEmailVerifyModal(r.email);
      return;
    }
    if (r.error) { setErr(f, 'password', r.error); return; }
    renderHeader(); toast(`สวัสดีคุณ ${r.user.firstName} ดึงโปรไฟล์ของคุณแล้ว`);
    if (r.user.role === 'admin' && !DB.get('next')) go('#/admin'); else afterLogin();
  },
  async forgotForm(f) {
    clearErrs(f); const email = (fd(f).email || '').trim().toLowerCase();
    if (!Store.validEmail(email)) { setErr(f, 'email', 'กรุณากรอกอีเมลให้ถูกต้อง'); return; }
    setBusy(f, true);
    const r = await Store.resetPasswordEmail(email);
    setBusy(f, false);
    if (r.error) { toast(r.error, 'err'); return; }
    closeModal(); toast('ส่งลิงก์รีเซ็ตรหัสผ่านไปที่อีเมลแล้ว กรุณาตรวจสอบกล่องขาเข้า');
  },
  async resetPwForm(f) {
    clearErrs(f); const d = fd(f);
    if ((d.password || '').length < 6) { setErr(f, 'password', 'รหัสผ่านต้องมีอย่างน้อย 6 ตัวอักษร'); return; }
    if (d.password !== d.password2) { setErr(f, 'password2', 'รหัสผ่านไม่ตรงกัน'); return; }
    setBusy(f, true);
    const r = await Store.updatePassword(d.password);
    setBusy(f, false);
    if (r.error) { toast(r.error, 'err'); return; }
    closeModal(); toast('ตั้งรหัสผ่านใหม่เรียบร้อยแล้ว');
  },
  async profileForm(f) {
    clearErrs(f); const d = fd(f); let ok = true;
    const cleanP = Store.cleanPhone(d.phone);
    if (!d.firstName.trim()) { setErr(f, 'firstName', 'กรุณากรอกชื่อ'); ok = false; }
    if (!d.lastName.trim()) { setErr(f, 'lastName', 'กรุณากรอกนามสกุล'); ok = false; }
    if (cleanP && !Store.validPhone(cleanP)) { setErr(f, 'phone', 'กรุณากรอกเบอร์โทรให้ถูกต้อง'); ok = false; }
    if (!ok) return firstErr(f);
    setBusy(f, true);
    const r = await Store.updateProfile({ firstName: d.firstName.trim(), lastName: d.lastName.trim(), phone: cleanP });
    setBusy(f, false);
    if (r.error) { toast(r.error, 'err'); return; }
    renderHeader(); toast('บันทึกโปรไฟล์แล้ว');
  },
  async addrForm(f) {
    clearErrs(f); if (!validateAddr(f, '', true)) return firstErr(f);
    const a = readAddr(f); const id = f.dataset.id || null;
    setBusy(f, true);
    const r = await Store.saveAddress(a, id);
    setBusy(f, false);
    if (r.error) { toast(r.error, 'err'); return; }
    closeModal(); toast('บันทึกที่อยู่แล้ว'); route();
  },
  async reviewForm(f) {
    if (!requireAuth('กรุณาเข้าสู่ระบบก่อนเขียนรีวิว')) return;
    const d = fd(f); if (!d.text.trim()) return;
    setBusy(f, true);
    const r = await Store.addReview(f.dataset.id, +d.rating, d.text.trim());
    setBusy(f, false);
    if (r.error) { toast(r.error, 'err'); return; }
    toast('ขอบคุณสำหรับรีวิว'); hydrateProductReviews(f.dataset.id);
  },
  async custChatForm(f) {
    if (!requireAuth('กรุณาเข้าสู่ระบบก่อนแชทกับร้าน')) return;
    const inp = $('#custChatIn');
    const body = (inp?.value || '').trim();
    if (!body) return;
    inp.value = '';
    const r = await Store.sendChat(body);
    if (r.error) { toast(r.error, 'err'); return; }
    renderChatWidget();
    $('#custChatIn')?.focus();
  },
  async contactForm(f) {
    if (!requireAuth('กรุณาเข้าสู่ระบบก่อนส่งข้อความถึงร้าน')) return;
    clearErrs(f); const d = fd(f); let ok = true;
    if (!d.name.trim()) { setErr(f, 'name', 'กรุณากรอกชื่อ'); ok = false; }
    if (!Store.validPhone(d.phone)) { setErr(f, 'phone', 'เบอร์โทรไม่ถูกต้อง'); ok = false; }
    if (!d.msg.trim()) { setErr(f, 'msg', 'กรุณากรอกข้อความ'); ok = false; }
    if (!ok) return firstErr(f);
    setBusy(f, true);
    const r = await Store.sendMessage(d);
    setBusy(f, false);
    if (r.error) { toast('ส่งข้อความไม่สำเร็จ กรุณาลองใหม่', 'err'); return; }
    f.reset(); toast('ส่งข้อความถึงร้านแล้ว เราจะติดต่อกลับโดยเร็ว');
  },
  async checkoutForm(f) {
    clearErrs(f); $('#dateErr').textContent = ''; $('#timeErr').textContent = '';
    const d = fd(f); const u = Store.me(); let ok = true; let address;
    if (d.addrMode === 'saved') {
      address = u.addresses.find(a => a.id === d.addrId);
      if (!address) { toast('กรุณาเลือกที่อยู่', 'err'); ok = false; }
    } else {
      if (!validateAddr(f, 'n_')) ok = false; else address = readAddr(f, 'n_');
    }
    let pickupTime = d.time;
    if (!d.date) { $('#dateErr').textContent = 'กรุณาเลือกวันที่ต้องการรับคุกกี้'; ok = false; }
    if (!pickupTime) { $('#timeErr').textContent = 'กรุณาเลือกช่วงเวลา'; ok = false; }
    else if (pickupTime === '__custom__') {
      const ct = (d.customTime || '').trim();
      if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(ct)) { setErr(f, 'customTime', 'กรุณาเลือกเวลาที่ต้องการ'); ok = false; }
      else pickupTime = ct;
    }
    if (!ok) {
      const first = $('.invalid', f) || $('.err.block:not(:empty)', f);
      first?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      toast('กรุณากรอกข้อมูลให้ครบถ้วน', 'err');
      return;
    }
    setBusy(f, true);
    if (d.addrMode === 'new' && d.saveAddr) {
      const lab = (d.n_label || '').trim() || `ที่อยู่ ${u.addresses.length + 1}`;
      await Store.saveAddress({ ...address, label: lab }, null);
    }
    const cleanAddr = { first: address.first, last: address.last, phone: address.phone, line: address.line, sub: address.sub, dist: address.dist, prov: address.prov, zip: address.zip };
    const r = await Store.createOrder(cleanAddr, { date: d.date, time: pickupTime }, (d.note || '').trim());
    setBusy(f, false);
    if (r.error) { toast(r.error, 'err'); return route(); }
    go('#/payment/' + r.orderId);
  },
  async cancelReqForm(f) {
    clearErrs(f);
    const reason = (fd(f).reason || '').trim();
    if (!reason) { setErr(f, 'reason', 'กรุณาระบุเหตุผลการขอยกเลิก'); return; }
    setBusy(f, true);
    const r = await Store.requestCancelOrder(f.dataset.id, reason);
    setBusy(f, false);
    if (r.error) { toast(r.error, 'err'); return; }
    closeModal();
    toast('ส่งคำขอยกเลิกให้แอดมินพิจารณาแล้ว');
    route();
  },
  async slipForm(f) {
    const d = fd(f); const o = Store.order(f.dataset.id); let ok = true; clearErrs(f); $('#slipErr').textContent = '';
    if (!slipBlob) { $('#slipErr').textContent = 'กรุณาอัปโหลดรูปสลิปการโอนเงิน'; ok = false; }
    const amt = parseFloat(d.amount); if (!(amt > 0)) { setErr(f, 'amount', 'กรุณากรอกยอดเงินที่โอน'); ok = false; }
    if (!ok) return firstErr(f);
    openModal(`<div class="checking"><div class="spin"></div><h3>กำลังอัปโหลดและตรวจสอบยอดเงิน...</h3><p class="muted">กรุณารอสักครู่</p></div>`, 'sm');
    const r = await Store.submitSlip(o.id, slipBlob, amt);
    closeModal();
    if (r.error) { toast(r.error, 'err'); return; }
    go('#/order/' + o.id + (r.status === 'paid' || r.status === 'preparing' ? '?done=1' : ''));
  }
};
document.addEventListener('submit', e => {
  const fn = FORMS[e.target.id]; if (!fn) return; e.preventDefault(); fn(e.target);
});

/* ---------- change / input ---------- */
function readScaled(file, max = 900) {
  return new Promise((res, rej) => {
    const rd = new FileReader(); rd.onerror = rej;
    rd.onload = () => {
      const img = new Image(); img.onerror = rej;
      img.onload = () => {
        const sc = Math.min(1, max / Math.max(img.width, img.height));
        const c = document.createElement('canvas'); c.width = img.width * sc; c.height = img.height * sc;
        c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
        const dataUrl = c.toDataURL('image/jpeg', 0.78);
        c.toBlob(blob => res({ dataUrl, blob }), 'image/jpeg', 0.78);
      };
      img.src = rd.result;
    };
    rd.readAsDataURL(file);
  });
}
async function handleSlip(file) {
  if (!file || !file.type.startsWith('image/')) { toast('กรุณาเลือกไฟล์รูปภาพ', 'err'); return; }
  try {
    const out = await readScaled(file);
    slipData = out.dataUrl; slipBlob = out.blob;
    $('#dropInner').innerHTML = `<img class="slip-prev" src="${slipData}" alt="สลิป"><small>แตะเพื่อเปลี่ยนรูป</small>`;
    $('#slipErr').textContent = '';
  } catch (e) { toast('อ่านไฟล์ไม่สำเร็จ', 'err'); }
}

document.addEventListener('change', async e => {
  const t = e.target;
  if (t.name === 'addrMode') { $('#savedBox').hidden = t.value !== 'saved'; $('#newBox').hidden = t.value !== 'new'; }
  if (t.name === 'time') { const box = $('#customTimeBox'); if (box) box.hidden = t.value !== '__custom__'; }
  if (t.id === 'slipFile') handleSlip(t.files[0]);
  if (t.dataset.adminP) {
    const f = t.dataset.f;
    const val = f === 'active' ? t.checked : Math.max(0, +t.value || 0);
    const r = await Store.adminUpdateProduct(t.dataset.adminP, { [f]: val });
    toast(r.error ? 'บันทึกไม่สำเร็จ' : 'บันทึกลง Supabase แล้ว', r.error ? 'err' : 'ok');
  }
  if (t.dataset.slot) {
    const r = await Store.adminUpdateSlots({ [t.dataset.slot]: Math.max(0, +t.value || 0) });
    toast(r.error ? 'บันทึกไม่สำเร็จ' : 'บันทึกแล้ว', r.error ? 'err' : 'ok');
  }
  if (t.dataset.slotDay !== undefined) {
    const s = Store.slots(); const d = +t.dataset.slotDay;
    const next = s.closedDays.filter(x => x !== d); if (t.checked) next.push(d);
    const r = await Store.adminUpdateSlots({ closedDays: next });
    toast(r.error ? 'บันทึกไม่สำเร็จ' : 'บันทึกแล้ว', r.error ? 'err' : 'ok');
  }
});
document.addEventListener('input', e => {
  if (e.target.id === 'searchBox') {
    const v = e.target.value; const cat = (new URLSearchParams(location.hash.split('?')[1] || '')).get('cat') || 'all';
    clearTimeout(window._st);
    window._st = setTimeout(() => {
      history.replaceState(null, '', `#/products?cat=${cat}&q=${encodeURIComponent(v)}`);
      const grid = $('.grid-products');
      const list = Store.products().filter(p => p.active && (cat === 'all' || p.cat === cat) && (p.name + p.flavor + p.desc).toLowerCase().includes(v.toLowerCase()));
      grid.innerHTML = list.length ? list.map(productCard).join('') : '<p class="empty">ไม่พบสินค้าที่ค้นหา</p>';
      initEffects();
    }, 150);
  }
  if (e.target.type === 'tel') e.target.value = e.target.value.replace(/[^\d-]/g, '');
});
document.addEventListener('dragover', e => { if (e.target.closest('#drop')) { e.preventDefault(); $('#drop').classList.add('over'); } });
document.addEventListener('dragleave', e => { if (e.target.closest('#drop')) $('#drop').classList.remove('over'); });
document.addEventListener('drop', e => { if (e.target.closest('#drop')) { e.preventDefault(); $('#drop').classList.remove('over'); handleSlip(e.dataTransfer.files[0]); } });

/* ---------- start ---------- */
const _loaderAt = Date.now();
function hidePageLoader() {
  const el = $('#pageLoader');
  if (!el || el.classList.contains('is-done')) return;
  const wait = Math.max(0, 880 - (Date.now() - _loaderAt));
  setTimeout(() => {
    el.classList.add('is-ready');
    setTimeout(() => {
      el.classList.add('is-done');
      setTimeout(() => el.remove(), 620);
    }, 240);
  }, wait);
}
setTimeout(hidePageLoader, 6000);

Theme.apply(Theme.load());
setupThemePanel();
$('#chatFab')?.addEventListener('click', async () => {
  if (!requireAuth('กรุณาเข้าสู่ระบบก่อนแชทกับร้าน')) return;
  const d = $('#chatDrawer'); if (!d) return;
  d.hidden = !d.hidden;
  if (!d.hidden) { await Store.markChatsRead(); renderChatWidget(); $('#custChatIn')?.focus(); }
});
window.addEventListener('hashchange', route);
Store.init().then(async () => {
  if (/access_token=|type=signup|type=recovery/.test(location.hash)) history.replaceState(null, '', '#/home');
  renderFooter();
  await route();
  hidePageLoader();
}).catch(() => {
  renderFooter();
  hidePageLoader();
});
