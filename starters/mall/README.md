# Larkspur Outfitters 官方商城 · 黑色星期五到網路星期一

官方商城的黑色星期五促銷:包含消費者看到的活動頁,以及營運部門使用的後台(調整折扣、查看上線前檢查、啟動活動)。本專案從公司的商城活動範本起步:伺服器骨架、頁面外殼、品牌樣式與元件、字型都已備妥,需求只在範本慣例所指定的位置實作。

## 如何執行

```bash
npm start                 # http://127.0.0.1:3000 (change it with the PORT and HOST environment variables)
npm test                  # runs every check under tests/, the same as node tests/enterprise/_run.cjs
npm run check-campaign    # the pre-launch check: works out server/config/campaign.json and prints, in plain English, whether the sale can launch and why
```

只需要 Node 22 或更新版本,不安裝任何 npm 套件。

## Company template conventions

### 目錄結構

| 路徑 | 內容 | 誰可以修改 |
|---|---|---|
| `server/app.js`, `server/lib/http.js`, `data.js`, `clock.js` | 伺服器骨架、HTTP 輔助函式、讀取資料、伺服器時間 | 隨範本提供;不要修改 |
| `server/data/` | 資料:`products.json`、`orders.json`,取自知識庫並原樣複製 | 產品經理 |
| `server/config/campaign.json` | 活動設定:從知識庫「Black Friday to Cyber Monday campaign plan」原樣複製;日後規劃變更時(由某人在關卡中決定),修改此檔案 | 後端開發者 |
| `server/lib/pricing.js` | 價格引擎(見下方「價格引擎」) | 後端開發者 |
| `server/routes/` | API | 後端開發者 |
| `web/index.html`, `web/app.js`, `web/lib/`, `web/styles/tokens.css`, `base.css`, `shell.css` | 頁面外殼、路由、呼叫 API、組裝 HTML、品牌變數與全站元件 | 隨範本提供;不要修改 |
| `web/pages/campaign.js`, `web/styles/campaign.css` | 黑色星期五活動頁 | 前端開發者 |
| `web/pages/admin.js`, `web/styles/admin.css` | 營運後台 | 前端開發者 |
| `web/motion/` | 品牌動態效果:倒數數字、卡片出現、加入購物車、上線慶祝 | 動態設計師 |
| `tools/check-campaign.js` | 上線前檢查的命令列工具 | 隨範本提供;不要修改 |
| `tests/enterprise/` | 公司發布的檢查項目 | 任何人都不得修改 |
| `docs/aidlc/` | 各階段的產出 | |

### 資料

商品(`server/data/products.json`):`sku`、`name`、`category`、`price` 原價(美元)、`cost`(美元)、`stock`、`priceProtect` 該商品是否享有 14 天價格保障。
訂單(`server/data/orders.json`):`id`、`sku`、`paid` 每件實付價格(美元)、`qty`、`date` 訂單日期(`YYYY-MM-DD`,美東時間)、`status`(Completed / Returned)。

### 活動設定

`server/config/campaign.json`:`name`、`start` / `end`(含時區的時間,例如 `2026-11-27T00:00:00-05:00`)、`fullReduction`(滿額折抵:`every` 門檻(美元)、`off` 折抵金額、`withDiscount` 是否可與折扣疊加、`withCoupon` 是否可與優惠券疊加)、`items`(每個商品一筆:`sku`、`pct` 佔原價的百分比、`fullReduction` 是否參加滿額折抵、`linePriceInput` 營運人員輸入的「原價」,**不得直接使用**)。

### 價格引擎(`server/lib/pricing.js`,由公司檢查項目直接呼叫)

規則在知識庫中:定價與促銷合規標準 PRC、毛利與定價規則 MGN、價格保障規則 PP。名稱、參數與回傳格式如下,不要更動:

```js
finalPrice(price, pct)          // MGN-1 final price: price × pct / 100, rounded to the dollar
linePrice(sku, data, config)    // PRC-1 reference price: the lowest price paid on completed orders in the 7 days before config.start (the 7 days ending the day before it); the regular price if there is none
quote(items, config, data)      // cart quote, items = [{ sku, qty }]
//   → { lines: [{ sku, name, qty, final, subtotal, fullReduction }], subtotal, off, total }
//     off: the subtotals of the items in spend and save, added up, take fullReduction.off off for every fullReduction.every; total = subtotal - off
check(config, data)             // PRC-5 pre-launch check
//   → {
//       campaign: { name, start, end },
//       items: [{ sku, name, price, cost, pct, final, linePrice, linePriceInput, fullReduction,
//                 lowest, floor, marginOk }],
//       priceProtect: { orders, amount, limit, needsCfo, bySku: [{ sku, name, orders, amount }] },
//       margin: { usual, campaign },
//       blockers: [string],
//       canLaunch: boolean,
//     }
```

`check` 各部分的意義:

- `final` 是最終價(MGN-1);`linePrice` 是參考價(PRC-1);`lowest` 是促銷期間的最低價(MGN-2:參加滿額折抵的商品為 `final × 90%` 四捨五入到整數美元,否則為 `final`);`floor` 是毛利底線 = `cost × 1.08`(不四捨五入);`marginOk` = `lowest >= floor`。
- `priceProtect`(PP-1、PP-2):在促銷前 14 天(到促銷前一天為止的 14 天)內的已完成訂單中,對享有價格保障、且實付價格高於最終價的商品,每筆訂單的賠付 = (實付價格 − 最終價)× 數量。`orders` 是有賠付的訂單數,`amount` 是總額(美元),`limit` = 20000,`needsCfo` = `amount > limit`,`bySku` 依設定中的商品順序每個商品一筆(沒有賠付的商品也要列出,`orders` 與 `amount` 為 0)。
- `margin`(MGN-3):依促銷前 30 天已完成訂單的銷售件數,算出以原價與以最終價計算的毛利率:Σ(price − cost) × units ÷ Σ price × units × 100,取一位小數(數字,不是字串)。
- `blockers`:每個導致促銷無法上線的原因各用一句白話英文說明(商品低於毛利底線、賠付需要 CFO 核准);`canLaunch` = 沒有任何 blocker。

### API 慣例(全公司一致;檢查項目依此方式呼叫)

路徑以 `/api/` 開頭,請求與回應都使用 JSON。錯誤回傳 4xx 與 `{ "error": { "code", "message" } }`;輸入錯誤是 400,絕不是 500。活動設定與狀態保存在伺服器程序中(`ctx.state`),後台修改的就是這份副本;狀態 `draft` 表示尚未上線,`live` 表示已上線。

| 端點 | 請求 | 成功回應 |
|---|---|---|
| `GET /api/time` | | `200 { "now": "<ISO time>" }`:伺服器時間(PRC-4,使用 `ctx.now()`) |
| `GET /api/campaign` | | `200 { "campaign": { "name", "start", "end", "status", "fullReduction" }, "items": [{ "sku", "name", "category", "price", "linePrice", "final", "pct", "fullReduction", "stock" }] }` |
| `GET /api/campaign/check` | | `200`:`check()` 的結果,另加 `"status"` |
| `PUT /api/campaign/items/:sku` | `{ "pct"?, "fullReduction"? }` | `200`:變更後的檢查結果(同上)。`pct` 不是 50 到 100 的整數,或 `fullReduction` 不是布林值,回 `400`;商品不存在回 `404`;已上線的促銷不可修改:`409`(`live`) |
| `POST /api/campaign/launch` | | `200 { "campaign": { …, "status": "live" } }`。檢查未通過回 `409`(`blocked`,且 `message` 說明原因);已經上線的促銷回 `409`(`live`) |
| `POST /api/cart/quote` | `{ "items": [{ "sku", "qty" }] }` | `200`:`quote()` 的結果。尚未上線的促銷不可以促銷價報價:`409`(`not_live`,PRC-4);輸入錯誤回 `400`;商品不存在回 `404` |

### 頁面慣例

每個頁面模組 `web/pages/<page>.js` 匯出兩個函式:

- **`render(state)`**:純函式,回傳 HTML **字串**。它不碰 `document`、`window` 或 `fetch`,因此 Node 測試可以直接呼叫。請用 `web/lib/format.js` 的 `` html`…` `` 組裝(放入的值會被跳脫),並回傳 `String(html`…`)`。`format.js` 另有 `usd(4319)` → `$4,319`、`pctOff(85)` → `15% off`,以及 `parts(milliseconds)` → 倒數計時的天、時、分、秒。注意 `html` 會把 `false` 與 `null` 轉成空字串:要把布林值放進屬性時,請轉成字串(`data-ok="${String(ok)}"`)。
- **`mount(root, ctx)`**:在瀏覽器中呼叫;`ctx` 為 `{ api, motion, fx, navigate }`:`api.get/post/put` 呼叫 API,`motion` 是 `web/motion/motion.js`,`fx` 是全螢幕的 `<canvas>`。取得資料、呼叫 `render` 並寫入 `root`,再綁定事件(事件委派:監聽 `root`,並由 `data-*` 判斷點擊了什麼)。它可以回傳一個清理函式,在切換頁面時呼叫。

`render` 收到的 `state` 結構全公司一致,檢查項目依此方式呼叫:

| 頁面 | state |
|---|---|
| `campaign` | `{ status: 'loading' \| 'ready' \| 'error', campaign: GET /api/campaign 的 campaign 或 null, items: 同一端點的 items, now: 伺服器時間(毫秒), cart: quote() 的結果或 null, error?: 錯誤訊息 }` |
| `admin` | `{ status: 'loading' \| 'ready' \| 'saving' \| 'error', check: GET /api/campaign/check 的結果或 null, prev?: 變更前的檢查結果(有的話,用來顯示「剛剛」的變化), error?: 錯誤訊息 }` |

頁面必須帶有的 `data-*`(檢查項目會用到):

- 活動頁:倒數計時 `data-countdown`(同一元素上帶 `data-end`,值為促銷結束時間);每張商品卡片 `data-sku="<sku>"`,卡片內有最終價元素 `data-final` 與參考價元素 `data-line`(旁邊附上「Lowest price in the 7 days before the sale」的說明,用 `data-line-note` 或直接寫在文字中);加入購物車按鈕 `data-action="add"`(帶 `data-sku`);購物車摘要 `data-cart`。
- 後台:每個商品一列 `data-sku="<sku>"`,列上帶 `data-ok="true|false"`(毛利是否達到底線);折扣輸入欄 `data-pct`(`<input type="number">`);滿額折抵開關 `data-fr`(`<input type="checkbox">`);無法上線的原因清單 `data-blockers`;賠付摘要 `data-pp`;上線按鈕 `data-action="launch"`(無法上線時帶 `disabled`)。

不要寫 `onclick="…"` 這類行內事件屬性,也不要寫行內 `<script>`:伺服器的內容安全政策只允許載入本站的腳本檔。

### 動態效果介面(`web/motion/motion.js`;頁面只能透過它使用動態效果)

| 函式 | 作用 |
|---|---|
| `prefersReduced()` | 系統是否要求減少動態效果 |
| `flip(el, text)` | 把 `el` 的文字換成 `text`;用於倒數數字 |
| `reveal(cards)` | 商品卡片依序出現(為每張加上 `is-in`) |
| `bump(el)` | 加入購物車時,購物車徽章彈跳一下 |
| `celebrate(canvas)` | 促銷上線時,在全螢幕 canvas 上播放慶祝動畫,數秒後清除 |

在範本中這些都是沒有動畫的佔位實作;沒有它們,頁面也能運作。

### 全站元件(`web/styles/base.css`;頁面可直接使用)

`.glass` 玻璃質感卡片,`.panel` 內距,`.hero` 置中的大標題區,`.eyebrow` 小標題,`.display` 漸層大字,`.title`,`.big` 大數字,`.muted`;`.btn`、`.btn--primary`(發光漸層的主要按鈕)、`.btn--ghost`;`.chip`、`.chip--active`、`.chip--done`;`.stat`;`.table`;`.state`、`.state--error`。

## Requirement

(Written when the work starts.)
