import { readFileSync } from "node:fs";
import { readChars06 } from "./wubi06.js";

// Reviewed against the two raw PUA decompositions, the root font and the local stroke order.
// Only the named characters are annotated. Replace the specified 86 roots with the 06 roots,
// dividing their combined strokes (in writing order) into the indicated lengths. Unrelated
// strokes, including strokes interleaved with the component, never enter that pool.
const changes = [
  // 京头 → 亠、口；六头 → 亠、八；旁头 → 亠、丷。
  ["高亭景郭亮享凉敦京亨惊哀", "\uE149", "\uE143\uE09B", [2, 3]],
  ["较校冥交效衮", "\uE160", "\uE143\uE118", [2, 2]],
  ["旁", "\uE168", "\uE143\uE15B", [2, 2]],
  ["脑恼", "\uE144", "\uE143\uE0ED", [2, 2]],
  // 犬、尤头、弋、戋：末点独立成根，不是识别码。
  ["然哭臭伏莽厌状突", "\uE035", "\uE02F\uE147", [3, 1]],
  ["拔龙扰尨尤忧优", "\uE03C", "\uE039\uE147", [2, 1]],
  ["贷代式试贰", "\uE061", "\uE05B\uE147", [2, 1]],
  ["贱钱线", "\uE00C", "\uE016\uE22F\uE147", [2, 2, 1]],
  ["武", "\uE001\uE061", "\uE016\uE1CA\uE147", [2, 1, 1]],
  ["戊", "\uE1CA\uE147\uE0CE", "\uE22F\uE147", [2, 1]],
  // 载、栽：86 的十和戈合取六笔，前三笔为土，斜钩和撇为 X，末点为 Y。
  ["载栽", "\uE01A\uE054", "\uE017\uE22F\uE147", [3, 2, 1]],
  // 马旁末提／横分别成根；用末竖、豕首横也从原根中分出。
  ["驯驶驰驭驻驮", "\uE216", "\uE214\uE005", [2, 1]],
  ["码吗妈驾冯闯", "\uE216", "\uE214\uE001", [2, 1]],
  ["通痛涌勇甬", "\uE0FF", "\uE0FE\uE06B", [4, 1]],
  ["甪角拥触确", "\uE0F8", "\uE0F7\uE06B", [4, 1]],
  ["彖逐缘家", "\uE105", "\uE001\uE100", [1, 6]],
  ["蒙", "\uE001\uE105", "\uE016\uE100", [2, 6]],
  // 早 → 日、十；辛 → 立、十；革下 → 口、十；余下 → 一、木形。
  ["障覃草朝章谭", "\uE08B", "\uE086\uE01A", [4, 2]],
  ["辜辞锌辟宰", "\uE15D", "\uE15C\uE01A", [5, 2]],
  ["勒革", "\uE022", "\uE09B\uE01A", [3, 2]],
  ["叙徐除余途", "\uE0D5", "\uE001\uE047", [1, 4]],
  ["套髟肆", "\uE030", "\uE037\uE20F", [5, 2]],
  // 青头类的二横贯竖（或撇）与丷头重新划界。
  ["聿泽律择奉津建肆举", "\uE016\uE06B", "\uE006", [3]],
  ["鲜样善羊详洋", "\uE15B\uE03A", "\uE15E\uE006", [3, 3]],
  ["翔差着", "\uE15B\uE03B", "\uE15E\uE007", [3, 3]],
  ["羌", "\uE15B\uE03B\uE1D2", "\uE15E\uE016\uE12B", [3, 2, 2]],
  ["那哪娜", "\uE1FD\uE016", "\uE1D4\uE007", [1, 3]],
  ["半衅伴", "\uE15E\uE01A", "\uE15B\uE006", [2, 3]],
  ["叛判", "\uE15E\uE039", "\uE15B\uE007", [2, 3]],
  ["苹评平伞", "\uE15E\uE06B", "\uE15B\uE01A", [2, 2]],
  ["呼乎", "\uE15E\uE06C", "\uE15B\uE023", [2, 2]],
  ["栏兰", "\uE15E\uE016", "\uE15B\uE02E", [2, 3]],
  ["夹", "\uE15E\uE10F", "\uE15B\uE02F", [2, 3]],
  ["牟牛犀件", "\uE0EA\uE06B", "\uE0D7\uE006", [1, 3]],
  ["击陆", "\uE016\uE0BA", "\uE006\uE1E8", [3, 2]],
  ["物牲特", "\uE0D7\uE0EB", "\uE211", [4]],
  // 小形、丁形、上、万等构件的笔画归属。
  ["坏还怀杯否环丕不", "\uE001\uE182", "\uE034\uE071", [2, 2]],
  ["应誉佥兴举", "\uE181", "\uE17A\uE001", [3, 1]],
  ["光晃", "\uE180", "\uE177\uE001", [3, 1]],
  ["叔卡让", "\uE06F", "\uE074\uE001", [2, 1]],
  ["亍衍", "\uE016\uE06C", "\uE001\uE044", [1, 2]],
  ["行", "\uE016\uE06C", "\uE001\uE049", [1, 2]],
  ["爰", "\uE016\uE0CE", "\uE001\uE039", [1, 2]],
  ["劢厉万励", "\uE034\uE1CE", "\uE001\uE130", [1, 2]],
  ["求球", "\uE023\uE183", "\uE001\uE174", [1, 5]],
  ["救", "\uE023\uE17D", "\uE001\uE174", [1, 5]],
  // 其余已核对的整根合并、拆分或异体。
  ["毒姆每", "\uE22D\uE001\uE167", "\uE224", [5]],
  ["貌豹", "\uE107\uE108", "\uE0F9", [7]],
  ["单弹", "\uE086\uE01A", "\uE0B0", [6]],
  ["鬯", "\uE0ED\uE192", "\uE190", [6]],
  ["聚", "\uE0D8\uE185", "\uE179", [6]],
  ["矛予序", "\uE1F0", "\uE1B7\uE06C", [1, 1]],
  ["纽丑", "\uE017", "\uE06B\uE016", [1, 2]],
  ["非", "\uE02E\uE081\uE02E", "\uE06B\uE02E\uE06B\uE02E", [1, 3, 1, 3]],
  ["垂", "\uE001\uE060\uE018", "\uE01A\uE05F\uE001", [2, 4, 1]],
  ["卣", "\uE0A6", "\uE0BE\uE001", [2, 1]],
  ["凹", "\uE0C6", "\uE06B\uE1C6", [1, 1]],
  ["为", "\uE0FB", "\uE0CE\uE1D4", [1, 1]],
  ["乐", "\uE134", "\uE0D8\uE1D1", [1, 1]],
  ["毋惯", "\uE22D", "\uE22E", [2]],
  ["括", "\uE0D8", "\uE0D7", [1]],
  ["敢", "\uE1B7", "\uE1D7", [1]],
  ["麥", "\uE0D3", "\uE126", [3]],
  ["鑫", "\uE121\uE121\uE121", "\uE121\uE123\uE121", [8, 8, 8]],
  ["鬥", "\uE06B\uE002\uE002\uE06B", "\uE06B\uE002\uE002\uE06C", [1, 4, 4, 1]],
];

/** 匹配实际字根，不按键名或个数猜；相同字根按原有先后各消耗一次。 */
function reorder(from, to, groups) {
  if (from === to) return groups;
  if (from.length !== to.length) return null;
  const result = [];
  let used = 0;
  for (const root of to) {
    let index = from.indexOf(root);
    while (index !== -1 && (used & (1 << index))) index = from.indexOf(root, index + 1);
    if (index === -1) return null;
    used |= 1 << index;
    result.push(groups[index]);
  }
  return result;
}

/** 仅在构建时加载；06 与 86 共用同一套 BMP 字根码点。 */
export function makeGroups06() {
  const byChar = new Map();
  for (const row of changes) {
    for (const char of row[0]) {
      if (!byChar.has(char)) byChar.set(char, []);
      byChar.get(char).push(row);
    }
  }
  const pairs = new Map();
  const entries = readChars06();
  const source = readFileSync(new URL("./sources/data-wubi-v86.tsv", import.meta.url), "utf8");
  for (const line of source.split(/\r?\n/)) {
    const [char, , , , , , , units, flag, segments] = line.split("\t");
    const entry = segments && entries.get(char);
    if (!entry || entry.radicals.length !== entry.code.length) continue;
    const raw86 = units.replace(/[^\uE000-\uF8FF]/g, "");
    const raw06 = entry.radicals.map(([root]) => root).join("");
    pairs.set(char, [flag ? raw86.slice(0, -1) : raw86, entry.idcode ? raw06.slice(0, -1) : raw06]);
  }

  return (char, groups86) => {
    const pair = pairs.get(char);
    if (!pair || pair[0].length !== groups86.length) return null;
    const [original, to] = pair;
    const rules = byChar.get(char);
    if (!rules) return reorder(original, to, groups86);
    let from = original;
    let groups = groups86;
    for (const [, oldRoots, newRoots, lengths] of rules) {
      const first = from.indexOf(oldRoots);
      if (first < 0) return null;
      const strokes = groups.slice(first, first + oldRoots.length).flat().sort((a, b) => a - b);
      let offset = 0;
      const parts = lengths.map((length) => {
        const part = strokes.slice(offset, offset + length);
        offset += length;
        return part;
      });
      if (offset !== strokes.length) return null;
      from = from.slice(0, first) + newRoots + from.slice(first + oldRoots.length);
      groups = [...groups.slice(0, first), ...parts, ...groups.slice(first + oldRoots.length)];
    }
    return reorder(from, to, groups);
  };
}
