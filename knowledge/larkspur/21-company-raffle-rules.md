---
title: 公司抽獎規則 (Larkspur Outfitters)
tags: [standard, business rules, raffle, company event]
---

# 公司抽獎規則

由 People Operations 撰寫、Facilities 執行,用於年度全員大會。規則 ID 為 RULE-n;程式碼與測試會引用這些 ID。

| ID | 規則 | 原因 | 範例 |
|---|---|---|---|
| RULE-1 | 只有**在職員工**能中獎。已離職者(`status` = `Departed`)與外包人員(`type` = `Contractor`)不在抽獎名單內。 | 活動預算只涵蓋員工 | `status: Active, type: Contractor` 的外包人員被排除 |
| RULE-2 | 每人**最多中獎一次**。中獎者會從抽獎池移除,後面的獎項不會再給他。 | 讓更多人中獎 | 得到 Third prize 的人不能再得 Grand prize |
| RULE-3 | 依獎品清單的順序抽獎(Third → Second → First → Grand)。每個獎項要抽滿所有得主,才能抽下一個。 | 舞台上的流程 | First prize 的 2 位得主只抽出 1 位就抽 Grand prize,視為失敗 |
| RULE-4 | **由伺服器抽獎**,使用密碼學安全的亂數來源(Node 的 `crypto.randomInt`),不可用 `Math.random`。頁面不能決定誰中獎。 | 讓大家信任的公平性 | 通過:`crypto.randomInt(pool.length)`。不通過:`Math.floor(Math.random() * pool.length)` |
| RULE-5 | 每次抽獎都要**記錄**:時間、獎項、得主員工編號。紀錄可匯出,供 Facilities 發放獎品;匯出檔中的電話號碼依 PII-1 遮蔽。 | 可稽核、可對帳 | 通過:`2026-12-04T19:02:11-05:00, Grand prize, LK220116`。不通過:匯出欄位含完整電話號碼 |
| RULE-6 | 抽獎結果不能撤銷。若必須作廢某個結果(例如得主不在現場),須寫下理由並保留作廢紀錄。 | 防止私下更動 | 刪除得主列為不通過;標記為 `voided` 並附理由為通過 |
