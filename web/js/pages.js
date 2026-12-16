/* ====== หน้าฝั่งลูกค้า ====== */
const Pages = {};

const sectionHead = (eyebrow, title, sub = '') => `<div class="sec-head"><span class="eyebrow">${eyebrow}</span><h2>${title}</h2><div class="orn" aria-hidden="true"><span></span><i></i><b></b><i></i><span></span></div>${sub ? `<p>${sub}</p>` : ''}</div>`;

const waveSVG = (cls = '') => `<div class="wave-sep ${cls}" aria-hidden="true"><svg viewBox="0 0 1440 54" preserveAspectRatio="none"><path d="M0,28 C240,56 480,0 720,26 C960,52 1200,4 1440,28 L1440,54 L0,54 Z"/></svg></div>`;

/* ---------- หน้าแรก ---------- */
Pages.home = () => {
  const prods = Store.products().filter(p => p.active);
  const best = prods.filter(p => p.best).slice(0, 4);
  const s0 = HERO_SLIDES[0];
  const slideCards = HERO_SLIDES.map((s, i) => {
    const prod = Store.product(s.pid) || { price: 25, stock: 10, cat: 'single' };
    return `<article class="sc-card ${i === 0 ? 'is-active' : ''}" data-sc-card="${i}">
      <div class="sc-card-top">
        <div>
          <span class="sc-tag">${s.tag}</span>
          <h3>${s.cardTitle}</h3>
        </div>
        <button class="btn btn-primary btn-sm sc-buy-btn" data-act="sc-buy" data-id="${s.pid}" ${prod.stock <= 0 ? 'disabled' : ''}>${ICON.cart} ${price(prod.price)}</button>
      </div>
      <p>${s.cardDesc}</p>
      <div class="sc-ings">${s.ingredients.map(g => `<div class="sc-ing">
        <i class="sc-ing-dot" style="background:${g.color}"></i>
        <div><span>${g.name}</span>${starsHTML(g.score)}</div>
      </div>`).join('')}</div>
    </article>`;
  }).join('');

  return `
  <section class="hero" id="heroShowcase" style="--sc-glow:${s0.glow}">
    <div class="hero-ambient" aria-hidden="true">
      ${HERO_SLIDES.map((s, i) => `<div class="hero-aura ${i === 0 ? 'is-active' : ''}" data-sc-bg="${i}" style="--aura:${s.glow}"></div>`).join('')}
    </div>

    <div class="wrap hero-in">
      <div class="hero-text">
        <span class="eyebrow"><i class="ey-line"></i>Homemade Artisan Bakery</span>
        <h1>ความสุขชิ้นเล็ก ๆ<em>ที่อบสดใหม่ทุกวัน</em></h1>
        <p>คุกกี้โฮมเมด หอมเนย กรอบนอกนุ่มใน คัดสรรวัตถุดิบคุณภาพเพื่อทุกช่วงเวลาพิเศษ</p>
        <div class="hero-cta">
          <a class="btn btn-primary btn-lg" href="#/products">เลือกซื้อคุกกี้ของเรา</a>
          <a class="btn btn-ghost btn-lg" href="#/products?cat=large">ชุดกล่องของขวัญ</a>
        </div>
        <div class="hero-badges">
          <span>${ICON.award} เนยแท้คัดสรร</span>
          <span>${ICON.flame} อบสดใหม่ทุกวัน</span>
          <span>${ICON.gift} แพ็กของขวัญได้</span>
        </div>
      </div>

      <div class="hero-showcase-col">
        <div class="sc-stage" id="scStage">
          <div class="hero-arch" aria-hidden="true"></div>
          <svg class="hero-ring" viewBox="0 0 400 400" aria-hidden="true">
            <defs><path id="ringPath" d="M200,200 m-174,0 a174,174 0 1,1 348,0 a174,174 0 1,1 -348,0"/></defs>
            <circle cx="200" cy="200" r="186" fill="none" stroke="currentColor" stroke-width="1" stroke-dasharray="4 8" opacity=".3"/>
            <text font-size="11.5" letter-spacing="5" fill="currentColor" opacity=".46"><textPath href="#ringPath">BAKED FRESH DAILY • HOMEMADE WITH LOVE • BAKE ALL NIGHT • PREMIUM INGREDIENTS • </textPath></text>
          </svg>
          <div class="sc-medallion">
            <div class="sc-halo" aria-hidden="true"></div>
            <div class="sc-vortex" id="scVortex" aria-hidden="true"><span></span><span></span><span></span></div>
            ${HERO_SLIDES.map((s, i) => `<div class="sc-dish ${i === 0 ? 'is-active' : ''}" data-sc-dish="${i}" style="--base-s:${s.scale}">
              <img src="${s.img}" alt="${s.cardTitle}" decoding="async" ${i === 0 ? 'fetchpriority="high"' : ''}>
            </div>`).join('')}
          </div>
          <div class="ship-seal"><b>FRESH</b><span>BAKED</span><small>อบสดใหม่ทุกวัน</small></div>
        </div>

        <div class="sc-panel">
          <div class="sc-panel-head">
            <div class="sc-title-mask" id="scTitleMask">
              <div class="sc-title-slot is-active" data-sc-title>${s0.lines.join(' ')}</div>
            </div>
            <div class="sc-controls">
              <span class="sc-counter" id="scCounter">01 / 0${HERO_SLIDES.length}</span>
              <button type="button" class="sc-nav" data-act="sc-prev" aria-label="รสชาติก่อนหน้า">←</button>
              <button type="button" class="sc-nav" data-act="sc-next" aria-label="รสชาติถัดไป">→</button>
            </div>
          </div>
          <div class="sc-deck">
            <div class="sc-track" id="scTrack">${slideCards}</div>
          </div>
          <div class="sc-dots" role="tablist" aria-label="เลือกรสชาติ">
            ${HERO_SLIDES.map((s, i) => `<button type="button" class="sc-dot ${i === 0 ? 'is-active' : ''}" data-act="sc-go" data-i="${i}" aria-label="${s.cardTitle}"><i></i></button>`).join('')}
          </div>
        </div>
      </div>
    </div>
  </section>

  <div class="marquee" aria-hidden="true"><div class="marquee-in">${Array(6).fill('<span>BAKED FRESH</span><i>·</i><span>MADE WITH LOVE</span><i>·</i><span>QUALITY INGREDIENTS</span><i>·</i><span>BAKE ALL NIGHT</span><i>·</i>').join('')}</div></div>

  <section class="section"><div class="wrap">
    ${sectionHead('Our Cookies', 'เลือกความอร่อยในแบบของคุณ', 'ทานเอง ฝากเพื่อน หรือมอบเป็นของขวัญ เรามีให้เลือกครบ')}
    <div class="cat-grid">
      ${Object.entries(CATS).map(([k, c], idx) => {
        const sample = prods.find(p => p.cat === k);
        return `<a class="cat-card" href="#/products?cat=${k}">
          <span class="cat-num">0${idx + 1}</span>
          <div class="cat-art">${sample ? productArt(sample) : ''}</div>
          <h3>${c.short}</h3><p>${c.sub}</p>
          <span class="cat-from">เริ่มต้น ${price(Math.min(...prods.filter(p => p.cat === k).map(p => p.price)))}</span>
          <span class="cat-go">เลือกชมสินค้า →</span></a>`;
      }).join('')}
    </div>
  </div></section>

  ${waveSVG('to-alt')}
  <section class="section alt"><div class="wrap">
    ${sectionHead('Best Sellers', 'เมนูขายดีของร้าน', 'รสชาติที่ลูกค้ากลับมาสั่งซ้ำบ่อยที่สุด')}
    <div class="grid-products">${best.map(productCard).join('')}</div>
    <div class="center mt"><a class="btn btn-ghost btn-lg" href="#/products">ดูสินค้าทั้งหมด →</a></div>
  </div></section>
  ${waveSVG('from-alt')}

  <section class="section"><div class="wrap">
    <div class="promo">
      <div class="promo-copy"><span class="eyebrow light">WELCOME GIFT</span><h2>อบสดใหม่ทุกออเดอร์</h2><p>คัดสรรเนยแท้และช็อกโกแลตคุณภาพ หอมกรุ่นจากเตาถึงมือคุณ</p></div>
      <button type="button" class="promo-code" data-act="copy" data-v="WELCOME20" title="คลิกเพื่อคัดลอกโค้ด"><small>สมาชิกใหม่ใช้โค้ด</small><b>WELCOME20</b><small>ลด 20 บาท · แตะเพื่อคัดลอก</small></button>
    </div>
  </div></section>

  <section class="section tight"><div class="wrap">
    ${sectionHead('Why Us', 'ความตั้งใจในทุกชิ้นที่อบ')}
    <div class="feat-grid">
      ${[[ICON.award, 'เนยแท้ วัตถุดิบคุณภาพ', 'คัดเนยและช็อกโกแลตคุณภาพดี ไม่ใส่สารกันบูด'], [ICON.flame, 'อบสดใหม่ตามออเดอร์', 'อบตามวันที่คุณเลือกรับ ได้คุกกี้สดหอมที่สุด'], [ICON.gift, 'แพ็กของขวัญพร้อมการ์ด', 'เขียนการ์ดอวยพรให้ฟรี ใส่หมายเหตุตอนสั่งซื้อได้'], [ICON.shield, 'ติดตามสถานะได้', 'ดูสถานะคำสั่งซื้อตั้งแต่ชำระเงินจนเตรียมจัดส่ง']]
        .map(([i, t, d]) => `<div class="feat"><span class="feat-ico">${i}</span><h4>${t}</h4><p>${d}</p></div>`).join('')}
    </div>
  </div></section>

  ${waveSVG('to-alt')}
  <section class="section alt"><div class="wrap">
    ${sectionHead('How to Order', 'สั่งง่าย ๆ ใน 4 ขั้นตอน')}
    <ol class="how">
      <li><i>01</i><h4>เลือกคุกกี้</h4><p>เลือกรสชาติ กล่อง และจำนวน</p></li>
      <li><i>02</i><h4>เลือกที่อยู่ &amp; วันรับ</h4><p>ใช้ที่อยู่เดิมหรือเพิ่มใหม่ แล้วเลือกวัน-เวลา</p></li>
      <li><i>03</i><h4>โอนเงิน</h4><p>สแกน QR หรือโอนผ่านเลขบัญชี</p></li>
      <li><i>04</i><h4>อัปโหลดสลิป</h4><p>ยอดตรง ขึ้นสถานะเตรียมจัดส่งทันที</p></li>
    </ol>
  </div></section>
  ${waveSVG('from-alt')}

  <section class="section"><div class="wrap"><div class="cta-band">
    <div class="cta-copy"><span class="eyebrow">Custom Orders &amp; Gifts</span><h2>มีคำถาม? คุยกับเราได้เลย</h2><p>โทรหรือแอดไลน์เพื่อสั่งทำพิเศษ ออเดอร์จำนวนมาก หรือของขวัญองค์กร</p></div>
    <div class="cta-actions"><a class="btn btn-primary btn-lg" href="tel:${SHOP.phoneTel}">${ICON.phone} ${SHOP.phoneDisplay}</a><a class="btn btn-light btn-lg" href="${SHOP.lineUrl}" target="_blank" rel="noopener">${ICON.chat} LINE ${SHOP.lineId}</a></div>
  </div></div></section>`;
};

/* ---------- สินค้า ---------- */
Pages.products = (_, q) => {
  const cat = q.cat || 'all'; const term = (q.q || '').toLowerCase();
  let list = Store.products().filter(p => p.active);
  if (cat !== 'all') list = list.filter(p => p.cat === cat);
  if (term) list = list.filter(p => (p.name + p.flavor + p.desc).toLowerCase().includes(term));
  const tabs = [['all', 'ทั้งหมด'], ...Object.entries(CATS).map(([k, c]) => [k, c.short])];
  return `<section class="page-head"><div class="wrap"><span class="eyebrow">Our Menu</span><h1>สินค้าทั้งหมด</h1><p>คุกกี้โฮมเมด อบสดใหม่ตามออเดอร์</p></div></section>
  <section class="section tight"><div class="wrap">
    <div class="toolbar">
      <div class="tabs">${tabs.map(([k, t]) => `<a class="tab ${cat === k ? 'on' : ''}" href="#/products?cat=${k}">${t}</a>`).join('')}</div>
      <div class="search-wrap">${ICON.search}<input class="search" id="searchBox" placeholder="ค้นหารสชาติ..." value="${esc(q.q || '')}"></div>
    </div>
    ${cat !== 'all' ? `<p class="cat-note"><b>${CATS[cat].label}</b> – ${CATS[cat].sub}</p>` : ''}
    <div class="grid-products">${list.length ? list.map(productCard).join('') : '<p class="empty">ไม่พบสินค้าที่ค้นหา</p>'}</div>
    <div class="allergy-note"><b>ข้อมูลสารก่อภูมิแพ้:</b> ${Object.values(ALLERGENS).join(' · ')} — ผลิตในครัวที่มีการใช้ถั่วและนม โปรดตรวจสอบรายละเอียดสินค้าก่อนสั่งซื้อ</div>
  </div></section>`;
};

/* ---------- ติดต่อร้าน ---------- */
Pages.contact = () => `
  <section class="page-head"><div class="wrap"><span class="eyebrow">Contact Us</span><h1>ติดต่อร้าน</h1><p>ยินดีให้บริการและตอบทุกคำถามค่ะ</p></div></section>
  <section class="section tight"><div class="wrap contact-grid">
    <div class="contact-cards">
      <a class="card c-card" href="tel:${SHOP.phoneTel}"><span>${ICON.phone}</span><div><small>โทรศัพท์</small><b>${SHOP.phoneDisplay}</b></div></a>
      <a class="card c-card" href="${SHOP.lineUrl}" target="_blank" rel="noopener"><span>${ICON.chat}</span><div><small>LINE ID</small><b>${SHOP.lineId}</b></div></a>
      <div class="card c-card"><span>${ICON.clock}</span><div><small>เวลาทำการ</small><b>${SHOP.hours}</b></div></div>
      <div class="card c-card"><span>${ICON.pin}</span><div><small>ที่อยู่ร้าน</small><b>${SHOP.address}</b></div></div>
      <div class="card c-card"><span>${ICON.mail}</span><div><small>อีเมล</small><b>${SHOP.email}</b></div></div>
    </div>
    <div class="card pad">
      <h3>ส่งข้อความถึงร้าน</h3>
      <form id="contactForm" novalidate>
        ${field({ name: 'name', label: 'ชื่อ' })}${field({ name: 'phone', label: 'เบอร์โทรกลับ', type: 'tel' })}
        <label class="field"><span>ข้อความ <b class="req">*</b></span><textarea name="msg" rows="4" placeholder="สอบถามสินค้า สั่งทำพิเศษ ฯลฯ"></textarea><em class="err"></em></label>
        <button class="btn btn-primary btn-block">ส่งข้อความ</button>
      </form>
    </div>
  </div>
  <div class="wrap mt"><div class="faq">
    <h3>คำถามที่พบบ่อย</h3>
    <details><summary>มีค่าจัดส่งไหม?</summary><p>ค่าจัดส่งคิดตามจริงขึ้นอยู่กับระยะทางและช่องทางการจัดส่ง ทางร้านจะแจ้งรายละเอียดเพิ่มเติมให้ทราบภายหลังครับ</p></details>
    <details><summary>ต้องสั่งล่วงหน้ากี่วัน?</summary><p>คุกกี้อบตามออเดอร์ สามารถเลือกวันรับได้ตั้งแต่วันถัดไป ตามกำลังผลิตของร้านในแต่ละวัน</p></details>
    <details><summary>ชำระเงินอย่างไร?</summary><p>สแกน QR PromptPay หรือโอนเข้าบัญชีธนาคาร แล้วอัปโหลดสลิปในเว็บไซต์</p></details>
    <details><summary>แพ้ถั่วหรือนม ทานได้ไหม?</summary><p>ดูข้อมูลสารก่อภูมิแพ้ในหน้าสินค้าแต่ละชิ้น หากมีข้อสงสัยโปรดโทรสอบถามก่อนสั่งซื้อ</p></details>
  </div></div></section>`;

/* ---------- สมัคร / เข้าสู่ระบบ ---------- */
const authShell = (title, sub, body, foot) => `<section class="auth"><div class="wrap auth-in">
  <div class="auth-art"><div>${cookieSVG('#DDA864', '#4A2A1A', 5, 180)}</div><h2>${SHOP.name}</h2><p>สมัครสมาชิกครั้งเดียว<br>ระบบจำโปรไฟล์และที่อยู่ให้ ไม่ต้องกรอกซ้ำ</p></div>
  <div class="card pad auth-card"><h1>${title}</h1><p class="muted">${sub}</p>${body}<div class="auth-foot">${foot}</div></div></div></section>`;

Pages.signup = () => Store.me() ? (go('#/profile'), '') : authShell('สมัครสมาชิก', 'กรอกข้อมูลเพื่อสร้างบัญชี และยืนยันตัวตนด้วยรหัสที่ส่งทางอีเมล', `
  <form id="signupForm" novalidate>
    <div class="grid2">${field({ name: 'firstName', label: 'ชื่อ' })}${field({ name: 'lastName', label: 'นามสกุล' })}</div>
    ${field({ name: 'email', label: 'อีเมล', type: 'email', ph: 'name@example.com', attrs: 'inputmode="email" autocomplete="email"', hint: 'ระบบจะส่งรหัสยืนยันตัวตนไปยังอีเมลนี้' })}
    ${field({ name: 'password', label: 'รหัสผ่าน', type: 'password', hint: 'อย่างน้อย 6 ตัวอักษร' })}
    ${field({ name: 'password2', label: 'ยืนยันรหัสผ่าน', type: 'password' })}
    <label class="check"><input type="checkbox" name="agree"> <span>ยอมรับเงื่อนไขการใช้งานและนโยบายความเป็นส่วนตัว</span></label><em class="err" data-for="agree"></em>
    <button class="btn btn-primary btn-block btn-lg">สมัครสมาชิก &amp; ส่งรหัสยืนยันทางอีเมล</button>
  </form>`, 'มีบัญชีอยู่แล้ว? <a href="#/login">เข้าสู่ระบบ</a>');

Pages.login = () => Store.me() ? (go('#/home'), '') : authShell('เข้าสู่ระบบ', 'เข้าสู่ระบบด้วยอีเมล เพื่อดึงโปรไฟล์และที่อยู่เดิมของคุณขึ้นมาทันที', `
  <form id="loginForm" novalidate>
    ${field({ name: 'email', label: 'อีเมล', type: 'email', ph: 'name@example.com', attrs: 'inputmode="email" autocomplete="email"' })}
    ${field({ name: 'password', label: 'รหัสผ่าน', type: 'password' })}
    <div class="right"><a href="#" data-act="forgot">ลืมรหัสผ่าน?</a></div>
    <button class="btn btn-primary btn-block btn-lg">เข้าสู่ระบบ</button>
  </form>`, 'ยังไม่มีบัญชี? <a href="#/signup">สมัครสมาชิก</a>');

function openEmailVerifyModal(email) {
  let cooldown = 60;
  let cdTimer = null;
  openModal(`<h3>ยืนยันตัวตนทางอีเมล</h3>
    <p class="muted">ส่งรหัสยืนยันตัวตนไปที่ <b>${esc(email)}</b> แล้ว</p>
    <p class="muted sm mt-s">กรุณาตรวจสอบกล่องขาเข้าหรือโฟลเดอร์สแปม แล้วนำรหัสตัวเลขที่ได้รับมากรอกด้านล่าง</p>
    <form id="emailOtpForm" data-email="${esc(email)}" novalidate class="mt-s">
      ${field({ name: 'otp', label: 'รหัสยืนยันจากอีเมล', ph: 'กรอกรหัส 6–8 หลัก', attrs: 'inputmode="numeric" maxlength="8" autocomplete="one-time-code"' })}
      <button class="btn btn-primary btn-block btn-lg">ยืนยันรหัส</button>
      <button type="button" class="btn btn-ghost btn-block" id="resendOtpBtn" disabled>ส่งรหัสอีกครั้ง (60s)</button>
    </form>`, 'sm');

  const btn = $('#resendOtpBtn');
  const startTimer = () => {
    cooldown = 60;
    if (cdTimer) clearInterval(cdTimer);
    btn.disabled = true;
    btn.textContent = `ส่งรหัสอีกครั้ง (${cooldown}s)`;
    cdTimer = setInterval(() => {
      if (!document.body.contains(btn)) { clearInterval(cdTimer); return; }
      cooldown--;
      if (cooldown <= 0) { clearInterval(cdTimer); btn.disabled = false; btn.textContent = 'ส่งรหัสอีกครั้ง'; }
      else btn.textContent = `ส่งรหัสอีกครั้ง (${cooldown}s)`;
    }, 1000);
  };
  startTimer();

  btn.addEventListener('click', async () => {
    btn.disabled = true;
    const r = await Store.resendSignupOtp(email);
    if (r.error) { toast(r.error, 'err'); btn.disabled = false; return; }
    toast('ส่งรหัสยืนยันไปที่อีเมลอีกครั้งแล้ว');
    startTimer();
  });

  $('#emailOtpForm').addEventListener('submit', async e => {
    e.preventDefault();
    const f = e.target; clearErrs(f);
    const code = (fd(f).otp || '').replace(/\s+/g, '');
    if (!/^\d{6,8}$/.test(code)) { setErr(f, 'otp', 'กรุณากรอกรหัสตัวเลข 6–8 หลักที่ได้รับทางอีเมล'); return; }
    setBusy(f, true);
    const r = await Store.verifySignupOtp(email, code);
    setBusy(f, false);
    if (r.error) { setErr(f, 'otp', r.error); return; }
    if (cdTimer) clearInterval(cdTimer);
    closeModal(); renderHeader();
    toast(`ยืนยันอีเมลสำเร็จ ยินดีต้อนรับคุณ ${r.user?.firstName || ''}`);
    afterLogin();
  });
}

/* ---------- ตะกร้า ---------- */
Pages.cart = () => {
  const lines = Store.cartLines();
  if (!lines.length) return `<section class="wrap page">${stepper(1)}<div class="empty-state"><div class="empty-ico">${ICON.cart}</div><h2>ตะกร้าของคุณยังว่างอยู่</h2><p>มาเลือกคุกกี้อร่อย ๆ กันเลย</p><a class="btn btn-primary" href="#/products">เลือกซื้อสินค้า</a></div></section>`;
  const cp = Store.coupon();
  return `<section class="wrap page">${stepper(1)}<h1 class="page-title">ตะกร้าสินค้า</h1>
  <div class="cart-grid">
    <div class="card">
      ${lines.map(l => `<div class="cart-line">
        <div class="cl-art">${productArt(l.p)}</div>
        <div class="cl-info"><b>${esc(l.p.name)}</b><small>${esc(l.p.flavor)} · ${CATS[l.p.cat].short}</small><small>${price(l.p.price)}/${CATS[l.p.cat].unit}</small></div>
        <div class="qty"><button data-act="cart-dec" data-id="${l.id}" aria-label="ลด">−</button><input value="${l.qty}" readonly><button data-act="cart-inc" data-id="${l.id}" aria-label="เพิ่ม">+</button></div>
        <div class="cl-sum">${price(l.qty * l.p.price)}</div>
        <button class="icon-btn" data-act="cart-rm" data-id="${l.id}" aria-label="ลบ">${ICON.trash}</button>
      </div>`).join('')}
    </div>
    <aside class="card pad sum">
      <h3>สรุปคำสั่งซื้อ</h3>
      <div class="coupon"><input id="couponIn" placeholder="โค้ดส่วนลด" value="${cp || ''}"><button class="btn btn-soft btn-sm" data-act="coupon">ใช้โค้ด</button></div>
      ${summaryRows(lines.map(l => ({ name: `${l.p.name} × ${l.qty}`, amt: l.qty * l.p.price })), Store.subtotal(), Store.discount(), Store.total(), cp)}
      <button class="btn btn-primary btn-block btn-lg" data-act="to-checkout">ดำเนินการชำระเงิน →</button>
      <a class="btn btn-ghost btn-block" href="#/products">เลือกสินค้าเพิ่ม</a>
    </aside>
  </div></section>`;
};

function summaryRows(items, sub, disc, total, coupon) {
  return `<div class="rows">
    ${items.map(i => `<div><span>${esc(i.name)}</span><span>${money(i.amt)}</span></div>`).join('')}
    <hr>
    <div><span>ยอดสินค้า</span><span>${money(sub)}</span></div>
    ${disc ? `<div class="disc"><span>ส่วนลด (${esc(coupon)})</span><span>−${money(disc)}</span></div>` : ''}
    <div><span>ค่าจัดส่ง</span><span class="muted">แจ้งเพิ่มเติมภายหลัง</span></div>
    <div class="total"><span>ยอดสินค้าทั้งหมด</span><span>${money(total)}</span></div>
  </div>`;
}

/* ---------- เช็คเอาต์ ---------- */
Pages.checkout = () => {
  const u = Store.me(); const lines = Store.cartLines();
  if (!lines.length) { go('#/cart'); return ''; }
  const slots = Store.slots(); const pcs = Store.cartPieces();
  const saved = u.addresses || [];
  const days = [];
  const start = new Date(); start.setHours(0, 0, 0, 0); start.setDate(start.getDate() + slots.leadDays);
  for (let i = 0; i < 14; i++) {
    const d = new Date(start); d.setDate(start.getDate() + i); const iso = Store.isoDate(d);
    const closed = slots.closedDays.includes(d.getDay()); const left = slots.capacity - Store.usedPieces(iso);
    days.push({ iso, d, closed, left, full: !closed && left < pcs });
  }
  const dateChip = x => {
    const dis = x.closed || x.full;
    return `<label class="chip ${dis ? 'dis' : ''}"><input type="radio" name="date" value="${x.iso}" ${dis ? 'disabled' : ''}>
      <b>${x.d.toLocaleDateString('th-TH', { weekday: 'short' })}</b><span>${x.d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' })}</span>
      <small>${x.closed ? 'ร้านปิด' : x.full ? 'คิวเต็ม' : `เหลือ ${Math.max(0, x.left)} ชิ้น`}</small></label>`;
  };
  return `<section class="wrap page">${stepper(2)}<h1 class="page-title">ที่อยู่ &amp; วันรับสินค้า</h1>
  <form id="checkoutForm" class="checkout-grid" novalidate>
    <div class="stack">
      <div class="card pad">
        <h2 class="h-num"><i>1</i> ที่อยู่สำหรับจัดส่ง</h2>
        <div class="seg">
          <label><input type="radio" name="addrMode" value="saved" ${saved.length ? 'checked' : 'disabled'}><span>${ICON.pin} ใช้ที่อยู่เดิมที่เคยกรอก${saved.length ? ` (${saved.length})` : ''}</span></label>
          <label><input type="radio" name="addrMode" value="new" ${saved.length ? '' : 'checked'}><span>${ICON.plus} ใช้ที่อยู่ใหม่</span></label>
        </div>
        <div id="savedBox" ${saved.length ? '' : 'hidden'}>
          ${saved.map((a, i) => `<label class="addr-opt"><input type="radio" name="addrId" value="${a.id}" ${i === 0 ? 'checked' : ''}>
            <div><b>${esc(a.label)}</b> <small>${esc(a.first)} ${esc(a.last)} · ${esc(a.phone)}</small><p>${esc(addrText(a))}</p></div></label>`).join('')}
          ${saved.length ? '' : '<p class="muted">ยังไม่มีที่อยู่ที่บันทึกไว้</p>'}
        </div>
        <div id="newBox" ${saved.length ? 'hidden' : ''}>
          <p class="muted sm">กรุณากรอกข้อมูลให้ครบทุกช่อง จึงจะไปขั้นตอนต่อไปได้</p>
          ${addrFields('n_', { first: u.firstName, last: u.lastName, phone: u.phone })}
          <div class="save-addr">
            <label class="check"><input type="checkbox" name="saveAddr" checked> <span>บันทึกที่อยู่นี้ไว้ใช้ครั้งต่อไป</span></label>
            ${field({ name: 'n_label', label: 'ตั้งชื่อที่อยู่', req: false, ph: 'เช่น บ้าน, หอพัก, ที่ทำงาน' })}
          </div>
        </div>
      </div>

      <div class="card pad">
        <h2 class="h-num"><i>2</i> เลือกวัน-เวลารับคุกกี้</h2>
        <p class="muted sm">คุกกี้อบสดตามออเดอร์ · ตัวเลขคือจำนวนชิ้นที่ร้านรับผลิตได้ในวันนั้น (ออเดอร์นี้ ${pcs} ชิ้น)</p>
        <div class="chips">${days.map(dateChip).join('')}</div>
        <em class="err block" id="dateErr"></em>
        <h4 class="mt-s">ช่วงเวลา</h4>
        <div class="chips times">
          ${slots.times.map(t => `<label class="chip"><input type="radio" name="time" value="${esc(t)}"><b>${esc(t)} น.</b></label>`).join('')}
          <label class="chip"><input type="radio" name="time" value="สะดวกทุกเวลา"><b>สะดวกทุกเวลา</b></label>
          <label class="chip"><input type="radio" name="time" value="__custom__"><b>กำหนดเวลาเอง</b></label>
        </div>
        <div id="customTimeBox" class="custom-time" hidden>
          <label class="field"><span>เลือกเวลาที่ต้องการ (เลือกเวลาไหนก็ได้) <b class="req">*</b></span>
            <input type="time" name="customTime" value="10:00">
            <em class="err"></em></label>
        </div>
        <em class="err block" id="timeErr"></em>
      </div>

      <div class="card pad">
        <h2 class="h-num"><i>3</i> หมายเหตุคำสั่งซื้อ <small class="muted">(ไม่บังคับ)</small></h2>
        <textarea name="note" rows="3" placeholder="เช่น ขอเขียนการ์ดอวยพร / แพ็กเป็นของขวัญ / แพ้ถั่ว"></textarea>
      </div>
    </div>
    <aside class="card pad sum sticky">
      <h3>สรุปคำสั่งซื้อ</h3>
      ${summaryRows(lines.map(l => ({ name: `${l.p.name} × ${l.qty}`, amt: l.qty * l.p.price })), Store.subtotal(), Store.discount(), Store.total(), Store.coupon())}
      <button class="btn btn-primary btn-block btn-lg">ไปหน้าชำระเงิน →</button>
      <a class="btn btn-ghost btn-block" href="#/cart">← กลับไปแก้ไขตะกร้า</a>
    </aside>
  </form></section>`;
};

/* ---------- ชำระเงิน ---------- */
Pages.payment = ([id]) => {
  const o = Store.order(id); const u = Store.me();
  if (!o || !u || (o.userId !== u.id && u.role !== 'admin')) { go('#/orders'); return ''; }
  if (o.status !== 'pending') { go('#/order/' + id); return ''; }
  const b = SHOP.bank;
  return `<section class="wrap page">${stepper(3)}<h1 class="page-title">ชำระเงิน</h1>
  <div class="pay-grid summary-left">
    <aside class="card pad sum">${orderSummary(o)}</aside>
    <div class="card pad pay-main">
      <div class="pay-top"><div><small class="muted">เลขที่คำสั่งซื้อ</small><h2>${o.id}</h2></div><div class="pay-amt"><small>ยอดที่ต้องชำระ</small><b>${money(o.total)}</b></div></div>
      <div class="pay-methods">
        <div class="pay-qr">
          <h4>สแกน QR PromptPay</h4>
          <div class="qr-box qr-photo-box"><img class="qr-photo" src="${b.qrImage}" alt="Thai QR Payment ${esc(b.holder)}"></div>
          <small class="muted">รับเงินได้จากทุกธนาคาร · ชื่อบัญชี ${esc(b.holder)}</small>
        </div>
        <div class="pay-bank"><h4>หรือโอนเข้าบัญชี</h4>
          <dl><dt>ธนาคาร</dt><dd>${b.name}</dd><dt>เลขบัญชี</dt><dd class="acc">${b.account} <button class="btn btn-soft btn-sm" data-act="copy" data-v="${b.accountRaw || b.account.replace(/-/g, '')}">คัดลอก</button></dd><dt>ชื่อผู้รับ</dt><dd>${b.holder}</dd><dt>ยอดโอน</dt><dd><b>${money(o.total)}</b></dd></dl>
          <p class="muted sm">กรุณาโอนยอดให้ตรงกับยอดคำสั่งซื้อ แล้วกดปุ่มด้านล่างเพื่ออัปโหลดสลิป</p>
        </div>
      </div>
      <a class="btn btn-primary btn-block btn-lg" href="#/upload/${o.id}">โอนเงินแล้ว → แจ้งชำระเงิน / อัปโหลดสลิป</a>
      <button class="btn btn-ghost btn-block" data-act="cancel-order" data-id="${o.id}">ยกเลิกคำสั่งซื้อ</button>
    </div>
  </div></section>`;
};

function fmtPickupTime(t) { return t === 'สะดวกทุกเวลา' ? t : `เวลา ${esc(t)} น.`; }

function orderSummary(o) {
  return `<h3>รายการสั่งซื้อ</h3>${summaryRows(o.items.map(i => ({ name: `${i.name} × ${i.qty}`, amt: i.qty * i.price })), o.subtotal, o.discount, o.total, o.coupon)}
  <div class="info-block"><b class="ico-label">${ICON.pin} ที่อยู่จัดส่ง</b><p>${esc(o.address.first)} ${esc(o.address.last)} · ${esc(o.address.phone)}<br>${esc(addrText(o.address))}</p></div>
  <div class="info-block"><b class="ico-label">${ICON.calendar} วันรับคุกกี้</b><p>${fmtDate(o.pickup.date)}<br>${fmtPickupTime(o.pickup.time)}</p></div>
  ${o.note ? `<div class="info-block"><b class="ico-label">${ICON.note} หมายเหตุ</b><p>${esc(o.note)}</p></div>` : ''}`;
}

/* ---------- แจ้งชำระเงิน ---------- */
Pages.upload = ([id]) => {
  const o = Store.order(id); const u = Store.me();
  if (!o || !u || o.userId !== u.id) { go('#/orders'); return ''; }
  if (o.status !== 'pending') { go('#/order/' + id); return ''; }
  return `<section class="wrap page">${stepper(4)}<h1 class="page-title">แจ้งชำระเงิน</h1>
  <div class="pay-grid summary-left">
    <aside class="card pad sum">${orderSummary(o)}</aside>
    <form class="card pad" id="slipForm" data-id="${o.id}" novalidate>
      <div class="pay-top"><div><small class="muted">เลขที่คำสั่งซื้อ</small><h2>${o.id}</h2></div><div class="pay-amt"><small>ยอดที่ต้องชำระ</small><b>${money(o.total)}</b></div></div>
      <label class="drop" id="drop"><input type="file" id="slipFile" accept="image/*" hidden>
        <div id="dropInner"><span class="drop-ico">${ICON.upload}</span><b>อัปโหลดสลิปการโอนเงิน</b><small>คลิก หรือลากไฟล์รูปมาวางที่นี่ (JPG / PNG)</small></div></label>
      <em class="err block" id="slipErr"></em>
      ${field({ name: 'amount', label: 'ยอดเงินที่โอน (บาท)', type: 'number', attrs: 'step="0.01" min="0" inputmode="decimal"', ph: `เช่น ${o.total}`, hint: 'กรอกตามที่ปรากฏในสลิป' })}
      <button class="btn btn-primary btn-block btn-lg">ยืนยันการแจ้งชำระเงิน</button>
      <a class="btn btn-ghost btn-block" href="#/payment/${o.id}">← กลับไปหน้าชำระเงิน</a>
    </form>
  </div></section>`;
};

/* ---------- รายละเอียดคำสั่งซื้อ ---------- */
Pages.order = ([id], q) => {
  const o = Store.order(id); const u = Store.me();
  if (!o || !u || (o.userId !== u.id && u.role !== 'admin')) { go('#/orders'); return ''; }
  const st = STATUS[o.status] || { label: o.status, tone: '', step: 0 };
  const trackLine = o.trackingNote ? `<p class="mt-xs"><b>ข้อมูลจัดส่ง:</b> ${esc(o.trackingNote)}</p>` : '';
  const banner = {
    pending: `<div class="banner warn"><span class="banner-ico">${ICON.clock}</span><div><h2>รอชำระเงิน</h2><p>${o.adminNote ? `ข้อความจากร้าน: ${esc(o.adminNote)}` : 'กรุณาชำระเงินและอัปโหลดสลิปเพื่อยืนยันคำสั่งซื้อ'}</p></div><a class="btn btn-primary" href="#/payment/${o.id}">ชำระเงิน / อัปโหลดสลิป</a></div>`,
    review: `<div class="banner info"><span class="banner-ico">${ICON.search}</span><div><h2>ร้านกำลังตรวจสอบสลิปของคุณ</h2><p>ได้รับสลิปยอด ${money(o.slip?.amount || 0)} แล้ว แอดมินกำลังตรวจสอบและอนุมัติเพื่อเตรียมจัดส่งให้เร็วที่สุด</p></div></div>`,
    paid: `<div class="banner ok"><span class="banner-ico pop">${ICON.checkCircle}</span><div><h2>ชำระเงินสำเร็จ – กำลังเตรียมสินค้า</h2><p>ร้านได้รับยอดชำระแล้ว กำลังเตรียมอบคุกกี้สดใหม่ รับสินค้า ${fmtDate(o.pickup.date)} ${fmtPickupTime(o.pickup.time)}</p>${trackLine}</div></div>`,
    preparing: `<div class="banner info"><span class="banner-ico pop">${ICON.checkCircle}</span><div><h2>กำลังเตรียมสินค้า</h2><p>ร้านกำลังอบและเตรียมคุกกี้ตามคำสั่งซื้อของคุณ · รับสินค้า ${fmtDate(o.pickup.date)} ${fmtPickupTime(o.pickup.time)}</p>${trackLine}</div></div>`,
    packed: `<div class="banner info"><span class="banner-ico">${ICON.box}</span><div><h2>แพ็กสินค้าเรียบร้อยแล้ว</h2><p>คุกกี้ของคุณแพ็กเสร็จพร้อมส่งมอบแล้ว · รับสินค้า ${fmtDate(o.pickup.date)} ${fmtPickupTime(o.pickup.time)}</p>${trackLine}</div></div>`,
    shipping: `<div class="banner info"><span class="banner-ico">${ICON.truck}</span><div><h2>กำลังจัดส่งสินค้า</h2><p>คำสั่งซื้อของคุณอยู่ระหว่างการจัดส่งไปยังปลายทาง</p>${trackLine}</div></div>`,
    delivered: `<div class="banner ok"><span class="banner-ico">${ICON.gift}</span><div><h2>จัดส่งสำเร็จเรียบร้อย</h2><p>ขอบคุณที่อุดหนุน Bake All Night หวังว่าคุกกี้จะอร่อยถูกใจนะครับ</p>${trackLine}</div></div>`,
    cancel_requested: `<div class="banner warn"><span class="banner-ico">${ICON.clock}</span><div><h2>ส่งคำขอยกเลิกออเดอร์แล้ว (รอร้านพิจารณา)</h2><p>เหตุผลที่แจ้ง: ${esc(o.cancelReason || '—')} · แอดมินกำลังตรวจสอบและจะแจ้งผลให้ทราบโดยเร็ว</p></div></div>`,
    cancelled: `<div class="banner bad"><span class="banner-ico">${ICON.x}</span><div><h2>คำสั่งซื้อนี้ถูกยกเลิก</h2>${o.adminNote ? `<p>${esc(o.adminNote)}</p>` : ''}</div></div>`
  }[o.status] || '';
  const tl = ['สั่งซื้อแล้ว', 'ตรวจสอบสลิป', 'กำลังเตรียมสินค้า', 'แพ็กแล้ว', 'จัดส่งแล้ว', 'สำเร็จ'];
  const cur = st.step;
  const canRequestCancel = ['review', 'paid', 'preparing'].includes(o.status) && o.userId === u.id;
  const canDirectCancel = o.status === 'pending' && o.userId === u.id;

  return `<section class="wrap page"><a class="back" href="#/orders">← คำสั่งซื้อของฉัน</a>
  ${q.done && (o.status === 'paid' || o.status === 'preparing') ? '<div class="confetti" aria-hidden="true">' + Array.from({ length: 24 }, (_, i) => `<i class="c-bit b${i % 3}" style="left:${i * 4.2}%;animation-delay:${(i % 8) * .15}s"></i>`).join('') + '</div>' : ''}
  ${banner}
  ${cur >= 0 ? `<ol class="timeline">${tl.map((t, i) => `<li class="${i <= cur ? 'on' : ''}"><i>${i <= cur ? ICON.check : ''}</i><span>${t}</span></li>`).join('')}</ol>` : ''}
  <div class="pay-grid"><div class="card pad"><div class="pay-top"><div><small class="muted">เลขที่คำสั่งซื้อ</small><h2>${o.id}</h2><small class="muted">สั่งเมื่อ ${fmtDT(o.createdAt)}</small></div><span class="status ${st.tone}">${st.label}</span></div>
    ${o.trackingNote ? `<div class="info-block"><b class="ico-label">${ICON.truck} สถานะ / ข้อมูลจัดส่งจากร้าน</b><p>${esc(o.trackingNote)}</p></div>` : ''}
    ${o.adminNote && o.status !== 'pending' && o.status !== 'cancelled' ? `<div class="info-block"><b>หมายเหตุจากร้าน</b><p>${esc(o.adminNote)}</p></div>` : ''}
    ${o.slip ? `<div class="slip-view"><b>สลิปที่แจ้ง</b>${Store.slipUrlCached(o.slip.path) ? `<img src="${Store.slipUrlCached(o.slip.path)}" alt="สลิป">` : '<p class="muted sm">กำลังโหลดรูปสลิป...</p>'}<small class="muted">ยอดที่แจ้ง ${money(o.slip.amount)} · ${fmtDT(o.slip.at)}</small></div>` : ''}
    <h4>ประวัติสถานะ</h4><ul class="hist">${o.history.slice().reverse().map(h => `<li><b>${STATUS[h.status]?.label || h.status}</b><small>${fmtDT(h.at)}</small></li>`).join('')}</ul>
    ${(canDirectCancel || canRequestCancel) ? `<hr><div class="row-gap">
      ${canDirectCancel ? `<button class="btn btn-ghost" data-act="cancel-order" data-id="${o.id}">ยกเลิกคำสั่งซื้อ</button>` : ''}
      ${canRequestCancel ? `<button class="btn btn-ghost" data-act="request-cancel" data-id="${o.id}">ขอยกเลิกออเดอร์</button>` : ''}
    </div>` : ''}
    </div>
    <aside class="card pad sum">${orderSummary(o)}</aside></div></section>`;
};

Pages.orders = () => {
  const u = Store.me(); if (!u) { DB.set('next', '#/orders'); go('#/login'); return ''; }
  const os = Store.orders().filter(o => o.userId === u.id);
  return `<section class="page-head"><div class="wrap"><span class="eyebrow">My Orders</span><h1>ประวัติการสั่งซื้อ</h1></div></section>
  <section class="section tight"><div class="wrap">${os.length ? `<div class="order-list">${os.map(o => {
    const st = STATUS[o.status] || { label: o.status, tone: '' };
    return `<a class="card order-card" href="#/order/${o.id}">
    <div><b>${o.id}</b><small class="muted">${fmtDT(o.createdAt)}</small><p>${o.items.map(i => `${esc(i.name)} ×${i.qty}`).join(', ')}</p><small class="ico-label">${ICON.calendar} รับ ${fmtDate(o.pickup.date, { day: 'numeric', month: 'short', year: 'numeric' })} · ${esc(o.pickup.time)}</small></div>
    <div class="oc-right"><span class="status ${st.tone}">${st.label}</span><b>${money(o.total)}</b></div></a>`;
  }).join('')}</div>`
    : `<div class="empty-state"><div class="empty-ico">${ICON.box}</div><h2>ยังไม่มีคำสั่งซื้อ</h2><a class="btn btn-primary" href="#/products">เริ่มเลือกซื้อ</a></div>`}</div></section>`;
};

/* ---------- โปรไฟล์ ---------- */
function profileAdminMiniHTML(u) {
  if (!Store.isAllowedAdmin()) return '';
  const os = Store.orders();
  const ps = Store.products();
  const online = Store.onlineUsers().length;
  const revList = os.filter(o => o.status === 'review');
  const cancelList = os.filter(o => o.status === 'cancel_requested');
  const prepCount = os.filter(o => ['paid', 'preparing', 'packed', 'shipping'].includes(o.status)).length;
  const revenue = os.filter(o => ['paid', 'preparing', 'packed', 'shipping', 'delivered'].includes(o.status)).reduce((n, o) => n + o.total, 0);
  const lowCount = ps.filter(p => p.stock <= 10).length;
  const unreadChats = Store.adminUnreadChats();
  const urgent = [...cancelList, ...revList].slice(0, 3);

  return `<div class="card pad profile-admin">
    <div class="row-between pa-head">
      <div>
        <span class="eyebrow" style="margin-bottom:4px">ADMIN QUICK VIEW</span>
        <h3 style="margin-bottom:2px">หน้าแอดมินแบบย่อ</h3>
        <small class="muted">สิทธิ์ผู้ดูแลร้าน: ${esc(u.email)}</small>
      </div>
      <div class="row-gap">
        <a class="btn btn-soft btn-sm" href="#/admin">เปิดแอดมินแบบย่อ</a>
        <a class="btn btn-primary btn-sm" href="/admin/">เปิดแอดมินแบบเต็ม</a>
      </div>
    </div>

    <div class="stat-grid pa-stats">
      <div class="stat ok"><b><span class="dot-live"></span>${online}</b><span>ออนไลน์ตอนนี้</span></div>
      <div class="stat warn"><b>${revList.length}</b><span>รอตรวจสลิป</span></div>
      <div class="stat ${cancelList.length ? 'bad' : ''}"><b>${cancelList.length}</b><span>คำขอยกเลิก</span></div>
      <div class="stat ok"><b>${prepCount}</b><span>กำลังเตรียม / ส่ง</span></div>
      <div class="stat wide"><b>${money(revenue)}</b><span>รายได้ที่ยืนยันแล้ว</span></div>
    </div>

    <div class="pa-foot">
      <div class="row-gap">
        <span class="status ${lowCount ? 'warn' : 'ok'}">สต็อกใกล้หมด ${lowCount} รายการ</span>
        <span class="status ${unreadChats ? 'info' : ''}">แชทลูกค้ายังไม่อ่าน ${unreadChats} ข้อความ</span>
      </div>
      ${urgent.length ? `<div class="pa-urgent">${urgent.map(o => `<a class="pa-item" href="#/admin">
        <span><b>${o.id}</b> · ${esc(o.customer)} (${money(o.total)})</span>
        <span class="status ${STATUS[o.status]?.tone || ''}">${STATUS[o.status]?.label || o.status}</span>
      </a>`).join('')}</div>` : '<p class="muted sm">ไม่มีสลิปหรือคำขอยกเลิกค้างตรวจในขณะนี้</p>'}
    </div>
  </div>`;
}

Pages.profile = () => {
  const u = Store.me(); if (!u) { DB.set('next', '#/profile'); go('#/login'); return ''; }
  return `<section class="page-head"><div class="wrap"><span class="eyebrow">My Profile</span><h1>โปรไฟล์ของฉัน</h1></div></section>
  <section class="section tight"><div class="wrap">
    ${profileAdminMiniHTML(u)}
    <div class="profile-grid">
    <div class="card pad"><h3>ข้อมูลส่วนตัว</h3>
      <form id="profileForm" novalidate>
        <div class="grid2">${field({ name: 'firstName', label: 'ชื่อ', value: u.firstName })}${field({ name: 'lastName', label: 'นามสกุล', value: u.lastName })}</div>
        ${u.email ? field({ name: 'email', label: 'อีเมล', type: 'email', value: u.email, req: false, attrs: 'readonly', hint: 'อีเมลที่ยืนยันตัวตนแล้ว' }) : ''}
        ${field({ name: 'phone', label: 'เบอร์โทรศัพท์', type: 'tel', value: u.phone, req: false, attrs: 'inputmode="tel" maxlength="12"', hint: 'ใช้สำหรับติดต่อจัดส่ง (ไม่บังคับ)' })}
        <button class="btn btn-primary">บันทึกโปรไฟล์</button>
      </form>
      <hr><div class="row-gap"><a class="btn btn-soft" href="#/orders">${ICON.box} ประวัติการสั่งซื้อ</a><button class="btn btn-ghost" data-act="logout">ออกจากระบบ</button></div>
    </div>
    <div class="card pad"><div class="row-between"><h3>ที่อยู่ของฉัน</h3><button class="btn btn-soft btn-sm" data-act="addr-new">${ICON.plus} เพิ่มที่อยู่</button></div>
      ${u.addresses.length ? u.addresses.map(a => `<div class="addr-card"><div><b>${esc(a.label)}</b><small>${esc(a.first)} ${esc(a.last)} · ${esc(a.phone)}</small><p>${esc(addrText(a))}</p></div>
        <div class="row-gap"><button class="btn btn-ghost btn-sm" data-act="addr-edit" data-id="${a.id}">แก้ไข</button><button class="btn btn-ghost btn-sm" data-act="addr-del" data-id="${a.id}">ลบ</button></div></div>`).join('')
        : '<p class="muted">ยังไม่มีที่อยู่ที่บันทึกไว้ — ที่อยู่ใหม่ที่กรอกตอนสั่งซื้อจะถูกบันทึกให้อัตโนมัติ</p>'}
    </div></div></div></section>`;
};

function openAddrModal(id) {
  const u = Store.me(); const a = id ? u.addresses.find(x => x.id === id) : { first: u.firstName, last: u.lastName, phone: u.phone };
  openModal(`<h3>${id ? 'แก้ไข' : 'เพิ่ม'}ที่อยู่</h3><form id="addrForm" data-id="${id || ''}" novalidate>${addrFields('', a, true)}<button class="btn btn-primary btn-block">บันทึกที่อยู่</button></form>`);
}

/* ---------- รายละเอียดสินค้า (Overlay อยู่กับที่พร้อม View Transition + สลับดูเมนูถัดไปได้ทันที) ---------- */
function renderProductOverlayHTML(p, list, idx) {
  const out = p.stock <= 0;
  const revs = Store.reviews(p.id);
  const avg = revs.length ? (revs.reduce((n, r) => n + r.rating, 0) / revs.length).toFixed(1) : null;
  const total = list.length;
  const prevP = total > 1 ? list[(idx - 1 + total) % total] : null;
  const nextP = total > 1 ? list[(idx + 1) % total] : null;

  return `<div class="pd-ov-back" data-act="pd-close-bg">
    <div class="pd-ov-card" role="dialog" aria-modal="true" aria-label="${esc(p.name)}" data-pid="${p.id}">
      <div class="pd-ov-head">
        <div class="row-gap">
          <span class="pd-ov-count">${String(idx + 1).padStart(2, '0')} / ${String(total).padStart(2, '0')}</span>
          ${prevP ? `<button type="button" class="btn btn-ghost btn-sm" data-act="pd-prev" title="${esc(prevP.name)}">← ก่อนหน้า</button>` : ''}
          ${nextP ? `<button type="button" class="btn btn-soft btn-sm" data-act="pd-next" title="${esc(nextP.name)}">ถัดไป →</button>` : ''}
        </div>
        <button type="button" class="icon-btn" data-act="pd-close" aria-label="ปิด">${ICON.x}</button>
      </div>

      <div class="pd-ov-scroll">
        <div class="pd-ov-hero" data-pid="${p.id}">
          <div class="pd-art ${out ? 'is-out' : ''}">
            ${p.best ? '<span class="tag tag-best">ขายดี</span>' : ''}
            ${out ? '<span class="tag tag-out">สินค้าหมด</span>' : p.stock <= 10 ? `<span class="tag tag-low">เหลือ ${p.stock} ${CATS[p.cat].unit}</span>` : ''}
            ${productArt(p)}
          </div>

          <div class="pd-info">
            <span class="p-cat pd-stagger" style="--st:1">${CATS[p.cat].label}${p.pieces > 1 ? ` · ${p.pieces} ชิ้น` : ''}</span>
            <h2 class="pd-title">${esc(p.name)}</h2>
            <p class="p-flavor pd-stagger" style="--st:2">${esc(p.flavor)}</p>
            <div class="rating pd-stagger" id="pdRating" style="--st:2">${avg ? `${ICON.star} ${avg} (${revs.length} รีวิว)` : '<span class="muted">อบสดใหม่ตามออเดอร์</span>'}</div>

            <div class="p-price big pd-price">${price(p.price)}<small>/${CATS[p.cat].unit}</small></div>

            <p class="pd-desc pd-stagger" style="--st:3">${esc(p.desc)}</p>

            <div class="pd-meta pd-stagger" style="--st:4">
              <div class="pd-meta-block"><h4>ส่วนผสมหลัก</h4><p class="muted">${esc(p.ingredients || 'เนยแท้ ช็อกโกแลตคุณภาพ แป้งสาลี')}</p></div>
              <div class="pd-meta-block"><h4>สารก่อภูมิแพ้</h4><div class="allergen-list">${(p.allergens || []).map(a => `<span>${ALLERGENS[a]}</span>`).join('')}</div></div>
            </div>

            <div class="pd-buy pd-stagger" style="--st:5">
              <div class="qty" data-qty><button type="button" data-act="q-dec" aria-label="ลด">−</button><input value="1" inputmode="numeric" aria-label="จำนวน"><button type="button" data-act="q-inc" aria-label="เพิ่ม">+</button></div>
              <button class="btn btn-primary" data-act="add" data-id="${p.id}" ${out ? 'disabled' : ''}>${ICON.cart} เพิ่มลงตะกร้า</button>
              <button class="btn btn-soft" data-act="buy-now" data-id="${p.id}" ${out ? 'disabled' : ''}>สั่งซื้อเลย</button>
            </div>
            <small class="muted pd-stagger" style="--st:5">${out ? 'สินค้าหมดชั่วคราว' : `พร้อมจำหน่าย · คงเหลือ ${p.stock} ${CATS[p.cat].unit}`}</small>
          </div>
        </div>

        <div class="pd-ov-reviews" id="pdReviewsBox">
          ${renderProductReviewsHTML(p)}
        </div>
      </div>

      ${total > 1 ? `<div class="pd-strip" role="tablist" aria-label="สลับดูสินค้าอื่น">
        ${list.map((item, i) => `<button type="button" class="pd-strip-item ${item.id === p.id ? 'on' : ''}" data-act="pd-jump" data-id="${item.id}" data-dir="${i >= idx ? 1 : -1}">
          <span>${esc(item.name)}</span>
          <small>${price(item.price)}</small>
        </button>`).join('')}
      </div>` : ''}
    </div>
  </div>`;
}

/* ---------- รายละเอียดสินค้า (หน้าเต็มสำหรับลิงก์ตรง #/product/:id) ---------- */
function renderProductReviewsHTML(p) {
  const revs = Store.reviews(p.id);
  const u = Store.me();
  const avg = revs.length ? (revs.reduce((n, r) => n + r.rating, 0) / revs.length).toFixed(1) : null;
  return `
    <div class="row-between">
      <h3>รีวิวจากลูกค้า</h3>
      <div class="rating">${avg ? `${ICON.star} <b>${avg}</b> <span class="muted">(${revs.length} รีวิว)</span>` : '<span class="muted sm">ยังไม่มีรีวิว</span>'}</div>
    </div>
    <div class="pd-rv-list mt-s">
      ${revs.length ? revs.slice(0, 8).map(r => `<div class="rv"><div class="row-between"><b>${esc(r.name)}</b>${starsHTML(r.rating)}</div><p>${esc(r.text)}</p></div>`).join('') : '<p class="muted">เป็นคนแรกที่รีวิวเมนูนี้</p>'}
    </div>
    ${u ? `<form id="reviewForm" data-id="${p.id}" class="mt-s"><div class="grid2"><label class="field"><span>ให้คะแนน</span><select name="rating"><option value="5">5 คะแนน – ดีเยี่ยม</option><option value="4">4 คะแนน – ดี</option><option value="3">3 คะแนน – ปานกลาง</option><option value="2">2 คะแนน – พอใช้</option><option value="1">1 คะแนน – ควรปรับปรุง</option></select></label>
      <label class="field"><span>ความเห็น</span><input name="text" placeholder="เล่าความอร่อยให้ฟังหน่อย..." required></label></div><button class="btn btn-soft btn-sm">ส่งรีวิว</button></form>`
      : '<p class="muted sm mt-s"><a href="#/login">เข้าสู่ระบบ</a> เพื่อเขียนรีวิวสินค้านี้</p>'}`;
}

Pages.product = ([id]) => {
  const p = Store.product(id);
  if (!p) { go('#/products'); return ''; }
  const out = p.stock <= 0;
  const revs = Store.reviews(p.id);
  const avg = revs.length ? (revs.reduce((n, r) => n + r.rating, 0) / revs.length).toFixed(1) : null;
  const related = Store.products().filter(x => x.active && x.id !== p.id).slice(0, 4);

  return `<section class="wrap page pd-page">
    <div class="pd-topbar">
      <button type="button" class="back-pill" data-act="p-back" data-id="${p.id}">← กลับไปหน้าสินค้า</button>
      <span class="muted sm">${CATS[p.cat]?.label || ''}</span>
    </div>

    <div class="pd-hero" data-pid="${p.id}">
      <div class="pd-art ${out ? 'is-out' : ''}">
        ${p.best ? '<span class="tag tag-best">ขายดี</span>' : ''}
        ${out ? '<span class="tag tag-out">สินค้าหมด</span>' : p.stock <= 10 ? `<span class="tag tag-low">เหลือ ${p.stock} ${CATS[p.cat].unit}</span>` : ''}
        ${productArt(p)}
      </div>

      <div class="pd-info">
        <span class="p-cat pd-stagger" style="--st:1">${CATS[p.cat].label}${p.pieces > 1 ? ` · ${p.pieces} ชิ้น` : ''}</span>
        <h1 class="pd-title">${esc(p.name)}</h1>
        <p class="p-flavor pd-stagger" style="--st:2">${esc(p.flavor)}</p>
        <div class="rating pd-stagger" id="pdRating" style="--st:2">${avg ? `${ICON.star} ${avg} (${revs.length} รีวิว)` : '<span class="muted">อบสดใหม่ตามออเดอร์</span>'}</div>

        <div class="p-price big pd-price">${price(p.price)}<small>/${CATS[p.cat].unit}</small></div>

        <p class="pd-desc pd-stagger" style="--st:3">${esc(p.desc)}</p>

        <div class="pd-meta pd-stagger" style="--st:4">
          <div class="pd-meta-block"><h4>ส่วนผสมหลัก</h4><p class="muted">${esc(p.ingredients || 'เนยแท้ ช็อกโกแลตคุณภาพ แป้งสาลี')}</p></div>
          <div class="pd-meta-block"><h4>สารก่อภูมิแพ้</h4><div class="allergen-list">${(p.allergens || []).map(a => `<span>${ALLERGENS[a]}</span>`).join('')}</div></div>
        </div>

        <div class="pd-buy pd-stagger" style="--st:5">
          <div class="qty" data-qty><button type="button" data-act="q-dec" aria-label="ลด">−</button><input value="1" inputmode="numeric" aria-label="จำนวน"><button type="button" data-act="q-inc" aria-label="เพิ่ม">+</button></div>
          <button class="btn btn-primary btn-lg" data-act="add" data-id="${p.id}" ${out ? 'disabled' : ''}>${ICON.cart} เพิ่มลงตะกร้า</button>
          <button class="btn btn-soft btn-lg" data-act="buy-now" data-id="${p.id}" ${out ? 'disabled' : ''}>สั่งซื้อเลย</button>
        </div>
        <small class="muted pd-stagger" style="--st:5">${out ? 'สินค้าหมดชั่วคราว' : `พร้อมจำหน่าย · คงเหลือ ${p.stock} ${CATS[p.cat].unit}`}</small>
      </div>
    </div>

    <div class="card pad pd-reviews-card pd-stagger" id="pdReviewsBox" style="--st:6">
      ${renderProductReviewsHTML(p)}
    </div>

    ${related.length ? `<section class="pd-related">
      <div class="row-between"><h3>เมนูอื่นที่คุณอาจชอบ</h3><a class="back" href="#/products" style="margin:0">ดูทั้งหมด →</a></div>
      <div class="grid-products mt-s">${related.map(productCard).join('')}</div>
    </section>` : ''}
  </section>`;
};
