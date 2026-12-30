---
inclusion: always
---

# Larkspur Outfitters 內部網頁:目錄結構

| 路徑 | 說明 |
|---|---|
| `server/routes/` | API |
| `server/data/` | 資料(來自知識庫,原樣複製) |
| `web/pages/` | 頁面:每頁一個 `<page name>.js`,並在 `index.js` 中註冊 |
| `web/styles/` | 樣式:`tokens.css` 為品牌變數,`base.css` 為全站元件,每頁一個 `<page name>.css` |
| `web/motion/` | 品牌動態效果 |
| `deploy/` | 部署設定 |
| `tests/` | 測試;`tests/enterprise/` 存放公司發布的檢查項目 |
| `docs/aidlc/` | 各階段的產出 |
