# 學習樂園：學生遊戲網站

給學生用的闖關遊戲入口：學生先點自己的名字，再選遊戲。每一題的對錯、選錯的答案和錯誤類型都會記下來，老師可以在後台看全班的學習狀況和迷失概念。

- 學生首頁：`index.html`
- 老師後台：`teacher.html`（預設密碼 `0000`）
- 遊戲：`games/` 資料夾
- 老師工具（扭蛋題目機、教材確認頁）：`tools/` 資料夾
- 設定檔：`assets/config.js`（學生名單、密碼、試算表網址、遊戲清單都在這裡）

---

## 第一步：幫 repo 改名

1. 打開 repo 頁面，點上方的 **Settings**
2. 最上面的 **Repository name** 改成好記的英文，例如 `class`
3. 按 **Rename**

改完之後，網址會是 `https://yijunlai102120-lab.github.io/class/`

## 第二步：打開 GitHub Pages

1. 一樣在 **Settings**，左邊選 **Pages**
2. **Source** 選 **Deploy from a branch**
3. **Branch** 選 `main`、資料夾選 `/ (root)`，按 **Save**
4. 等 1～2 分鐘，重新整理這一頁，上方就會出現網站網址

## 第三步：設定 Google 試算表（讓學習紀錄集中起來）

沒設定也可以用，只是紀錄只存在各自的平板上，換裝置或清除瀏覽器資料就會不見。

1. 開一個新的 Google 試算表，取名「學習紀錄」
2. 上方選單 **擴充功能 → Apps Script**
3. 把裡面原本的內容全部刪掉，貼上 `apps-script/Code.gs` 的內容
4. 第 8 行 `READ_KEY` 改成你自己想的一串密碼（例如 `abc-2026-class`），這是老師後台讀資料用的
5. 按 💾 儲存
6. 右上角 **部署 → 新增部署作業**
   - 齒輪選 **網頁應用程式**
   - 執行身分：**我**
   - 誰可以存取：**所有人**（學生不用登入 Google 也能送出紀錄）
   - 按 **部署**，第一次會要你授權，選自己的帳號 → 進階 → 前往（不安全）→ 允許
7. 複製產生的 **網頁應用程式網址**（`https://script.google.com/macros/s/.../exec`）
8. 回到 GitHub，打開 `assets/config.js`，按右上角的鉛筆 ✏️，把網址貼到 `sheetUrl: ""` 的引號中間，按 **Commit changes**
9. 打開老師後台，資料來源選「Google 試算表」，輸入第 4 步的 READ_KEY，按「讀取」

> 之後如果有改 Code.gs，要按 **部署 → 管理部署作業 → 編輯 → 版本選「新版本」** 才會生效，網址不會變。

## 第四步：改學生名單和密碼

在 GitHub 打開 `assets/config.js`，按鉛筆 ✏️ 編輯：

- `students`：學生名單。**網站是公開的，請用「號碼＋暱稱」，不要放真實全名。**
  `level` 填 `輕度`、`中度`、`重度`、`肢障`、`普通`，會決定學生看到的「我的關卡」
- `teacherPin`：老師後台密碼（只是擋學生誤按；真正的資料要有 READ_KEY 才讀得到）

## 新增遊戲

1. 把遊戲的 HTML 檔上傳到 `games/` 資料夾
2. 在檔案的 `<head>` 下面加一行：
   ```html
   <script src="../assets/config.js"></script><script src="../assets/tracker.js"></script>
   ```
3. 在 `assets/config.js` 的 `games` 清單加一行，例如：
   ```js
   { file: "新遊戲.html", title: "新遊戲", cat: "math", emoji: "🎲", levels: ["輕度"] },
   ```
4. 想要記錄每一題的對錯，在遊戲程式裡呼叫：
   ```js
   SpedTracker.item(題目, 正確答案, 第一次就答對嗎);    // 一題完成
   SpedTracker.wrong(題目, 正確答案, 學生選了什麼, 錯誤類型); // 每次選錯
   SpedTracker.fail(題目, 正確答案, 學生選了什麼, 錯誤類型);  // 只有一次機會、直接答錯
   SpedTracker.respond(題目, 學生的回應);              // 重度版：有回應就記
   SpedTracker.done(得分, 總分, 說明);                 // 一輪結束
   ```
   沒有加也沒關係，至少會記「誰在什麼時候玩了哪個遊戲、玩多久」。

## 會記錄哪些資料

| 欄位 | 說明 |
|---|---|
| 學生 | config.js 裡的號碼／暱稱 |
| 遊戲、題目 | 玩了哪一題 |
| 正確答案、學生作答 | 用來找迷失概念 |
| 結果 | 第一次就對／提示後答對／再試後答對／答錯／有回應 |
| 錯誤類型 | 例如「多少混淆」「時針分針混淆」「步驟順序錯誤」「同類別混淆」 |

紀錄存在你自己的 Google 試算表，只有你看得到。
