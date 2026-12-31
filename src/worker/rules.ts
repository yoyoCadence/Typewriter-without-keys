/** Words that do not hang on the wall: abuse and pornography, in both forms of the characters. The owner can add to them in the BLOCKED setting. */
const NO = '幹你|干你|操你|肏|屌你|屄|懶叫|懒叫|雞掰|鸡掰|機掰|机掰|雞巴|鸡巴|賤人|贱人|賤貨|贱货|婊子|妓女|蕩婦|荡妇|白痴|智障|腦殘|脑残|去死|死全家|殺了你|杀了你|殺死你|杀死你|自殺|自杀|強姦|强奸|強暴|强暴|輪姦|轮奸|約炮|约炮|援交|做愛|做爱|性交|口交|肛交|裸聊|色情|成人片|支那|黑鬼|他媽的|他妈的|你媽死|你妈死|王八蛋|狗娘|傻逼|煞筆|煞笔|垃圾人|加微信|加賴|加赖|博弈|娛樂城|娱乐城|賭場|赌场|貸款|贷款|投資群|投资群|代購|代购'.split('|');
export const blocked = (words: string, more = ''): boolean => [...NO, ...more.split(/[,，、\s]+/).filter(Boolean)].some((w) => words.includes(w));
/** How often one browser, and one address, may do a thing in an hour. An address can be a whole school, or thousands of telephones of one company. */
export const OFTEN = {visit: [30, 3000], typed: [120, 6000], hang: [40, 2000], report: [20, 100], seal: [6, 60]} as const;
/** So many different people have to object before a letter is taken down without the owner. */
export const OBJECTIONS = 3;
/** So many lines go to one address at most: nobody should be able to fill somebody else's letter box. */
export const SEALS = 5;
/** What everybody may see of an address: enough to know one's own, not enough to write to it. */
export const covered = (email: string): string => {const [name, host] = email.split('@'); return `${name[0]}•••@${host[0]}•••`;};
