# 架起來、改內容、管理網站

[English](technical.md) · [回首頁](../README.zh-TW.md)

## 用 ChatGPT 的 Sites 部署

把這個 repo（或壓縮檔）交給它，貼上這段話：

> 請用 Sites 部署這個專案。先讀 AGENTS.md，照原樣部署，不要重新設計。需要一個 D1 資料庫，綁定名稱 DB，並套用 drizzle 資料夾裡的遷移。存取權設為公開，不需登入。部署後照 AGENTS.md 的「After deploying, check」逐項確認。

然後在 Sites 的設定裡新增一個 secret：`OWNER_KEY`，值是你自己想的一長串密碼。

## 站主要做的事

- **讓大家到你的貼文底下留言**：先發文，再打開 `網址/#owner`，輸入 `OWNER_KEY`，把貼文網址貼到牆上方的欄位，按「存起來」。Threads 和 X 用同一個欄位，各存一次，兩個都會記住。之後大家按「詔告天下」，就到你那篇底下留言；沒設定的那一邊，會打開發新文章的畫面。欄位清空再存一次，兩個會一起清掉。不用重新部署。
- **「詔告天下」怎麼知道要去哪裡**：不會問人，由 `src/page/world.ts` 判斷。先看是哪個網頁或 App 帶他來的（referrer，再來是 App 內建瀏覽器的名稱），再看網址上的 `?from=threads` 或 `?from=x`，再看同一個視窗之前記住的；都沒有就當 Threads。所以你在 Threads 留言要放 `網址/?from=threads`，在 X 留言要放 `網址/?from=x`。大家傳出去的連結也會帶這個記號。
- **追蹤和 GitHub 連結**：在 `src/page/site.ts` 的 `FOLLOW` 和 `CODE`，要換就改那裡。
- **首頁建議的句子**：在 `src/page/season.ts`。跨年前後（12/20 到 1/31）會自動換成新年的句子，並且開放時空膠囊。
- **時空膠囊**：打完句子後可以留下 email，存在資料表 `capsules`。**網站不會自己寄信**，要由站主在六月和十二月寄。名單不會出現在網頁上，要用站主密碼向伺服器查：`curl -H "x-owner-key: 你的密碼" 網址/api/capsules`。十二月寄完後，照頁面上的承諾清掉：`DELETE FROM capsules WHERE year = 2027`。每次重新部署都要沿用同一個資料庫，否則名單會不見。
- **管理公開牆**：打開 `網址/#owner`，輸入 `OWNER_KEY`，每一句下面會多一顆「拿下來」。三個不同的人檢舉同一句，會先自動隱藏，在這裡可以看到並決定要不要放回去。
- **多擋一些詞**：設定 `BLOCKED`，用逗號分隔。內建的清單在 `src/worker/rules.ts`，只能擋掉一部分，還是要偶爾看一下。
- **改開場白**：上線前改 `drizzle/0001_opening.sql`；上線後要另外新增一個遷移檔。

## 句子和隱私

- 打出來的中文句子會自動掛上公開牆，不留名字，輸入框下面有寫明。一起存的是瀏覽器代號的雜湊，本人才能把它收回。
- 這種句子的連結是 `/w/…`。伺服器會從網址讀出那句話，放進連結預覽的標題和圖片（`/w/….png`）。LINE、WhatsApp 這類私訊只會看到一般的預覽，保留驚喜。
- 不能掛上牆的句子（例如有英文字母或長串數字），連結是 `/#w=…`。`#` 後面的部分，瀏覽器不會傳給伺服器。以前傳出去的這種連結也都還能用。
- 兩種連結都只是編碼，不是加密：拿到連結的人就讀得到。

## 在自己的電腦上看

需要 Node 22.19 以上。

```
npm ci
npm run dev
```

## 檔案

| 位置 | 內容 |
| --- | --- |
| `src/page/` | 頁面。兩種語言的字都在 `tongue.ts`，中文詞句的拼音和英文在 `words.ts` |
| `src/worker/` | 伺服器與規則 |
| `src/machine/` | 打字機的 3D 模型，照 `public/drawing.svg` 做的 |
| `tools/letter.mjs` | 產生 `public/letter.bin` 和 `public/letter-type.bin`，伺服器用它們拼出連結的預覽圖 |
| `drizzle/` | 資料庫 |
| `media/` | README 用的圖和影片，不會放到網站上 |
| `tests/` | `npm test`；`tests/browser/flows.mjs` 是在瀏覽器裡走完整個流程 |

伺服器只存：瀏覽器代號和網址來源的雜湊（來源的只用來限制次數，滿一小時後，下次有人寫入時就刪掉）、總字數、公開牆上的字、檢舉、站主指定的 Threads 和 X 貼文，以及時空膠囊的句子和 email。

字型與資料的授權見 [LICENSES.md](../LICENSES.md)。
