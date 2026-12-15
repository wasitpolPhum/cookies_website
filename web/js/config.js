/* ====== ตั้งค่าข้อมูลร้าน & Supabase (แก้ตรงนี้ที่เดียว) ====== */
const SUPABASE_URL = 'https://qlxqxibsiaqelfcxyput.supabase.co';
const SUPABASE_KEY = 'sb_publishable_SrbfntY0Kdqb5uZsr8gC_A_cYc_UudY';

const SHOP = {
  name: 'THE COOKIE HOUSE',
  tagline: 'HOMEMADE WITH LOVE',
  phoneDisplay: '082 669 4241',   // เบอร์ที่แสดงซ้ายบนทุกหน้า
  phoneTel: '0826694241',          // เบอร์จริงสำหรับกดโทร
  lineId: '@cookiehouse',
  lineUrl: 'https://line.me/R/ti/p/@cookiehouse',
  hours: 'ทุกวัน อังคาร–อาทิตย์ 09:00 – 18:00 น. (หยุดวันจันทร์)',
  address: '123 ถนนสุขใจ แขวงบางนา เขตบางนา กรุงเทพฯ 10260',
  email: 'hello@cookiehouse.example',
  bank: {
    name: 'ธนาคารกสิกรไทย (KBank)',
    account: '123-4-56789-0',
    holder: 'บจก. เดอะ คุกกี้ เฮาส์',
    promptpay: '0812345678'        // พร้อมเพย์สำหรับสร้าง QR (เบอร์โทร / เลขบัตร ปชช.)
  }
};

/* อีเมลที่ได้รับอนุญาตให้เข้าถึงระบบแอดมิน */
const ALLOWED_ADMINS = ['wasitphum.k@gmail.com', 'pornphum.k@gmail.com'];
