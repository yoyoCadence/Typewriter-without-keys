/**
 * Characters for a type case, written here stroke by stroke and put together from their parts: 氵 beside 青 is 清. A stroke
 * is a row of places on a field of 20 by 20 (0 to 9, then a for 10 up to k for 20; x before y, y up), in the way it is written.
 */
export type Stroke = [number, number][];

/** Parts and simple characters that fill the field. */
const WHOLE: Record<string, string> = {
  口: '3h32 3hhhh2 34h4', 日: '5j51 5jfjf1 5afa 52f2', 目: '5j50 5jfjf0 5dfd 57f7 51f1', 白: 'ak8g 4g40 4gggg0 48g8 41g1', 田: '3i32 3ihih2 aia3 3aha 33h3',
  土: '4dgd aja1 11j1', 工: '3hhh aha2 12j2', 王: '3ihi aia2 4aga 12j2', 主: '9kbh 3ghg aga1 49g9 11j1', 木: '1eje aka0 ae13 aej3', 火: '4e39 gfda ajab21 aai1',
  人: 'aj9c11 aej1', 言: '9kbi 1gjg 5dfd 5afa 5650 56f6f0 51f1', 女: '8j48g1 edb520 1djd', 子: '3igiad ada172 19j9', 寸: '2eie djd193 5a86', 月: '5j5820 5jfjf0c2 5dfd 58f8',
  青: '3ihi akab 4fgf 1bjb 6860 68e8e0c1 65e5 62e2', 也: '2aheg5d6 bjb5 6g62i2i6', 包: '6k1c 5gggg5d6 4bbbb6 46b6 4b41i1i5', 方: '9kbh 1fjf 8agaf1b2 9f8920',
  同: '3j30 3jhjh0e1 6fef 6b63 6bebe3 64e4', 寺: '5hfh akac 1cjc 28i8 dbd0a1 6683', 各: '9k3c 8hfh17 6ej7 5750 57f7f0 51f1', 每: '6k2e 5hih 5d42h2 5dgdf0c1 18j8 9ba9 96a4',
  可: '1hjh fhf1b2 4d46 4dada6 47a7', 古: '1eje aka9 4940 49g9g0 41g1', 巴: '3igiga 9i9a 3aga 3i32i2i6', 令: 'ak1b akjb 7ddd 49f9f3c4 9990', 今: 'ak1b akjb 9eba 59f991',
  昔: '1gjg 6k6b ekeb 1bjb 5850 58f8f0 54f4 51f1', 門: '2j20 2j8j8b 2f8f 2b8b cjcb cjiji0f1 cfif cbib', 馬: '5j57 5jhj 5fgf 5bgb bjb7 57i7h0e1 3421 7482 a4b2 d4e2',
  果: '4k4c 4kgkgc 4ggg 4cgc aka0 19j9 a921 a9i1', 早: '5k5a 5kfkfa 5fff 5bfb 16j6 aba0', 見: '5k57 5kfkf7 5gfg 5cfc 58f8 876310 c7c1i1i4', 面: '1iji ai9e 2e20 2eiei0 21i1 7e71 ded1 7ada 75d5',
  心: '3d25 7f83f2g7 aice gej9', 石: '1iji 9i16 6a60 6ahah0 61h1', 金: 'ak1c akjc 5cfc 28i8 aca1 5663 f6d3 11j1', 虫: '3g39 3ghgh9 3aha aka2 21h3 e6i1', 米: 'aka0 1bjb 4i7d gidd ab22 abi2',
  水: 'aka173 2e8e24 hgbb bbj3', 手: 'fk4h 3dhd 18j8 aia071', 天: '2hih 1bjb ahab11 abj1', 大: '1djd akad11 adj1', 小: 'aka173 4d25 gdj5', 山: 'aja2 3d32h2 hdh0', 中: '3f37 3fhfh7 38h8 aka0',
  上: 'aja2 abhb 12j2', 下: '1hjh aha0 adg8', 一: '1aja', 二: '3gig 13j3', 三: '2iii 4aga 12j2', 十: '1bjb aka0', 雨: '1iji 2e20 2eiei0f1 aia0 5b79 5674 dbf9 d6f4', 春: '2jij 4fgf 1bjb ak8b14 cbj4 6760 67e7e0 64e4 61e1',
  年: '6k2d 5gig 5bhb 5b56 16j6 bgb0', 光: 'akab 4i6e gide 1bjb 7b6510 cbc1i1i5', 東: '1hjh 4e47 4egeg7 4bgb 48g8 aka0 a711 a7j1', 回: '2j20 2jiji0 21i1 6e66 6eeee6 67e7', 文: '9kbh 1fjf efa610 5fa6j0',
  我: '9j2g 1cjc 6h6132 15b8 ckd7j0j4 ha91 fjig', 收: '4h4698 9k90 dkac cfjf hfe7a0 cbj0', 力: '2eheg1c3 ak9c20', 士: '1eje aka2 32h2', 夕: '8k2a 7ggg31 7bb8', 立: '9kbh 2gig 5e73 fed3 11j1', 生: '6k2e 5fif aka1 4aga 11j1',
  // Parts only ever seen in others
  尔: '7k2c 6gigfd bgb182 6a34 faj4', 匕: 'gh5b 5k52i2i6', 匀: '6k1c 5gggg1c2 6c9a 68e8', 宀: 'akbg 2e17 2eieg8', 艹: '1cjc 7j75 djd5', 竹: '4k1a 3f9f 6f79 dkaa cfjf fgg9', 雫: '3jhj 1e18 1ejei8 aja2 4a79 4574 dag9 d5g4', 彐: '3hhhh1 39h9 32h2',
};
/** The same parts, narrow, as they stand on the left of others. */
const LEFT: Record<string, string> = {
  氵: '4jcf 1c99 31h9', 亻: 'gk1a bfb0', 扌: '1fjf bkb153 16ja', 忄: '4e28 aka0 efib', 糸: 'ak4fbe fh38h9 b8b0 5632 g6i2', 木: '1eje aka0 ae14 bdi8', 日: '2i22 2ihih2 2aha 23h3', 口: '2h27 2hhhh7 28h8', 火: '3e29 hgeb ajaa11 aaj4',
  土: '2did aja3 12j5', 王: '2ihi aia3 3bhb 12j5', 目: '3j30 3jhjh0 3dhd 37h7 31h1', 米: 'aka0 1cjc 4i7e gide ac14 bbi6',
};
/** What is put together: left | right, over / under, the inner ones first in brackets. */
const MADE = '清=氵|青 情=忄|青 晴=日|青 請=言|青 蜻=虫|青 精=米|青 倩=亻|青 睛=目|青 注=氵|主 住=亻|主 柱=木|主 註=言|主 蛀=虫|主 池=氵|也 他=亻|也 她=女|也 地=土|也 泡=氵|包 抱=扌|包 炮=火|包 砲=石|包 咆=口|包 訪=言|方 仿=亻|方 坊=土|方 妨=女|方 江=氵|工 紅=糸|工 扛=扌|工 虹=虫|工 '
  + '拍=扌|白 泊=氵|白 怕=忄|白 伯=亻|白 柏=木|白 珀=王|白 粕=米|白 桐=木|同 銅=金|同 洞=氵|同 時=日|寺 持=扌|寺 詩=言|寺 侍=亻|寺 洛=氵|各 格=木|各 絡=糸|各 烙=火|各 珞=王|各 略=田|各 海=氵|每 梅=木|每 悔=忄|每 侮=亻|每 誨=言|每 河=氵|可 何=亻|可 呵=口|可 柯=木|可 村=木|寸 付=亻|寸 討=言|寸 吋=口|寸 '
  + '好=女|子 仔=亻|子 估=亻|古 姑=女|古 枯=木|古 沽=氵|古 咕=口|古 詁=言|古 明=日|月 把=扌|巴 吧=口|巴 杷=木|巴 伶=亻|令 鈴=金|令 玲=王|令 借=亻|昔 惜=忄|昔 錯=金|昔 措=扌|昔 伙=亻|火 林=木|木 休=亻|木 沐=氵|木 吐=口|土 杜=木|土 們=亻|門 捫=扌|門 媽=女|馬 嗎=口|馬 碼=石|馬 瑪=王|馬 螞=虫|馬 課=言|果 棵=木|果 '
  + '如=女|口 信=亻|言 你=亻|尔 相=木|目 汩=氵|日 沙=氵|小 仙=亻|山 仲=亻|中 沖=氵|中 伏=亻|大 吟=口|今 位=亻|立 拉=扌|立 泣=氵|立 性=忄|生 姓=女|生 加=力|口 汕=氵|山 紋=糸|文 蚊=虫|文 汶=氵|文 仕=亻|士 汐=氵|夕 灶=火|土 杠=木|工 坡=土|白 畔=田|十 '
  + '字=宀/子 安=宀/女 守=宀/寸 客=宀/各 寄=宀/(大/可) 奇=大/可 宗=宀/木 灾=宀/火 芳=艹/方 苞=艹/包 菁=艹/青 苦=艹/古 草=艹/早 花=艹/(亻|匕) 荷=艹/(亻|可) 菓=艹/果 芭=艹/巴 苓=艹/令 等=竹/寺 笆=竹/巴 笠=竹/立 雷=雫/田 雪=雫/彐 零=雫/令 霜=雫/(木|目) '
  + '思=田/心 念=今/心 想=(木|目)/心 忠=中/心 志=士/心 恣=各/心 森=木/(木|木) 杏=木/口 呆=口/木 李=木/子 查=木/早 名=夕/口 男=田/力 吉=士/口 哥=可/可 品=口/(口|口) 晶=日/(日|日) 炎=火/火 昌=日/日 音=立/日 尖=小/大 岩=山/石 旦=日/一 星=日/生 召=力/口 昭=日|(力/口) 照=(日|(力/口))/火 '
  + '嵐=山/雨 岑=山/今 尘=小/土 忐=上/心 忑=下/心 晃=日/光 早=日/十 章=立/早 皇=白/王 泉=白/水 旱=日/工 筋=竹/(月|力) 肋=月|力 胖=月|米 朋=月|月 炳=火|面 湎=氵|面 現=王|見 硯=石|見 覓=艹/見 吾=工/口 語=言|(工/口) 悟=忄|(工/口) 梧=木|(工/口) 汪=氵|王 旺=日|王 枉=木|王 往=亻|主 仁=亻|二 什=亻|十 汁=氵|十 針=金|十 叶=口|十 計=言|十';

const place = (c: string) => {const n = c.charCodeAt(0); return (n > 90 ? n - 87 : n - 48) / 20;};
const written = (text: string): Stroke[] => text.split(' ').map((s) => Array.from({length: s.length / 2}, (_, i) => [place(s[i * 2]), place(s[i * 2 + 1])]));
type Box = [x: number, y: number, w: number, h: number];
const into = (list: Stroke[], [x, y, w, h]: Box): Stroke[] => list.map((s) => s.map(([a, b]) => [x + a * w, y + b * h]));
const SLIM = '氵亻扌忄', LOW = '宀艹竹', recipes = new Map(MADE.split(' ').map((r) => {const at = r.indexOf('='); return [r.slice(0, at), r.slice(at + 1)] as const;}));
/** Cuts a recipe at the sign that stands outside all brackets. */
function halves(recipe: string): [string, string, string] | null {
  let deep = 0; for (let i = 0; i < recipe.length; i++) {const c = recipe[i]; if (c === '(') deep++; else if (c === ')') deep--; else if (!deep && (c === '|' || c === '/')) return [recipe.slice(0, i), c, recipe.slice(i + 1)];}
  return null;
}
const bare = (r: string) => r[0] === '(' ? r.slice(1, -1) : r;
function build(recipe: string, left = false): Stroke[] {
  const cut = halves(recipe); if (!cut) {const text = (left ? LEFT[recipe] : undefined) ?? WHOLE[recipe] ?? LEFT[recipe]; if (text) return written(text); const other = recipes.get(recipe); if (other) return build(other); throw new Error(`No strokes for ${recipe}`);}
  const [a, sign, b] = [bare(cut[0]), cut[1], bare(cut[2])];
  if (sign === '|') {const w = SLIM.includes(a) ? 0.32 : a === b ? 0.48 : 0.4, gap = SLIM.includes(a) ? 0.02 : 0.07; return [...into(build(a, true), [0, 0, w, 1]), ...into(build(b), [w + gap, 0, 1 - w - gap, 1])];}
  const h = LOW.includes(a) ? 0.32 : a === '雫' ? 0.44 : a === '大' || a === '木' || a === '小' || a === '山' || a === '上' || a === '下' ? 0.46 : b === '心' || b === '火' || b === '口' ? 0.58 : 0.48, wide = b === '口' ? 0.72 : 1;
  return [...into(build(a), [0, 1 - h, 1, h]), ...into(build(b), [(1 - wide) / 2, 0, wide, 1 - h - 0.05])];
}
/** Every character that can be written, simple ones first. */
export const CHARACTERS: readonly string[] = [...Object.keys(WHOLE).filter((c) => !'尔匕匀宀艹竹雫彐'.includes(c)), ...[...recipes.keys()].filter((c) => !(c in WHOLE))];
const kept = new Map<string, Stroke[]>();
/** The strokes of a character, on a field from 0 to 1. */
export function strokesOf(c: string): Stroke[] {let s = kept.get(c); if (!s) {s = build(recipes.get(c) && !(c in WHOLE) ? recipes.get(c)! : c); kept.set(c, s);} return s;}

/** What cuts characters: this case, or for words that are not in it, the type of the machine it is shown on (brush.ts). */
export interface Cutter {
  print: typeof print;
  /** The character on a coarse field, `wide` by `tall`, the lowest row first: 1 where one of its strokes goes. */
  stands(c: string, wide: number, tall: number): Uint8Array;
}
export const CASE: Cutter = {print, stands: (c, wide, tall) => {
  const out = new Uint8Array(wide * tall), steps = 60;
  for (const s of strokesOf(c)) for (let k = 0; k + 1 < s.length; k++) {const [a, b] = [s[k], s[k + 1]]; for (let j = 0; j <= steps; j++) out[Math.round((a[1] + (b[1] - a[1]) * j / steps) * (tall - 1)) * wide + Math.round((a[0] + (b[0] - a[0]) * j / steps) * (wide - 1))] = 1;}
  return out;
}};

/**
 * Prints a character as cut type looks: thin across with a point at the end, thick down, sweeping strokes that swell or run
 * out. Adds how much ink lies on each of `n` by `n` places (0 to 1) through `put`; the first row is the top one.
 */
export function print(c: string, n: number, put: (x: number, y: number, ink: number) => void, bold = 1, margin = 0.06): void {
  const list = strokesOf(c), ink = new Float32Array(n * n), crowd = Math.min(1, 1.18 - list.length * 0.024) * bold, thick = 0.052 * crowd, thin = 0.026 * Math.sqrt(bold), size = n * (1 - margin * 2);
  const bar = ([x0, y0]: number[], [x1, y1]: number[], r0: number, r1: number) => {
    const [a, b, d, e] = [x0, y0, x1, y1].map((v, i) => n * margin + (i % 2 ? 1 - v : v) * size - 0.5), p = r0 * size, q = r1 * size, r = Math.max(p, q) + 1, dx = d - a, dy = e - b, l = dx * dx + dy * dy || 1e-6;
    for (let y = Math.max(0, Math.floor(Math.min(b, e) - r)); y <= Math.min(n - 1, Math.ceil(Math.max(b, e) + r)); y++) for (let x = Math.max(0, Math.floor(Math.min(a, d) - r)); x <= Math.min(n - 1, Math.ceil(Math.max(a, d) + r)); x++) {
      const t = Math.min(1, Math.max(0, ((x - a) * dx + (y - b) * dy) / l)), v = p + (q - p) * t + 0.5 - Math.hypot(x - a - dx * t, y - b - dy * t); if (v > 0) {const o = y * n + x; ink[o] = Math.max(ink[o], Math.min(1, v));}
    }
  };
  for (const s of list) for (let i = 0; i + 1 < s.length; i++) {
    const [a, b] = [s[i], s[i + 1]], dx = b[0] - a[0], dy = b[1] - a[1], last = i + 2 === s.length, short = Math.hypot(dx, dy) < 0.24;
    if (Math.abs(dy) < Math.abs(dx) * 0.09) {bar(a, b, thin, thin); if (s.length === 2 || i + 2 < s.length) bar([b[0] - 0.055, b[1] + 0.012], [b[0] - 0.015, b[1] + 0.004], thin * 0.6, thick * 0.92);}
    else if (Math.abs(dx) < Math.abs(dy) * 0.12) bar(a, b, thick, thick * 0.94);
    else if (dy > 0) bar(a, b, thick, thin * 0.35); // A flick
    else if (dx < 0) bar(a, b, last && s.length > 2 ? thick * 0.92 : thick, last ? thin * 0.4 : thick * 0.92);
    else bar(a, b, short ? thin * 0.5 : thin, short ? thick * 1.2 : thick * 1.3);
  }
  for (let i = 0; i < n * n; i++) if (ink[i]) put(i % n, Math.floor(i / n), ink[i]);
}
