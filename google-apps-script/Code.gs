/**
 * Creator App v1.1 — Google Sheets Sync Backend (Google Apps Script)
 * 1. สร้าง Google Sheet ใหม่ -> เปิดเมนู Extensions (ส่วนขยาย) > Apps Script
 * 2. วางโค้ดนี้ทั้งหมดลงใน Code.gs แล้วตั้งค่า SYNC_KEY ด้านล่าง
 * 3. กด Deploy > New deployment > Type: Web app
 *    - Execute as: Me
 *    - Who has access: Anyone
 * 4. คัดลอก Web app URL และ SYNC_KEY ไปใส่ในหน้า "ตั้งค่า & ธีม" ของ Creator App
 */

const SYNC_KEY = 'MY_SECRET_PIN_1234'; // <-- เปลี่ยนเป็นรหัสลับของคุณเอง

const SHEET_SCHEMAS = {
  PaidJobs: [
    'id', 'code', 'brand', 'campaign', 'platform', 'status',
    'contactDate', 'draftDate', 'postDate', 'grossAmount', 'hasWht3',
    'payDueDate', 'isPaid', 'has50Tawi'
  ],
  AffiliateJobs: [
    'id', 'productName', 'platform', 'status', 'commissionRate', 'dueDate', 'note'
  ],
  AffiliateEarnings: ['id', 'month', 'platform', 'amount'],
  Brands: [
    'id', 'name', 'companyName', 'taxId', 'address', 'contact',
    'creditDays', 'rating', 'paymentTag'
  ],
  Profile: ['key', 'value']
};

function jsonResponse(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function getOrCreateSheet(ss, name, headers) {
  let sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
    sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  }
  return sheet;
}

function readSheetObjects(ss, name, headers) {
  const sheet = getOrCreateSheet(ss, name, headers);
  const values = sheet.getDataRange().getValues();
  if (values.length <= 1) return [];
  const cols = values[0];
  return values.slice(1).map((row) => {
    const obj = {};
    cols.forEach((col, i) => {
      let val = row[i];
      if (val instanceof Date) {
        val = Utilities.formatDate(val, Session.getScriptTimeZone(), 'yyyy-MM-dd');
      }
      obj[col] = val;
    });
    return obj;
  });
}

function writeSheetObjects(ss, name, headers, rows) {
  const sheet = getOrCreateSheet(ss, name, headers);
  sheet.clearContents();
  sheet.appendRow(headers);
  sheet.getRange(1, 1, 1, headers.length).setFontWeight('bold');
  if (!rows || rows.length === 0) return;
  const matrix = rows.map((item) =>
    headers.map((h) => (item[h] !== undefined && item[h] !== null ? item[h] : ''))
  );
  sheet.getRange(2, 1, matrix.length, headers.length).setValues(matrix);
}

function doGet(e) {
  const key = (e && e.parameter && e.parameter.key) || '';
  if (key !== SYNC_KEY) {
    return jsonResponse({ ok: false, error: 'Invalid Sync Key' });
  }

  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const paidJobs = readSheetObjects(ss, 'PaidJobs', SHEET_SCHEMAS.PaidJobs).map((r) => ({
    ...r,
    grossAmount: Number(r.grossAmount || 0),
    hasWht3: r.hasWht3 === true || r.hasWht3 === 'true' || r.hasWht3 === 'TRUE',
    isPaid: r.isPaid === true || r.isPaid === 'true' || r.isPaid === 'TRUE',
    has50Tawi: r.has50Tawi === true || r.has50Tawi === 'true' || r.has50Tawi === 'TRUE',
  }));
  const affiliateJobs = readSheetObjects(ss, 'AffiliateJobs', SHEET_SCHEMAS.AffiliateJobs).map((r) => ({
    ...r,
    commissionRate: Number(r.commissionRate || 0),
  }));
  const affiliateEarnings = readSheetObjects(ss, 'AffiliateEarnings', SHEET_SCHEMAS.AffiliateEarnings).map((r) => ({
    ...r,
    amount: Number(r.amount || 0),
  }));
  const brands = readSheetObjects(ss, 'Brands', SHEET_SCHEMAS.Brands).map((r) => ({
    ...r,
    creditDays: Number(r.creditDays || 30),
    rating: Number(r.rating || 5),
  }));

  const profileRows = readSheetObjects(ss, 'Profile', SHEET_SCHEMAS.Profile);
  const creatorProfile = {};
  profileRows.forEach((p) => {
    if (p.key) creatorProfile[p.key] = p.value;
  });

  return jsonResponse({
    ok: true,
    data: {
      paidJobs,
      affiliateJobs,
      affiliateEarnings,
      brands,
      creatorProfile: Object.keys(creatorProfile).length ? creatorProfile : null,
    },
  });
}

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents || '{}');
    if (body.key !== SYNC_KEY) {
      return jsonResponse({ ok: false, error: 'Invalid Sync Key' });
    }

    const payload = body.payload || {};
    const ss = SpreadsheetApp.getActiveSpreadsheet();

    if (Array.isArray(payload.paidJobs)) {
      writeSheetObjects(ss, 'PaidJobs', SHEET_SCHEMAS.PaidJobs, payload.paidJobs);
    }
    if (Array.isArray(payload.affiliateJobs)) {
      writeSheetObjects(ss, 'AffiliateJobs', SHEET_SCHEMAS.AffiliateJobs, payload.affiliateJobs);
    }
    if (Array.isArray(payload.affiliateEarnings)) {
      writeSheetObjects(ss, 'AffiliateEarnings', SHEET_SCHEMAS.AffiliateEarnings, payload.affiliateEarnings);
    }
    if (Array.isArray(payload.brands)) {
      writeSheetObjects(ss, 'Brands', SHEET_SCHEMAS.Brands, payload.brands);
    }
    if (payload.creatorProfile && typeof payload.creatorProfile === 'object') {
      const profileRows = Object.entries(payload.creatorProfile).map(([key, value]) => ({
        key,
        value: String(value || ''),
      }));
      writeSheetObjects(ss, 'Profile', SHEET_SCHEMAS.Profile, profileRows);
    }

    return jsonResponse({ ok: true, syncedAt: new Date().toISOString() });
  } catch (err) {
    return jsonResponse({ ok: false, error: String(err) });
  }
}
