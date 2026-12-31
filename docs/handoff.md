# 交接：一顆按鈕「詔告天下」（2026-12-31）

分支 `claude/tell-the-world`，從 PR #8 之後的 `main` 開的，**做到一半，不能直接合併**。站主今晚要在 Threads 和 X 發文，合併、重新部署都要在那之前完成。做完後把這個檔案刪掉。

## 要做成什麼樣子
打完字後，紅色按鈕只有一顆：**「詔告天下 更容易實現！」**。

1. **不要出現選項。** 從 Threads 來的人，按了直接到 Threads 回覆站主那篇；從 X 來的人，按了直接到 X 回覆站主那篇。多一個選擇就是多一個障礙。
2. **同一次按，順便把那句話的圖片存下來**，讓他想附圖就能附。原因：Threads 的留言列表只顯示文字，不顯示連結的預覽卡，要點進去才看得到；圖片也沒辦法從剪貼簿貼進留言框（站主用 iPhone 實測過）。
3. 站主沒設定貼文時，一樣直接打開那個平台的新貼文。

## 怎麼知道他從哪裡來（建議）
依序看，看到就記在 `sessionStorage`，之後都用同一個：
1. 網址的 `?from=x` 或 `?from=threads`，最可靠。站主在兩邊的留言各放各的網址；我們自己產生的分享連結也要帶上，例如從 X 分享出去的是 `/w/…?from=x`，朋友點進來就會回到 X。`letterIn()`、伺服器的 `/w/…` 預覽都要照樣能用，也要跟現有的 `?m=sea`、`?lang=en` 並存。
2. `document.referrer`：`threads.com`、`threads.net`（含 `l.` 開頭）是 Threads；`x.com`、`twitter.com`、`t.co` 是 X。
3. App 內建瀏覽器的 user agent。我記得 Threads 帶 `Barcelona`、X 帶 `Twitter`，還沒查證。
4. 都看不出來就當 Threads。

## iPhone 要特別處理
蘋果不准網頁自己存照片，一定要本人在選單按「儲存影像」。建議還是同一顆按鈕、不加選項：
- 按第一下：`navigator.share({files: [圖]})` 叫出選單，讓他存。
- 選單關掉後（存了或取消都算），同一顆按鈕變成「② 去貼上」，按下去就到 Threads 或 X。
- 不支援 `canShare` 檔案的，直接到 Threads 或 X，不要擋住他。
- 第二下必須是真的點連結（`<a>`），用程式跳轉多半打不開 App。

Android 和電腦按一下就同時下載圖片、打開發文畫面。

## 這條分支上已經有的
**留著用：**
- `src/page/world.ts`：`onThreads`、`onX` 組網址，`picture`、`pictureAt`、`download` 處理圖片，`apple` 判斷 iPhone 和 iPad。
- `src/shared.ts` 的 `postIn()`、`/api/post`、`Totals.postX`：站主在 `/#owner` 同一個欄位可以貼 Threads 或 X 的貼文網址，兩個各自記住；存空白會一起清掉。沒有新的 migration。
- `tongue.ts` 的 `world`（按鈕文字）和 `posts(…, reply)`：回覆時那句話放在最前面，列表第一行就看得到。連結寫在文字裡，不用 `url` 參數，因為附了圖以後連結卡片可能會被換掉。
- `tests/page.test.ts`、`tests/server.test.ts` 的新測試。

**要拿掉：** 選平台的對話框。包括 `index.html` 的 `#world`、`main.ts` 的 `tell()`、`style.css` 裡 `#world` 和 `.press` 的規則、`tongue.ts` 的 `where`、`site`、`save`、`picture`，還有 `tests/browser/flows.mjs` 裡檢查對話框的步驟（改成檢查新的做法，不要只是刪掉）。

**目前狀態：** `npm run build` 和 `npm test`（30 項）全過。瀏覽器流程改過，但還沒跑過。

## 做完之後
1. 測試：從 `?from=x` 進來到 X、從 `?from=threads` 到 Threads、來源不明到 Threads；Android 和電腦會下載圖片，而且同一句只下載一次；iPhone 是先選單、再連結。
2. `npm run build && npm test`，瀏覽器流程 `p390 s360 l844 d1280` 四種尺寸全過，畫面親眼看過。
3. 改文件：兩份 README 問答裡的「貼到 Threads」、`docs/technical*.md`、`AGENTS.md` 裡站主設定貼文的說明。
4. 重拍 README 的 `media/steps-*.jpg`（`tools/steps-picture.mjs`）和發文圖第 4 張（`tools/post-picture.mjs`），裡面的按鈕還是舊字。第 4 張傳給站主。
5. 刪掉這個檔案，開 PR，檢查都過了就合併。
6. 給站主：一段貼給 GPT 的部署文字（`main` 最新版、沿用同一個資料庫、要有 `OWNER_KEY`），以及 Threads 和 X 留言各自要放的網址。
