import assert from 'node:assert/strict';
import {readFileSync, statSync} from 'node:fs';
import test from 'node:test';
import type * as THREE from 'three';
import {CASE, type Cutter} from '../src/machine/glyphs';
import {createJianzi} from '../src/machine/models/jianzi';
import {JIANZI, PLACES, onPlaten, seek, written} from '../src/machine/plans/jianzi';
import type {Tray} from '../src/machine/type';
import {TRAY} from '../src/machine/type/tray';

const {rows, cols} = JIANZI.type;
/** The full tray without its typeface: every character is a small square. */
const plain: Tray = {characters: [...TRAY.join('')], sheet: (all, cell, across) => {const w = cell * across, out = new Float32Array(w * cell * Math.ceil(all.length / across)); all.forEach((_, i) => {for (let y = cell / 4; y < cell / 2; y++) out.fill(1, (Math.floor(i / across) * cell + y) * w + i % across * cell + cell / 4, (Math.floor(i / across) * cell + y) * w + i % across * cell + cell / 2);}); return out;}};
/** Most of these characters are not among those drawn by hand; how they stand up does not matter here. */
const any: Cutter = {print: CASE.print, stands: (_, wide, tall) => new Uint8Array(wide * tall).fill(1)};

test('no two pieces in the tray are alike, and the four of its name are where they are drawn', () => {
  assert.equal(TRAY.length, rows); for (const r of TRAY) assert.equal([...r].length, cols); const all = [...TRAY.join('')]; assert.equal(new Set(all).size, rows * cols); assert.ok(all.every((c) => /^\p{Script=Han}$/u.test(c)));
  assert.deepEqual(seek(JIANZI.words, all), PLACES); for (const c of '你收字我他她是的早點回家等信生日快樂好久不見想晚安謝對起愛') assert.ok(all.includes(c), c);
  const face = new URL('../src/machine/type/serif.woff2', import.meta.url); assert.equal(readFileSync(face).subarray(0, 4).toString(), 'wOF2'); assert.ok(statSync(face).size < 600_000); assert.ok(readFileSync(new URL('./OFL.txt', face), 'utf8').includes('SIL Open Font License'));
});
test('with the full tray it writes from one character to a whole line, each from its own place, and none is left behind the bar', () => {
  for (const words of ['想', '天天開心', '早點回家吧', '今天早點回家吃飯', '一二三四五六七八九十百千']) {
    const all = [...words], m = createJianzi(words, any, plain), p = (m.root.getObjectByName('Letter_Words') as THREE.Mesh).geometry.attributes.position, seen = () => all.filter((_, i) => p.getY(i * 4 + 2) - p.getY(i * 4) > 0.5).length;
    assert.equal(m.finds!.map((f) => f.word).join(''), words); for (const f of m.finds!) {assert.equal(f.cut, false); assert.equal(TRAY[f.row][f.col], f.word);}
    all.forEach((_, i) => {m.pose(0, 0, {type: (i + 0.5) / all.length}); assert.equal(seen(), i); m.pose(0, 0, {type: (i + 0.7) / all.length}); assert.equal(seen(), i + 1);});
    m.pose(0, 0, {type: 1}); assert.equal(seen(), all.length); const bar = onPlaten(JIANZI.carriage.bail.at).at[1], behind = all.map((_, i) => [p.getY(i * 4), p.getY(i * 4 + 2)]).filter(([low, high]) => low < bar + 0.7 && high > bar - 0.7); assert.deepEqual(behind, [], `${words}: ${behind.length} behind the bar`); m.dispose();
  }
  const m = createJianzi('你龘龘', any, plain); assert.deepEqual(m.finds!.map((f) => f.cut), [false, true, true]); assert.deepEqual([m.finds![1].row, m.finds![1].col], PLACES[0]); m.dispose(); assert.throws(() => createJianzi('三個字'), /four/);
});
test('up to four characters stand up, in the middle of the tray, and more do not', () => {
  const across = (words: string) => {const mask = written(words), at: number[] = []; mask.forEach((v, i) => {if (v) at.push(i % cols);}); return at;}; for (const words of ['春', '春花', '春花水', '春花水月']) {const at = across(words), n = [...words].length, mid = (Math.min(...at) + Math.max(...at)) / 2; assert.ok(at.length > 40 && Math.abs(mid - (cols - 1) / 2) < 2.5, `${words} stands about ${mid}`); assert.ok(Math.max(...at) - Math.min(...at) < n * cols / 4);}
  assert.equal(across('春花水月春').length, 0);
});
