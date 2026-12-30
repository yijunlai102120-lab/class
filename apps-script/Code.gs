/**
 * 學習紀錄收集程式（貼到 Google 試算表的「擴充功能 → Apps Script」）
 * 1. 設定金鑰：左邊 ⚙️ 專案設定 → 最下面「指令碼屬性」→ 新增 READ_KEY，值填你自己想的一串密碼
 *    （老師後台讀資料、派生字時要輸入；沒設定之前，誰都讀不到紀錄，也不能派生字）
 * 2. 部署 → 新增部署作業 → 類型選「網頁應用程式」
 *    執行身分：我；誰可以存取：所有人
 * 3. 把產生的網址貼到網站 assets/config.js 的 sheetUrl
 */
var SHEET_NAME = "紀錄";
var HEADERS = ["時間", "學生", "學生代碼", "遊戲", "檔名", "類型", "題目", "正確答案", "學生作答", "結果", "錯誤類型", "備註", "程度", "場次", "事件ID"];
var WORD_SHEET = "生字";
var WORD_HEADERS = ["學生", "生字", "程度", "提示方式", "更新時間"];
var KIND_NAMES = { start: "開始", leave: "離開", item: "作答", error: "選錯", response: "回應", summary: "完成" };

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);
  if (sh.getLastRow() === 0) {
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight("bold").setBackground("#FFE3C7");
  }
  return sh;
}

// 金鑰放在指令碼屬性，不寫在程式裡；沒設定就一律不通過
function keyOk_(k) {
  var key = PropertiesService.getScriptProperties().getProperty("READ_KEY");
  return !!key && !!k && String(k) === key;
}

function cut_(v) { v = v == null ? "" : String(v); return v.length > 300 ? v.slice(0, 300) : v; }

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var data = JSON.parse(e.postData.contents || "{}");
    if (data.action === "saveWords") return json_(saveWords_(data));
    var events = (data.events || []).slice(0, 300);
    var cache = CacheService.getScriptCache();
    var ids = events.map(function (ev) { return "id_" + cut_(ev.id).slice(0, 200); });
    var seen = ids.length ? cache.getAll(ids) : {};
    var rows = [], mark = {};
    events.forEach(function (ev, i) {
      if (!ev || seen[ids[i]] || mark[ids[i]]) return;
      mark[ids[i]] = "1";
      var tz = Session.getScriptTimeZone();
      var t = ev.t ? Utilities.formatDate(new Date(ev.t), tz, "yyyy/MM/dd HH:mm:ss") : "";
      rows.push([t, cut_(ev.student), cut_(ev.studentId), cut_(ev.game), cut_(ev.file), KIND_NAMES[ev.kind] || cut_(ev.kind),
        cut_(ev.q), cut_(ev.answer), cut_(ev.chosen), cut_(ev.result), cut_(ev.type), cut_(ev.note), cut_(ev.level), cut_(ev.sid), cut_(ev.id)]);
    });
    if (rows.length) {
      var sh = sheet_();
      sh.getRange(sh.getLastRow() + 1, 1, rows.length, HEADERS.length).setNumberFormat("@").setValues(rows);
      cache.putAll(mark, 21600);
    }
    return json_({ ok: true, saved: rows.length });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet(e) {
  var p = (e && e.parameter) || {};
  // 學生端讀生字不用金鑰；存生字、讀紀錄才要
  if (p.action === "words") return json_({ ok: true, words: readWords_() });
  if (p.action === "check") return json_({ ok: keyOk_(p.key) });
  if (!keyOk_(p.key)) return json_({ ok: false, error: "金鑰不正確" });
  var sh = sheet_();
  var last = sh.getLastRow();
  if (last < 2) return json_({ ok: true, rows: [] });
  var limit = Math.min(Number(p.limit) || 8000, 20000);
  var start = Math.max(2, last - limit + 1);
  var values = sh.getRange(start, 1, last - start + 1, HEADERS.length).getDisplayValues();
  return json_({ ok: true, headers: HEADERS, rows: values });
}

/* ---------- 生字派發 ----------
 * 「生字」工作表一列是一位學生；學生欄填「全班」就是大家共用。
 * 老師可以在遊戲的老師專區改，也可以直接在試算表改，兩邊是同一份。
 */
function wordSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(WORD_SHEET);
  if (!sh) {
    sh = ss.insertSheet(WORD_SHEET);
    sh.getRange(1, 1, 1, WORD_HEADERS.length).setValues([WORD_HEADERS]).setFontWeight("bold").setBackground("#DCEBFF");
    sh.setFrozenRows(1);
    sh.getRange(2, 1, 1, 5).setValues([["全班", "日月山水火木犬鳥", "", "", ""]]);
  }
  return sh;
}

function readWords_() {
  var sh = wordSheet_(), last = sh.getLastRow();
  if (last < 2) return [];
  return sh.getRange(2, 1, last - 1, 4).getDisplayValues().filter(function (r) { return r[0].trim(); }).map(function (r) {
    return { student: r[0].trim(), set: r[1].trim(), level: r[2].trim(), mode: r[3].trim() };
  });
}

function saveWords_(d) {
  if (!keyOk_(d.key)) return { ok: false, error: "金鑰不正確" };
  var name = safe_(d.student).slice(0, 30);
  if (!name) return { ok: false, error: "沒有學生名稱" };
  var sh = wordSheet_(), last = sh.getLastRow(), row = 0;
  if (last > 1) sh.getRange(2, 1, last - 1, 1).getDisplayValues().forEach(function (r, i) { if (r[0].trim() === name) row = i + 2; });
  if (d.remove) { if (row) sh.deleteRow(row); return { ok: true, words: readWords_() }; }
  var now = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), "yyyy/MM/dd HH:mm");
  sh.getRange(row || last + 1, 1, 1, 5).setNumberFormat("@").setValues([[name, safe_(d.set).slice(0, 200), safe_(d.level), safe_(d.mode), now]]);
  return { ok: true, words: readWords_() };
}

// 開頭是 = + - @ 的文字會被當成公式，先去掉
function safe_(v) { return cut_(v).trim().replace(/^[=+\-@]+/, ""); }

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
