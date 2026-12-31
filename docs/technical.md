# Run it, change it, put it online

[中文](technical.zh-TW.md) · [Back to the front page](../README.md)

## Privacy

Every Chinese line that is typed is hung on the public wall by itself, without a name; the page says so next to the field. With it goes the salted hash of the browser it came from, so that whoever typed it can take it off again.

The link of such a line is `/w/…`. The server reads the line from that address to put it into the preview that other sites show of the link, as a title and as a picture (`/w/….png`). Private chats such as LINE and WhatsApp get the ordinary preview, so that it stays a surprise. A line that may not hang on the wall, such as one with Latin letters or a long number in it, stands after the `#` of its link instead (`/#w=…`), a part that browsers do not send to servers. Links of that older kind keep working. Either way the line is encoded, not encrypted: whoever has the link can read it.

The server keeps the lines on the wall and the reports about them, a total of characters typed, a salted hash for each browser, to count visitors, and the owner's posts on Threads and X, if they are set. Whoever asks for their line to be sent back leaves an email address, which is kept with the line in the table `capsules`. The wall shows no more of it than `j•••@g•••`, to the owner as well; the whole list only comes from `/api/capsules` with the owner's key. **The site does not send any mail by itself:** the owner does, in June and in December, and then deletes the lines of that year.

Hashes of network addresses only serve to limit how often one address can write; once an hour old they are deleted with the next thing anybody writes.

## For the owner

Open `/#owner` and give the `OWNER_KEY`. The wall then has a button under each line to take it down or put it back, and above it are two fields, for the address of a post on Threads and of one on X. Save them, and “Tell the world” leads people under these posts; where a field is empty, they write a post of their own. Whenever you come back with the key you see which posts are set, and can open them to check. “Clear both” takes both away at once. The short address that the Threads app copies when you share (`threads.com/share/…`) works as well: the server asks Threads which post it is. If Threads does not tell, open it in a browser and copy the address from there. None of this needs a new deployment.

“Tell the world” leads straight back to where somebody came from. `src/page/world.ts` looks at the page or the app that led here (the referrer, then the name of the browser inside an app), then at `?from=threads` or `?from=x` in the address, then at what it knew earlier in the same window; if nothing tells, there is a button for Threads and one for X. So put the address with `?from=threads` under your post on Threads, and the one with `?from=x` under your post on X. The links that people post there carry the same mark. A link sent to a friend does not: whoever sends it uses X, and the friend may not.

The sentence that stands ready under a line is drawn at random from `src/page/posts.ts`, anew for each line typed: 36 in Chinese and 31 in English while the page asks for wishes, 8 each for the rest of the year. Add or take away as you like, but each has to be true of anybody who posts it; `npm test` looks for doubles and for any too long for X. “Save picture” (`#save`) shows the picture of the line and then saves it: on an iPhone through the menu for sharing, which is the only way into the photos; by pressing and holding the picture where the browser inside an app has no such menu; and as a download elsewhere (`print()` in `src/page/world.ts`). A line that may not hang on the wall has no picture, and so no button. The stamp in the other corner (`#stamp`) says who made this and leads to your account; its mascot goes along with what happens (`src/page/stamp.ts`). The same stamp is on the pictures that links are shown with: `tools/stamp.mjs` makes it and `public/preview.jpg`, and `tools/letter.mjs` then puts it beside the sheet of every line. The red seal in the picture (`#vow`), there only while the page asks for wishes, opens a new post of one's own, whether or not you have set a post.

## Run it

Needs Node 22.19 or later.

```
npm ci
npm run dev      # the whole site, with a database on your own computer
npm test
```

## Deploy it

It is a Cloudflare Worker with static files and one D1 database bound as `DB`. The build also leaves what ChatGPT Sites asks for. [AGENTS.md](../AGENTS.md) has the layout, the settings and what to check afterwards.

## Where things are

| Path | What |
| --- | --- |
| `src/page/` | The page. Every text is in `tongue.ts`, in both languages, and the sentences for posts in `posts.ts` |
| `src/worker/` | The server and its rules |
| `src/machine/` | The 3D model, made from the drawing in `public/drawing.svg` |
| `tools/letter.mjs` | Makes `public/letter.bin` and `public/letter-type.bin`, from which the server puts together the pictures for previews |
| `drizzle/` | The database |
| `media/` | The pictures and the film of the README; not part of the site |
| `tests/` | `npm test`, and a browser walk-through in `tests/browser/flows.mjs` |

What others made, and their licences: [LICENSES.md](../LICENSES.md).
