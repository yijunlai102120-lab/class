/**
 * 學習紀錄收集程式（貼到 Google 試算表的「擴充功能 → Apps Script」）
 * 1. 把下面的 READ_KEY 改成你自己想的一串密碼（老師後台讀資料時要輸入）
 * 2. 部署 → 新增部署作業 → 類型選「網頁應用程式」
 *    執行身分：我；誰可以存取：所有人
 * 3. 把產生的網址貼到網站 assets/config.js 的 sheetUrl
 */
var READ_KEY = "請改成你自己的密碼";
var SHEET_NAME = "紀錄";
var HEADERS = ["時間", "學生", "學生代碼", "遊戲", "檔名", "類型", "題目", "正確答案", "學生作答", "結果", "錯誤類型", "備註", "程度", "場次", "事件ID"];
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

function cut_(v) { v = v == null ? "" : String(v); return v.length > 300 ? v.slice(0, 300) : v; }

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    var data = JSON.parse(e.postData.contents || "{}");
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
  if (!p.key || p.key !== READ_KEY) return json_({ ok: false, error: "金鑰不正確" });
  var sh = sheet_();
  var last = sh.getLastRow();
  if (last < 2) return json_({ ok: true, rows: [] });
  var limit = Math.min(Number(p.limit) || 8000, 20000);
  var start = Math.max(2, last - limit + 1);
  var values = sh.getRange(start, 1, last - start + 1, HEADERS.length).getDisplayValues();
  return json_({ ok: true, headers: HEADERS, rows: values });
}

function json_(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);
}
