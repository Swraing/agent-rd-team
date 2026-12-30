---
inclusion: always
---

# Larkspur Outfitters 官方商城:技術慣例

- 只使用 Node 22 內建的模組,不安裝任何 npm 套件。網頁使用原生 ES 模組:不用框架,也不用打包工具。
- 範本慣例在 `README.md` 的「Company template conventions」:哪個資料夾歸誰、API 的格式、頁面的 `render` / `mount`、動態效果介面與全站元件。請依慣例撰寫,不要修改範本附帶的檔案。
- 測試放在 `tests/`,使用 `node:test`;公司發布的檢查項目在 `tests/enterprise/`,任何人都不得修改。執行全部:`node tests/enterprise/_run.cjs`;執行部分:`node tests/enterprise/_run.cjs <檔名中的一個字>`。
- 顏色、字型與緩動曲線只能使用 `web/styles/tokens.css` 中的變數。
