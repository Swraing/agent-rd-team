# 公司發布的檢查項目(研發中心、法務、資安、設計)

任何人都不得修改此資料夾。`node tests/enterprise/_run.cjs` 會執行 `tests/` 底下所有檢查(公司的與專案自己的);`node tests/enterprise/_run.cjs pii-` 只執行檔名含 `pii-` 的檔案。

這些檢查會依專案 `README.md` 中「Company template conventions」所述的方式呼叫你的程式碼:啟動一個伺服器實例並呼叫其 API(`_lib.js` 中的 `startServer`)、匯入頁面模組並呼叫 `render`,以及讀取 `web/` 與 `server/` 中的原始碼。規則本身在知識庫中:前端工程標準 FE-n / UX-n、品牌標準 BR-n、個人資料顯示標準 PII-n。

檔名中的區域決定失敗要交給誰處理:`-web-` 是網頁(`web/` 底下的頁面、樣式與動態效果),`-server-` 是伺服器(`server/` 底下的 API 與資料)。`web` 與 `server` 各屬於誰,由架構師在 `docs/aidlc/2-inception/ownership.json` 的 `test_areas` 中指定。
