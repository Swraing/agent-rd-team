# 公司發布的檢查項目(法務與定價合規、財務、研發中心、設計)

任何人都不得修改此資料夾。`node tests/enterprise/_run.cjs` 會執行 `tests/` 底下所有檢查(公司的與專案自己的);`node tests/enterprise/_run.cjs pp-` 只執行檔名含 `pp-` 的檔案。

這些檢查會依專案 `README.md` 中「Company template conventions」所述的方式呼叫你的程式碼:價格引擎、API、頁面與動態效果。規則本身在知識庫中:定價與促銷合規標準 PRC-n、毛利與定價規則 MGN-n、價格保障規則 PP-n、前端工程標準 FE-n / UX-n、品牌標準 BR-n。`data/` 存放知識庫資料的副本:檢查項目用它與 `server/data/` 比對,並依知識庫的規則自行算出正確答案。活動設定來自專案的 `server/config/campaign.json`:當關卡中的負責人更改折扣時,正確答案也會隨之改變。

檔名決定失敗要交給誰處理:`data-copy` 交給產品經理;`prc-line`、`mgn-check`、`pp-check` 與 `api-campaign` 交給後端開發者 #1;`fe-campaign` 與 `fe-site` 交給前端開發者 #1;`fe-admin` 交給前端開發者 #2;`ux-motion` 交給動態設計師。
