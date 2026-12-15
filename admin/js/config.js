/* ====== ตั้งค่าเชื่อมต่อ Supabase สำหรับระบบแอดมิน ====== */
const SUPABASE_URL = 'https://qlxqxibsiaqelfcxyput.supabase.co';
const SUPABASE_KEY = 'sb_publishable_SrbfntY0Kdqb5uZsr8gC_A_cYc_UudY';

const SHOP_NAME = 'THE COOKIE HOUSE';
const STOREFRONT_URL = (typeof location !== 'undefined' && location.pathname.startsWith('/admin'))
  ? '/'
  : 'https://cookieswebsite-dusky.vercel.app/';
const ALLOWED_ADMINS = ['wasitphum.k@gmail.com', 'pornphum.k@gmail.com'];

const CATS = {
  single: { label: 'คุกกี้ขายแยกชิ้น', short: 'ขายแยกชิ้น', unit: 'ชิ้น' },
  small:  { label: 'คุกกี้กล่องเล็ก',  short: 'กล่องเล็ก',  unit: 'กล่อง' },
  large:  { label: 'คุกกี้กล่องใหญ่',  short: 'กล่องใหญ่',  unit: 'กล่อง' }
};

const ALLERGENS = {
  wheat: 'แป้งสาลี',
  milk: 'นม',
  egg: 'ไข่',
  nuts: 'ถั่ว',
  soy: 'ถั่วเหลือง'
};

const STATUS = {
  pending:          { label: 'รอชำระเงิน',          short: 'รอชำระ',        tone: 'warn', step: 0 },
  review:           { label: 'รอตรวจสอบสลิป',       short: 'รอตรวจสอบ',     tone: 'warn', step: 1 },
  paid:             { label: 'ชำระแล้ว – รอเตรียม',  short: 'ชำระแล้ว',      tone: 'ok',   step: 2 },
  preparing:        { label: 'กำลังเตรียมสินค้า',    short: 'กำลังเตรียม',    tone: 'info', step: 2 },
  packed:           { label: 'แพ็กสินค้าแล้ว',       short: 'แพ็กแล้ว',       tone: 'info', step: 3 },
  shipping:         { label: 'กำลังจัดส่ง',         short: 'กำลังจัดส่ง',    tone: 'info', step: 4 },
  delivered:        { label: 'จัดส่งสำเร็จ',        short: 'สำเร็จ',        tone: 'ok',   step: 5 },
  cancel_requested: { label: 'ลูกค้าขอยกเลิก',      short: 'ขอยกเลิก',      tone: 'bad',  step: -1 },
  cancelled:        { label: 'ยกเลิกแล้ว',          short: 'ยกเลิก',        tone: 'bad',  step: -2 }
};

const PAID_STATUSES = ['paid', 'preparing', 'packed', 'shipping', 'delivered'];

const TRACKING_STEPS = [
  { key: 'preparing', label: 'กำลังเตรียมสินค้า', nextBtn: 'เริ่มเตรียมสินค้า' },
  { key: 'packed',    label: 'แพ็กสินค้าแล้ว',    nextBtn: 'ทำเครื่องหมายแพ็กแล้ว' },
  { key: 'shipping',  label: 'กำลังจัดส่ง',      nextBtn: 'ทำเครื่องหมายจัดส่งแล้ว' },
  { key: 'delivered', label: 'จัดส่งสำเร็จ',     nextBtn: 'ทำเครื่องหมายสำเร็จ' }
];

const STOCK_REASONS = {
  order_placed:    { label: 'ตัดสต็อกออเดอร์',     tone: 'info' },
  order_cancelled: { label: 'คืนสต็อกยกเลิก',      tone: 'ok'   },
  restock:         { label: 'เติมสต็อก / อบเพิ่ม',  tone: 'ok'   },
  manual_adjust:   { label: 'ปรับยอดสต็อก',        tone: 'warn' },
  damaged:         { label: 'สินค้าชำรุด / ตัดออก', tone: 'bad'  }
};

const PERM_LABELS = [
  { key: 'can_approve_slip',    label: 'ตรวจสอบ / อนุมัติสลิป' },
  { key: 'can_manage_orders',   label: 'จัดการออเดอร์และจัดส่ง' },
  { key: 'can_manage_products', label: 'เพิ่ม / แก้ไขสินค้า' },
  { key: 'can_manage_stock',    label: 'ปรับและเติมสต็อก' },
  { key: 'can_chat',            label: 'แชทตอบลูกค้า' },
  { key: 'can_manage_settings', label: 'ตั้งค่าร้านและสิทธิ์ Admin' }
];

const QUICK_REPLIES = [
  'ได้รับสลิปการโอนเงินเรียบร้อยแล้ว กำลังเตรียมอบและจัดส่งให้ครับ',
  'รบกวนตรวจสอบยอดโอนและอัปโหลดสลิปใหม่อีกครั้งนะครับ',
  'แพ็กคุกกี้เรียบร้อยแล้ว เตรียมจัดส่งให้ตามรอบครับ',
  'จัดส่งสินค้าให้แล้วครับ ขอบคุณที่อุดหนุน The Cookie House ครับ'
];
