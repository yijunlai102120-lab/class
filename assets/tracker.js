/* =========================================================
   學習紀錄小幫手（每個遊戲都會載入）
   - 記錄：誰、玩哪個遊戲、每題對錯、選了什麼、錯誤類型、花多久
   - 先存在這台裝置，有網路就送到老師的 Google 試算表
   ========================================================= */
(function () {
  "use strict";
  var CFG = window.SITE_CONFIG || {};
  var KEY_STUDENT = "sped.student";
  var KEY_QUEUE = "sped.queue";
  var KEY_HISTORY = "sped.history";
  var HISTORY_MAX = 3000;

  function lsGet(k, d) { try { var v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch (e) { return d; } }
  function lsSet(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} }
  function clean(s) { return String(s == null ? "" : s).replace(/<[^>]+>/g, "").replace(/\s+/g, " ").trim().slice(0, 200); }

  var file = (location.pathname.split("/").pop() || "").split("?")[0];
  var meta = (CFG.games || []).filter(function (g) { return g.file === file; })[0] || { file: file, title: document.title };
  var student = lsGet(KEY_STUDENT, null);
  var sessionId = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  var startedAt = Date.now();
  var counts = { item: 0, first: 0, error: 0 };
  var seq = 0;

  function push(kind, data) {
    var ev = {
      id: sessionId + "-" + (++seq),
      t: new Date().toISOString(),
      sid: sessionId,
      student: student ? student.name : "訪客",
      studentId: student ? student.id : "",
      game: meta.title,
      file: meta.file,
      kind: kind,
      q: clean(data.q), answer: clean(data.answer), chosen: clean(data.chosen),
      result: data.result || "",
      type: clean(data.type),
      note: clean(data.note),
      level: clean(data.level || "")
    };
    var q = lsGet(KEY_QUEUE, []); q.push(ev); lsSet(KEY_QUEUE, q.slice(-2000));
    var h = lsGet(KEY_HISTORY, []); h.push(ev); lsSet(KEY_HISTORY, h.slice(-HISTORY_MAX));
    scheduleFlush();
  }

  /* ---------- 送到 Google 試算表 ---------- */
  var flushing = false, timer = null;
  function scheduleFlush() { clearTimeout(timer); timer = setTimeout(flush, 1500); }
  function flush(leaving) {
    if (!CFG.sheetUrl || (flushing && !leaving)) return;
    var q = lsGet(KEY_QUEUE, []);
    if (!q.length) return;
    var batch = q.slice(0, 80);
    var ids = {}; batch.forEach(function (e) { ids[e.id] = 1; });
    flushing = true;
    // 送出成功才從待送清單移除；萬一重複送，試算表端會用事件 ID 去掉重複
    fetch(CFG.sheetUrl, { method: "POST", mode: "no-cors", headers: { "Content-Type": "text/plain" }, body: JSON.stringify({ events: batch }), keepalive: true })
      .then(function () {
        var rest = lsGet(KEY_QUEUE, []).filter(function (e) { return !ids[e.id]; });
        lsSet(KEY_QUEUE, rest); flushing = false;
        if (rest.length) scheduleFlush();
      })
      .catch(function () { flushing = false; setTimeout(flush, 15000); });
  }

  /* ---------- 給遊戲呼叫的介面 ---------- */
  window.SpedTracker = {
    // 一題結束（答對才算結束）：firstTry=第一次就答對嗎
    item: function (q, answer, firstTry, extra) {
      extra = extra || {};
      counts.item++; if (firstTry) counts.first++;
      push("item", { q: q, answer: answer, chosen: extra.chosen || answer, result: firstTry ? "第一次就對" : (extra.hint ? "提示後答對" : "再試後答對"), type: extra.type, note: extra.note, level: extra.level });
    },
    // 一題直接判錯（例如時間到、只有一次機會）
    fail: function (q, answer, chosen, type, note) {
      counts.item++;
      push("item", { q: q, answer: answer, chosen: chosen, result: "答錯", type: type, note: note });
    },
    // 每一次選錯（迷失概念就看這裡：正確答案 vs 學生選了什麼）
    wrong: function (q, answer, chosen, type, note) {
      counts.error++;
      push("error", { q: q, answer: answer, chosen: chosen, result: "選錯", type: type || "選錯", note: note });
    },
    // 重度版：任何回應都算參與
    respond: function (q, chosen) { push("response", { q: q, chosen: chosen, result: "有回應" }); },
    // 一輪結束
    done: function (score, total, note, level) {
      push("summary", { q: "完成一輪", answer: total, chosen: score, result: score + " / " + total, note: note, level: level });
    },
    student: function () { return student; },
    flush: flush
  };

  push("start", { note: "開始遊戲" });
  function leave() {
    if (window.__spedLeft) return; window.__spedLeft = true;
    push("leave", { note: "離開，停留 " + Math.round((Date.now() - startedAt) / 1000) + " 秒；完成 " + counts.item + " 題，第一次就對 " + counts.first + " 題，選錯 " + counts.error + " 次" });
    flush(true);
  }
  window.addEventListener("pagehide", leave);
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") flush(true); else flush(); });
  setTimeout(flush, 800);
  window.addEventListener("online", function () { flush(); });

  /* ---------- 畫面上的「回首頁」和名字 ---------- */
  function addBar() {
    if (window.self !== window.top) return;
    var css = document.createElement("style");
    css.textContent =
      "#spedBar{position:fixed;left:10px;bottom:10px;z-index:2147483000;display:flex;gap:6px;align-items:center;font:700 16px/1 'Microsoft JhengHei','PingFang TC','Noto Sans TC',sans-serif}" +
      "#spedBar a,#spedBar span{display:inline-flex;align-items:center;gap:4px;min-height:44px;padding:0 14px;border-radius:999px;background:rgba(255,255,255,.92);color:#333;text-decoration:none;border:2px solid #e8dcc8;box-shadow:0 2px 8px rgba(0,0,0,.12)}" +
      "#spedBar a.arm{background:#ffe08a;border-color:#f0b400}" +
      "@media print{#spedBar{display:none}}";
    document.head.appendChild(css);
    var bar = document.createElement("div"); bar.id = "spedBar";
    var home = document.createElement("a"); home.href = "../index.html"; home.textContent = "🏠 回首頁";
    var armed = false;
    home.addEventListener("click", function (e) {
      if (!armed) { e.preventDefault(); armed = true; home.classList.add("arm"); home.textContent = "🏠 再按一次"; setTimeout(function () { armed = false; home.classList.remove("arm"); home.textContent = "🏠 回首頁"; }, 2500); }
      else { leave(); }
    });
    var who = document.createElement("span");
    who.textContent = student ? (student.emoji || "👤") + " " + student.name : "👤 訪客";
    bar.appendChild(home); bar.appendChild(who);
    document.body.appendChild(bar);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", addBar); else addBar();
})();
