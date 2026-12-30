---
inclusion: always
---

# Larkspur Outfitters 官方商城:目錄結構

| 路徑 | 說明 |
|---|---|
| `server/lib/pricing.js` | 價格引擎:最終價、參考價、上線前檢查、購物車報價 |
| `server/routes/` | API |
| `server/data/` | 資料(來自知識庫) |
| `server/config/campaign.json` | 活動設定(營運部門的規劃) |
| `web/pages/campaign.js` | 黑色星期五活動頁 |
| `web/pages/admin.js` | 營運後台 |
| `web/motion/` | 品牌動態效果 |
| `web/styles/` | 樣式:`tokens.css` 為品牌變數,`base.css` 為全站元件,每個頁面各有一個 css 檔 |
| `tools/check-campaign.js` | 命令列版的上線前檢查(`npm run check-campaign`) |
| `tests/` | 測試;`tests/enterprise/` 存放公司發布的檢查項目 |
| `docs/aidlc/` | 各階段的產出 |
