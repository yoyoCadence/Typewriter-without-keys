# Typewriter Without Keys 見字

[中文說明](README.zh-TW.md)

![The typewriter, with its tray of metal type](public/preview.jpg)

Chinese has tens of thousands of characters, far too many for keys. So the old Chinese typewriter had none: thousands of loose pieces of metal type lay in a tray, and the typist found each character by hand.

This is one in your browser, in 3D. Type a line and watch the machine find every character among 2,160 different pieces, pick it up, ink it, strike it on the paper and put it back.

## What it does

- **Send a line to one person.** The link does not show what it says. Your friend opens it and watches it being typed.
- **No Chinese needed.** Type `moon` or `miss you` and choose the Chinese for it. You see how it sounds and what it means. The interface is in English and Traditional Chinese; what the machine types is always Chinese.
- **See what others typed** on a public wall. Only what you put there yourself is public, and you can take it back.
- **Raise characters out of the tray**, up to four at a time. That part is imagination; the tray without keys is history.

## Privacy

A line sent to a friend stands after the `#` of its link, a part that browsers do not send to servers. It is encoded, not encrypted: whoever has the link can read it.

The server keeps the lines on the wall and the reports about them, a total of characters typed, and a salted hash for each browser, to count visitors. Hashes of network addresses only serve to limit how often one address can write; once an hour old they are deleted with the next thing anybody writes.

## Run it

Needs Node 22.19 or later.

```
npm ci
npm run dev      # the whole site, with a database on your own computer
npm test
```

## Deploy it

It is a Cloudflare Worker with static files and one D1 database bound as `DB`. The build also leaves what ChatGPT Sites asks for. [AGENTS.md](AGENTS.md) has the layout, the settings and what to check afterwards.

## Where things are

| Path | What |
| --- | --- |
| `src/page/` | The page. Every text is in `tongue.ts`, in both languages |
| `src/worker/` | The server and its rules |
| `src/machine/` | The 3D model, made from the drawing in `public/drawing.svg` |
| `drizzle/` | The database |
| `tests/` | `npm test`, and a browser walk-through in `tests/browser/flows.mjs` |

What others made, and their licences: [LICENSES.md](LICENSES.md).
