/* =========================================================
   網站設定檔：老師只要改這個檔案就好
   ========================================================= */
window.SITE_CONFIG = {
  // 網站標題（顯示在首頁）
  title: "我的學習樂園",
  subtitle: "選你的名字，一起來闖關！",

  // ① Google 試算表紀錄網址：照 README 第三步設定好後，把網址貼在引號裡
  //    留空白的話，紀錄只會存在那台平板上
  sheetUrl: "https://script.google.com/macros/s/AKfycbxWRH236Jte7oxbuSPoTcuROW7oNn7jV-NfJWAHo0Fg_793VtKU5EgqyeNfEMY_x2OM/exec",

  // ② 老師後台密碼（只是擋學生誤按，不是真正的保密；真正的資料由試算表讀取金鑰保護）
  teacherPin: "0000",

  // ③ 學生名單：網站是公開的，請用「號碼＋暱稱」，不要放真實全名
  //    level 可填：輕度、中度、重度、肢障、普通（決定「我的關卡」先出現哪些遊戲）
  students: [
    { id: "s01", name: "1號", emoji: "🐶", level: "輕度" },
    { id: "s02", name: "2號", emoji: "🐱", level: "中度" },
    { id: "s03", name: "3號", emoji: "🐰", level: "重度" },
    { id: "s04", name: "4號", emoji: "🐻", level: "肢障" },
    { id: "s05", name: "5號", emoji: "🐼", level: "普通" },
    { id: "s06", name: "6號", emoji: "🦁", level: "輕度" }
  ],

  // ④ 分類
  categories: [
    { id: "life",    name: "生活技能", emoji: "🛒", color: "#FF8A3D" },
    { id: "math",    name: "數學",     emoji: "🔢", color: "#3D8BFF" },
    { id: "chinese", name: "語文",     emoji: "📖", color: "#2FB36D" },
    { id: "festival",name: "節慶主題", emoji: "🎉", color: "#E5484D" },
    { id: "puzzle",  name: "拼圖",     emoji: "🧩", color: "#9B5DE5" },
    { id: "adventure", name: "綜合闖關", emoji: "🏮", color: "#C93440" }
  ],

  // ⑤ 遊戲清單：新增遊戲時，把 HTML 檔放進 games 資料夾，再在這裡加一行
  //    levels 是適用程度；"全部" 代表遊戲內可自選程度
  games: [
    { file: "lantern-town.html",      title: "天燈小鎮",           cat: "adventure", emoji: "🏮", levels: ["全部"] },
    { file: "health-center.html",     title: "健康中心",           cat: "life",     emoji: "🏥", levels: ["全部"] },
    { file: "shop-a.html",            title: "小小購物家",         cat: "life",     emoji: "🛍️", levels: ["輕度"] },
    { file: "shop-b.html",            title: "一起去買東西",       cat: "life",     emoji: "🧺", levels: ["重度"] },
    { file: "shop-c.html",            title: "購物步驟選選看",     cat: "life",     emoji: "🛒", levels: ["肢障"] },
    { file: "shop-d.html",            title: "超市預算大挑戰",     cat: "life",     emoji: "💰", levels: ["普通"] },
    { file: "more-less.html",         title: "小豆豆闖關：多和少", cat: "math",     emoji: "🫘", levels: ["全部"] },
    { file: "clock.html",             title: "整點鐘",             cat: "math",     emoji: "🕐", levels: ["輕度", "普通"] },
    { file: "coins-quest.html",       title: "認識錢幣",           cat: "math",     emoji: "🪙", levels: ["輕度", "中度", "重度"] },
    { file: "coins-physical.html",    title: "湊錢遊戲",           cat: "math",     emoji: "👛", levels: ["肢障"] },
    { file: "coins-challenge.html",   title: "湊錢挑戰賽",         cat: "math",     emoji: "💵", levels: ["普通"] },
    { file: "write-summon.html",     title: "寫字召喚森林",       cat: "chinese",  emoji: "🪄", levels: ["全部"] },
    { file: "opposites.html",         title: "比較相反詞",         cat: "chinese",  emoji: "↔️", levels: ["全部"] },
    { file: "national-mild.html",     title: "國慶小問答",         cat: "festival", emoji: "🇹🇼", levels: ["輕度"] },
    { file: "national-heavy.html",    title: "國慶點點樂",         cat: "festival", emoji: "🎆", levels: ["重度"] },
    { file: "national-physical.html", title: "國慶知識王",         cat: "festival", emoji: "🏮", levels: ["肢障"] },
    { file: "national-general.html",  title: "國慶挑戰賽",         cat: "festival", emoji: "🏆", levels: ["普通"] },
    { file: "moon-find.html",         title: "中秋找一找",         cat: "festival", emoji: "🌕", levels: ["中度", "重度"] },
    { file: "thanks-teacher.html",    title: "謝謝老師",           cat: "festival", emoji: "💐", levels: ["中度", "重度"] },
    { file: "moon-puzzle.html",       title: "中秋拼月",           cat: "puzzle",   emoji: "🥮", levels: ["輕度", "普通"] },
    { file: "apple-puzzle.html",      title: "蘋果拼圖",           cat: "puzzle",   emoji: "🍎", levels: ["中度", "重度"] },
    { file: "puzzle-maker.html",      title: "自訂拼圖",           cat: "puzzle",   emoji: "🧩", levels: ["全部"] }
  ],

  // ⑥ 老師自己用的工具（只出現在老師後台）
  tools: [
    { file: "tools/helper/index.html",      title: "我的特教小助理",   emoji: "🏫" },
    { file: "tools/gacha.html",             title: "扭蛋題目機",       emoji: "🎰" },
    { file: "tools/health-confirm.html",    title: "健康中心 確認頁",  emoji: "✅" },
    { file: "tools/opposites-confirm.html", title: "比較相反詞 確認頁", emoji: "✅" },
    { file: "tools/more-less-guide.html",   title: "多和少 遊戲玩法庫", emoji: "📘" },
    { file: "tools/timer.html",             title: "倒數計時器",       emoji: "⏳" },
    { file: "tools/quiet.html",             title: "安靜挑戰（破蛋／煙火／狗狗）", emoji: "🥚" },
    { file: "tools/spin-quiz.html",         title: "轉轉樂問答（10格轉盤）", emoji: "🎡" },
    // 外部連結：note 會顯示在工具名稱下方，用來註明出處
    { file: "https://childmilestone.cc", title: "0–6 歲發展里程碑", emoji: "👶", note: "他人提供｜兒童物理治療師 @asclepiu_0914（Threads）" }
  ]
};
