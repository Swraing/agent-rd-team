---
title: 官方商店商品與訂單 / Official store products and orders
tags: [data, store, products, orders, price adjustment, Black Friday, margin, category, reporting]
---

# 官方商店商品與訂單（Official store products and orders）

黑色星期五至網路星期一活動的 20 項商品，以及這些商品最近 60 天的訂單。資料涵蓋 2026-09-28 至 2026-11-26，最後一天是 11 月 26 日。

**完整資料有兩份 JSON 檔。** 實作時直接複製到專案，不可重打或更改內容。

- `~/workplace/knowledge/larkspur/data/mall-products.json`：每項商品一筆，欄位包括商品代碼 `sku`、名稱 `name`、類別 `category`、原價 `price`（美元）、成本 `cost`（美元）、庫存 `stock`、是否適用 14 天價差保障 `priceProtect`。
- `~/workplace/knowledge/larkspur/data/mall-orders.json`：每張訂單一筆，欄位包括訂單編號 `id`、商品代碼 `sku`、每件實付價格 `paid`（美元）、數量 `qty`、訂單日期 `date`（美國東部時間）、訂單狀態 `status`（Completed 或 Returned）。

部分商品如下。

| sku | 名稱 | 類別 | 原價 | 成本 | 14 天價差保障 |
|---|---|---|---|---|---|
| TENT4 | Ridgeline 4-Person Tent | Tents | 599 | 410 | Yes |
| BAG20 | Alpine 20F Down Sleeping Bag | Sleeping Bags | 349 | 240 | Yes |
| JACKET | Glacier Down Jacket | Apparel | 399 | 260 | Yes |
| GPS | Orbit GPS Watch | Electronics | 449 | 348 | No |

參考價的計算方式見定價與促銷合規標準 PRC-1。價差保障的計算方式見價差保障規則 PP-1。

## 財務部門定義的毛利算法

撰寫毛利報告或製作儀表板時，使用財務部門在 2026-10-13 訂定的下列定義，讓各部門採用相同數字。此處只看已售出的商品。促銷定價的毛利底線見毛利與定價規則 MGN-2。

| 項目 | 定義 |
|---|---|
| 毛利率 | （營收 − 成本）÷ 營收，以百分比表示，保留小數點後一位。營收 = `paid` × `qty`，成本 = `cost` × `qty` |
| 訂單範圍 | 只計 `status` 為 Completed 的訂單，Returned 不計 |
| 最近 30 天 | 從資料最後一日往回計 30 天，包含該日。此資料至 11 月 26 日，故範圍為 10 月 28 日至 11 月 26 日。在頁面上標示起訖日期 |
| 類別毛利率 | 按營收加權，以該類別總毛利 ÷ 總營收計算，不可把各商品的毛利率直接平均 |
| 低於成本的 108% | 把期間內商品的加權平均售價（營收 ÷ 售出件數）與成本 × 108% 比較，這與 MGN-2 的門檻相同 |
| 滿額折抵 | 訂單沒有滿額折抵資料，使用實付價格，並在頁面註明「未計滿額折抵」 |
| 查閱權限 | 毛利報告及儀表板是財務部門內部資料，只部署到內部網路，供財務部門及管理階層查閱 |
