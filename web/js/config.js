/* ====== ตั้งค่าข้อมูลร้าน & Supabase (แก้ตรงนี้ที่เดียว) ====== */
const SUPABASE_URL = 'https://qlxqxibsiaqelfcxyput.supabase.co';
const SUPABASE_KEY = 'sb_publishable_SrbfntY0Kdqb5uZsr8gC_A_cYc_UudY';

const SHOP = {
  name: 'Bake All Night',
  website: 'www.BakeAllNight.com',
  tagline: 'HOMEMADE WITH LOVE',
  phoneDisplay: '082 669 4241',   // เบอร์ที่แสดงซ้ายบนทุกหน้า
  phoneTel: '0826694241',          // เบอร์จริงสำหรับกดโทร
  lineId: 'pornphum',
  lineUrl: 'https://line.me/ti/p/~pornphum',
  hours: 'ทุกวัน อังคาร–อาทิตย์ 09:00 – 18:00 น. (หยุดวันจันทร์)',
  address: '123 ถนนสุขใจ แขวงบางนา เขตบางนา กรุงเทพฯ 10260',
  email: 'hello@bakeallnight.shop',
  bank: {
    name: 'ธนาคารกสิกรไทย (KBank)',
    account: '765-2-26479-9',
    accountRaw: '7652264799',
    holder: 'ธนภร แก้วรัศมีกุล',
    qrImage: 'img/payment-qr.jpg'
  }
};

/* อีเมลที่ได้รับอนุญาตให้เข้าถึงระบบแอดมิน */
const ALLOWED_ADMINS = ['wasitphum.k@gmail.com', 'pornphum.k@gmail.com'];
