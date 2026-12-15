/* ====== ตั้งค่าเชื่อมต่อ Supabase สำหรับระบบแอดมิน ====== */
const SUPABASE_URL = 'https://qlxqxibsiaqelfcxyput.supabase.co';
const SUPABASE_KEY = 'sb_publishable_SrbfntY0Kdqb5uZsr8gC_A_cYc_UudY';

const SHOP_NAME = 'THE COOKIE HOUSE';
const STOREFRONT_URL = '/';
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
  pending:   { label: 'รอชำระเงิน',                   tone: 'warn' },
  review:    { label: 'รอตรวจ / อนุมัติสลิป',          tone: 'info' },
  paid:      { label: 'อนุมัติแล้ว – เตรียมจัดส่ง',    tone: 'ok'   },
  delivered: { label: 'ส่งมอบเรียบร้อย',              tone: 'ok'   },
  cancelled: { label: 'ยกเลิกแล้ว',                   tone: 'bad'  }
};

const QUICK_REPLIES = [
  'ได้รับสลิปการโอนเงินเรียบร้อยแล้ว กำลังเตรียมอบและจัดส่งให้ครับ',
  'รบกวนตรวจสอบยอดโอนและอัปโหลดสลิปใหม่อีกครั้งนะครับ',
  'คุกกี้อบสดใหม่เสร็จเรียบร้อยแล้ว กำลังดำเนินการจัดส่งให้ครับ',
  'จัดส่งเรียบร้อยแล้ว ขอบคุณที่อุดหนุน The Cookie House ครับ'
];
