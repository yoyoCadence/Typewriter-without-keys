# Run it, change it, put it online

[中文](technical.zh-TW.md) · [Back to the front page](../README.md)

## Privacy

A line sent to a friend stands after the `#` of its link, a part that browsers do not send to servers. It is encoded, not encrypted: whoever has the link can read it.

The server keeps the lines on the wall and the reports about them, a total of characters typed, and a salted hash for each browser, to count visitors. Whoever asks for their line to be sent back leaves an email address, which is kept with the line in the table `capsules`. The wall shows no more of it than `j•••@g•••`, to the owner as well; the whole list only comes from `/api/capsules` with the owner's key. **The site does not send any mail by itself:** the owner does, in June and in December, and then deletes the lines of that year.

Hashes of network addresses only serve to limit how often one address can write; once an hour old they are deleted with the next thing anybody writes.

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
| `src/page/` | The page. Every text is in `tongue.ts`, in both languages |
| `src/worker/` | The server and its rules |
| `src/machine/` | The 3D model, made from the drawing in `public/drawing.svg` |
| `drizzle/` | The database |
| `media/` | The pictures and the film of the README; not part of the site |
| `tests/` | `npm test`, and a browser walk-through in `tests/browser/flows.mjs` |

What others made, and their licences: [LICENSES.md](../LICENSES.md).
