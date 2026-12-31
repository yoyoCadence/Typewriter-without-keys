/** Everything the page says, in Chinese and in English. What the machine writes is Chinese either way. */
import {MOST, STANDS, type How} from '../shared';

export type Tongue = 'zh' | 'en';
const n = (x: number, t: Tongue): string => x.toLocaleString(t === 'zh' ? 'zh-Hant' : 'en');

const zh = {
  title: '見字｜中文打字機', name: '見字', other: 'English', stage: '中文打字機的 3D 模型，可以拖曳轉動', panel: '打字', wait: '正在把兩千多顆鉛字排進字盤…', failed: '這台裝置開不了 3D 畫面，還是可以打字、看字。',
  write: '打一句話，傳給一個人', field: '要打的字', hint: '見字如面', go: {type: '打出來', sea: '浮出來'} as Record<How, string>, how: '怎麼寫', type: '撿字打在信紙上', sea: '整盤浮成大字', tries: '可以試試',
  count: (number: number | null, characters: number) => `${number ? `你是第 ${n(number, 'zh')} 位訪客` : '歡迎'}${characters ? `，大家一共打了 ${n(characters, 'zh')} 個字` : ''}`,
  crowd: (visitors: number, characters: number) => `${n(visitors, 'zh')} 人來過，一共打了 ${n(characters, 'zh')} 個字`,
  playing: {own: '正在打你的話', friend: '有人打了一句話給你', wall: '正在打牆上的這一句'}, done: {own: '打好了，要傳給誰？', friend: '這句話，是打給你的', wall: '牆上的一句話'},
  skip: '直接看結果', sure: '確定嗎？這樣很沒 feel 喔', stay: '好啦，慢慢看', leap: '還是直接看', goes: '打出來的句子會掛在公開牆上，不留名字', send: '傳給朋友', world: (year: number | null): string => year ? '詔告天下 更容易實現！' : '詔告天下！', onto: (name: string): string => `貼到 ${name}`,
  made: (by: string): string => `${by} 製`, maker: (by: string): string => `這台打字機是 ${by} 做的，到 Threads 看更多`,
  save: '存成圖片', printWhy: '你的這一句，做成圖了', printHow: '長按圖片，也可以直接存到照片', printHold: '長按圖片，就能存到照片', printLoad: '下載圖片', printShare: '儲存或分享', shut: '關閉',
  vow: ['我一定', '要實現'], vowWhy: '有研究發現，把目標寫下來、告訴別人，更容易實現。發文吧！',
  place: '貼文網址，空著就是發新文章', placeGo: '存起來', placeOff: '全部清掉', led: (on: boolean): string => on ? '現在：大家留言到這篇 ›' : '現在：沒設定，大家自己發新文章', notThere: (name: string): string => `這不像 ${name} 的貼文網址`, placed: '好了，大家會到你的貼文底下留言', unplaced: '清掉了，大家會自己發一篇', pass: '傳給別人', turn: '換我打一句', again: '再看一次', change: '換一句', next: '看別句', unhang: '從牆上收回', report: '檢舉這句', take: '站主：拿下來', put: '站主：放回去',
  ready: '朋友點開，會看到機器一顆一顆打出來', readySea: '朋友點開，會看到字從字盤裡站起來', back: '鉛字都放回字盤了，輪到你', stood: '字盤裡的鉛字，一顆一顆站起來排成的',
  sent: '傳出去了', copied: '連結已複製，貼給朋友就可以了', copy: '複製這個連結，貼給朋友：', hung: '這句也掛上公開牆了，大家都看得到', unhung: '收回來了，牆上已經沒有這一句', reported: '收到，謝謝你告訴我們', taken: '拿下來了', putBack: '放回去了',
  share: {title: '有人打了一句話給你', own: '我用一台老打字機打了一句話給你：', other: '這句話，也給你：'},
  seek: (c: string, row: number, col: number) => `「${c}」在第 ${row} 排第 ${col} 格，移過去`, seekNth: (i: number, row: number, col: number) => `第 ${i} 個字在第 ${row} 排第 ${col} 格，移過去`, cut: (c: string) => `字盤裡沒有「${c}」，先刻一顆`, cutNth: (i: number) => `字盤裡沒有第 ${i} 個字，先刻一顆`,
  lift: '頂起來，夾住', inking: '滾過墨輪', strike: (c: string) => `打上去：「${c}」`, putDown: '放回原來的位置', waves: '兩千多顆鉛字在起浪…', rising: '該站起來的，站起來…', cells: (all: number, done: number) => `${all} 個字，已經打出 ${done} 個`,
  tooMuch: `浮成大字最多 ${STANDS} 個字，再多就看不清筆畫了`, cannot: (most: number) => `請打 1 到 ${most} 個字，可以加標點，不能用表情符號`, pick: '挑一個', none: (typed: string) => `找不到「${typed}」`,
  wall: '看看大家打了什麼', wallNote: '點一句，機器就打給你看；點自己那句可以收回', older: '看更早的', closed: '現在連不到牆，等一下再試；打字和傳給朋友不受影響。', opening: '開場白', now: '剛剛', hidden: (reports: number) => `已隱藏，${reports} 人檢舉`,
  wish: (year: number) => `${year}，你的新希望是什麼？`, seal: '年底寄還給我', unseal: '不用寄給我了', sealHead: (year: number) => `把這句話，寄給 ${year} 年底的你`, sealWhy: '六月寄一次，十二月再寄一次。到時候對照看看，你有沒有往這句話走。', email: '你的 email', sealGo: '封起來', notNow: '先不要',
  sealFine: 'email 只用來寄這兩封信，十二月寄完就刪掉。完整的只有站主看得到；公開牆上，別人只看得到像 j•••@g••• 這樣。', sealed: (year: number) => `封好了，${year} 年六月見。也可以傳給朋友，換他許一個`, unsealed: '取消了，你的 email 已經刪掉', capsule: '時空膠囊',
  about: '關於這台機器', drawing: '看設計圖', close: '回去打字', follow: (name: string) => `在 ${name} 追蹤`, star: 'GitHub ★',
  story: ['中文有幾萬個字，做不成鍵盤。所以老式中文打字機沒有鍵盤：字盤裡躺著兩千多顆鉛字，打字的人移動字盤，把要的那顆找出來，壓一下桿子，機器就把它夾起來、上墨、打在紙上，再放回原位。', `這一台有 2,160 顆鉛字，每一顆都不同。你打的每個字，它都真的去找。先畫設計圖，才做出模型；縮放桿和整台的比例是我們設計的，「整盤浮成大字」是想像。`, '過年第一次動筆，古人叫「開筆」：寫一句吉祥話，定下這一年的願望。清朝皇帝也寫，寫完就封起來，不給人看。跨年時的「年底寄還給我」，就是這樣來的。', '你打出來的中文句子，會掛在「看看大家打了什麼」那面公開的牆上，不留名字，大家都看得到。想收回，在牆上點自己那一句就可以。要我們年底寄還給你的那句話，會和你的 email 一起存到十二月寄完為止。人數和字數只是計數，不記名字。'],
  no: {often: '太快了，休息一下再試', post: '這不像 Threads 或 X 的貼文網址', share: '這是分享用的短網址，查不到是哪一篇。請用瀏覽器打開它，等文章出現，再把網址列的網址複製過來', owner: '這不是你能拿下來的', closed: '現在連不到牆，等一下再試', email: '這個 email 好像不對，再看一下', full: '這個 email 已經封了好幾句，留一點給明年吧'} as Record<string, string>, key: '站主密碼：',
};
const en: typeof zh = {
  title: 'Typewriter Without Keys', name: 'Typewriter Without Keys 見字', other: '中文', stage: 'A 3D model of a Chinese typewriter. Drag to turn it', panel: 'Typing', wait: 'Laying out 2,160 pieces of metal type…', failed: 'This device cannot show the 3D machine. You can still write and read.',
  write: 'Type a line. Send it to one person.', field: 'What to type, in Chinese or in English', hint: 'moon, home, miss you', go: {type: 'Type it', sea: 'Raise it'}, how: 'How to write', type: 'Type on paper', sea: 'Raise from the tray', tries: 'You could say',
  count: (number, characters) => `${number ? `You are visitor no. ${n(number, 'en')}` : 'Welcome'}${characters ? `. ${n(characters, 'en')} characters typed so far` : ''}`,
  crowd: (visitors, characters) => `${n(visitors, 'en')} ${visitors === 1 ? 'visitor' : 'visitors'}, ${n(characters, 'en')} characters typed`,
  playing: {own: 'Typing your line', friend: 'Someone typed you a message', wall: 'Typing a line from the wall'}, done: {own: 'Done. Who is it for?', friend: 'This was typed for you', wall: 'A line from the wall'},
  skip: 'Skip to the end', sure: 'Are you sure? The typing is the best part', stay: 'Fine, I will watch', leap: 'Just show me', goes: 'Lines go on the public wall, without names', send: 'Send to a friend', world: (year) => year ? 'Tell the world, make it happen!' : 'Tell the world!', onto: (name) => `Post on ${name}`,
  made: (by) => `by ${by}`, maker: (by) => `This typewriter was made by ${by}. See more on Threads`,
  save: 'Save picture', printWhy: 'Your line, as a picture', printHow: 'Or press and hold the picture to save it', printHold: 'Press and hold the picture to save it', printLoad: 'Download', printShare: 'Save or share', shut: 'Close',
  vow: ['I will', 'do it'], vowWhy: 'A study found that people get further with a goal once they write it down and tell someone. So post it!',
  place: 'Address of your post, or empty', placeGo: 'Save', placeOff: 'Clear both', led: (on) => on ? 'Now: people reply to this post ›' : 'Now: not set, people write their own post', notThere: (name) => `That is not the address of a post on ${name}`, placed: 'Done. People will reply under your post', unplaced: 'Cleared. People will post it themselves', pass: 'Pass it on', turn: 'My turn', again: 'Watch again', change: 'Another line', next: 'More lines', unhang: 'Take off the wall', report: 'Report this', take: 'Owner: take down', put: 'Owner: put back',
  ready: 'Your friend will see it typed, one piece at a time', readySea: 'Your friend will see it rise out of the tray', back: 'Every piece is back in its tray. Your turn', stood: 'Pieces of type, standing up one by one',
  sent: 'Sent', copied: 'Link copied. Paste it to your friend', copy: 'Copy this link for your friend:', hung: 'It is on the public wall too. Everyone can see it', unhung: 'It is off the wall', reported: 'Thank you for telling us', taken: 'Taken down', putBack: 'Put back',
  share: {title: 'Someone typed you a message', own: 'I typed you a line on an old Chinese typewriter:', other: 'This line is for you too:'},
  seek: (c, row, col) => `${c} is in row ${row}, column ${col}`, seekNth: (i, row, col) => `Character ${i} is in row ${row}, column ${col}`, cut: (c) => `${c} is not in the tray, so one is cut`, cutNth: (i) => `Character ${i} is not in the tray, so one is cut`,
  lift: 'Up from the tray, and gripped', inking: 'Over the ink roller', strike: (c) => `Struck: ${c}`, putDown: 'Back to its own place', waves: 'Two thousand pieces of type make a wave…', rising: 'And some of them stand up…', cells: (all, done) => `${all} characters, ${done} typed so far`,
  tooMuch: `At most ${STANDS} characters can stand up at once`, cannot: (most) => `This machine only has Chinese: 1 to ${most} characters. Marks like ! and , are fine, emoji are not`, pick: 'Choose the Chinese for it', none: (typed) => `No character found for “${typed}”. Try a simpler word`,
  wall: 'See what others typed', wallNote: 'Tap a line to see it typed. Tap your own to take it off', older: 'Older lines', closed: 'The wall cannot be reached just now. Typing and sending still work.', opening: 'Opening line', now: 'Just now', hidden: (reports) => `Hidden, ${reports} reports`,
  wish: (year) => `What is your wish for ${year}?`, seal: 'Send it back to me', unseal: 'Do not send it to me', sealHead: (year) => `Send this to yourself at the end of ${year}`, sealWhy: 'Once in June, and once more in December. See then how far you have come.', email: 'Your email', sealGo: 'Seal it', notNow: 'Not now',
  sealFine: 'Your address is only for these two letters and is deleted after the one in December. Only the owner sees all of it. On the public wall others see no more than j•••@g•••.', sealed: (year) => `Sealed until June ${year}. Now send it to a friend and ask for their wish`, unsealed: 'Taken back. Your address is deleted', capsule: 'Time capsule',
  about: 'About this machine', drawing: 'See the drawing', close: 'Back to typing', follow: (name) => `Follow on ${name}`, star: 'GitHub ★',
  story: ['Chinese has tens of thousands of characters, far too many for keys. So the old Chinese typewriter had no keyboard. Over two thousand loose pieces of metal type lay in a tray; the typist moved the tray to find the right one and pressed a lever, and the machine picked it up, inked it, struck it on the paper and put it back.', 'This one has 2,160 pieces, no two the same, and it really does go and find every character you ask for. It was drawn first and modelled from the drawing. The linkage and the size are our own design, and raising big characters out of the tray is imagination.', 'In old China the first thing you wrote in the new year mattered. It was called kai bi, “opening the brush”: a few words of good fortune, your wish for the year. Emperors wrote theirs too, then sealed it away and showed no one. That is where “Send it back to me”, which we offer around New Year, comes from.', 'Every Chinese line you type is hung on the public wall, “See what others typed”, without your name, and everyone can see it. To take it back, tap it there. A line you want sent back to you is kept with your email address until the letter in December has gone out. We count visitors and characters, not names.'],
  no: {often: 'Too fast. Take a short rest and try again', post: 'That is not the address of a post on Threads or X', share: 'That is a short address for sharing, and Threads does not say which post it is. Open it in a browser, wait for the post, and copy the address from there', owner: 'That is not yours to take down', closed: 'The wall cannot be reached just now', email: 'That does not look like an email address', full: 'That address has enough lines already'}, key: 'Owner key:',
};
export const SAY: Record<Tongue, typeof zh> = {zh, en};
export {MOST};

/** Which language to begin in: what was asked for, what was chosen before, or what the browser speaks. */
export function first(address: string, kept: string | null, speaks: readonly string[]): Tongue {
  const asked = new URL(address).searchParams.get('lang'); for (const a of [asked, kept]) if (a === 'zh' || a === 'en') return a; return /^zh\b/i.test(speaks[0] ?? '') ? 'zh' : 'en';
}
/** How long ago, in few words. */
export function ago(at: number, now: number, t: Tongue): string {
  const m = Math.floor((now - at) / 60_000); if (m < 2) return SAY[t].now; const tag = t === 'zh' ? 'zh-Hant' : 'en', r = new Intl.RelativeTimeFormat(tag, {style: 'short'}); if (m < 60) return r.format(-m, 'minute'); if (m < 1440) return r.format(-Math.floor(m / 60), 'hour'); if (m < 10_080) return r.format(-Math.floor(m / 1440), 'day'); return new Date(at).toLocaleDateString(tag, {month: 'short', day: 'numeric', year: 'numeric'});
}
