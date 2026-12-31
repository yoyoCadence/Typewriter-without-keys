# 交接：主軸改成「新年新希望」（2026-12-31）

分支 `claude/new-year-wish`，從合併 PR #6 之後的 `main` 開的。站主今晚要在 Threads 發文，**合併、重新部署都要在發文前完成**。做完後把這個檔案刪掉。

原本問「2027，你的第一句話是什麼？」，聽起來要等到零點才能做。改問新希望，現在就能打，整個一月都說得通。站主已經同意。

**這條分支上已經改好，不用再動**：`media/new-year-{zh,en}.{mp4,webp}` 的片尾字，以及 `tools/post-picture.mjs`。貼文文案、影片原檔、發文圖第 1 到 3 張都已經在站主那裡。

**要改的字，照抄就好**

`src/page/tongue.ts`（`year` 照原本自動帶入，`\n` 是真的換行）：

| 鍵 | 中文 | 英文 |
| --- | --- | --- |
| `wish` | `${year}，你的新希望是什麼？` | `What is your wish for ${year}?` |
| `posts`，有 `year` | `${year} 新年新希望，我用一台沒有鍵盤的中文打字機打了：\n「${words}」\n換你打一句 👇` | `My line for ${year}, from a Chinese typewriter without keys:\n「${words}」\nYour turn 👇` |
| `posts`，沒有 `year` | `我用一台沒有鍵盤的中文打字機打了：\n「${words}」\n換你打一句 👇` | `I typed this on a Chinese typewriter without keys:\n「${words}」\nYour turn 👇` |
| `sealWhy` 的最後一句 | `到時候對照看看，你有沒有往這句話走。` | `See then how far you have come.` |

中文的 `posts` 不要寫成「我的新希望是…」，也會有人打「新年快樂」這種祝福。

`README.zh-TW.md` 的「2027，你的第一句話是什麼？」那一段，影片留在原位，其餘換成：
- 標題：`## 2027，你的新希望是什麼？`
- 影片上面：「你還記得去年的新年新希望嗎？不記得也沒關係，今年打下來。」、「過年先寫一句願望，是很老的習慣，叫「開筆」。清朝皇帝也寫，寫完就封起來，不給人看。」
- 影片下面：「打完可以封起來：六月寄還給你一次，十二月再一次，看看這一年，你有沒有往那句話走。也可以傳給朋友，換他打一句。」
- 按鈕：`▶ 打下 2027 的新希望`

`README.md` 的同一段：
- 標題：`## What is your wish for 2027?`
- 影片上面：「Do you remember last year's resolution? If not, type this year's.」、「In old China people began the year by writing down a wish. It was called 開筆, "opening the brush". Emperors wrote theirs too, then sealed it away and showed no one.」
- 影片下面：「Seal it, and it comes back to you in June, and once more in December. Or send it to a friend, so that they type theirs.」
- 按鈕：`▶ Type your wish for 2027`

`tests/browser/flows.mjs` 有四處檢查舊標題（第 29、52 行各一處，第 62 行兩處），跟著換成新的。改完用 `grep -rnE "第一句話是|first line of" README* src tests` 確認沒有漏掉。

## 照這個順序做
1. 照上面改字。只改字，不動其他功能，也不用動資料庫。
2. `npm run build && npm test` 全過。瀏覽器流程 `p390 s360 l844 d1280` 四種尺寸全過（指令在 `AGENTS.md` 或 `docs/technical.zh-TW.md`）。
3. 用眼睛看首頁和「年底寄還給我」的中英文畫面，標題不能擠成三行。確認「貼到 Threads」帶出去的文字真的分成三行。
4. 重拍發文圖第 4 張，裡面是三支手機的網站畫面。伺服器開著時跑，字型來自 npm 的 `@fontsource/noto-serif-tc`，不用加進專案：
   ```
   CHROME_PATH=… node tools/post-picture.mjs http://127.0.0.1:4300/ <@fontsource/noto-serif-tc 資料夾> <輸出資料夾>
   ```
   看過沒問題，把 `zh-4.jpg`、`en-4.jpg` 傳給站主。
5. 刪掉這個檔案，開 PR，合併到 `main`。
6. 給站主一段可以貼給 GPT 的部署文字：用 `main` 最新版，**沿用同一個資料庫**，要設定 `OWNER_KEY`。部署後看四件事：首頁標題是新的；`/api/wall` 有內容；打一句「新年快樂」後的分享連結打得開；同一個連結後面加 `.png` 會看到一張有這四個字的圖。
