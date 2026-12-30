# CTO 檢視的資料

CTO 檢視和離線頁面讀取同一份文件：`GET /api/apps/agent-rd-team/cto`（由 `backend/team/cto.py` 的 `build` 提供）。文件有三部分。
內附的歷史資料（`cto/history.json`）來自模擬公司。後端將資料的最後一天移到今天，再加入這個應用程式本身的執行紀錄。

```json
{ "meta": { ... }, "items": [ ... ], "wip": [ ... ] }
```

**內附的歷史資料全由程式產生。** `scripts/cto_history.py` 使用固定的亂數種子，所以每次產生的資料都相同。
有 `real` 執行 ID 的項目才有實測資料。

<a id="meta-the-assumptions"></a>

## `meta`：估算前提

| 欄位 | 意義 | 內附值 |
| --- | --- | --- |
| `company` | 範例公司名稱 | `Larkspur Outfitters` |
| `today`、`agentStart`、`weeks` | 資料最後一天、導入 AI-DLC 後 12 週的第一天、共 24 週各自的第一天（導入前、後各 12 週） | 日期移到今天 |
| `lines` | 業務線。各項目以索引對應此清單 | E-commerce、Mobile app、CRM、Supply chain、Internal systems |
| `peoplePerLine` | 每條業務線的人數。全公司共有 `peoplePerLine × lines` 人 | 12（共 60 人） |
| `eq` | 同等工作全由人員處理時，按規模 S / M / L 所需的人天 | 1 / 5 / 30 |
| `human` | 與代理團隊合作時，每次交付按規模所需的人工人天 | 0.25 / 1 / 7 |
| `currency`、`dayRate` | 金額幣別與每人天的完整成本 | USD、282 |
| `seatUsdMonth`、`fx`、`months` | 代理席次每人每月的美元費用、每美元可換算的 `currency` 金額，以及 12 週所含的月數 | 40、1.0、3 |
| `realAvgMins` | 實測執行的平均時間（分鐘，由後端填入） | |

<a id="how-each-number-is-computed-uisrcctometricsts"></a>

## 各數字的算法（`ui/src/cto/metrics.ts`）

- **交付更多** ＝ 同一批人過去 12 週發布的項目數 ÷ 再往前 12 週發布的項目數。
- **交付更快** ＝ 比較大型交付的週期（發布日減去 Issue 日期）。導入前的數字是導入 AI-DLC 前 12 週同等規模交付的平均週期。
- **成本更低** ＝ 每人天工作成本。用過去 12 週的交付計算：（Σ `human` × `dayRate` ＋ 席次 × `seatUsdMonth` × `months` × `fx`）÷ Σ `eq`。導入前的數字是 `dayRate`。
- **交付更穩定** ＝ 比較導入前後，每發布 100 個新應用程式和新功能，在發布後收到的缺陷回報數。實測執行尚無發布後的觀察期，故不列入計算。
- **價值**（選填）＝ 輸入每個項目每天的毛利後，頁面才會估算。以新應用程式和功能數量 × 平均提前天數 × 每日毛利計算。

<a id="items-deliveries"></a>

## `items`：交付項目

| 欄位 | 意義 |
| --- | --- |
| `t`、`line`、`kind`、`size` | 名稱、在 `meta.lines` 中的索引、`app` / `feat` / `fix`、`S` / `M` / `L` |
| `period` | `base`（導入 AI-DLC 前 12 週）或 `agent` |
| `ship`、`cyc`、`signer` | 發布日、從 Issue 建立到發布的天數、驗收簽核者 |
| `issue`、`reporter`、`created`、`pr` | Issue（`LK-1234`）、回報人、建立日、合併到 main 的 PR |
| `defects`、`origin` | 交付項目列出發布後建立的缺陷 Issue。修正項目指向所修正的項目 |
| `real` | 模擬交付為 `null`。有執行 ID 的項目是**實測交付** |

經人工驗收的實測交付也會記錄 `mins`（執行時間）、`credits`（已知的 Kiro Crew 點數用量）、`agent_s`（代理工作秒數，不含等待人工關卡的時間）、`tests`（`37/37`）、`members`、`decisions`（人工關卡的決策，例如 `["Approved Release", "note"]`）、`caught`（發布前退回的來源：`person`、`review`、`checks`）和 `risks`。
「實測執行與估算比較」面板並列實測的 `mins`、`credits`、`tests` 和 `members`，以及依 `dayRate` 計價的估算：全由人工處理需 `eq[size]` 人天，與代理團隊合作需 `human[size]` 人天。
**估算採用上述前提，只有面板標為實測的欄位來自量測。**

<a id="wip-what-is-in-progress-now"></a>

## `wip`：進行中的工作

`state` 為 `pool`（待辦）、`agent`（代理團隊處理中）或 `wait`（等候人工關卡）。
`col` 是欄位名稱：`Backlog`、`Ideation`、`Inception`、`Construction` 或 `Operation`。
等候中的卡片含有 `gate`（`Release gate`、`Sign-off` 等）、`who`、等待的 `hours`，以及人工要決定的事項 `focus`。
應用程式會將處理中、等候中或已交付但尚未驗收的執行，都加為標有 `live: true` 的卡片。

<a id="use-your-own-numbers"></a>

## 使用自己的資料

1. **調整估算前提**。編輯 `cto/history.json` 的 `meta`，或編輯 `scripts/cto_history.py` 末尾的 `meta` 後重跑指令。所有卡片、估算前提面板和計算方式說明都會讀取它。
2. **替換模擬歷史**。從自己的追蹤系統產生相同格式的 `cto/history.json`。沒有 `real` 的項目按導入前後分開統計。沒有流程資料時，將 `wip` 留空。沒有實測紀錄或選填欄位，頁面仍可使用。
3. **收集實測資料**。讓團隊執行交付，再進行驗收。每筆交付都會以實測紀錄加入清單，並列自己的時間、點數與估算。
