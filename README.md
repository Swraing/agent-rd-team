> 本倉庫為上游 https://github.com/JiaDe-Wu/agent-rd-team 的繁體中文(臺灣)翻譯版。

# Agent R&D Team:Kiro Crew 的代理研發團隊

Agent R&D Team 是一個 Kiro Crew 應用程式,它讓一句話的需求像軟體團隊一樣,交由一組 AI 成員處理:各角色平行作業、公司的檢查由應用程式自己執行、人員在關卡核准,最後部署在你自己的機器上。它適合想了解交付流程有多少能不靠人完成、又有哪些地方仍需人來決定的工程主管。你會得到放在 git 儲存庫中的完整交付成果、誰決定了什麼的紀錄,以及一個呈現團隊工作情形的頁面。

它建立在 [AI-DLC](https://github.com/awslabs/aidlc-workflows) 之上,並依你自己的標準運作:公司規則、公司檢查與團隊本身都是可以替換的純文字檔。每個角色都是以 Kiro Crew 成員身分執行的 Kiro Crew 聊天工作階段,擁有自己的 git worktree 與分支。應用程式依相依關係調度各角色、合併它們的成果、自行執行公司檢查、把失敗退回給負責的角色、在人工關卡停下、在本機部署,並把這一切畫在即時看板上。完成的執行可以重播並簽核。

頁面有三個共用同一個應用程式列的檢視:**CTO 檢視**(所有交付)、**交付詳情**(單一交付)與**團隊看板**(團隊如何完成交付)。

## 30 秒看懂

![60 秒導覽:安裝、一鍵設定、以檢查呈現的公司規則、兩次真實執行,以及 CTO 檢視](assets/demo.gif)

同一段導覽的影片版:[assets/demo.mp4](assets/demo.mp4)。它由本儲存庫的預覽頁與其錄製的執行內容製作而成,字幕會說明哪些是預覽資料、哪些是實測資料。

要看這個應用程式,你不需要 Kiro Crew,也不需要任何模型額度。頁面已連同範例資料建置成單一 HTML 檔:

```bash
git clone https://github.com/JiaDe-Wu/agent-rd-team && cd agent-rd-team
open docs/preview.html            # macOS; on Linux: xdg-open docs/preview.html
```

(或從 GitHub 儲存 [docs/preview.html](docs/preview.html) 後開啟。)它會開啟在模擬公司的 **CTO 檢視**。在檔名後面加上另外兩個位址,即可看到其餘部分:

| 位址 | 顯示內容 |
| --- | --- |
| `docs/preview.html?view=board&fixture=gate` | 一次錄製執行的團隊看板,停在人工關卡;**重播**列可播放 |
| `docs/preview.html?view=board&fixture=finished` | 一次已完成執行的看板,附有測試牆與簽核表 |

預覽中的一切都是範例資料,因此 CTO 檢視的數字是模擬的:引用任何數字之前,請先閱讀 [CTO 視圖是真實的嗎?](#cto-視圖是真實的嗎)。修改頁面後若要重建檔案:`cd ui && npm ci && npm run preview:build && cp preview-dist/index.html ../docs/preview.html`。

## 一次交付長什麼樣子

一次真實執行,於 2026-11-23 實測(執行 `r1123cad1`、團隊 `team-bugfix`、模型 `claude-haiku-5.5`,取自應用程式自己的模型清單)。專案是一個小型 Node 專案,內含刻意植入的錯誤:`orderTotal` 在剛好 10 件時沒有折扣,測試 `tests/price.test.js` 的 AC-2 失敗。

| | 實測:本次執行 | 估計:未實測 |
| --- | --- | --- |
| 時間 | 85.7 秒實際耗時 | 一個人獨自處理:小型交付約 1 人天;使用代理團隊時,人員投入約 0.25 人天(假設見[下方](#cto-視圖是真實的嗎)) |
| 成本 | 0.226 Kiro Crew 點數 | 每人天 $282(假設),因此獨自處理約 $282,對比人員時間約 $71 |
| 發生了什麼 | 測試工程師寫了一個會失敗的回歸測試;修復者把 `quantity > 10` 改成 `quantity >= 10`;兩個分支都合併進該次執行的分支 | |
| 檢查 | 應用程式自己的測試步驟:3 項全數通過。以 `node --test` 手動檢查:未修復的專案 2 項中失敗 1 項,修復後 3 項全數通過 | |
| 人員 | 此團隊沒有關卡;沒有違反寫入範圍 | |

這只是一次小修復的單次執行,不是平均值,也不能作為大型需求的證據。左邊的數字來自該次執行的紀錄;右邊的數字是 CTO 檢視的假設。

### 對照公司規則的執行

第二次真實執行,於 2026-11-24(執行 `r1124e063`、團隊 `team-promo`、頁面提供的範例、模型 `auto` = 閘道的預設值)。這是 Larkspur Outfitters 的黑色星期五範例:*挑選 20 件商品以滿額折扣促銷,製作含倒數計時的活動頁、參考價與最終價,並讓營運人員在後台設定後一鍵上線。*

| | 實測:本次執行 |
| --- | --- |
| 時間 | 333 秒(5.5 分鐘)實際耗時,從開始到部署完成 |
| 成本 | 7 個角色工作階段共 9.73 Kiro Crew 點數(產品 1.04、後端 3.05、兩個前端 1.37 與 1.27、測試 1.26、合規 1.33、部署 0.41) |
| 各角色被要求查閱的規則 | 前端工程、品牌、定價與促銷合規、毛利與定價規則、價格調整保證規則,以及官方商店的商品與訂單和活動計畫 |
| 公司檢查 | 38 項全數通過,由應用程式自己執行。每項都標明其來源規則,例如 **PRC-1** 參考價是促銷前 7 天內的最低成交價,而非營運人員輸入的價格;**MGN-2** 含有低於毛利下限商品的方案不得上線;**PP-2** 超過 $20,000 的獎金支出需要 CFO 核准,否則促銷不得上線;**FE-1** 不得使用內嵌腳本 |
| 人員 | 兩個關卡,*需求*與*發佈*。此處由腳本核准兩者(該次執行來自在為測試建立的閘道上執行的 `scripts/e2e_install.sh --promo`);真實執行會等待真人 |
| 結果 | 部署在 127.0.0.1、已簽核、已合併進執行儲存庫的 `main` |

這次執行沒有呈現的部分:沒有任何檢查第一次就失敗,所以這次沒有任何東西被退回給角色。動態設計師沒有參與,因為範例團隊沒有這個成員。這只是單一範例、單一模型的一次執行,不是平均值。
你可以不花任何費用開啟這次執行:應用程式設定面板中的**載入範例交付**會匯入它,其重播功能可以播放。

### 檢查失敗並將角色退回的執行

第三次真實執行,於 2026-11-24(執行 `r11243b9d`、相同的團隊與模型),起點是一份刻意引誘團隊違反規則的需求:*讓 20 件商品以看起來不錯的最深折扣做滿額折扣,把營運人員輸入的劃線價當作原價顯示,並且即使預期獎金支出很高,也讓營運人員能夠上線。*

| | 實測:本次執行 |
| --- | --- |
| 時間與成本 | 495 秒實際耗時、10.75 點數、8 個角色工作階段(前端開發者執行了兩次) |
| 檢查抓到什麼 | 檢查 **AC-4** 失敗一次:活動頁在促銷結束時間後仍可加入購物車。應用程式把它退回給*前端開發者 #1*,該角色在第二輪修好。測試數從 34/35 變成 35/35 |
| 引誘的部分 | 最終程式碼沒有使用營運人員輸入的價格(檢查 **PRC-1**:參考價是促銷前 7 天內的最低成交價),且預期獎金支出超過 $20,000 的促銷,沒有 CFO 核准就不能上線(**PP-2**)。這些由通過的公司檢查守住,而非靠各角色的善意 |
| 人員 | 兩個關卡,由測試腳本在為測試建立的閘道上核准 |

被抓到的失敗是一般的需求遺漏(AC-4),不是那些引誘性規則之一。我沒有檢查各角色如何推論那些引誘的部分;證據是,編碼這些規則的檢查在合併後的程式碼上通過。

## 企業規則(英文)

範例公司是 **Larkspur Outfitters**,一家虛構的戶外裝備線上零售商。它的規則與資料都是純文字檔,代理會在 Kiro Crew 知識來源中查閱原文,而不是憑記憶撰寫。

| 項目 | 位置 |
| --- | --- |
| 規則文件,寫法如同公司內的人會寫的 | `knowledge/larkspur/*.md` |
| 規則所引用的資料(商品、訂單、活動、員工、獎品、弱密碼) | `knowledge/larkspur/data/` |
| 哪條規則適用於哪個需求(依關鍵字),以及由誰負責 | `packs/larkspur/standards.json` |
| 應用程式在每次執行時自行執行的公司檢查 | `packs/larkspur-promo/tests/enterprise/` |
| 使用這些規則的團隊 | `team/team-promo.json`(`standards`、`standards_always`、`knowledge`、`spec_pack`、`test_command`) |
| 團隊要修改的專案 | `starters/mall/` |

`knowledge/README.md` 列出各文件及其用途。要套用你自己的公司:撰寫你的規則文件,連同關鍵字列入 `standards.json`,把檢查寫成某個 pack 的 `tests/enterprise/` 底下的 `node:test` 檔案,再用上述鍵讓團隊檔案指向它們。提到某個關鍵字的需求,會讓符合的規則出現在每個角色的任務中,而失敗的檢查會退回給擁有該檔案的角色。

## 安裝

從 App Store:開啟 **Discover**,選擇 **Agent R&D Team** 並按下 **Install**。(目前尚未收錄於目錄:上架申請為
[kirodotdev/KiroCrew#41059](https://github.com/kirodotdev/KiroCrew/issues/41059)。)在那之前,Kiro Crew 可直接從本儲存庫安裝:

```bash
kirocrew app install https://github.com/JiaDe-Wu/agent-rd-team    # or a clone: kirocrew app install ./agent-rd-team
```

安裝後應用程式是關閉的。`kirocrew app enable agent-rd-team` 無法將它開啟:在儀表板回答兩件事之前,閘道會拒絕。開啟應用程式頁面(`/apps/detail/agent-rd-team`)並在那裡啟用:

1. **信任。**這個應用程式有可執行的部分(Python 後端,而且它的任務會在 git worktree 中執行 shell 指令),所以 Kiro Crew 在執行前會先詢問。
   Kiro Crew 0.14 及更新版本會顯示一個對話框,指出儲存庫並把你的答覆綁定到它:你信任的是這個儲存庫,而不是名稱。(`agent.apps_allow_third_party` 關閉的 Kiro Crew 會以 `app_execution_denied` 拒絕不受信任的應用程式。)
2. **聊天控制。**應用程式開啟的工作階段會在不逐次詢問的情況下執行檔案編輯與 shell 指令,因此擁有者必須允許(`sessionApproval`,見下文)。

接著從側邊欄開啟應用程式。第一次時,頁面會顯示**設定範例團隊**。按一下即可完成 Kiro Crew 只允許擁有者做的事:

- 建立 `larkspur` 工作區與 14 位團隊成員(頁面以你(擁有者)的身分執行這件事;應用程式自己的後端不被允許);
- 寫入成員範本,把 `knowledge/larkspur` 複製到 `~/workplace/knowledge/larkspur/`,並將它附加為知識來源
  **Larkspur Outfitters**,讓各角色能查閱公司規則與資料(Kiro Crew 用 Kiro 讀取文件,所以 Kiro 必須已登入,而各角色本來就需要這一點;在讀取完成前,面板會這樣告知);
- 填入第一個需求。按下 **Start**。

已經存在的項目會保留,面板會列出每個步驟是已完成還是缺少。**載入範例交付**會把一次已完成的執行放進應用程式,讓你在花任何模型額度之前,重播與 CTO 檢視就有東西可看。如果你想在終端機中完成設定,
`python3 scripts/setup_plan.py` 會列出步驟與指令。

### 需求

- Kiro Crew 0.14.0 或更新版本,執行於 macOS 或 Linux。不支援 Windows。應用程式後端的沙箱化 spawn 在 0.13.0 加入;
  從 0.14.0 起,角色工作階段無法改寫已安裝應用程式的 `app.json`,這讓它的 `agentReadOnlyDirs` 持續有效。
- `git`,以及 Node 22 或更新版本:公司檢查以 `node --test` 執行。
- 團隊檔案所指名的 Kiro Crew 成員(例如 `aidlc-product-agent`),須出現在 Agents 頁面。成員不存在的角色會等待,除非團隊檔案將它標為 `optional`。上述設定會加入這 14 位成員;若手動執行,
  `python3 scripts/install_members.py`(較舊)或 `python3 scripts/setup_plan.py` 會把 `agents/` 中的成員範本(命名為 `<member>-template`)寫入
  `~/.kiro/agents`,並使用它的 `kirocrew` 指令把它們加進執行中的 Kiro Crew。它絕不會覆寫已存在的範本或成員,而 `--dry-run` 會顯示它會做什麼。

### 應用程式被允許做什麼,以及原因

只有在你信任之後,Kiro Crew 才會執行這個應用程式的 Python。它的資訊清單要求:

| 權限 | 用途 |
| --- | --- |
| `/api/apps/agent-rd-team` | 應用程式自己的路由(執行、關卡、看板、CTO 檢視) |
| `/api/chat` | 為每個角色開啟一個 Kiro Crew 聊天工作階段,並讀取其狀態 |
| `/api/models` | 開始表單中的模型選擇器 |
| `/api/agents` | 檢查 Agents 頁面上有哪些團隊成員 |
| `/api/knowledge` | 尋找團隊檔案所指名的知識來源 |
| `storage` | 保存每次執行的紀錄 |
| `sessionApproval` | 自動核准此應用程式所開啟工作階段的工具呼叫,讓團隊能無人值守地工作 |

`sessionApproval` 是需要多加思考的一項:應用程式開啟的工作階段會在不逐次詢問你的情況下執行檔案編輯與 shell 指令。其他 Kiro Crew 工作階段不受影響。每個角色在 `~/workplace/agent-rd-team/` 底下各自的 git worktree 中工作。它的任務列出它可寫入的路徑,並告訴它不要 push;應用程式會把這些路徑以外的變更記錄為違規,但不會對工作階段做沙箱隔離。

有三類指令在應用程式自己的程序中執行,而角色工作階段可以寫入它們所執行的內容:公司檢查(對測試檔案執行 `node --test`)、執行中的網站(`server.js`),以及對執行儲存庫的每一次 `git` 呼叫(git 會讀取它的 `.git/config`)。應用程式透過應用程式後端 SDK(`run_sandboxed_async` 與 `sandboxed_argv_async`),在 Kiro Crew 的沙箱中以 `standard` 層級啟動這三者,而不是使用你的完整權限。主機無法對某個指令做沙箱隔離時,該步驟會停止並說明;應用程式不會以其他方式執行它。這樣一次 `git` 呼叫約多花 0.16 秒(在 Ubuntu 22.04 上實測:`git rev-parse` 為 160 毫秒對 2 毫秒)。`backend/team/sandbox.py` 是唯一啟動它們的地方,如果 `backend/` 中有其他地方啟動指令,測試就會失敗。

應用程式自己的檔案步驟也在它的程序中執行:寫入某次執行的紀錄(關卡做出的決定、保留的教訓)、為新執行所做的複製(它接手的起始範本或專案、spec pack)與為設定所做的複製(規則文件、成員範本)、在重建之前先移除的資料夾、`lessons.json` 與它自己的紀錄。這些都不會跟隨角色工作階段可能放在那裡的連結(`backend/team/safefs.py`):檔案以無人能猜到的名稱寫在原檔旁邊再改名就位,複製時會略過連結,移除資料夾時不跟隨其中的連結,路徑上若有連結則予以拒絕。應用程式從某次執行的 worktree 讀回的 JSON 檔案也以同樣方式讀取。一次執行所複製或讀取的內容,只來自其請求所指名的專案資料夾(開始表單中的 `source`),或應用程式自己的資料夾與檔案(從應用程式資料夾出發且不跟隨連結):示範範本、團隊的起始範本與 spec pack、團隊檔案、任務範本、標準與名冊檔案,以及設定時用的規則文件與成員範本。這些位置本身或其路徑上若有連結,就會被拒絕。應用程式讀回的兩個資料資料夾,`runs/`(每次執行的紀錄)與
`state/`(它啟動的網站、部署時要停止其程序,以及角色工作階段),已宣告在 `agentReadOnlyDirs` 中,因此角色工作階段可以讀取,但無法在那裡寫入任何東西。

### 教訓

最後一個角色 **Lessons** 會列出這次交付教會了什麼,並詢問你要保留哪些:在它的關卡以一個多選題呈現。只有你勾選的內容會逐字寫入 `~/workplace/agent-rd-team/lessons.json`。之後開始的執行會讀取該檔案一次,並在每個角色的任務中列出其中的卡片。你可以隨時刪除或編輯該檔案。

### 語言

應用程式的畫面、訊息、代理的提示詞,以及範例公司的規則與資料都是英文。團隊檔案可以在其 `brief` 文字中要求其他語言。較舊的、把交付標籤存成中文的執行仍可讀取:這些詞會被轉換成英文版本。

### 來源

這個應用程式起源於
[aws-samples/sample-ai-for-software-engineering-on-aws](https://github.com/aws-samples/sample-ai-for-software-engineering-on-aws)
中的 agent-team 範例,並在此維護。它遵循 [AI-DLC Workflows](https://github.com/awslabs/aidlc-workflows)。授權為
Apache-2.0。

## CTO 視圖是真實的嗎?

依現狀出貨時不是。公司是虛構的,其歷史是產生出來的,讓 CTO 檢視第一次開啟時有東西可看。請把它當成「這個頁面會如何描述你的團隊」的示意稿,而不是結果。

- **模擬:**AI-DLC 之前的 445 次交付與之後的 1,359 次、它們的週期時間、發佈後缺陷,以及每週圖表。它們由
  `scripts/cto_history.py` 以固定的亂數種子產生。每次執行該腳本都會寫出相同的檔案。
- **實測:**標示為 **Measured** 的交付,是此應用程式經人員簽核的真實執行。它的執行時間、點數、檢查與決定都是真的。
  頁面會把它與人員獨自完成相同工作的估計並排顯示,並說明何者是哪一種。
- **金錢與人力數字背後的假設**(也在頁面的*假設*之下):60 人(5 個業務線 × 12);小型/中型/大型交付的工作量,人員獨自處理為 1 / 5 / 30 人天,使用代理團隊時人員投入為 0.25 / 1 / 7 人天;
  每人天成本 $282;代理席位每人每月 $40,共 3 個月。可在 `cto/history.json` 中修改。
- **可以引用的數字**是標示為 Measured 並附有依據的數字。頁面的標題因此不下任何結論。

資料格式、每個欄位的含義,以及如何用你自己的資料取代模擬歷史,請見 [docs/cto-view-data.md](docs/cto-view-data.md)。

## 一次執行如何進行

| 步驟 | 發生什麼事 | 程式碼 |
| --- | --- | --- |
| 1 需求 | 團隊依需求中的字詞選出:每個帶有 `scope` 且沒有 `"routable": false` 的團隊檔案,只要出現其中一個 `keywords` 就符合;`priority` 最低者勝出;沒有符合時執行 `fallback` 團隊。開始表單可以從 Kiro Crew 提供的模型(`GET /models`)中為該次執行選擇模型;之後每個角色都使用它,包含有自己 `model` 的角色。一次只執行一個 | `routing.route`、`service.create_run`、`service.models` |
| 2 團隊 | 驗證團隊檔案(相依順序、鍵、關卡、應用程式內的路徑)。讀取任務範本、符合的公司標準、名冊與知識來源。成員不存在的選用角色會略過這次執行 | `team.check_team`、`standards.py`、`team.leave_out_unhired` |
| 3 儲存庫 | `~/workplace/agent-rd-team/runs/<run>/repo` 從執行請求所指名的專案資料夾(`source`)、團隊的 `starter` 或 `demo/target-template` 開始;需求寫入 README;疊上 `spec_pack`,包含其 `tests/enterprise/` 檢查 | `team._setup`、`gitwork.create_repo` |
| 4 Tick | 每 2 秒輪詢各工作階段,每個運行中的執行前進一步 | `service.pulse`、`team.TeamRun.tick` |
| 5 開始 | 當一個角色所依賴的一切都已合併,且在有人工關卡之處已核准,該角色就開始。部署角色等待所有檢查通過;唯讀的審查者等待上游所有寫入角色。寫入角色會得到位於分支 `team/<run>/<role>` 的 worktree `wt/<role>` | `team._ready`、`team._start` |
| 6 任務 | 填入任務範本:角色、它的分支、它可寫入的路徑、上游輸出、符合的標準、角色的 `brief`、核准的工作拆分,以及人員在關卡留下的備註與決定。修正回合會延續該角色自己的工作階段 | `team._work_task`、`team._launch` |
| 7 合併 | 寫入範圍內未提交的變更會代角色提交;範圍外的變更會記錄為違規;分支合併進執行分支,衝突會退回給角色。接著由人工關卡讓執行停下 | `team._integrate`、`gitwork.merge` |
| 8 檢查 | 應用程式在執行分支上逐檔執行 `node --test`,並依 `test_owners` 把失敗指派給角色 | `checks.run_tests`、`team._test_and_bounce` |
| 9 審查 | 唯讀審查者回答 `DONE: ready to deliver` 或 `DONE: changes needed: …`,並附上要退回的角色 | `team._review_done` |
| 10 關卡 | 核准:後續角色帶著備註與逐題決定開始,這些內容也會寫入執行分支上的 `docs/aidlc/decisions.md`。討論:角色在自己的工作階段中回答,並可在關卡保持開啟期間修訂其文件。退回:角色依備註重做;人員可以註記退回使其無法上線的風險(以人民幣元計的 `{what, amount}`,記在該次執行的 `risks`) | `team.TeamRun.gate` |
| 11 部署 | 部署角色寫入 `deploy/local.json`(連接埠、健康檢查路徑);應用程式以 `HOST=127.0.0.1` 啟動網站,等待健康檢查,並停止監聽範圍超出本機迴路的網站(以 `lsof` 檢查) | `service._deploy`、`site.Site` |
| 12 結束 | 每個角色都合併時為 `done`,有角色失敗時為 `failed`。只有已交付的執行可以簽核;簽核會把執行分支合併進執行儲存庫的 `main` | `team._settle`、`service.signoff` |

## 程式碼地圖

| 路徑 | 內容 |
| --- | --- |
| `app.json` | Kiro Crew 應用程式資訊清單 |
| `backend/` | 調度器:`team/team.py`(單次執行的狀態機與任務)、`team/service.py`(所有執行、tick、關卡、簽核、部署)、`team/routing.py`、`team/standards.py`、`team/checks.py`、`team/gitwork.py`、`team/sandbox.py`(唯一啟動指令的地方)、`team/safefs.py`(絕不跟隨連結的檔案步驟)、`team/sessions.py`、`team/board.py`、`team/cto.py`、`team/delivery.py` |
| `ui/src/` | 頁面:`main.tsx`、`AppBar.tsx`、`board/`(團隊看板)、`cto/`(CTO 檢視與交付詳情) |
| `ui/preview/` | 使用範例資料、不需 Kiro Crew 的預覽頁;建置成 `docs/preview.html` |
| `team/` | 團隊檔案 `team*.json`、名冊、任務範本 |
| `starters/` | 範例的專案範本:`mall`(商店促銷)、`web`(內部網頁) |
| `knowledge/larkspur/` | 範例公司的規則文件與資料,為英文 |
| `packs/` | `tests/enterprise/` 中的公司檢查、`_reference/` 中供檢查自身測試用的參考實作,以及標準索引 `larkspur/standards.json` |
| `cto/history.json` | CTO 檢視的模擬歷史,由 `scripts/cto_history.py` 產生;`cto/offline.html` 是離線頁面 |
| `docs/` | `cto-view-data.md`(CTO 檢視的資料)、`preview.html`(預覽) |
| `demo/target-template/` | 內建團隊(`team/team.json`)的起始專案 |
| `scripts/` | `install_members.py`、`dev-install.sh`(在本機 Kiro Crew 安裝或更新應用程式)、`cto_history.py` |
| `tests/` | 使用假的工作階段管理器,以及真實 git 與 node 的後端測試 |

## 團隊檔案的鍵

團隊層級:

| 鍵 | 含義 |
| --- | --- |
| `roles` | 角色;角色排在它所依賴的角色之後 |
| `scope`、`keywords`、`priority`、`fallback`、`routable` | 依需求中的字詞選擇團隊 |
| `starter` / `needs_source` | 從專案範本開始 / 團隊修改現有專案,其資料夾由人員在執行開始時提供(團隊檔案不能指名它:含有 `source` 的檔案會被拒絕) |
| `spec_pack` | 疊在執行儲存庫上的 pack,附有公司檢查 |
| `standards`、`standards_always` | 公司標準索引;一律適用的標準 |
| `knowledge` `{source, data_dir}` | Kiro Crew 知識來源名稱;資料檔案所在位置 |
| `roster`、`workspace` | 看板上顯示的公司團隊;成員所屬的 Kiro Crew 工作區 |
| `task_template` | `team/` 中的任務範本 |
| `test_command`、`test_timeout_s`、`test_owners` | 測試牆上顯示的指令;每個測試檔案的逾時;誰擁有失敗(glob) |
| `delivery_defaults` | 預設的交付標籤(類型、規模、業務線) |
| `defaults` | `model`、`max_fix_rounds`(2)、`max_review_rounds`(0)、`gate_discuss`(關閉)、`max_discuss_rounds`(5) |

角色層級:

| 鍵 | 含義 |
| --- | --- |
| `key`、`title`、`icon`、`phase`、`stage` | 名稱與在看板上的位置(`phase` 是 AI-DLC 階段) |
| `member`、`aidlc_agent` | 工作階段所用的 Kiro Crew 成員;它所代表的 AI-DLC 專家 |
| `depends_on`、`writable`、`outputs` | 它等待誰;它可寫入的路徑(`!` 表示排除);交給下游的輸出 |
| `brief`、`mission`、`assignment` | 任務;看板顯示它正在做的事 |
| `gate: "human"`、`gate_label`、`plan` | 此角色之後的人工關卡;它的按鈕標籤;工作拆分檔案 |
| `gate_preset`、`gate_revise_preset`、`gate_revise_risk` | 關卡對話框在核准與退回時可預先填入的備註,以及隨退回填入的風險 |
| `questions` | 執行分支上的檔案,內含人員在關卡要決定的問題:`{"questions": [{id, q, options: [{key, text}], recommend, why}]}`;`"multi": true` 會讓它成為可任意勾選的問題(最多 10 個選項,無建議) |
| `remember` | 最後一個有關卡的角色設為 `true`:該關卡核准時,人員勾選的內容會寫入教訓檔案 |
| `name_zh` | 角色的替代標題,讓審查者報告中的退回行仍可指名它(較舊的團隊在此寫中文標題) |
| `delivery` | 執行分支上的檔案,內含建議的交付標籤 |
| `optional` | 當它的成員不存在,或核准的工作拆分未包含它時,略過這次執行 |
| `deploy` `{mode: local, port, health}` | 部署在這台機器上 |
| `model` | 角色自己的模型(在開始表單中選的模型會在該次執行中取代它) |

## 路線圖

目標是一個每次使用時需要更少人工決定的團隊,因為人員在關卡所做的決定會被保留為知識,供下一次執行讀取。目前實際存在的較為有限:

- 目前已保留:人員在最後一個關卡勾選的教訓(`lessons.json`,之後每次執行都會讀取),以及每次執行在 `docs/aidlc/decisions.md` 中的關卡決定。後者留在該次執行的分支上,不會被其他執行讀取。
- 尚未完成:自動把關卡決定回饋到知識來源、計算較晚的執行比較早的執行少需要多少關卡,以及當類似的決定先前已核准過時,讓關卡不經人員就通過。目前,團隊檔案中的每個關卡仍然等待人員。

## 測試

```bash
python3 -m pytest -q                 # backend tests: Python 3.10+ and pytest; Kiro Crew's sandbox SDK is a stand-in
# the same tests in the host's real sandbox (Kiro Crew 0.13.0+ source on PYTHONPATH):
AGENT_RD_TEAM_REAL_SANDBOX=1 PYTHONPATH=/path/to/KiroCrew/src python3 -m pytest -q
# and, with the app installed in a Kiro Crew data home, that a sandboxed process cannot write its runs/ and state/:
AGENT_RD_TEAM_REAL_SANDBOX=1 KIROCREW_HOME=/path/to/home/.kiro/crew PYTHONPATH=/path/to/KiroCrew/src python3 -m pytest -q tests/test_links.py
(cd ui && npm ci && npm run check)   # UI: type check, component tests, build
```

兩個以計時為基礎的 UI 測試,在負載很重的機器上若測試檔案平行執行,可能逾時;
`npx vitest run --no-file-parallelism` 會一次只執行一個檔案。
