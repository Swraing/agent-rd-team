---
title: 品牌標準 (Larkspur Outfitters)
tags: [standard, brand, design, mascot]
---

# 品牌標準

規則 ID 為 BR-n。網頁使用名稱以 `--brand-` 開頭的 CSS 變數。負責單位:Design。

## 顏色 (BR-1)

| 變數 | 值 | 用途 |
|---|---|---|
| `--brand-600` | `#7c3aed` | 主色:按鈕、選取、強調 |
| `--brand-500` | `#8b5cf6` | 主色漸層的另一端 |
| `--brand-400` | `#a78bfa` | 次要強調、外框 |
| `--brand-300` | `#c4b5fd` | 淺色背景上的裝飾 |
| `--brand-peach` | `#FF9A80` | Pip 的顏色:慶祝、得獎者、點綴;不可用於大面積 |
| `--brand-ink` | `#0d0d1a` | 內文 |
| `--brand-ink-2` | `#4a4a6a` | 次要文字 |
| `--brand-stage` | `#140b2e` | 活動頁面與大螢幕的深色背景 |

頁面使用這些變數,不自行寫任何顏色值。

| | 範例 |
|---|---|
| 通過 | `color: var(--brand-peach);` |
| 不通過 | `color: #ff9a80;`、`background: rgba(124, 58, 237, .4);` |

## 字型 (BR-2)

`"Space Grotesk", -apple-system, "Segoe UI", Roboto, sans-serif`。畫面上會變動的數字(倒數計時、抽獎姓名)使用等寬數字:`font-variant-numeric: tabular-nums`。字型檔放在儲存庫內,不從網際網路載入(Frontend Engineering Standard FE-2)。

## 動態 (BR-3)

| 變數 | 值 | 用途 |
|---|---|---|
| `--ease-spring` | `cubic-bezier(.34, 1.56, .64, 1)` | 彈出視窗、揭曉 |
| `--ease-smooth` | `cubic-bezier(.65, 0, .35, 1)` | 轉場、捲動 |

只對 `transform` 與 `opacity` 做動畫,並遵守「減少動態」設定(Frontend Engineering Standard UX-1)。

| | 範例 |
|---|---|
| 通過 | `@keyframes bump { 50% { transform: scale(1.2); } }` |
| 不通過 | `@keyframes grow { to { width: 300px; } }`(對版面做動畫) |

## Pip (BR-4)

Pip 是品牌吉祥物;圖檔為 `web/img/mascot.svg`。Pip 用於登入頁、空狀態與慶祝場合。不可扭曲 Pip、不可重新上色,也不可將 Pip 與其他卡通角色並列。

## 語氣 (BR-5)

文案簡短、友善、平實。不使用 "epic"、"insane"、"best ever" 這類字眼。得獎訊息寫作「Congratulations, Avery Brooks: First prize.」
