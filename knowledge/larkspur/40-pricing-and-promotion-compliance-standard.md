---
title: 定價與促銷合規標準 (Larkspur Outfitters)
tags: [standard, pricing, promotion, compliance, reference price, spend and save, Black Friday, store]
---

# 定價與促銷合規標準

由 Legal 與 Pricing Compliance 小組撰寫。適用於官方商店的每一項促銷。規則 ID 為 PRC-n;程式碼與測試會引用這些 ID。

這是 Larkspur 的內部標準,參考 FTC 的 Guides Against Deceptive Pricing(16 CFR Part 233)而寫。以法律條文為準。

| ID | 規則 | 原因 | 範例 |
|---|---|---|---|
| PRC-1 | **參考價格**(劃掉的「原價」)一律為**該商品在特賣開始前 7 天內的最低成交價**(7 天止於開始前一天,頭尾都含;只計已完成的訂單)。由系統計算,Operations 不能手動輸入。若這 7 天內沒有特賣,則為正常售價。 | 與灌水的「原價」比較是典型的不實定價案例 | 羽絨睡袋的正常售價為 $349,但 11 月 23 日曾以 $299 售出:參考價格為 $299。不允許使用 $349 作為參考價格 |
| PRC-2 | 頁面上每個參考價格都要說明它是什麼:「Lowest price in the 7 days before the sale」。只有一個劃掉的數字並不足夠。 | 消費者應知道是拿什麼來比較 | 通過:~~$299~~ "Lowest price in the 7 days before the sale"。不通過:單獨的 ~~$299~~ |
| PRC-3 | 滿額折扣規則要寫完整:門檻與金額(「$30 off every $300」)、是否可與折扣疊加、是否可與優惠券疊加。不可只寫「huge savings」或「lowest prices anywhere」。 | 條件不清楚同樣會誤導 | 通過:"$30 off every $300. Stacks with discounts. Does not stack with coupons."。不通過:"Unbeatable savings!" |
| PRC-4 | 特賣時間以**伺服器時間**為準。倒數計時依伺服器給的時間運行,不看消費者電腦的時鐘。特賣開始前或結束後,不能以特賣價賣出任何東西。 | 「限時」必須是真的 | 特賣尚未上線時的購物車報價回傳 `409 not_live` |
| PRC-5 | 特賣上線前要通過**上線前檢查**:計算參考價格、最終價格、毛利下限(Margin and Pricing Rules)與價格調整賠付(Price-Adjustment Guarantee Rules),並呈現給人員;未通過的特賣不能上線。 | 一旦上線,價格就是對每位消費者的承諾 | 有商品低於毛利下限的特賣會得到 `409 blocked` 與原因 |

活動計畫載明這場特賣使用的確切日期。
