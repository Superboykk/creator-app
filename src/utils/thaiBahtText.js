const THAI_NUMS = ['ศูนย์', 'หนึ่ง', 'สอง', 'สาม', 'สี่', 'ห้า', 'หก', 'เจ็ด', 'แปด', 'เก้า'];
const THAI_UNITS = ['', 'สิบ', 'ร้อย', 'พัน', 'หมื่น', 'แสน', 'ล้าน'];

function readIntGroup(numStr) {
  let result = '';
  const len = numStr.length;
  for (let i = 0; i < len; i++) {
    const digit = Number(numStr[i]);
    const pos = len - i - 1;
    if (digit === 0) continue;
    if (pos === 1 && digit === 1) {
      result += 'สิบ';
    } else if (pos === 1 && digit === 2) {
      result += 'ยี่สิบ';
    } else if (pos === 0 && digit === 1 && len > 1) {
      result += 'เอ็ด';
    } else {
      result += THAI_NUMS[digit] + THAI_UNITS[pos];
    }
  }
  return result;
}

function intToThai(n) {
  if (n === 0) return 'ศูนย์';
  const str = String(n);
  if (str.length <= 6) return readIntGroup(str);
  const head = str.slice(0, str.length - 6);
  const tail = str.slice(str.length - 6);
  const tailText = Number(tail) === 0 ? '' : readIntGroup(String(Number(tail)));
  return intToThai(Number(head)) + 'ล้าน' + tailText;
}

export function thaiBahtText(amount) {
  const num = Math.round(Number(amount || 0) * 100) / 100;
  if (!Number.isFinite(num) || num < 0) return '';
  const [intPart, decPart] = num.toFixed(2).split('.');
  const baht = Number(intPart);
  const satang = Number(decPart);

  let text = intToThai(baht) + 'บาท';
  if (satang === 0) {
    text += 'ถ้วน';
  } else {
    text += intToThai(satang) + 'สตางค์';
  }
  return `(${text})`;
}

export function formatThaiFullDate(dateStr) {
  if (!dateStr) return '-';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString('th-TH', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
}
