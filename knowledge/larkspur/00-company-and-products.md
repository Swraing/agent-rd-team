---
title: Larkspur Outfitters:公司與產品
tags: [company, products, online store, outdoor gear]
---

# Larkspur Outfitters:公司與產品

Larkspur Outfitters 是虛構的戶外裝備線上零售商,販售帳篷、睡袋、背包、鞋靴、露營廚具、服飾與電子產品。在美國與加拿大約有 3,000 名員工;總部約 120 人,分 9 個部門(R&D Center、Product、Design、Marketing、Sales、Customer Success、Finance、People Operations、Facilities)。

這個知識庫中的一切都是為範例虛構的。規則仿照真實零售商會寫下的內容,讓你看到公司的標準如何約束代理人團隊的產出。

## 產品

| 產品 | 說明 | 程式碼位置 |
|---|---|---|
| Official store | 銷售 Larkspur 自有裝備的線上商店;Operations 在後台設定特賣(Black Friday to Cyber Monday、Spring Gear-Up) | 每場特賣一個活動儲存庫,由公司的商店活動範本建立 |
| Event pages | 公司抽獎與內部活動用的頁面與大螢幕顯示 | 每個活動一個儲存庫,由公司的網頁範本建立 |
| Private IM | 內部聊天:網頁與 Android,含聯絡人與動態。品牌吉祥物是 Pip | `im/` 儲存庫:`web/`(React + TypeScript)、`android/`、`server/`(Go) |

## 誰決定什麼

| 主題 | 負責單位 | 文件 |
|---|---|---|
| 品牌(顏色、字型、吉祥物) | Design | Brand Standard |
| 帳號與密碼安全 | Security (R&D Center) | Account Security Standard |
| 個人資料如何顯示 | Legal + Security | Personal Data Display Standard |
| 前端如何撰寫 | R&D Center | Frontend Engineering Standard |
| 公司抽獎 | People Operations | Company Raffle Rules |
| 定價與促銷合規 | Legal + Pricing Compliance | Pricing and Promotion Compliance Standard |
| 毛利下限與定價 | Finance | Margin and Pricing Rules |
| 價格調整保證 | Finance + Customer Success | Price-Adjustment Guarantee Rules |

## 資料

資料文件在 `data/` 資料夾:員工名錄、抽獎獎品清單、常見弱密碼、商店商品與訂單,以及黑色星期五活動計畫。完整資料為 JSON,位於 `~/workplace/knowledge/larkspur/data/`;每份文件會指出它的檔案。

所有日期與時間皆為美國東部時間。所有價格為美元,取整數。
