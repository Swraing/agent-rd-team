---
title: 前端工程標準 (Larkspur Outfitters)
tags: [standard, frontend, accessibility, security]
---

# 前端工程標準

規則 ID 為 FE-n(工程)與 UX-n(使用者體驗)。負責單位:R&D Center。

| ID | 規則 | 範例 |
|---|---|---|
| FE-1 | 不使用行內腳本:`<script>` 內不放程式碼,不用 `onclick=` 這類屬性。頁面帶有內容安全政策(CSP)來阻擋它們。 | 不通過:`<button onclick="buy()">`。通過:`<button data-action="buy">` 搭配事件委派的監聽器 |
| FE-2 | 不載入其他網域的腳本、字型、圖片或樣式(不用 CDN)。一切都放在儲存庫內。 | 不通過:`<link href="https://fonts.googleapis.com/...">` |
| FE-3 | 來自使用者或資料的文字在放進頁面之前要先跳脫;絕不可直接串接進 HTML。 | 名為 `<img src=x onerror=alert(1)>` 的商品以純文字顯示 |
| FE-4 | 前端程式碼中不寫入機密或權杖。 | 不通過:`const token = 'sk-live-9f3a...'` |
| UX-1 | 動畫遵守系統的「減少動態」設定:在 `prefers-reduced-motion: reduce` 下,關閉捲動與粒子效果並直接顯示結果。 | CSS 含有 `@media (prefers-reduced-motion: reduce)` 區塊 |
| UX-2 | 圖片要有替代文字;裝飾性圖片使用 `alt=""`。 | 不通過:`<img src="pip.svg">` |
| UX-3 | 文字對比度要清晰易讀:內文至少 4.5:1,大螢幕上的大字至少 3:1。 | `--brand-ink` 在白底上通過 |
| UX-4 | 顏色與字型來自品牌變數(`--brand-*`);頁面不自創顏色。 | 不通過:頁面樣式中的 `color: #fff;` |
