# 範例公司的知識庫:Larkspur Outfitters

Larkspur Outfitters 是虛構的公司。這個資料夾放的是一家真實公司會放進知識庫的內容,讓代理人團隊依公司自己的標準工作,而不是憑模型的記憶。

## 這裡有什麼

| 檔案 | 內容 |
|---|---|
| `00-company-and-products.md` | 公司是誰、哪項標準由誰負責、資料在哪裡 |
| `10-…` 到 `42-…` | 各項標準,每份一個文件。每條規則都有 ID(`PRC-1`、`MGN-2`、`PII-1`…)、理由,以及一個通過和一個不通過的範例 |
| `data/*.md` | 每個資料集一份文件:它是什麼、哪個 JSON 檔存放它、欄位的意思 |
| `data/*.json` | 資料本身:商店商品、訂單與活動計畫、員工名錄、抽獎獎品、弱密碼 |

全部都是虛構的,包括每個姓名與電話號碼(555-01xx 號段保留給虛構用途)。

## 各部分如何串接

```
knowledge/larkspur/*.md   標準文件,由代理人讀取(Kiro Crew 知識來源 "Larkspur Outfitters")
packs/larkspur/standards.json   索引:需求依關鍵字會牽涉到哪項標準
packs/larkspur-promo/tests/enterprise/   公司的檢查:違反規則時會失敗的程式碼
team/team-promo.json   團隊檔:角色、永遠適用的標準、知識所在位置
```

1. 一項需求進來(「黑色星期五特賣:…」)。應用程式將需求中的字詞與 `standards.json` 比對,並在每個角色的任務中列出牽涉到的標準與資料。
2. 每個角色在動手寫任何東西之前,先依標題到知識來源查閱原文。
3. 公司的檢查在合併後的分支上執行。它們是寫成測試的標準,所以無視規則的角色會得到一個指名該規則 ID 的紅燈測試,失敗會回到負責該規則的角色。
4. 在關卡處由人決定,決定會被保留。

## 改成你自己的

替換檔案,保留結構:

1. **標準**:在 `knowledge/<your company>/` 寫你自己的文件。每條規則一列,含 ID、原因,以及一個通過和一個不通過的範例。範例能讓代理人正確套用規則。
2. **資料**:把資料放進 `data/*.json`,旁邊附一份簡短文件,說明每個欄位的意思以及哪條規則會用到它。
3. **索引**:把每份文件加入 `packs/<your company>/standards.json`:`id`、`title`、`kind`(`standard` 或 `data`)、`owner`、`doc`、`rules`,以及讓需求牽涉到它的 `keywords`。
4. **檢查**:程式碼可能違反的規則,應在 `tests/enterprise/` 有一個以該規則命名的檢查(`prc-line.test.js`)。保持精簡,並寫一個在參考實作上通過、在錯誤實作上失敗的檢查,如 `packs/larkspur-promo/_reference/` 所示。
5. **團隊檔**:複製 `team/team-promo.json`;修改 `standards`、`standards_always`、`knowledge` 與 `keywords`。

知識資料夾安裝在機器的 `~/workplace/knowledge/larkspur/`,並登錄為名為 `Larkspur Outfitters` 的 Kiro Crew 知識來源;資料文件會指出該處的 JSON 檔。
