# 交接（2026-12-31，跨年當天）

分支 `claude/first-seconds`。站主今晚要在 Threads 發文，**合併、重新部署都要在發文前完成**。做完後把這個檔案刪掉。

## 站主要的東西，都已經寫好
| 要求 | 做法 | 在哪 |
| --- | --- | --- |
| 開頭太慢，要有小動畫 | 純 CSS 的撿字動畫和進度條；3D 拆成另一個檔，在背景抓，先能看能打 | `index.html` `#wait`、`src/page/style.css`、`src/page/main.ts` 的 `fetched()`、`src/page/machine.ts` |
| 「看看大家打了什麼」最重要，追蹤那些不要搶眼 | 首頁金框大按鈕，裡面跑大家最近打的句子；追蹤和 GitHub 縮到最下面 | `#see`、`pass()` |
| 打完直接上公開牆，不給選 | 打出來就貼；輸入框下面寫明會公開（這句要留著，別拿掉）；同一句只顯示最新一張；自己的可在牆上收回 | `send2machine()`、`others()`、`src/worker/rules.ts` |
| 標點、更長的句子 | `，。！？、：；～…「」`，最多 24 字，照標點分欄，最多三欄 | `src/shared.ts`、`columns()` |
| 「直接看結果」要先問 | 「確定嗎？這樣很沒 feel 喔」 | `#sure` |
| 連結的預覽要是他打的字 | 連結改成 `/w/…`，伺服器拼出 1200×630 的圖；LINE 這類私訊仍顯示「有人打了一句話給你」 | `src/worker/picture.ts`、`tools/letter.mjs`、`public/letter*.bin` |
| 一鍵貼到 Threads 留言 | 預設開對方自己的新貼文；站主發文後，到 `/#owner` 輸入密碼、貼上貼文網址，按鈕就改成在那篇底下留言，不用重新部署 | `#post`、`#place`、`/api/post` |

## 還沒做完，照這個順序
1. **機器出現得比舊版慢，合併前要修。** 模擬慢手機（1.6 Mbps、CPU 慢 4 倍、軟體繪圖）：能打字 1.7 → 0.6 秒，但機器出現 11.6 → 16.4 秒；不限速 3.8 → 7.2 秒。原因還沒查。先懷疑：`Stage.ready()` 的 `compileAsync`、`layOut()` 的分段等待、等待動畫和跑馬燈在軟體繪圖下搶 CPU（真手機有 GPU，不一定會）。一次關掉一項來量。
2. **瀏覽器流程**：四種尺寸都要全過。`l844`、`d1280` 在加分享功能之前全過；加了之後四種都還沒跑。
   ```
   npm run build && npm run db && npx wrangler dev --port 4300 --var OWNER_KEY:test-key
   CHROME_PATH=… node tests/browser/flows.mjs http://127.0.0.1:4300/ <存圖資料夾> p390 s360 l844 d1280
   ```
3. **用眼睛看**：打完的畫面（紅色 Threads 按鈕、傳給朋友、年底寄還給我）、三欄的長句、站主畫面、360×640 英文版。
4. **文件**：兩份 README 加上「貼到 Threads」和標點、24 字；`docs/technical*.md` 的隱私段落還寫著連結只在 `#` 後面，要改成現在的做法；`AGENTS.md` 補 `/w/…`、`letter*.bin`、`/#owner` 設定貼文。
5. 開 PR、確認 `npm run build && npm test`（29 項）全過，合併。

## 部署時要告訴 GPT
- 用 `main` 最新版，**沿用同一個資料庫**。這版沒有新的 migration。
- 要有 `OWNER_KEY`，不然不能設定貼文，也不能拿下別人的句子。
- 部署後看三件事：`/api/wall` 有內容；打 `新年快樂` 後的連結打得開；同一個連結後面加 `.png` 會看到一張有這四個字的圖。

## 查過的事
- Threads 分享網址 `https://www.threads.com/intent/post` 收 `text`、`url`、`reply_post_shortcode`：<https://developers.facebook.com/docs/threads/threads-web-intents>
- 還沒驗證：真的手機、Threads 和 X 實際抓預覽圖、手機上的 Threads app 會不會照樣打開留言。
