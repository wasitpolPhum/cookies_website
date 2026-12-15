/* ====== ที่เก็บข้อมูลผ่าน Supabase (Auth + Postgres + Storage + Realtime Presence) ====== */
const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

/* เฉพาะ state ฝั่งเบราว์เซอร์ (ตะกร้า คูปอง ธีม โลโก้ เส้นทางถัดไป) */
const DB = {
  get(k, d) { try { const v = localStorage.getItem('cc_' + k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem('cc_' + k, JSON.stringify(v)); return true; } catch (e) { return false; } },
  del(k) { localStorage.removeItem('cc_' + k); }
};

const STATUS = {
  pending:          { label: 'รอชำระเงิน',                   tone: 'warn', step: 0 },
  review:           { label: 'รอร้านตรวจสอบสลิป',            tone: 'info', step: 1 },
  paid:             { label: 'ชำระเงินสำเร็จ – กำลังเตรียม',  tone: 'ok',   step: 2 },
  preparing:        { label: 'กำลังเตรียมสินค้า',             tone: 'info', step: 2 },
  packed:           { label: 'แพ็กสินค้าแล้ว',                tone: 'info', step: 3 },
  shipping:         { label: 'กำลังจัดส่ง',                  tone: 'info', step: 4 },
  delivered:        { label: 'จัดส่งสำเร็จ',                 tone: 'ok',   step: 5 },
  cancel_requested: { label: 'รอยืนยันคำขอยกเลิก',           tone: 'warn', step: -1 },
  cancelled:        { label: 'ยกเลิกแล้ว',                   tone: 'bad',  step: -2 }
};

const COUPONS = {
  COOKIE10:  { label: 'ลด 10%',    calc: s => Math.round(s * 0.10) },
  WELCOME20: { label: 'ลด 20 บาท', calc: s => Math.min(20, s) }
};

const RPC_ERR = {
  not_authenticated: 'กรุณาเข้าสู่ระบบก่อนดำเนินการ',
  no_profile: 'ไม่พบข้อมูลโปรไฟล์ กรุณาเข้าสู่ระบบใหม่',
  address_incomplete: 'กรุณากรอกข้อมูลที่อยู่ให้ครบทุกช่อง',
  invalid_date: 'วันที่เลือกไม่ถูกต้อง',
  shop_closed: 'วันที่เลือกร้านปิดทำการ',
  invalid_time: 'กรุณาเลือกช่วงเวลาที่เปิดให้บริการ',
  empty_cart: 'ตะกร้าสินค้าว่างอยู่',
  invalid_qty: 'จำนวนสินค้าไม่ถูกต้อง',
  product_unavailable: 'มีสินค้าบางรายการไม่พร้อมจำหน่าย',
  day_full: 'วันที่เลือกคิวผลิตเต็มแล้ว กรุณาเลือกวันอื่น',
  invalid_coupon: 'โค้ดส่วนลดไม่ถูกต้อง',
  cannot_cancel: 'ไม่สามารถยกเลิกคำสั่งซื้อนี้ได้',
  reason_required: 'กรุณาระบุเหตุผลการขอยกเลิก',
  cannot_submit: 'ไม่สามารถแจ้งชำระเงินสำหรับออเดอร์นี้ได้',
  invalid_slip: 'ไฟล์สลิปไม่ถูกต้อง',
  invalid_amount: 'กรุณากรอกยอดเงินที่โอนให้ถูกต้อง'
};

const mapProduct = r => ({
  id: r.id, cat: r.cat, name: r.name, flavor: r.flavor, desc: r.description,
  price: r.price, pieces: r.pieces, stock: r.stock, allergens: r.allergens || [],
  ingredients: r.ingredients || '', dough: r.dough || '#DDA864', chip: r.chip || '#4A2A1A',
  imageUrl: r.image_url || '',
  best: !!r.best, active: !!r.active, sort: r.sort ?? 0
});

const mapAddress = r => ({
  id: r.id, label: r.label, first: r.first_name, last: r.last_name, phone: r.phone,
  line: r.line, sub: r.sub_district, dist: r.district, prov: r.province, zip: r.zip
});

const mapOrder = r => ({
  id: r.id, userId: r.user_id, customer: r.customer_name, phone: r.phone,
  items: (r.order_items || []).map(i => ({ id: i.product_id, name: i.name, flavor: i.flavor, cat: i.cat, price: i.price, qty: i.qty, pieces: i.pieces })),
  subtotal: r.subtotal, discount: r.discount, coupon: r.coupon, shipping: r.shipping, total: r.total,
  address: r.address, pickup: { date: r.pickup_date, time: r.pickup_time }, note: r.note || '',
  adminNote: r.admin_note || '',
  trackingNote: r.tracking_note || '',
  cancelReason: r.cancel_reason || '',
  prevStatus: r.prev_status || '',
  status: r.status,
  slip: r.slip_path ? { path: r.slip_path, amount: Number(r.slip_amount || 0), at: r.slip_at ? new Date(r.slip_at).getTime() : Date.now() } : null,
  history: (r.order_events || []).map(e => ({ status: e.status, at: new Date(e.at).getTime() })).sort((a, b) => a.at - b.at),
  createdAt: new Date(r.created_at).getTime()
});

const State = {
  ready: false,
  user: null,
  products: DEFAULT_PRODUCTS.map(x => ({ ...x, active: true })),
  slots: { capacity: 80, closedDays: [1], leadDays: 1, times: ['10:00 – 12:00', '12:00 – 14:00', '14:00 – 16:00', '16:00 – 18:00'], autoConfirmSlip: true },
  dayUsage: {},
  orders: [],
  members: [],
  messages: [],
  chats: [],
  adminUnreadChats: 0,
  chatChannel: null,
  reviews: {},
  slipUrls: {},
  onlineMap: {},
  presenceChannel: null,
  ordersChannel: null,
  heartbeatTimer: null
};

const Store = {
  cleanPhone(p) { return String(p || '').replace(/[\s-]/g, ''); },
  validPhone(p) { return /^0\d{8,9}$/.test(Store.cleanPhone(p)); },
  validEmail(e) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(e || '').trim()); },
  phoneEmail(p) { return `${Store.cleanPhone(p)}@phone.cookiehouse.shop`; },
  isoDate(d) { return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; },

  /* ---- เริ่มต้นโหลดข้อมูลจาก Supabase ---- */
  async init() {
    await Promise.all([Store.loadProducts(), Store.loadSlots(), Store.refreshMe(false)]);
    sb.auth.onAuthStateChange(async (event) => {
      if (event === 'SIGNED_OUT') {
        Store.stopPresence();
        State.user = null; State.orders = []; State.members = []; State.messages = [];
        renderHeader();
      } else if (event === 'SIGNED_IN' && !State.user) {
        await Store.refreshMe(true);
        closeModal(); renderHeader();
        if (typeof window._onAuthReady === 'function') window._onAuthReady();
      } else if (event === 'PASSWORD_RECOVERY') {
        if (typeof window._onPasswordRecovery === 'function') window._onPasswordRecovery();
      }
    });
    State.ready = true;
  },

  /* ---- Presence + heartbeat เพื่อดูว่าใครกำลังล็อกอิน/ออนไลน์อยู่ ---- */
  async startPresence() {
    Store.stopPresence();
    if (!State.user) return;
    const payload = () => ({
      id: State.user.id,
      name: `${State.user.firstName} ${State.user.lastName}`.trim(),
      phone: State.user.phone,
      role: State.user.role,
      page: location.hash || '#/home',
      at: Date.now()
    });
    const ch = sb.channel('shop-online', { config: { presence: { key: State.user.id } } });
    ch.on('presence', { event: 'sync' }, () => {
      const st = ch.presenceState();
      const map = {};
      Object.entries(st).forEach(([k, arr]) => { if (arr && arr.length) map[k] = arr[arr.length - 1]; });
      State.onlineMap = map;
      if (typeof window._onPresenceUpdate === 'function') window._onPresenceUpdate();
    });
    ch.subscribe(async status => {
      if (status === 'SUBSCRIBED') {
        await ch.track(payload());
      }
    });
    State.presenceChannel = ch;
    const touch = () => sb.from('profiles').update({ last_seen: new Date().toISOString() }).eq('id', State.user.id).then(() => {});
    touch();
    State.heartbeatTimer = setInterval(touch, 30000);
  },
  trackPage() {
    if (!State.presenceChannel || !State.user) return;
    State.presenceChannel.track({
      id: State.user.id,
      name: `${State.user.firstName} ${State.user.lastName}`.trim(),
      phone: State.user.phone,
      role: State.user.role,
      page: location.hash || '#/home',
      at: Date.now()
    }).catch(() => {});
  },
  stopPresence() {
    if (State.heartbeatTimer) { clearInterval(State.heartbeatTimer); State.heartbeatTimer = null; }
    if (State.presenceChannel) { sb.removeChannel(State.presenceChannel); State.presenceChannel = null; }
    if (State.ordersChannel) { sb.removeChannel(State.ordersChannel); State.ordersChannel = null; }
    if (State.chatChannel) { sb.removeChannel(State.chatChannel); State.chatChannel = null; }
    State.onlineMap = {};
  },
  /* ---- แชทสดกับแอดมิน (Realtime) ---- */
  chats() { return State.chats; },
  unreadChats() { return State.chats.filter(m => m.sender_role === 'admin' && !m.read_by_customer).length; },
  async loadChats() {
    if (!State.user) { State.chats = []; return []; }
    const { data } = await sb.from('chat_messages').select('*').eq('customer_id', State.user.id).order('created_at', { ascending: true });
    if (data) State.chats = data;
    if (!State.chatChannel) {
      const ch = sb.channel('cust-chat-' + State.user.id)
        .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chat_messages', filter: `customer_id=eq.${State.user.id}` }, payload => {
          if (!State.chats.some(x => x.id === payload.new.id)) State.chats.push(payload.new);
          if (typeof window._onChatMessage === 'function') window._onChatMessage(payload.new);
        }).subscribe();
      State.chatChannel = ch;
    }
    return State.chats;
  },
  async sendChat(body) {
    if (!State.user || !body.trim()) return { error: 'กรุณาพิมพ์ข้อความ' };
    const { data, error } = await sb.from('chat_messages').insert({
      customer_id: State.user.id, sender_id: State.user.id, sender_role: 'customer',
      body: body.trim(), read_by_admin: false, read_by_customer: true
    }).select().single();
    if (error) return { error: 'ส่งข้อความไม่สำเร็จ' };
    if (data && !State.chats.some(x => x.id === data.id)) State.chats.push(data);
    return { data };
  },
  async markChatsRead() {
    if (!State.user) return;
    const unread = State.chats.filter(m => m.sender_role === 'admin' && !m.read_by_customer);
    if (!unread.length) return;
    unread.forEach(m => { m.read_by_customer = true; });
    await sb.from('chat_messages').update({ read_by_customer: true })
      .eq('customer_id', State.user.id).eq('sender_role', 'admin').eq('read_by_customer', false);
  },
  onlineUsers() { return Object.values(State.onlineMap); },
  isOnline(uid) { return !!State.onlineMap[uid]; },

  /* ---- Auth & Profile ---- */
  me() { return State.user; },
  isAllowedAdmin() {
    const u = State.user;
    return !!u && u.role === 'admin' && ALLOWED_ADMINS.includes((u.email || '').trim().toLowerCase());
  },
  async refreshMe(isFreshLogin = false) {
    const { data: { session } } = await sb.auth.getSession();
    if (!session?.user) { State.user = null; Store.stopPresence(); return null; }
    const u = session.user;
    const [{ data: prof }, { data: addrs }] = await Promise.all([
      sb.from('profiles').select('*').eq('id', u.id).maybeSingle(),
      sb.from('addresses').select('*').eq('user_id', u.id).order('created_at', { ascending: true })
    ]);
    State.user = {
      id: u.id,
      firstName: prof?.first_name || u.user_metadata?.first_name || '',
      lastName: prof?.last_name || u.user_metadata?.last_name || '',
      phone: prof?.phone || u.user_metadata?.phone || '',
      email: prof?.email || (u.email && !u.email.endsWith('@phone.cookiehouse.shop') ? u.email : ''),
      role: (u.app_metadata?.role === 'admin' && ALLOWED_ADMINS.includes((u.email || '').toLowerCase())) ? 'admin' : 'customer',
      addresses: (addrs || []).map(mapAddress),
      lastLoginAt: prof?.last_login_at || null
    };
    if (isFreshLogin) {
      await sb.from('profiles').update({ last_login_at: new Date().toISOString(), last_seen: new Date().toISOString() }).eq('id', u.id);
    }
    await Store.startPresence();
    await Store.loadChats();
    if (typeof renderChatWidget === 'function') renderChatWidget();
    return State.user;
  },
  async register({ firstName, lastName, email, password }) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const { data, error } = await sb.auth.signUp({
      email: cleanEmail,
      password,
      options: {
        data: { first_name: firstName, last_name: lastName },
        emailRedirectTo: location.origin + '/'
      }
    });
    if (error) {
      const m = error.message || '';
      if (/already|exists|registered/i.test(m)) return { error: 'อีเมลนี้สมัครสมาชิกแล้ว กรุณาเข้าสู่ระบบ', field: 'email' };
      if (/rate limit|security purposes/i.test(m)) return { error: 'ส่งอีเมลบ่อยเกินไป กรุณารอสักครู่แล้วลองใหม่' };
      if (/invalid.*email/i.test(m)) return { error: 'รูปแบบอีเมลไม่ถูกต้อง', field: 'email' };
      return { error: 'สมัครสมาชิกไม่สำเร็จ กรุณาลองใหม่' };
    }
    if (data?.user && Array.isArray(data.user.identities) && data.user.identities.length === 0) {
      return { error: 'อีเมลนี้สมัครสมาชิกแล้ว กรุณาเข้าสู่ระบบ', field: 'email' };
    }
    if (data?.session) {
      const user = await Store.refreshMe(true);
      return { user, needsVerify: false };
    }
    return { needsVerify: true, email: cleanEmail };
  },
  async verifySignupOtp(email, token) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const code = String(token || '').replace(/\s+/g, '');
    const { error } = await sb.auth.verifyOtp({ email: cleanEmail, token: code, type: 'signup' });
    if (error) {
      const m = error.message || '';
      if (/expired/i.test(m)) return { error: 'รหัสยืนยันหมดอายุแล้ว กรุณากดส่งรหัสอีกครั้ง' };
      return { error: 'รหัสยืนยันไม่ถูกต้อง กรุณาตรวจสอบในอีเมลอีกครั้ง' };
    }
    const user = await Store.refreshMe(true);
    return { user };
  },
  async resendSignupOtp(email) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const { error } = await sb.auth.resend({
      type: 'signup',
      email: cleanEmail,
      options: { emailRedirectTo: location.origin + '/' }
    });
    if (error) {
      if (/rate limit|security purposes/i.test(error.message || '')) return { error: 'กรุณารอสักครู่ก่อนขอส่งรหัสใหม่อีกครั้ง' };
      return { error: 'ส่งรหัสไม่สำเร็จ กรุณาลองใหม่' };
    }
    return { ok: true };
  },
  async login(email, password) {
    const cleanEmail = String(email || '').trim().toLowerCase();
    const { error } = await sb.auth.signInWithPassword({ email: cleanEmail, password });
    if (error) {
      if (/not confirmed/i.test(error.message || '')) {
        return { unconfirmed: true, email: cleanEmail, error: 'อีเมลนี้ยังไม่ได้ยืนยันตัวตน กรุณากรอกรหัสยืนยันจากอีเมล' };
      }
      return { error: 'อีเมลหรือรหัสผ่านไม่ถูกต้อง' };
    }
    const user = await Store.refreshMe(true);
    return { user };
  },
  async resetPasswordEmail(email) {
    const { error } = await sb.auth.resetPasswordForEmail(String(email || '').trim().toLowerCase(), {
      redirectTo: location.origin + '/'
    });
    if (error) return { error: 'ส่งอีเมลรีเซ็ตรหัสผ่านไม่สำเร็จ กรุณาลองใหม่' };
    return { ok: true };
  },
  async updatePassword(password) {
    const { error } = await sb.auth.updateUser({ password });
    if (error) return { error: 'เปลี่ยนรหัสผ่านไม่สำเร็จ กรุณาลองใหม่' };
    return { ok: true };
  },
  async logout() {
    Store.stopPresence();
    await sb.auth.signOut();
    State.user = null; State.orders = []; State.members = []; State.messages = [];
  },
  async updateProfile({ firstName, lastName, phone }) {
    if (!State.user) return { error: 'กรุณาเข้าสู่ระบบ' };
    const patch = { first_name: firstName, last_name: lastName };
    if (phone !== undefined) patch.phone = Store.cleanPhone(phone) || null;
    const { error } = await sb.from('profiles').update(patch).eq('id', State.user.id);
    if (error) return { error: error.code === '23505' ? 'เบอร์โทรศัพท์นี้ถูกใช้งานแล้ว' : 'บันทึกโปรไฟล์ไม่สำเร็จ' };
    State.user.firstName = firstName; State.user.lastName = lastName;
    if (phone !== undefined) State.user.phone = patch.phone || '';
    Store.trackPage();
    return { ok: true };
  },

  /* ---- Addresses ---- */
  async saveAddress(a, id) {
    if (!State.user) return { error: 'กรุณาเข้าสู่ระบบ' };
    const row = {
      user_id: State.user.id, label: a.label, first_name: a.first, last_name: a.last,
      phone: a.phone, line: a.line, sub_district: a.sub, district: a.dist, province: a.prov, zip: a.zip
    };
    const { error } = id
      ? await sb.from('addresses').update(row).eq('id', id).eq('user_id', State.user.id)
      : await sb.from('addresses').insert(row);
    if (error) return { error: 'บันทึกที่อยู่ไม่สำเร็จ' };
    const { data } = await sb.from('addresses').select('*').eq('user_id', State.user.id).order('created_at', { ascending: true });
    State.user.addresses = (data || []).map(mapAddress);
    return { ok: true };
  },
  async deleteAddress(id) {
    if (!State.user) return;
    await sb.from('addresses').delete().eq('id', id).eq('user_id', State.user.id);
    State.user.addresses = State.user.addresses.filter(a => a.id !== id);
  },

  /* ---- Products ---- */
  products() { return State.products; },
  product(id) { return State.products.find(p => p.id === id); },
  async loadProducts() {
    const { data, error } = await sb.from('products').select('*').order('sort', { ascending: true });
    if (!error && data?.length) State.products = data.map(mapProduct);
    return State.products;
  },
  async adminUpdateProduct(id, patch) {
    const { error } = await sb.from('products').update(patch).eq('id', id);
    if (!error) { const p = Store.product(id); if (p) Object.assign(p, patch); }
    return { error };
  },

  /* ---- Slots & Day Usage ---- */
  slots() { return State.slots; },
  async loadSlots() {
    const { data } = await sb.from('shop_settings').select('*').eq('id', 1).maybeSingle();
    if (data) {
      State.slots = {
        capacity: data.capacity, leadDays: data.lead_days, closedDays: data.closed_days || [1],
        times: data.times || [], autoConfirmSlip: !!data.auto_confirm_slip
      };
    }
    return State.slots;
  },
  async loadDayUsage(daysAhead = 15) {
    if (!State.user) return {};
    const from = new Date(); from.setHours(0, 0, 0, 0);
    const to = new Date(from); to.setDate(from.getDate() + daysAhead);
    const { data } = await sb.rpc('day_usage', { p_from: Store.isoDate(from), p_to: Store.isoDate(to) });
    const map = {};
    (data || []).forEach(r => { map[r.day] = r.pieces; });
    State.dayUsage = map;
    return map;
  },
  usedPieces(iso) { return State.dayUsage[iso] || 0; },
  async adminUpdateSlots(patch) {
    const row = {};
    if ('capacity' in patch) row.capacity = patch.capacity;
    if ('leadDays' in patch) row.lead_days = patch.leadDays;
    if ('closedDays' in patch) row.closed_days = patch.closedDays;
    if ('autoConfirmSlip' in patch) row.auto_confirm_slip = patch.autoConfirmSlip;
    const { error } = await sb.from('shop_settings').update(row).eq('id', 1);
    if (!error) Object.assign(State.slots, patch);
    return { error };
  },

  /* ---- Cart (localStorage) ---- */
  cart() { return DB.get('cart', []); },
  saveCart(c) { DB.set('cart', c); renderHeader(); },
  cartLines() { return Store.cart().map(l => { const p = Store.product(l.id); return p ? { ...l, p } : null; }).filter(Boolean); },
  cartCount() { return Store.cart().reduce((n, l) => n + l.qty, 0); },
  cartPieces() { return Store.cartLines().reduce((n, l) => n + l.qty * l.p.pieces, 0); },
  subtotal() { return Store.cartLines().reduce((n, l) => n + l.qty * l.p.price, 0); },
  addToCart(id, qty = 1) {
    const p = Store.product(id); if (!p || !p.active) return false;
    const c = Store.cart(); const line = c.find(l => l.id === id); const cur = line ? line.qty : 0;
    if (cur + qty > p.stock) { toast(p.stock <= 0 ? 'สินค้าหมดแล้ว' : `สินค้าเหลือเพียง ${p.stock} ${CATS[p.cat].unit}`, 'err'); return false; }
    if (line) line.qty += qty; else c.push({ id, qty });
    Store.saveCart(c); return true;
  },
  setQty(id, qty) {
    let c = Store.cart(); const p = Store.product(id);
    if (qty <= 0) c = c.filter(l => l.id !== id);
    else { if (p && qty > p.stock) { toast(`สินค้าเหลือเพียง ${p.stock} ${CATS[p.cat].unit}`, 'err'); qty = p.stock; } const line = c.find(l => l.id === id); if (line) line.qty = qty; }
    Store.saveCart(c);
  },
  coupon() { const c = DB.get('coupon', null); return c && COUPONS[c] ? c : null; },
  discount() { const c = Store.coupon(); return c ? COUPONS[c].calc(Store.subtotal()) : 0; },
  total() { return Math.max(0, Store.subtotal() - Store.discount()); },

  /* ---- Orders ---- */
  orders() { return State.orders; },
  order(id) { return State.orders.find(o => o.id === id); },
  async loadOrders(allForAdmin = false) {
    if (!State.user) return [];
    let q = sb.from('orders').select('*, order_items(*), order_events(*)').order('created_at', { ascending: false });
    if (!allForAdmin) q = q.eq('user_id', State.user.id);
    const { data, error } = await q;
    if (!error && data) State.orders = data.map(mapOrder);
    return State.orders;
  },
  async loadOrder(id) {
    if (!State.user) return null;
    const { data, error } = await sb.from('orders').select('*, order_items(*), order_events(*)').eq('id', id).maybeSingle();
    if (error || !data) return null;
    const o = mapOrder(data);
    const idx = State.orders.findIndex(x => x.id === id);
    if (idx >= 0) State.orders[idx] = o; else State.orders.unshift(o);
    if (o.slip?.path) await Store.getSlipUrl(o.slip.path);
    return o;
  },
  async getSlipUrl(path) {
    if (!path) return '';
    if (State.slipUrls[path]) return State.slipUrls[path];
    const { data } = await sb.storage.from('slips').createSignedUrl(path, 3600);
    if (data?.signedUrl) State.slipUrls[path] = data.signedUrl;
    return State.slipUrls[path] || '';
  },
  slipUrlCached(path) { return State.slipUrls[path] || ''; },
  async createOrder(address, pickup, note) {
    const items = Store.cart().map(l => ({ id: l.id, qty: l.qty }));
    const { data, error } = await sb.rpc('place_order', {
      p_address: address, p_pickup_date: pickup.date, p_pickup_time: pickup.time,
      p_note: note || '', p_coupon: Store.coupon() || '', p_items: items
    });
    if (error) {
      const m = error.message || '';
      if (m.startsWith('out_of_stock:')) return { error: `"${m.split(':')[1]}" สต็อกไม่พอ` };
      return { error: RPC_ERR[m] || 'สร้างคำสั่งซื้อไม่สำเร็จ กรุณาลองใหม่' };
    }
    DB.set('cart', []); DB.del('coupon'); renderHeader();
    await Promise.all([Store.loadProducts(), Store.loadOrder(data)]);
    return { orderId: data };
  },
  async cancelOrder(id) {
    const { error } = await sb.rpc('cancel_order', { p_id: id });
    if (error) return { error: RPC_ERR[error.message] || 'ยกเลิกไม่สำเร็จ' };
    await Promise.all([Store.loadProducts(), Store.loadOrders(State.user?.role === 'admin')]);
    return { ok: true };
  },
  async requestCancelOrder(id, reason) {
    const { error } = await sb.rpc('request_cancel_order', { p_id: id, p_reason: reason });
    if (error) return { error: RPC_ERR[error.message] || 'ส่งคำขอยกเลิกไม่สำเร็จ' };
    await Store.loadOrder(id);
    return { ok: true };
  },
  subscribeOrder(id, onChange) {
    Store.unsubscribeOrder();
    if (!State.user || !id) return;
    State.ordersChannel = sb.channel('cust-order-' + id)
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'orders', filter: `id=eq.${id}` }, async () => {
        await Store.loadOrder(id);
        if (typeof onChange === 'function') onChange();
      })
      .subscribe();
  },
  unsubscribeOrder() {
    if (State.ordersChannel) {
      sb.removeChannel(State.ordersChannel);
      State.ordersChannel = null;
    }
  },
  async submitSlip(id, blob, amount) {
    if (!State.user) return { error: 'กรุณาเข้าสู่ระบบ' };
    const path = `${State.user.id}/${id}-${Date.now()}.jpg`;
    const up = await sb.storage.from('slips').upload(path, blob, { contentType: 'image/jpeg', upsert: false });
    if (up.error) return { error: 'อัปโหลดสลิปไม่สำเร็จ กรุณาลองใหม่' };
    const { data, error } = await sb.rpc('submit_slip', { p_id: id, p_path: path, p_amount: amount });
    if (error) return { error: RPC_ERR[error.message] || 'แจ้งชำระเงินไม่สำเร็จ' };
    await Store.loadOrder(id);
    return { status: data };
  },
  async adminSetStatus(id, status) {
    const { error } = await sb.from('orders').update({ status }).eq('id', id);
    if (error) return { error: 'อัปเดตสถานะไม่สำเร็จ' };
    await Promise.all([Store.loadProducts(), Store.loadOrders(true)]);
    return { ok: true };
  },

  /* ---- Admin Members & Messages ---- */
  members() { return State.members; },
  messages() { return State.messages; },
  adminUnreadChats() { return State.adminUnreadChats || 0; },
  async loadAdminData() {
    if (!Store.isAllowedAdmin()) return;
    const [,, mRes, msgRes,, chatRes] = await Promise.all([
      Store.loadProducts(),
      Store.loadOrders(true),
      sb.from('profiles').select('*').order('last_seen', { ascending: false, nullsFirst: false }),
      sb.from('messages').select('*').order('created_at', { ascending: false }),
      Store.loadDayUsage(10),
      sb.from('chat_messages').select('id', { count: 'exact', head: true }).eq('sender_role', 'customer').eq('read_by_admin', false)
    ]);
    if (mRes.data) State.members = mRes.data;
    if (msgRes.data) State.messages = msgRes.data;
    State.adminUnreadChats = chatRes.count || 0;
  },

  /* ---- Reviews ---- */
  reviews(pid) { return State.reviews[pid] || []; },
  async loadReviews(pid) {
    const { data } = await sb.from('reviews').select('*').eq('product_id', pid).order('created_at', { ascending: false }).limit(20);
    State.reviews[pid] = (data || []).map(r => ({ id: r.id, name: r.name, rating: r.rating, text: r.body, at: new Date(r.created_at).getTime() }));
    return State.reviews[pid];
  },
  async addReview(pid, rating, body) {
    if (!State.user) return { error: 'กรุณาเข้าสู่ระบบ' };
    const { error } = await sb.from('reviews').insert({ product_id: pid, user_id: State.user.id, rating, body });
    if (error) return { error: 'ส่งรีวิวไม่สำเร็จ' };
    await Store.loadReviews(pid);
    return { ok: true };
  },

  /* ---- Contact Messages ---- */
  async sendMessage({ name, phone, msg }) {
    const { error } = await sb.from('messages').insert({ name, phone: Store.cleanPhone(phone), body: msg });
    return { error };
  }
};
