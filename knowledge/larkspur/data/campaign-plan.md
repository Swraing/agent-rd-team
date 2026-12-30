---
title: 黑色星期五至網路星期一活動計畫（營運部門提案） / Black Friday to Cyber Monday campaign plan
tags: [data, Black Friday, Cyber Monday, promotion, campaign plan, discount, spend and save, store]
---

# 黑色星期五至網路星期一活動計畫（Black Friday to Cyber Monday campaign plan）

這是營運部門提報的黑色星期五至網路星期一活動計畫，涵蓋 20 項商品的成交價占原價百分比，以及是否參加滿額折抵。上線前須通過檢查（定價與促銷合規標準 PRC-5）。若未通過，就要調整方案。

**完整資料見 JSON 檔 `~/workplace/knowledge/larkspur/data/mall-campaign.json`。** 將檔案原樣複製到專案，作為活動設定。

- `name` 是活動名稱。`start` 及 `end` 是活動起訖時間，採美國東部時間。
- `fullReduction` 是滿額折抵。`every` 為消費門檻（美元），`off` 為折抵金額，`withDiscount` 代表可否與商品折扣併用，`withCoupon` 代表可否與優惠券併用。
- `items` 每筆對應一項商品，有 `sku`、`pct`（成交價占原價的百分比，85 代表折 15%）、`fullReduction`（是否參加滿額折抵）和 `linePriceInput`（營運部門輸入的原價。**不可直接採用**，參考價應依 PRC-1 計算）。

活動期間為美國東部時間 2026-11-27（週五）00:00 至 2026-11-30（週一）23:59。全店每滿 $300 折 $30，可與商品折扣併用，不可與優惠券併用。GPS 手錶和衛星通訊器不適用滿額折抵。

本活動按日期計算。PRC-1 的「活動前 7 天」為 **11 月 20 日至 11 月 26 日**（含首尾兩日）。PP-1 的「活動前 14 天」為 **11 月 13 日至 11 月 26 日**。MGN-3 的「30 天」為 **10 月 28 日至 11 月 26 日**。訂單的 `date` 必須落在範圍內才計入。

方案摘要：4 人帳篷按原價的 80% 販售，羽絨外套為 70%，其餘商品為 85% 至 95%。
