# For the agent that deploys or changes this site

This is a finished site, not a starting point. **Deploy it as it is; do not redesign or rebuild it from a template.**

## What it is
Typewriter Without Keys (見字): a Chinese typewriter in 3D, picked from a tray of 2,160 pieces of type. A visitor types a line and sends it to a friend as a link; the line also goes on the public wall, without a name, and the page says so next to the field. Interface in Traditional Chinese and English; what the machine types is always Chinese.

## Build
```
npm ci
npm run build    # type-check, then the page and the server
npm test
```
The build leaves what ChatGPT Sites (or any Cloudflare Worker host) needs:

| Path | What |
| --- | --- |
| `dist/server/index.js` | The Worker, one ES module with `export default {fetch}`. It answers `/api/*`, makes the page and the preview picture of a line (`/w/…` and `/w/….png`), and passes everything else to the `ASSETS` binding |
| `dist/client/` | Static files: the page, scripts, typeface, pictures. `letter.bin` and `letter-type.bin` are not leftovers: the Worker reads them through `ASSETS` to put together the preview pictures |
| `dist/.openai/hosting.json` | Bindings: D1 as `DB`; no R2 |
| `dist/.openai/drizzle/` | The database migrations, a copy of `drizzle/` |

If the host wants another layout, change `vite.config.ts` and nothing else. Keep `project_id` in `.openai/hosting.json` once the host has written it there.

## Hosting settings
- **D1** bound as `DB`. The migrations in `drizzle/` make the tables and hang the ten opening lines. Never edit a migration that has been applied: add a new one.
- **Secret `OWNER_KEY`**: a long random text that the owner chooses. Set it in the host's settings, never in a file. Without it nobody can take down other people's lines, or set the posts on Threads and X.
- **Optional `BLOCKED`**: more words that may not hang on the wall, separated by commas.
- **Requests to `/w/*` must reach the Worker.** There are no files at those addresses, so a host that answers unknown paths with a 404 of its own breaks every link that people send.
- **Access: public**, without signing in. People arrive from links that friends send them.

## After deploying, check
1. `/api/wall` answers with letters (ten on a new database). `{"why":"closed"}` means that the database is not bound or not all migrations in `drizzle/` have run: the page needs `0002_capsules.sql` too.
2. The source of `/` has `og:image` with the whole public address of the site. It stands in `index.html` by hand, because some hosts give out `/` without asking the Worker. If the site moves to another address, change it there, in both places.
3. `/w/5paw5bm05b-r5qiC` opens the page and types 新年快樂, and `/w/5paw5bm05b-r5qiC.png` is a picture of 1200 × 630 with these four characters on a sheet of paper. If it leads to `/preview.jpg` instead, the Worker cannot read `letter.bin` or `letter-type.bin`.
4. Type a line, open the link it gives in a private window, and see that it hangs on the wall and can be taken off there.
5. `/#owner` asks for the key, and then shows two fields, for the address of a post on Threads and of one on X, with what is set now. The owner fills them in after posting: do not change anything there.
6. `/?from=x`: type a line, and the red button leads to `x.com/intent/tweet`. With `/?from=threads` it leads to `www.threads.com/intent/post`. In a new private window with `/` alone there are two red buttons, one for each. Until the end of January a red seal 「我一定要實現」 stands in the picture once a line is typed: it opens a small dialog with a button for each, and neither address has `reply_post_shortcode` or `in_reply_to`. Do not post anything there.

## Rules to keep
- Email addresses (table `capsules`) leave the server whole only through `GET /api/capsules` with the owner's key, and nothing on the page speaks of that. Everywhere else they are covered as in `covered()`. Do not log them. The page promises one letter in June, one in December, and that the address is deleted after that; the site does not send them by itself. **Keep the same database at every deployment**, or the promises are lost.
- The owner decided that every line goes on the wall by itself. So the sentence that says this (`goes` in `src/page/tongue.ts`) stays in sight where one types, nothing is kept that says who wrote a line, and whoever wrote it can take it off.
- A line stands in its link: in the path (`/w/…`) where it may hang on the wall, so that previews can show it, and otherwise after the `#`, where the server never sees it. Do not move the second kind into the path or the query, and do not log either. In private chats (`CHAT` in `src/worker/index.ts`) the preview does not say what was typed.
- The ten opening lines are marked as such (`opening = 1`, time 0) and are not counted. Do not invent visitors or counts.
- The red button (`#post`) leads back to where somebody came from, at one press and without asking, on an iPhone as well. Only where nothing tells (a friend's link, a typed address) are there two, for Threads and for X, still one press each. No dialog. The other buttons under it stay.
- The seal in the picture (`#vow`, 「我一定要實現」) is another thing: a new post of one's own, never a reply, whatever the owner has set. It is there only while the page asks for wishes, and it does open a small dialog, for Threads or X.
- The stamp in the picture (`#stamp`) says who made this, with the mascot of 佑man: a white parrot with orange cheeks on the head of a white and orange cat. It leads to the owner's account. Do not redraw, recolour or replace the mascot, and do not make it see-through. The same stamp is on `public/preview.jpg` and in the picture of every line, made by `tools/stamp.mjs` and then `tools/letter.mjs`. Browsers keep the picture of a line for a year: when it looks different, raise the number in `pictureOf` (`src/shared.ts`).
- Every text of the interface is in `src/page/tongue.ts`, in both languages. The sentences that stand ready for a post are in `src/page/posts.ts`: each has to be true of anybody who posts it, and none may promise that a wish comes true.
- `public/drawing.svg` was drawn before the model. If the model has to change, the drawing changes first.
