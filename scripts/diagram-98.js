import { readFileSync } from "node:fs";

const read = path => readFileSync(new URL(path, import.meta.url), "utf8");

// 按仓库的两套字根字体逐形核对，不使用 roots-map 的近似汉字、键位或编码相等作依据。
// 每项为「98 字形/实际笔数:86 字形变体」，十六进制数分别相对 U+F0000 / U+E000。
// 例如 86 的艹 060 在 98 是 116，虽然键从 A 变到了 U，三笔仍然是同一个部件。
// 笔数还排除了源表中混入其他笔画的组（例如「舌」的“古”组实际只有三笔）。
const SAME_SHAPES = `
01e/1:005 07d/4:00a,00b 0b6/1:001 0b7/4:002 0b8/4:003
019/8:01f 01b/2:021,023 01c/5:022 0ad/2:016 0ae/3:017 0af/3:018 0b0/3:019 0b1/2:01a 0b2/8:01b 0b3/3:01c
00d/5:037 07c/2:039 09c/3:02e 09d/3:02f 09e/7:030 09f/5:031 0a0/5:032 0a1/2:033 0a2/2:03d 0a3/4:035
105/4:043 106/2:044,049 107/6:045 108/6:046 109/4:047
001/2:05b 002/2:05c 003/2:05d 004/2:05e 07a/4:05f 086/3:053 087/4:054 089/3:056 08a/4:057 08b/2:058 08c/2:059 116/3:060,063
023/6:06e 024/3:073 025/2:074 07e/4:075 0ba/1:06b 0bb/1:06c 0bc/5:06d 0bd/3:06f 0be/4:070 0bf/2:071
02d/2:081 02e/2:082 02f/2:083,08e 030/4:087 031/4:088 0c9/2:084 0ca/4:085,086 0cb/4:085,086 0cc/6:08b 0cd/6:08c
038/3:099 0ce/3:09a 0cf/3:09b
039/5:0ad 03a/6:0ae 0d0/5:0a4 0d2/3:0a6 0d4/5:0a8 0d5/5:0a9 0d6/4:0aa
03c/2:0bf,0c3 03d/2:0c0 03e/5:0c1 03f/2:0c2 0d8/3:0ba 0d9/5:0bb 0da/4:0bc 0db/7:0bd 0dc/2:0be
07f/2:0d4 10b/1:0ce,0d7,0d8 10c/5:0cf 10d/6:0d0 10e/3:0d1 10f/4:0d2 110/3:0d3
064/2:0e0 080/4:0e8 0fc/2:0e7 0fd/5:0e1 0fe/4:0e2 0ff/3:0e3 100/4:0e4 104/2:0e9,0ed,0ee
010/4:0fd 012/5:0ff 013/6:100 014/4:101 015/4:102 016/3:103 0a5/3:0f5 0a6/4:0f6 0a7/4:0f7,0fe 0a8/5:0f8 0aa/6:0fa 0ab/2:0fb
06f/6:114 070/2:115 124/2:10f 125/2:110 126/2:111,118 127/5:112 128/2:113
05a/2:129,135 05b/2:12a 05c/2:12b 05d/4:12c 061/2:130 062/7:131 0f4/8:121 0f5/5:122 0f6/8:121 0f7/2:124 0f8/2:125 0f9/3:126 0fa/2:127 13e/2:125,132
077/6:148 078/5:149 083/1:13e,13f 133/7:140 135/2:142 136/2:143 137/4:144 138/4:145 13c/1:147
066/2:156 068/2:157 069/3:158 06a/5:159 111/2:15a 112/2:15b 113/5:15c 114/7:15d 115/3:15e 118/4:160 119/3:161 11b/5:163 13f/3:166
027/3:17a 029/3:17c 02a/4:17d 02b/5:17e 0c1/3:172 0c2/4:173 0c3/5:174,17b 0c5/3:175,176 0c6/3:177
056/4:18e 057/4:18f 0e8/4:189 0e9/4:18a 0ea/6:18b 0eb/3:18c
0ed/3:19c 0ee/3:19d 0ef/2:19e 0f0/3:19f 0f1/2:1a0
041/3:1b9 042/3:1ba 043/2:1bb 044/2:1bc 045/4:1bd 048/1:1c0 04d/1:1c5 050/1:1c8 053/1:1cb 054/1:1cc 081/1:1ce,1d4 082/1:1cf 084/1:1d0 0dd/1:1ae 0df/3:1b0 0e0/3:1b1 0e1/3:1b2 0e2/4:1b3 0e3/3:1b4 0e4/4:1b5 0e5/6:1b6 0e6/1:1b7,1d7 103/1:1d1 13a/1:1d3 13b/1:1d2
007/2:1ed 008/2:1ee 079/2:1ef 08d/3:1e1 08e/3:1e2 08f/2:1e3 090/6:1e4 091/2:1e5 092/2:1e6 093/3:1e7 094/2:1e8 095/2:1e9 096/2:106,1ea
06c/3:201 06d/3:202 11e/3:1fb 11f/3:1fc 120/2:1fd 121/2:1fe 122/3:1ff
009/2:212 07b/2:213 098/2:20e 099/2:20f 09a/4:210
072/2:229 073/2:22a 074/2:22b 129/3:220 12a/3:221 12c/3:223 12e/2:225
`;

// 必须命中两边的完整字形子序列。斜杠左为 PUA 偏移、右为源组笔数或目标组笔数。
// 每条规则把涉及的笔画按原字笔顺重新分配；交错的根在冒号后标出局部笔画序号。
// 同一部件被四码取舍截断时不会命中，例如「险」98 只取阝、人、一、末横，不能画成完整拆分。
const REGROUP = `
0ea/3 > 07f/2 0b6/1                         卸：𠂉、一（止与卩仍各自独立）
0ea/3 06b/1 > 10b/1 01f/3                   牛：丿、二穿丨
0ea/3 10f/2 > 10b/1 0b9/4                   失：丿、夫
0ea/3 184/3 > 10b/1 0b5/5                   朱：丿、未
0ea/3 0ba/3 > 07f/2 0b1/2 094/2             缶：𠂉、十、凵
0ea/3 1d3/1 > 102/4                          气
1ff/3 109/3 > 123/6                          艮（退、根）
1ff/3 218/2 > 06e/5                          即的左部
016/2 06b/1 > 01f/3                          聿的末三笔
077/3 20e/2 > 097/5                          皮
055/3 02e/3 > 00e/6                          其的上部
055/3 016/2 > 0b4/5                          甘
15b/2 03a/4 > 11c/6                          羊
15b/2 03b/4 > 11d/6                          差的上部
193/4 001/1 > 0ec/5                          业
076/4 059/2 > 0c0/6                          虍
016/2 184/3 > 0b5/5                          未
016/2 10f/2 > 0b9/4                          夫
0ec/4 001/1 > 101/5                          丘
05e/2 06b/1 > 085/3                          舛右
107/4 108/3 > 0a9/7                          豸
0d7/1 0eb/3 > 09b/4                          牜
0d8/1 016/2 1d2/1 > 0ac/4                    毛
124/2 147/1 1cc/1 > 060/4                    鸟的前四笔
22d/2 001/1 167/2 > 12d/5                    母
230/2 01a/2 > 12f/4                          贯的上部
1bb/2 06b/1 1bb/2 > 0e7/5                    官的下部
0d8/1 185/5 > 0c8/6                          聚的下部
216/3 > 00a/2 0b6/1                          马：前两笔、横
216/3 > 00a/2 01e/1                          马作左旁时末笔是提
00c/5 > 0b6/1 087/4                          戋：一、戈
061/3 > 001/2 13c/1                          弋：前两笔、点
0d5/5 > 0b6/1 109/4                          余的下部
105/7 > 0b6/1 013/6                          豕
22e/2 105/7 > 130/3 013/6                    彖：上部最后一横在98归入上根
22e/2 001/1 > 130/3                          互的后三笔
181/4 > 027/3 0b6/1                          兴的上部
180/4 > 0c6/3 0b6/1                          光的上部
1f0/2 > 0e6/1 0bb/1                          予的后两笔
017/3 > 0ba/1 0b6/1 0b6/1                    丑的后三笔
22f/2 > 052/1 10b/1                          曳的末两笔
144/4 > 136/2 104/2                          脑右上：亠、乂
15e/3 02f/3 > 112/2 0b9/4                    卷的上部
15e/3 039/2 > 112/2 020/3                    判的左部
15e/3 01a/2 > 112/2 01f/3                    半
15e/3 06b/1 > 112/2 0b1/2                    平的后四笔
15e/3 06c/1 > 112/2 01b/2                    乎的后四笔
15e/3 016/2 > 112/2 09c/3                    兰
016/2 06c/1 > 0b6/1 106/2                    亍
034/2 1ce/1 > 0b6/1 061/2                    万
1fd/2 016/2 > 081/1 020/3                    那的左部
001/1 182/3 > 0a2/2 0bf/2                    不：丆、卜
016/2 0ba/3 > 01f/3 094/2                    击
18b/6 > 112/2 105/4                          来的后六笔
02e/3 184/3 > 0ad/2 105/4                    耒
110/2 1bb/2 1bb/2 > 10b/1 0e7/5              追的内侧
17d/4 127/2 > 0fa/2:03 02a/4:1245            兆：儿、左右四点
001/1 09b/3 184/3 > 105/4:0456 0cf/3:123     束：木、口（相交）
001/1 0be/2 184/3 > 105/4:0345 0dc/2:12      刺的左部
001/1 0c2/2 184/3 > 105/4:0345 03f/2:12      枣的上部
001/1 0ad/5 184/3 > 105/4:0678 039/5:12345   柬
02e/3 081/2 02e/3 > 0ba/1 09c/3 0ba/1 09c/3 非
`;

function ruleIndex() {
  const rules = new Map();
  function specs(text, base) {
    return text.split(" ").map(token => {
      const [id, count, selection] = token.split(/[/:]/);
      return { glyph: String.fromCodePoint(base + Number.parseInt(id, 16)), count: Number(count), pick: selection && Array.from(selection, Number) };
    });
  }
  function add(source, target) {
    const from = specs(source, 0xE000);
    const to = specs(target, 0xF0000);
    const key = from[0].glyph + to[0].glyph;
    if (!rules.has(key)) rules.set(key, []);
    rules.get(key).push({ from, to });
  }
  for (const token of SAME_SHAPES.trim().split(/\s+/)) {
    const [target, sources] = token.split(":");
    const count = target.split("/")[1];
    for (const source of sources.split(",")) add(`${source}/${count}`, target);
  }
  for (const line of REGROUP.trim().split("\n")) {
    const [source, target] = line.match(/^[0-9a-f/: >]+/)[0].trim().split(" > ");
    add(source, target);
  }
  return rules;
}

export function makeGroups98() {
  const rules = ruleIndex();
  const lookup = JSON.parse(read("../src/data/generated/wubi98/chars.json"));
  const pairs = new Map();
  // 只索引 86 源明确标注 segments 的普通字；不把成字字根取码解释成物理拆分。
  for (const line of read("./sources/data-wubi-v86.tsv").split("\n")) {
    const [char, , , , keyUnit, strokeUnit, charUnit, units, flag, segments] = line.split("\t");
    if (!segments || keyUnit !== "0" || strokeUnit !== "0" || charUnit !== "0") continue;
    const source = units.match(/[\uE000-\uF8FF]/g);
    if (!source) continue;
    if (flag) source.pop();
    pairs.set(char, { source });
  }
  // chars.json 优先使用词典全码，并可能截短源表的 PUA。因此必须与 98 原始序列、编码同时对齐。
  const rows = /^([\u4E00-\u9FFF])\t〔※((?:[\u{F0000}-\u{FFFFD}]※)+)※?☯※([a-y]{1,4})※/gmu;
  for (const [, char, glyphs, code] of read("./sources/data-wubi-v98.tsv").matchAll(rows)) {
    const pair = pairs.get(char);
    const entry = lookup[char];
    if (!pair || entry?.code !== code) continue;
    const target = glyphs.match(/[\u{F0000}-\u{FFFFD}]/gu);
    if (target.length !== code.length || entry.radicals.length !== code.length ||
        !target.every((glyph, i) => glyph === entry.radicals[i][0])) continue;
    if (entry.idcode) target.pop();
    pair.target = target;
  }

  return (char, groups86) => {
    const pair = pairs.get(char);
    if (!pair?.target || pair.source.length !== groups86.length) return null;
    const { source, target } = pair;
    const result = [];
    let i = 0;
    let j = 0;
    while (i < source.length && j < target.length) {
      const rule = rules.get(source[i] + target[j])?.find(({ from, to }) =>
        from.every(({ glyph, count }, k) => source[i + k] === glyph && groups86[i + k].length === count) &&
        to.every(({ glyph }, k) => target[j + k] === glyph));
      if (!rule) return null;
      if (rule.from.length === 1 && rule.to.length === 1) {
        result.push(groups86[i]);
      } else {
        const strokes = groups86.slice(i, i + rule.from.length).flat().sort((a, b) => a - b);
        let start = 0;
        for (const { count, pick } of rule.to) {
          result.push(pick ? pick.map(k => strokes[k]) : strokes.slice(start, start + count));
          start += count;
        }
      }
      i += rule.from.length;
      j += rule.to.length;
    }
    return i === source.length && j === target.length ? result : null;
  };
}
