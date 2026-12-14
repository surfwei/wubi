/**
 * 将 86 拆分表的笔画序号与 hanzi-writer-data 的原字笔画配对，不推断未标注的字根。
 * 用法：先运行 build-chars.js wubi86，再运行 node scripts/build-lookup-diagrams.js。
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { makeGroups06 } from "./diagram-06.js";
import { makeGroups98 } from "./diagram-98.js";

const sources = resolve(import.meta.dirname, "sources");
const generated = resolve(import.meta.dirname, "../src/data/generated");
const outDir = resolve(generated, "lookup-diagrams");
const geometryDir = dirname(fileURLToPath(import.meta.resolve("hanzi-writer-data/package.json")));
const notice = "2026-12-14: Extracted SVG stroke outlines from hanzi-writer-data 2.0.1 (Make Me a Hanzi / Arphic Technology), with separate Wubi 86, 98 and New Century stroke groups. Stroke data: Arphic Public License, see ARPHICPL.TXT.";

/** search-wubi 的 _to_int_array 会去掉 *；斜线分根，逗号拼接，范围两端均包含。 */
function parseGroups(segments, strokeCount) {
  const groups = [];
  const used = new Set();
  for (const segment of segments.replace(/^\*/, "").split("/")) {
    const group = [];
    for (const part of segment.split(",")) {
      const match = /^(\d+)(?:-(\d+))?$/.exec(part);
      if (!match) return null;
      const first = Number(match[1]);
      const last = Number(match[2] ?? match[1]);
      if (last < first || last >= strokeCount) return null;
      for (let i = first; i <= last; i++) {
        // 象、像等跨根共享笔画：整笔轮廓无法只高亮其中属于此根的一段。
        if (used.has(i)) return null;
        used.add(i);
        group.push(i);
      }
    }
    groups.push(group);
  }
  // 如「我」只有取码的部分笔画，不能作为整字完整拆分。
  return used.size === strokeCount ? groups : null;
}

const lookup = JSON.parse(readFileSync(resolve(generated, "wubi86/chars.json"), "utf8"));
const counts = new Map();
for (const line of readFileSync(resolve(sources, "data-chars.tsv"), "utf8").trimEnd().split(/\r?\n/).slice(1)) {
  const cols = line.split("\t");
  counts.set(cols[1], Number(cols[10]));
}

const groups98 = makeGroups98();
const groups06 = makeGroups06();
const shards = Array.from({ length: 256 }, () => ({ _notice: notice }));
const totals = { wubi98: 0, wubi06: 0 };
let total = 0;
const rows = readFileSync(resolve(sources, "data-wubi-v86.tsv"), "utf8").trimEnd().split(/\r?\n/);
for (const line of rows.slice(1)) {
  const [char, code, , , keyUnit, strokeUnit, charUnit, , flag, segments] = line.split("\t");
  if (!segments) continue;
  // 键名字根、笔画字根、成字字根各有专用取码规则，重复整字、笔画或补码不是多个字根。
  if (keyUnit === "1" || strokeUnit === "1" || charUnit === "1") continue;
  const entry = lookup[char];
  if (!entry || entry.code !== code || entry.radicals.length !== code.length) continue;
  const count = counts.get(char);
  if (!count) continue;
  const groups = parseGroups(segments, count);
  // 识别码不是字根；源表分组必须与站内实际展示的非识别码键位一一对应。
  if (!groups || groups.length !== code.length - Number(Boolean(flag))) continue;
  const glyph = resolve(geometryDir, `${char}.json`);
  if (!existsSync(glyph)) continue;
  const { strokes } = JSON.parse(readFileSync(glyph, "utf8"));
  if (strokes.length !== count || !strokes.every(path => typeof path === "string" && path.length)) continue;
  const schemes = { wubi86: groups };
  const mapped98 = groups98(char, groups);
  const mapped06 = groups06(char, groups);
  if (mapped98) {
    schemes.wubi98 = mapped98;
    totals.wubi98++;
  }
  if (mapped06) {
    schemes.wubi06 = mapped06;
    totals.wubi06++;
  }
  shards[char.codePointAt(0) % 256][char] = [strokes, schemes];
  total++;
}

mkdirSync(outDir, { recursive: true });
for (const [index, shard] of shards.entries()) {
  writeFileSync(resolve(outDir, `${index.toString(16).padStart(2, "0")}.json`), JSON.stringify(shard));
}
console.log(`整字拆分：86 版 ${total} 字，98 版 ${totals.wubi98} 字，新世纪版 ${totals.wubi06} 字，共 ${shards.length} 个分片`);
