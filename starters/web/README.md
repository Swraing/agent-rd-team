# Larkspur Outfitters · 內部網頁

Larkspur Outfitters 各部門自行建置的內部網頁。本專案從公司的網頁範本起步:伺服器骨架、頁面外殼與路由、品牌樣式與元件、字型與 Pip 都已備妥,需求只在範本慣例所指定的位置實作。

## 如何執行

```bash
npm start          # http://127.0.0.1:3000 (change it with the PORT and HOST environment variables)
npm test           # runs every check under tests/, the same as node tests/enterprise/_run.cjs
```

只需要 Node 22 或更新版本,不安裝任何 npm 套件。

## Company template conventions

### 目錄結構

| 路徑 | 內容 | 誰可以修改 |
|---|---|---|
| `server/app.js`, `server/server.js`, `server/lib/` | 伺服器骨架、HTTP 輔助函式、讀取資料 | 隨範本提供;不要修改 |
| `server/data/` | 資料:來自知識庫的 JSON,原樣複製 | 依工作分配 |
| `server/routes/` | API | 依工作分配 |
| `web/index.html`, `web/app.js`, `web/lib/`, `web/styles/tokens.css`, `base.css`, `shell.css` | 頁面外殼、路由、呼叫 API、組裝 HTML、品牌變數與全站元件 | 隨範本提供;不要修改 |
| `web/pages/`, `web/styles/<page>.css` | 各頁面與其樣式;`web/pages/index.js` 負責註冊頁面 | 依工作分配 |
| `web/motion/` | 品牌動態效果 | 依工作分配 |
| `deploy/` | 部署設定 | 依工作分配 |
| `tests/enterprise/` | 公司發布的檢查項目 | 任何人都不得修改 |
| `docs/aidlc/` | 各階段的產出 | |

### 資料

資料在 Kiro Crew 知識來源「Larkspur Outfitters」中:知識庫裡的說明文件給出了完整資料檔的路徑。把需要的檔案原樣複製到 `server/data/`(不要重新輸入,也不要修改);`server/lib/data.js` 依檔名讀取:`server/data/employees.json` 即為 API 中的 `ctx.data.employees`。

### API 慣例(全公司一致)

- 路徑以 `/api/` 開頭,請求與回應都使用 JSON。路由寫在 `server/routes/`;格式說明在 `server/routes/index.js` 開頭。
- 錯誤回傳 4xx 與 `{ "error": { "code": "<short code>", "message": "<plain English for the user>" } }`;輸入錯誤是 400,絕不是 500。
- 列表端點回傳 `{ "<plural name>": [...] }`,單一物件回傳 `{ "<singular name>": {...} }`。
- 只回傳頁面用到的欄位;個人資料如何顯示,請見知識庫中的個人資料顯示標準。
- 匯出檔(CSV)為 `text/csv; charset=utf-8`,第一列是英文標題列。

### 頁面慣例

每個頁面模組 `web/pages/<page>.js` 匯出兩個函式,並在 `web/pages/index.js` 中註冊(`{ title, load }`;第一個是首頁):

- **`render(state)`**:純函式,回傳 HTML **字串**。它不碰 `document`、`window` 或 `fetch`,因此 Node 測試可以直接呼叫。請用 `web/lib/format.js` 的 `` html`…` `` 組裝(放入的值會被跳脫),並回傳 `String(html`…`)`。
- **`mount(root, ctx)`**:在瀏覽器中呼叫;`ctx` 為 `{ api, motion, fx, navigate }`:`api.get/post/put/del` 呼叫 API,`motion` 是 `web/motion/motion.js`,`fx` 是全螢幕的 `<canvas>`。取得資料、呼叫 `render` 並寫入 `root`,再綁定事件(事件委派:監聽 `root`,並由 `data-*` 判斷點擊了什麼)。它可以回傳一個清理函式,在切換頁面時呼叫。

`state` 的結構,以及測試在頁面上使用的 `data-*`,由架構師寫在 `docs/aidlc/2-inception/interfaces.md`。

不要寫 `onclick="…"` 這類行內事件屬性,也不要寫行內 `<script>`:伺服器的內容安全政策只允許載入本站的腳本檔。

### 動態效果介面(`web/motion/motion.js`;頁面只能透過它使用動態效果)

| 函式 | 作用 |
|---|---|
| `prefersReduced()` | 系統是否要求減少動態效果 |
| `flip(el, text)` | 把 `el` 的文字換成 `text`(數字跳動變化) |
| `reveal(items)` | 卡片與列表項目依序出現(為每一項加上 `is-in`) |
| `bump(el)` | 點擊回饋:`el` 彈跳一下 |
| `celebrate(canvas)` | 在全螢幕 canvas 上播放慶祝動畫 |

在範本中這些都是沒有動畫的佔位實作;沒有它們,頁面也能運作。

### 全站元件(`web/styles/base.css`;頁面可直接使用)

`.glass` 玻璃質感卡片,`.panel` 內距,`.hero` 置中的大標題區,`.eyebrow` 小標題,`.display` 漸層大字,`.title`,`.big` 大數字,`.muted`;`.btn`、`.btn--primary`(發光漸層的主要按鈕)、`.btn--ghost`;`.chip`、`.chip--active`、`.chip--done`;`.stat`;`.table`;`.state`、`.state--error`;`.mascot`。

## Requirement

(Written when the work starts.)
