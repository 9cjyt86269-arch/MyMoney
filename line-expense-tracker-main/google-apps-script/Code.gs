/**
 * ============================================================
 *  LINE Money Sheet — Google Apps Script (Backend)
 *  ใช้ Google Sheet เป็นฐานข้อมูล ไม่ต้องเขียน Backend server เอง
 * ------------------------------------------------------------
 *  วิธีใช้:
 *   1) เปิด Google Sheet > Extensions > Apps Script
 *   2) วางโค้ดนี้ทับทั้งหมด
 *   3) รันฟังก์ชัน setup() หนึ่งครั้ง (สร้างชีต 3 หน้าให้อัตโนมัติ)
 *   4) Deploy > New deployment > Web app
 *        - Execute as: Me
 *        - Who has access: Anyone
 *   5) คัดลอก Web app URL ไปใส่ NEXT_PUBLIC_GOOGLE_SCRIPT_URL
 * ============================================================
 */

var SHEET_TXN = 'Transactions';
var SHEET_CAT = 'Categories';
var SHEET_SET = 'Settings';

var TXN_HEADERS = ['Id', 'Date', 'Type', 'Amount', 'Category', 'Note', 'UserId', 'CreatedAt'];

/** ---------- HTTP: ดึงรายการ ---------- */
function doGet(e) {
  try {
    var p = (e && e.parameter) || {};
    var action = p.action || 'list';
    if (action === 'list') {
      if (!checkAuth_(p.token)) return unauthorized_();
      return json_({ ok: true, transactions: listTransactions_(p.userId) });
    }
    // health check — ไม่คืนข้อมูล จึงไม่ต้องใช้ token
    return json_({ ok: true, message: 'LINE Money Sheet API', sheet: SHEET_TXN });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

/** ---------- HTTP: บันทึก / LINE webhook ---------- */
function doPost(e) {
  try {
    var body = {};
    if (e && e.postData && e.postData.contents) {
      body = JSON.parse(e.postData.contents);
    }

    // เผื่อรองรับ LINE Messaging API webhook (Phase 4)
    if (body.events) {
      return handleLineWebhook_(body);
    }

    var action = body.action || 'add';
    if (action === 'list') {
      if (!checkAuth_(body.token)) return unauthorized_();
      return json_({ ok: true, transactions: listTransactions_(body.userId) });
    }
    if (action === 'add') {
      if (!checkAuth_(body.token)) return unauthorized_();
      var saved = addTransaction_(body);
      return json_({ ok: true, transaction: saved });
    }
    return json_({ ok: false, error: 'unknown action: ' + action });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  }
}

/** ---------- Auth: secret token (กันการยิงมั่วจาก URL หลุด) ---------- */
function checkAuth_(provided) {
  var expected = getSetting_('apiToken');
  if (!expected) return true; // ไม่ได้ตั้ง token ในชีต = ไม่บังคับ (เข้ากันได้กับของเดิม)
  return safeEqual_(String(provided || ''), String(expected));
}

function unauthorized_() {
  return json_({ ok: false, error: 'unauthorized' });
}

/** เทียบสตริงแบบ length-aware (ลดการรั่วข้อมูลผ่าน timing เล็กน้อย) */
function safeEqual_(a, b) {
  if (a.length !== b.length) return false;
  var diff = 0;
  for (var i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

/** อ่านค่าจากหน้า Settings (คอลัมน์ Key | Value) */
function getSetting_(key) {
  var sh = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(SHEET_SET);
  if (!sh) return '';
  var v = sh.getDataRange().getValues();
  for (var i = 1; i < v.length; i++) {
    if (String(v[i][0]) === key) return String(v[i][1] == null ? '' : v[i][1]);
  }
  return '';
}

/** ---------- Data layer ---------- */
function addTransaction_(d) {
  // ตรวจข้อมูลก่อนเขียน กันแถวขยะ (amount <= 0 / ไม่ใช่ตัวเลข / หมวดว่าง)
  var amount = Number(d.amount);
  if (!isFinite(amount) || amount <= 0) throw new Error('invalid amount');
  var category = String(d.category || '').trim();
  if (!category) throw new Error('missing category');
  var date = /^\d{4}-\d{2}-\d{2}$/.test(String(d.date)) ? String(d.date) : todayISO_();

  var sheet = getOrCreateTxnSheet_();
  var id = 'tx_' + new Date().getTime();
  var row = {
    Id: id,
    Date: date,
    Type: d.type === 'income' ? 'income' : 'expense',
    Amount: amount,
    Category: category,
    Note: String(d.note || category),
    UserId: String(d.userId || ''),
    CreatedAt: new Date().toISOString()
  };
  sheet.appendRow(TXN_HEADERS.map(function (h) { return row[h]; }));
  return {
    id: row.Id,
    date: row.Date,
    type: row.Type,
    amount: row.Amount,
    category: row.Category,
    note: row.Note
  };
}

/**
 * โมเดลของแอปนี้คือ "1 ชีต = 1 สมาชิก" (สมาชิก copy ชีต+deploy ของตัวเอง)
 * ถ้าส่ง userId มาจะกรองให้ ถ้าไม่ส่งจะคืนทุกแถว (ซึ่งเป็นข้อมูลของเจ้าของชีตคนเดียว)
 * หากต้องการใช้ชีตเดียวร่วมหลายคน ควรบังคับ userId เสมอ
 */
function listTransactions_(userId) {
  var sheet = getOrCreateTxnSheet_();
  var values = sheet.getDataRange().getValues();
  if (values.length < 2) return [];
  var head = values[0];
  var idx = {};
  head.forEach(function (h, i) { idx[h] = i; });

  var out = [];
  for (var r = 1; r < values.length; r++) {
    var row = values[r];
    if (!row[idx['Date']] && !row[idx['Amount']]) continue;
    if (userId && String(row[idx['UserId']]) !== String(userId)) continue;
    out.push({
      id: row[idx['Id']] || ('row_' + r),
      date: fmtDate_(row[idx['Date']]),
      type: row[idx['Type']] === 'income' ? 'income' : 'expense',
      amount: Number(row[idx['Amount']]) || 0,
      category: String(row[idx['Category']] || ''),
      note: String(row[idx['Note']] || '')
    });
  }
  return out;
}

/** ---------- Setup: สร้างชีต 3 หน้าให้อัตโนมัติ (รันซ้ำได้ปลอดภัย) ---------- */
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  if (!ss) {
    throw new Error('ไม่พบ Spreadsheet — ต้องเปิด Apps Script ผ่าน "Extensions › Apps Script" จากในชีต ไม่ใช่สร้างสคริปต์เดี่ยว');
  }

  // Transactions
  var txn = ss.getSheetByName(SHEET_TXN) || ss.insertSheet(SHEET_TXN);
  txn.clear();
  txn.getRange(1, 1, 1, TXN_HEADERS.length).setValues([TXN_HEADERS]).setFontWeight('bold');
  txn.setFrozenRows(1);
  console.log('✓ Transactions');

  // Categories
  var cat = ss.getSheetByName(SHEET_CAT) || ss.insertSheet(SHEET_CAT);
  cat.clear();
  cat.getRange(1, 1, 1, 4).setValues([['Name', 'Type', 'Emoji', 'Color']]).setFontWeight('bold');
  var seed = [
    ['อาหาร', 'expense', '🍜', '#FF6B6B'],
    ['เดินทาง', 'expense', '🚌', '#4D96FF'],
    ['ที่พัก', 'expense', '🏠', '#9B72FF'],
    ['บิล', 'expense', '⚡', '#FFB020'],
    ['ช้อปปิ้ง', 'expense', '🛍️', '#FF7AC6'],
    ['บันเทิง', 'expense', '🎬', '#5C7CFA'],
    ['เงินเดือน', 'income', '💼', '#06C755'],
    ['รายได้เสริม', 'income', '🎨', '#00B8A3']
  ];
  cat.getRange(2, 1, seed.length, 4).setValues(seed);
  cat.setFrozenRows(1);
  console.log('✓ Categories');

  // Settings
  var set = ss.getSheetByName(SHEET_SET) || ss.insertSheet(SHEET_SET);
  set.clear();
  set.getRange(1, 1, 1, 2).setValues([['Key', 'Value']]).setFontWeight('bold');
  set.getRange(2, 1, 5, 2).setValues([
    ['appName', 'LINE Money Sheet'],
    ['currency', 'THB'],
    ['liffId', ''],
    ['apiToken', ''],             // ใส่รหัสลับ + ตั้ง NEXT_PUBLIC_API_TOKEN ให้ตรงกัน เพื่อกันการยิงมั่ว
    ['channelAccessToken', '']    // (Phase 4) Channel access token ของ Messaging API — ใส่เพื่อให้บอทตอบกลับได้
  ]);
  set.setFrozenRows(1);
  console.log('✓ Settings');

  // ลบชีตเปล่าเริ่มต้น (Sheet1 หรือชื่อตาม locale เช่น "ชีต1") ถ้ายังว่างอยู่
  var keep = {};
  keep[SHEET_TXN] = keep[SHEET_CAT] = keep[SHEET_SET] = true;
  ss.getSheets().forEach(function (sh) {
    var name = sh.getName();
    if (!keep[name] && sh.getLastRow() === 0 && ss.getSheets().length > 1) {
      ss.deleteSheet(sh);
    }
  });

  SpreadsheetApp.flush();
  var names = ss.getSheets().map(function (s) { return s.getName(); });
  var msg = 'ตั้งค่าเสร็จ! มีชีต: ' + names.join(', ') + ' — กด refresh หน้าชีต (Cmd/Ctrl+R) เพื่อดูแถบชีตด้านล่าง';
  ss.toast(msg, 'LINE Money Sheet', 8);
  console.log(msg);
  return msg;
}

/** ---------- Helpers ---------- */
function getOrCreateTxnSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(SHEET_TXN);
  if (!sheet) {
    sheet = ss.insertSheet(SHEET_TXN);
    sheet.getRange(1, 1, 1, TXN_HEADERS.length).setValues([TXN_HEADERS]).setFontWeight('bold');
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function fmtDate_(v) {
  if (v instanceof Date) {
    return Utilities.formatDate(v, Session.getScriptTimeZone(), 'yyyy-MM-dd');
  }
  return String(v).slice(0, 10);
}

function todayISO_() {
  return Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy-MM-dd');
}

function json_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/** ============================================================
 *  โบนัส (Phase 4): LINE Messaging API + Flex Message
 *  ใส่ Channel access token ใน Settings เพื่อเปิดใช้งาน
 *  ============================================================ */
function handleLineWebhook_(body) {
  var events = body.events || [];
  events.forEach(function (ev) {
    try {
      if (ev.type !== 'message' || !ev.message || ev.message.type !== 'text') return;
      var text = String(ev.message.text || '').trim();
      var userId = (ev.source && ev.source.userId) || '';

      // คำสั่งสรุป
      if (/^สรุป/.test(text)) {
        replyLine_(ev.replyToken, [{ type: 'text', text: summaryToday_(userId) }]);
        return;
      }

      var parsed = parseEntry_(text);
      if (!parsed) {
        replyLine_(ev.replyToken, [{ type: 'text', text:
          'พิมพ์บันทึกได้เลย เช่น\n• "กาแฟ 50" (ลงวันนี้)\n• "ค่าไฟ 850 เมื่อวาน"\n• "ข้าว 120 12/6"\n• "เงินเดือน 30000"\nหรือพิมพ์ "สรุป" เพื่อดูยอดวันนี้ ✨' }]);
        return;
      }

      var saved = addTransaction_({
        type: parsed.type, amount: parsed.amount, category: parsed.category,
        note: parsed.note, date: parsed.date, userId: userId
      });
      replyLine_(ev.replyToken, [{
        type: 'flex',
        altText: (parsed.type === 'income' ? 'บันทึกรายรับ ' : 'บันทึกรายจ่าย ') + parsed.note + ' ' + parsed.amount + ' บาท',
        contents: buildSavedFlex_(saved)
      }]);
    } catch (err) {
      console.log('webhook error: ' + err);
    }
  });
  return json_({ ok: true, received: events.length });
}

/** แยกข้อความ "กาแฟ 50 เมื่อวาน" -> {type, amount, category, note, date} (คืน null ถ้าไม่มีจำนวนเงิน) */
function parseEntry_(text) {
  // 1) แยกวันที่ออกก่อน (กันไม่ให้เลขวันที่ถูกอ่านเป็นจำนวนเงิน)
  var d = parseDate_(text);
  var date = d ? d.iso : todayISO_();
  var rest = d ? text.replace(d.raw, ' ') : text;

  // 2) จำนวนเงิน (รองรับ 1,234.50)
  var m = rest.match(/\d[\d,]*(?:\.\d+)?/);
  if (!m) return null;
  var amount = parseFloat(m[0].replace(/,/g, ''));
  if (!isFinite(amount) || amount <= 0) return null;

  // 3) note = ที่เหลือหลังตัดจำนวนเงิน
  var note = rest.replace(m[0], ' ').replace(/\s+/g, ' ').trim();

  // 4) ประเภท + หมวด
  var incomeWords = ['เงินเดือน', 'รายได้', 'รับเงิน', 'ได้เงิน', 'โบนัส', 'ขายของ', 'ค่าจ้าง'];
  var isIncome = text.charAt(0) === '+' || incomeWords.some(function (w) { return text.indexOf(w) >= 0; });
  var type = isIncome ? 'income' : 'expense';
  var category = guessCategory_(note || text, type);
  if (!note) note = category;
  return { type: type, amount: amount, category: category, note: note, date: date };
}

/** หาวันที่จากข้อความ คืน {iso, raw} หรือ null (raw = ข้อความที่ต้องตัดออกจาก note) */
function parseDate_(text) {
  if (/วันนี้/.test(text)) return { iso: isoFromOffset_(0), raw: 'วันนี้' };
  var vsz = text.match(/(?:เมื่อ)?วานซืน/);
  if (vsz) return { iso: isoFromOffset_(2), raw: vsz[0] };
  var ystd = text.match(/เมื่อวาน(?:นี้)?/);
  if (ystd) return { iso: isoFromOffset_(1), raw: ystd[0] };
  var rel = text.match(/(\d+)\s*วัน(?:ก่อน|ที่แล้ว)/);
  if (rel) return { iso: isoFromOffset_(parseInt(rel[1], 10)), raw: rel[0] };

  // d/m หรือ d/m/y (ใช้ / หรือ - เท่านั้น เลี่ยงสับสนกับทศนิยม เช่น 12.50)
  var num = text.match(/(\d{1,2})[\/\-](\d{1,2})(?:[\/\-](\d{2,4}))?/);
  if (num) {
    var iso = buildIso_(num[3] ? parseInt(num[3], 10) : null, parseInt(num[2], 10), parseInt(num[1], 10));
    if (iso) return { iso: iso, raw: num[0] };
  }

  // ชื่อเดือนไทย เช่น "12 มิ.ย." / "12 มิถุนายน"
  var TH = [
    ['มกราคม|ม\\.?ค\\.?', 1], ['กุมภาพันธ์|ก\\.?พ\\.?', 2], ['มีนาคม|มี\\.?ค\\.?', 3],
    ['เมษายน|เม\\.?ย\\.?', 4], ['พฤษภาคม|พ\\.?ค\\.?', 5], ['มิถุนายน|มิ\\.?ย\\.?', 6],
    ['กรกฎาคม|ก\\.?ค\\.?', 7], ['สิงหาคม|ส\\.?ค\\.?', 8], ['กันยายน|ก\\.?ย\\.?', 9],
    ['ตุลาคม|ต\\.?ค\\.?', 10], ['พฤศจิกายน|พ\\.?ย\\.?', 11], ['ธันวาคม|ธ\\.?ค\\.?', 12]
  ];
  for (var i = 0; i < TH.length; i++) {
    var mm = text.match(new RegExp('(\\d{1,2})\\s*(?:' + TH[i][0] + ')'));
    if (mm) {
      var iso2 = buildIso_(null, TH[i][1], parseInt(mm[1], 10));
      if (iso2) return { iso: iso2, raw: mm[0] };
    }
  }
  return null;
}

/** เดาหมวดจาก keyword (ฟรี ไม่ต้องใช้ AI) */
function guessCategory_(text, type) {
  var t = String(text).toLowerCase();
  var rules = type === 'income'
    ? [['เงินเดือน', ['เงินเดือน', 'salary']]]
    : [
        ['อาหาร', ['กาแฟ', 'ข้าว', 'อาหาร', 'กิน', 'ชา', 'ขนม', 'น้ำ', 'ก๋วยเตี๋ยว', 'หมูกระทะ', 'ชาบู', 'พิซซ่า', 'เบียร์', 'starbucks', 'kfc', 'ร้าน', 'เซเว่น', '7-11']],
        ['เดินทาง', ['bts', 'mrt', 'แท็กซี่', 'taxi', 'รถ', 'น้ำมัน', 'วิน', 'แกร็บ', 'grab', 'รถไฟ', 'เครื่องบิน', 'เดินทาง', 'bolt', 'โบลท์', 'มอไซค์']],
        ['ที่พัก', ['ค่าเช่า', 'ห้อง', 'โรงแรม', 'ที่พัก', 'คอนโด', 'หอ', 'airbnb']],
        ['บิล', ['ค่าไฟ', 'ค่าน้ำ', 'ค่าเน็ต', 'บิล', 'โทรศัพท์', 'internet', 'ไฟฟ้า', 'ประปา', 'ค่าโทร']],
        ['ช้อปปิ้ง', ['lazada', 'shopee', 'ลาซาด้า', 'ช้อปปี้', 'ซื้อ', 'เสื้อ', 'รองเท้า', 'กระเป๋า', 'เครื่องสำอาง', 'tiktok']],
        ['บันเทิง', ['netflix', 'หนัง', 'เกม', 'spotify', 'youtube', 'คอนเสิร์ต', 'เที่ยว', 'บันเทิง', 'game']]
      ];
  for (var i = 0; i < rules.length; i++) {
    for (var j = 0; j < rules[i][1].length; j++) {
      if (t.indexOf(rules[i][1][j]) >= 0) return rules[i][0];
    }
  }
  return type === 'income' ? 'รายได้เสริม' : 'อาหาร';
}

/** สรุปยอดของวันนี้เป็นข้อความ */
function summaryToday_(userId) {
  var all = listTransactions_(userId);
  var today = todayISO_();
  var inc = 0, exp = 0;
  all.forEach(function (t) {
    if (t.date !== today) return;
    if (t.type === 'income') inc += t.amount; else exp += t.amount;
  });
  return 'สรุปวันนี้ (' + today + ')\n▲ รายรับ +฿' + inc.toLocaleString() +
    '\n▼ รายจ่าย -฿' + exp.toLocaleString() + '\n= คงเหลือ ฿' + (inc - exp).toLocaleString();
}

/** ตอบกลับผ่าน LINE Messaging API (ต้องตั้ง channelAccessToken ในชีต Settings) */
function replyLine_(replyToken, messages) {
  if (!replyToken) return;
  var token = getSetting_('channelAccessToken');
  if (!token) { console.log('ยังไม่ได้ตั้ง channelAccessToken ในชีต Settings'); return; }
  UrlFetchApp.fetch('https://api.line.me/v2/bot/message/reply', {
    method: 'post',
    contentType: 'application/json',
    headers: { Authorization: 'Bearer ' + token },
    payload: JSON.stringify({ replyToken: replyToken, messages: messages }),
    muteHttpExceptions: true
  });
}

/** YYYY-MM-DD จากวันนี้ ลบไป N วัน */
function isoFromOffset_(days) {
  var dt = new Date();
  dt.setDate(dt.getDate() - days);
  return Utilities.formatDate(dt, Session.getScriptTimeZone(), 'yyyy-MM-dd');
}

/** ประกอบ ISO date จาก y(อาจ null=ปีนี้)/m/d + รองรับปี พ.ศ. และปี 2 หลัก */
function buildIso_(y, m, d) {
  if (!(d >= 1 && d <= 31 && m >= 1 && m <= 12)) return null;
  var year;
  if (y == null) {
    year = Number(Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'yyyy'));
  } else {
    year = y;
    if (year < 100) year += 2000;   // 26 -> 2026
    if (year > 2400) year -= 543;   // พ.ศ. 2569 -> 2026
  }
  return year + '-' + ('0' + m).slice(-2) + '-' + ('0' + d).slice(-2);
}

/** สร้าง Flex Message การ์ดยืนยันการบันทึก (ใช้ตอบกลับในแชท) */
function buildSavedFlex_(t) {
  var isIncome = t.type === 'income';
  var sign = isIncome ? '+' : '-';
  var color = isIncome ? '#06C755' : '#E64545';
  return {
    type: 'bubble',
    body: {
      type: 'box', layout: 'vertical', contents: [
        { type: 'text', text: (isIncome ? 'บันทึกรายรับแล้ว ✅' : 'บันทึกรายจ่ายแล้ว ✅'), weight: 'bold', color: color, size: 'sm' },
        { type: 'separator', margin: 'md' },
        kv_('รายการ', t.note || t.category),
        kv_('หมวด', t.category),
        kv_('จำนวน', sign + '฿' + t.amount, color),
        kv_('วันที่', t.date)
      ]
    }
  };
}

function kv_(k, v, color) {
  return {
    type: 'box', layout: 'horizontal', margin: 'md', contents: [
      { type: 'text', text: k, size: 'sm', color: '#8A94A6', flex: 2 },
      { type: 'text', text: String(v), size: 'sm', weight: 'bold', align: 'end', color: color || '#1F2733', flex: 3 }
    ]
  };
}
