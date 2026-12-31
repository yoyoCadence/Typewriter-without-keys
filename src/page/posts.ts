/**
 * What stands ready for somebody to post on Threads or X: the line, a sentence that leads others to type one, and the link. There are many
 * sentences, so that replies under one post do not all read the same. Whoever posts puts their name to it, so each has to be true of
 * anybody: nothing of what they did before, and no promise that it works. What is said of studies is Gail Matthews' at the
 * Dominican University of California: who wrote goals down and sent them to a friend got further than who only thought of them.
 */
import type {Tongue} from './tongue';

const WISHES: Record<Tongue, (y: number) => readonly string[]> = {
  zh: (y) => [
    `有研究發現，把目標寫下來、告訴別人，更容易實現。\n這是我的 ${y}，換你 👇`,
    `研究說目標要寫下來、還要講出去，比較容易做到。\n我寫了，也講了，你呢？`,
    `有研究比較過，寫下目標又告訴朋友的人，做到的比只放在心裡的人多。\n所以我來了。`,
    `研究說目標告訴別人比較容易做到，\n那就麻煩大家當一下「別人」。`,
    `講出來有點害羞，但研究說這樣比較容易做到。\n換你害羞一下。`,
    `寫了，也講了，研究叫人做的我都做了，剩下靠自己。`,
    `先講先贏，${y} 就照這句走。\n你的是哪一句？`,
    `講出來就不能耍賴了，麻煩大家幫我盯一下。`,
    `放在心裡叫想想，打在紙上才算數。\n你 ${y} 想打什麼？`,
    `${y} 年底回來看這則，看我做到沒有。\n敢不敢也留一句？`,
    `先說好，年底沒做到不准笑我。\n你也來一句？`,
    `${y} 的願望不藏了，直接貼出來。\n有人要一起嗎？`,
    `我的 ${y} 就這一句。\n你的一句話講得完嗎？`,
    `一顆一顆鉛字撿出來的願望，總不能隨便放棄吧。`,
    `flag 立在大家看得到的地方，比較不好意思倒。\n一起立？`,
    `許願不用等流星，打字就可以。\n你要許什麼？`,
    `${y} 第一步：把想做的事講出來。完成 ✅\n你的第一步呢？`,
    `我講出來了，各位都是證人。\n下一位？`,
    `願望最怕過完年就忘記，先打出來存證。\n你也留一張？`,
    `${y} 的我，拜託說到做到。\n你想跟 ${y} 的自己說什麼？`,
    `打這句花一分鐘，做到大概要一年。\n你的呢？`,
    `點下去可以看它一個字一個字打出來，有點療癒。\n看完換你打一句 👇`,
    `${y} 如果只能選一句，我選這句。\n你會選哪句？`,
    `講出來才有人幫忙加油。\n先幫我加油，再換你。`,
    `白紙黑字，${y} 年底來對答案。\n一起嗎？`,
    `今天先講，明天開始做。\n你想講哪一句？`,
    `不是許願，是先通知 ${y} 一聲。\n你也通知一下？`,
    `這是給宇宙的訂單，字很清楚，請準時出貨。\n你要訂什麼？`,
    `老天爺如果有在滑手機，請看這裡 🙏`,
    `路過的幫我集氣一下，集完換你。`,
    `許願的人應該很多，我先抽號碼牌。\n你也來一張？`,
    `手機備忘錄裡的願望沒人看得到，所以貼出來了。\n你的呢？`,
    `看到的人請不定期提醒我。\n你也打一句，換我提醒你。`,
    `有字為證，${y} 請多指教。`,
    `講出來會不會實現我不知道，但不講一定沒人知道。`,
    `願望接龍，我先。\n下一個 👇`,
  ],
  en: (y) => [
    `A study found that people get further with a goal once they write it down and tell someone.\nThis is mine for ${y}. Your turn 👇`,
    `Written down and said out loud. Research says that helps.\nWhat is yours for ${y}?`,
    `In one study, people who wrote their goals down and sent them to a friend got further than people who only thought about them.\nSo here is mine.`,
    `Research says: write it down, tell someone. Did both. The rest is up to me.\nYour turn 👇`,
    `My ${y}, in one line.\nWhat is yours?`,
    `Now that you have seen it, I can't back out.\nYour turn 👇`,
    `Not keeping this one to myself.\nWhat do you want from ${y}?`,
    `Typed, posted, no excuses left.\nWhat is your line for ${y}?`,
    `Come back at the end of ${y} and ask me how it went.\nWhat is yours?`,
    `One line on paper beats ten in my head.\nType yours 👇`,
    `Picked from a tray of type, one character at a time. Now I have to mean it.\nAnd you?`,
    `Consider yourselves witnesses.\nWho is next?`,
    `Saying it is the easy part. ${y} is for the rest.\nWhat will you say?`,
    `If I could keep only one line for ${y}, it would be this one.\nAnd you?`,
    `Step one for ${y}: say it. Done.\nWhat is your step one?`,
    `No shooting star needed, just a typewriter.\nMake your wish 👇`,
    `Hold me to it.\nAnd tell me yours.`,
    `Open it and watch it being typed.\nThen type yours for ${y}.`,
    `This typewriter has no keys, and it still wrote my ${y}.\nYours?`,
    `Nobody can cheer for a wish they never heard.\nHere is mine. Where is yours?`,
    `A minute to type. Probably a year to do.\nYours?`,
    `One line, no take-backs.\nWhat is yours for ${y}?`,
    `Dear ${y}, please see above.\nWhat should it know about you?`,
    `My order to the universe, clearly typed. Please deliver on time.\nWhat are you ordering?`,
    `Not a wish. More of a heads-up for ${y}.\nAnything you want to tell it?`,
    `If the universe ever scrolls, it should stop here.\nYour turn 👇`,
    `Goals go to hide in notes apps. This one is out in the open.\nWhere is yours?`,
    `Taking a number for ${y}.\nWho is next in line?`,
    `Friendly reminders welcome.\nType yours, and I will remind you too.`,
    `Said today, starting tomorrow.\nWhat about you?`,
    `The type has been struck, so there is no undo.\nYour turn 👇`,
  ],
};
/** For the rest of the year, when a line may be anything. */
const LINES: Record<Tongue, readonly string[]> = {
  zh: ['用一台沒有鍵盤的中文打字機打的，點開看它一個字一個字打出來。\n換你打一句 👇', '這句話是從兩千多顆鉛字裡，一顆一顆撿出來的。\n你想撿哪幾個字？', '點開，看它找字、上墨、打在紙上。\n看完換你 👇', '沒有鍵盤，也打得出一句話。\n你想打什麼？', '傳訊息太快了，這句用鉛字慢慢打。\n換你打一句 👇', '一句話，一張紙，一台老打字機。\n你的那句呢？', '每個字都要先找到、夾起來，才打得下去。\n點開看，再打一句你的。', '有些話適合慢慢打出來。\n換你 👇'],
  en: ['Typed on a Chinese typewriter without keys. Open it and watch.\nYour turn 👇', 'Picked out of more than two thousand pieces of type, one by one.\nWhat would you type?', 'Open it: it hunts, inks and strikes.\nThen type yours 👇', 'No keys, and it still writes.\nWhat would you say?', 'Messages are fast. This one was typed slowly.\nYour turn 👇', 'One line, one sheet, one old typewriter.\nWhere is yours?', 'Every character has to be found before it can be struck.\nWatch it, then type yours.', 'Some things are better typed slowly.\nYour turn 👇'],
};
const VOW: Record<Tongue, (y: number) => string> = {zh: (y) => `${y}，我一定要實現！`, en: (y) => `I will make it happen in ${y}!`};

/** Every sentence there is, for whoever wants to look at all of them. */
export const sentences = (tongue: Tongue, year: number | null): readonly string[] => year ? WISHES[tongue](year) : LINES[tongue];
/** The text of a post, without its link. The line comes first, for a list of replies shows only how each begins. `draw`, from 0 to 1, chooses the sentence. */
export function post(words: string, tongue: Tongue, year: number | null, draw: number, vow = false): string {
  const all = sentences(tongue, year); return [`「${words}」`, ...vow && year ? [VOW[tongue](year)] : [], all[Math.min(all.length - 1, Math.floor(draw * all.length))]].join('\n');
}
