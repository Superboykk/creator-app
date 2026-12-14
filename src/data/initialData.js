// Helper to produce YYYY-MM-DD offset from today
export function offsetDate(days) {
  const d = new Date();
  d.setDate(d.getDate() + days);
  return d.toISOString().slice(0, 10);
}

export function formatTHB(amount) {
  const num = Number(amount || 0);
  return (
    '฿' +
    num.toLocaleString('th-TH', {
      minimumFractionDigits: num % 1 === 0 ? 0 : 2,
      maximumFractionDigits: 2,
    })
  );
}

export function calcWht(gross, hasWht3) {
  const g = Number(gross || 0);
  const wht = hasWht3 ? Math.round(g * 0.03 * 100) / 100 : 0;
  return {
    gross: g,
    wht,
    net: Math.round((g - wht) * 100) / 100,
  };
}

export function daysUntil(dateStr) {
  if (!dateStr) return null;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const target = new Date(dateStr + 'T00:00:00');
  return Math.round((target - today) / (1000 * 60 * 60 * 24));
}

export function formatThaiDate(dateStr) {
  if (!dateStr) return '-';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'short',
    year: '2-digit',
  });
}

export const PLATFORMS = [
  'TikTok',
  'Instagram',
  'YouTube',
  'Facebook',
  'Lemon8',
  'ลงช่องแบรนด์',
];

export const JOB_STATUSES = [
  'TBC',
  'CONFIRM',
  'Barther',
  'ไม่รับงาน',
  'รอรับบรีฟ',
  'กำลังถ่าย',
  'ส่งดราฟต์รอตรวจ',
  'รอแก้ไข',
  'รอลงคลิป',
  'ลงคลิปแล้ว',
];

export const AFFILIATE_PLATFORMS = ['Shopee', 'TikTok Shop', 'Lazada'];

export const SAMPLE_STATUSES = [
  'ขอตัวอย่างฟรี (Sample)',
  'ได้ของแล้ว',
  'กำลังถ่าย',
  'ปักตะกร้าแล้ว',
];

export const THEMES = [
  {
    id: 'custom',
    name: 'Coral & Mint (ธีมของคุณ)',
    desc: 'สดใส ทันสมัย อ่านง่าย (#E65747 • #F5C46B • #FAEB95 • #90DCCA)',
    swatches: ['#E65747', '#F5C46B', '#FAEB95', '#90DCCA'],
  },
  {
    id: 'earth',
    name: 'Minimal Earth & Slate',
    desc: 'มินิมอล เท่ คมชัด เรียบหรู',
    swatches: ['#2D3142', '#D99B78', '#F3E5D8', '#8FA998'],
  },
  {
    id: 'rose',
    name: 'Pastel Rose & Cream',
    desc: 'ชมพูละมุน หวานหรู สบายตา',
    swatches: ['#7A3550', '#E6A4B4', '#F9E6EB', '#8FC1B5'],
  },
  {
    id: 'matcha',
    name: 'Sage Matcha & Oat',
    desc: 'เขียวมัทฉะคลีนๆ พักสายตา',
    swatches: ['#2F5233', '#B1D8B7', '#F1F5E8', '#76B947'],
  },
];

// ข้อมูลจริงจาก Google Sheet: taoteemee ลูกค้า (38 รายการ)
export const INITIAL_STATE = {
  theme: 'custom',
  creatorProfile: {
    channelName: 'พี่กัน Taoteemee',
    fullName: 'นบนรินทร์ จินดาวนิช',
    address: 'ปฏิภาคแมนชั่น 19/7 ม.2 ถ.ติวานนท์ ต.บ้านกลาง อ.เมือง จ.ปทุมธานี 12000 062-217-9610',
    idCardAddress: '17/10 หมู่ที่ 3 ต.บ้านลำ อ.วิหารแดง จ.สระบุรี 18150 062-217-9610',
    selectedAddressType: 'normal',
    taxId: '4190400001987',
    phone: '062-217-9610',
    bankInfo: 'ธนาคารกสิกรไทย 210-8-85490-4',
    email: 'nopnarin29@gmail.com',
  },
  paidJobs: [
    { id: 'ttm-39', code: 'TTM-2610-39', brand: 'เอมโอชา2', campaign: '', platform: 'TikTok', status: 'CONFIRM', contactDate: '2026-10-25', draftDate: '2026-10-25', postDate: '2026-10-25', grossAmount: 4000, hasWht3: false, payDueDate: '2026-11-24', isPaid: false, has50Tawi: false },
    { id: 'ttm-38', code: 'TTM-2611-38', brand: 'แบรนด์เครื่องปรุงชั้นนำแบรนด์หนึ่ง', campaign: '', platform: 'TikTok', status: 'TBC', contactDate: '2026-11-20', draftDate: '', postDate: '', grossAmount: 4500, hasWht3: false, payDueDate: '', isPaid: false, has50Tawi: false },
    { id: 'ttm-37', code: 'TTM-2611-37', brand: 'Lotus ข้าวหอมมะลิผสมข้าวไรซ์เบอร์รี่', campaign: '', platform: 'TikTok', status: 'CONFIRM', contactDate: '2026-11-20', draftDate: '2026-11-20', postDate: '2026-11-20', grossAmount: 4000, hasWht3: false, payDueDate: '2026-12-05', isPaid: false, has50Tawi: false },
    { id: 'ttm-36', code: 'TTM-2610-36', brand: 'Garnier Thailand', campaign: '', platform: 'TikTok', status: 'TBC', contactDate: '2026-10-19', draftDate: '', postDate: '', grossAmount: 10000, hasWht3: false, payDueDate: '', isPaid: false, has50Tawi: false },
    { id: 'ttm-35', code: 'TTM-2611-35', brand: 'รสดีซุปก้อน', campaign: '', platform: 'TikTok', status: 'TBC', contactDate: '2026-11-24', draftDate: '', postDate: '', grossAmount: 4500, hasWht3: false, payDueDate: '', isPaid: false, has50Tawi: false },
    { id: 'ttm-34', code: 'TTM-2611-34', brand: 'ผักกาดกระป๋องตรานกพิราบ02', campaign: '', platform: 'TikTok', status: 'CONFIRM', contactDate: '2026-11-16', draftDate: '2026-11-16', postDate: '2026-11-16', grossAmount: 3000, hasWht3: false, payDueDate: '2026-12-16', isPaid: true, has50Tawi: false },
    { id: 'ttm-33', code: 'TTM-2611-33', brand: 'น้ำมันปาล์มมีสุข', campaign: '', platform: 'TikTok', status: 'TBC', contactDate: '2026-11-21', draftDate: '', postDate: '', grossAmount: 4500, hasWht3: false, payDueDate: '', isPaid: false, has50Tawi: false },
    { id: 'ttm-32', code: 'TTM-2611-32', brand: 'ครัวเรือนน้ำพริก', campaign: '', platform: 'TikTok', status: 'Barther', contactDate: '2026-11-20', draftDate: '', postDate: '', grossAmount: 0, hasWht3: false, payDueDate: '', isPaid: false, has50Tawi: false },
    { id: 'ttm-31', code: 'TTM-2611-31', brand: 'Thy Chef', campaign: '', platform: 'TikTok', status: 'TBC', contactDate: '2026-11-18', draftDate: '', postDate: '', grossAmount: 4500, hasWht3: false, payDueDate: '', isPaid: false, has50Tawi: false },
    { id: 'ttm-30', code: 'TTM-2611-30', brand: 'รสดีพริกแกง', campaign: '', platform: 'TikTok', status: 'TBC', contactDate: '2026-11-17', draftDate: '', postDate: '', grossAmount: 4500, hasWht3: false, payDueDate: '', isPaid: false, has50Tawi: false },
    { id: 'ttm-29', code: 'TTM-2611-29', brand: 'ซอสปรุงอาหารจาก Global Brand', campaign: 'pack 4 video / 1 month', platform: 'TikTok', status: 'TBC', contactDate: '2026-11-16', draftDate: '', postDate: '', grossAmount: 14000, hasWht3: false, payDueDate: '', isPaid: false, has50Tawi: false },
    { id: 'ttm-28', code: 'TTM-2611-28', brand: 'มีด OUU', campaign: '', platform: 'TikTok', status: 'TBC', contactDate: '2026-11-09', draftDate: '', postDate: '', grossAmount: 4000, hasWht3: false, payDueDate: '', isPaid: false, has50Tawi: false },
    { id: 'ttm-27', code: 'TTM-2610-27', brand: 'Mr.K Kimchi', campaign: '', platform: 'TikTok', status: 'Barther', contactDate: '2026-10-01', draftDate: '', postDate: '', grossAmount: 0, hasWht3: false, payDueDate: '', isPaid: false, has50Tawi: false },
    { id: 'ttm-26', code: 'TTM-2611-26', brand: 'CP ไก่จ๊อห้าดาว', campaign: '', platform: 'TikTok', status: 'TBC', contactDate: '2026-11-05', draftDate: '', postDate: '', grossAmount: 4000, hasWht3: false, payDueDate: '', isPaid: false, has50Tawi: false },
    { id: 'ttm-25', code: 'TTM-2610-25', brand: 'หนังปลาแซลมอนทอดกรอบ', campaign: '', platform: 'TikTok', status: 'TBC', contactDate: '2026-10-23', draftDate: '', postDate: '', grossAmount: 4000, hasWht3: false, payDueDate: '', isPaid: false, has50Tawi: false },
    { id: 'ttm-24', code: 'TTM-2610-24', brand: 'กุนเชียงอกไก่คลีน Tato', campaign: '', platform: 'TikTok', status: 'Barther', contactDate: '2026-10-30', draftDate: '', postDate: '', grossAmount: 0, hasWht3: false, payDueDate: '', isPaid: false, has50Tawi: false },
    { id: 'ttm-23', code: 'TTM-2610-23', brand: 'ข้าวสวย หรือ ข้าวเหนียว', campaign: '', platform: 'TikTok', status: 'TBC', contactDate: '2026-10-21', draftDate: '', postDate: '', grossAmount: 4000, hasWht3: false, payDueDate: '', isPaid: false, has50Tawi: false },
    { id: 'ttm-22', code: 'TTM-2610-22', brand: 'Nicotinamide Chewable Tablets', campaign: 'สินค้าไม่ตรงกับช่อง', platform: 'TikTok', status: 'ไม่รับงาน', contactDate: '2026-10-12', draftDate: '', postDate: '', grossAmount: 0, hasWht3: false, payDueDate: '', isPaid: false, has50Tawi: false },
    { id: 'ttm-21', code: 'TTM-2610-21', brand: 'ไร่ตะวันยิ้ม', campaign: '', platform: 'TikTok', status: 'Barther', contactDate: '2026-10-24', draftDate: '', postDate: '', grossAmount: 0, hasWht3: false, payDueDate: '', isPaid: false, has50Tawi: false },
    { id: 'ttm-20', code: 'TTM-2610-20', brand: 'รสดีก้อน', campaign: 'รีวิว 4000 แต่ถ้ามี ก้านตอง(พรีเซนเตอร์) 6000', platform: 'TikTok', status: 'TBC', contactDate: '2026-10-26', draftDate: '', postDate: '', grossAmount: 6000, hasWht3: false, payDueDate: '', isPaid: false, has50Tawi: false },
    { id: 'ttm-19', code: 'TTM-2610-19', brand: 'Gengmak ปลาต้ม', campaign: 'ไม่กินปลาต้ม', platform: 'TikTok', status: 'ไม่รับงาน', contactDate: '2026-10-21', draftDate: '', postDate: '', grossAmount: 0, hasWht3: false, payDueDate: '', isPaid: false, has50Tawi: false },
    { id: 'ttm-18', code: 'TTM-2610-18', brand: 'หมูสามชั้น Homie dairy', campaign: '', platform: 'TikTok', status: 'CONFIRM', contactDate: '2026-10-18', draftDate: '2026-10-18', postDate: '2026-10-18', grossAmount: 8000, hasWht3: false, payDueDate: '2026-11-17', isPaid: true, has50Tawi: false },
    { id: 'ttm-17', code: 'TTM-2610-17', brand: 'CP', campaign: '', platform: 'TikTok', status: 'CONFIRM', contactDate: '2026-10-20', draftDate: '2026-10-20', postDate: '2026-10-20', grossAmount: 4000, hasWht3: false, payDueDate: '2026-11-19', isPaid: false, has50Tawi: false },
    { id: 'ttm-16', code: 'TTM-2610-16', brand: 'ผักกาดกระป๋องตรานกพิราบ', campaign: '', platform: 'TikTok', status: 'CONFIRM', contactDate: '2026-10-18', draftDate: '2026-10-18', postDate: '2026-10-18', grossAmount: 3000, hasWht3: false, payDueDate: '2026-11-17', isPaid: true, has50Tawi: false },
    { id: 'ttm-15', code: 'TTM-2610-15', brand: 'Brand : Carnation', campaign: '', platform: 'TikTok', status: 'TBC', contactDate: '2026-10-14', draftDate: '', postDate: '', grossAmount: 3000, hasWht3: false, payDueDate: '', isPaid: false, has50Tawi: false },
    { id: 'ttm-14', code: 'TTM-2609-14', brand: 'เต้าหู้ตราเกษตร', campaign: '', platform: 'TikTok', status: 'CONFIRM', contactDate: '2026-09-20', draftDate: '2026-09-20', postDate: '2026-09-20', grossAmount: 3000, hasWht3: false, payDueDate: '2026-10-20', isPaid: true, has50Tawi: false },
    { id: 'ttm-13', code: 'TTM-2609-13', brand: 'พริกผัดน้ำมันมะกอก เอมโอชา', campaign: '', platform: 'TikTok', status: 'CONFIRM', contactDate: '2026-09-30', draftDate: '2026-09-30', postDate: '2026-09-30', grossAmount: 3000, hasWht3: false, payDueDate: '2026-10-30', isPaid: true, has50Tawi: false },
    { id: 'ttm-12', code: 'TTM-2608-12', brand: 'ดีน่า', campaign: '', platform: 'TikTok', status: 'CONFIRM', contactDate: '2026-08-27', draftDate: '2026-08-27', postDate: '2026-08-27', grossAmount: 1000, hasWht3: false, payDueDate: '2026-09-26', isPaid: true, has50Tawi: false },
    { id: 'ttm-11', code: 'TTM-2610-11', brand: 'รสดี', campaign: '', platform: 'TikTok', status: 'CONFIRM', contactDate: '2026-10-06', draftDate: '2026-10-06', postDate: '2026-10-06', grossAmount: 4500, hasWht3: false, payDueDate: '2026-11-05', isPaid: true, has50Tawi: false },
    { id: 'ttm-10', code: 'TTM-2610-10', brand: 'ซอสพริกแบรนด์ดัง', campaign: '', platform: 'TikTok', status: 'TBC', contactDate: '2026-10-06', draftDate: '', postDate: '', grossAmount: 3000, hasWht3: false, payDueDate: '', isPaid: false, has50Tawi: false },
    { id: 'ttm-09', code: 'TTM-2610-09', brand: 'น้ำมะขามเปียกเข้มข้น ตราสามเอภูเข', campaign: '', platform: 'TikTok', status: 'TBC', contactDate: '2026-10-03', draftDate: '', postDate: '', grossAmount: 3000, hasWht3: false, payDueDate: '', isPaid: false, has50Tawi: false },
    { id: 'ttm-08', code: 'TTM-2610-08', brand: 'ร้านครัวบินหลา เขาใหญ่', campaign: '', platform: 'TikTok', status: 'Barther', contactDate: '2026-10-03', draftDate: '', postDate: '', grossAmount: 0, hasWht3: false, payDueDate: '', isPaid: false, has50Tawi: false },
    { id: 'ttm-07', code: 'TTM-2609-07', brand: 'ชอแชมป์ เส้นก๋วยเตี๋ยว', campaign: '', platform: 'TikTok', status: 'CONFIRM', contactDate: '2026-09-15', draftDate: '2026-09-15', postDate: '2026-09-15', grossAmount: 3000, hasWht3: false, payDueDate: '2026-10-15', isPaid: true, has50Tawi: false },
    { id: 'ttm-06', code: 'TTM-2609-06', brand: 'เส้นฟองเต้าหู้แม่ปาณี', campaign: '', platform: 'TikTok', status: 'TBC', contactDate: '2026-09-28', draftDate: '', postDate: '', grossAmount: 3000, hasWht3: false, payDueDate: '', isPaid: false, has50Tawi: false },
    { id: 'ttm-05', code: 'TTM-2609-05', brand: 'น้ำปลาพรีเมียม', campaign: '', platform: 'TikTok', status: 'TBC', contactDate: '2026-09-23', draftDate: '', postDate: '', grossAmount: 3000, hasWht3: false, payDueDate: '', isPaid: false, has50Tawi: false },
    { id: 'ttm-04', code: 'TTM-2609-04', brand: 'ซอสปรุงรส 5 สินค้า', campaign: '3000 รีวิว 2000 ค่าสินค้า', platform: 'TikTok', status: 'TBC', contactDate: '2026-09-16', draftDate: '', postDate: '', grossAmount: 5000, hasWht3: false, payDueDate: '', isPaid: false, has50Tawi: false },
    { id: 'ttm-03', code: 'TTM-2609-03', brand: 'Kingbaby', campaign: '', platform: 'TikTok', status: 'TBC', contactDate: '2026-09-08', draftDate: '', postDate: '', grossAmount: 3000, hasWht3: false, payDueDate: '', isPaid: false, has50Tawi: false },
    { id: 'ttm-02', code: 'TTM-2609-02', brand: 'Kingbaby', campaign: '', platform: 'TikTok', status: 'TBC', contactDate: '2026-09-03', draftDate: '', postDate: '', grossAmount: 3000, hasWht3: false, payDueDate: '', isPaid: false, has50Tawi: false },
  ],
  affiliateJobs: [],
  affiliateEarnings: [],
  brands: [
    { id: 'br-1', name: 'รสดี', companyName: '', taxId: '', address: '', contact: '', creditDays: 30, rating: 5, paymentTag: 'จ่ายไว' },
    { id: 'br-2', name: 'ผักกาดกระป๋องตรานกพิราบ', companyName: '', taxId: '', address: '', contact: '', creditDays: 30, rating: 5, paymentTag: 'จ่ายไว' },
    { id: 'br-3', name: 'หมูสามชั้น Homie dairy', companyName: '', taxId: '', address: '', contact: '', creditDays: 30, rating: 5, paymentTag: 'จ่ายไว' },
    { id: 'br-4', name: 'CP', companyName: '', taxId: '', address: '', contact: '', creditDays: 30, rating: 4, paymentTag: 'ตรงเวลา' },
    { id: 'br-5', name: 'Lotus ข้าวหอมมะลิผสมข้าวไรซ์เบอร์รี่', companyName: '', taxId: '', address: '', contact: '', creditDays: 30, rating: 4, paymentTag: 'ตรงเวลา' },
    { id: 'br-6', name: 'เอมโอชา2', companyName: '', taxId: '', address: '', contact: '', creditDays: 30, rating: 4, paymentTag: 'ตรงเวลา' },
    { id: 'br-7', name: 'Garnier Thailand', companyName: '', taxId: '', address: '', contact: '', creditDays: 30, rating: 4, paymentTag: 'ตรงเวลา' },
    { id: 'br-8', name: 'Kingbaby', companyName: '', taxId: '', address: '', contact: '', creditDays: 30, rating: 4, paymentTag: 'ตรงเวลา' },
  ],
};
