import assert from "node:assert/strict";
import { test } from "node:test";
import { loadLookupDiagram } from "../src/data/lookupDiagrams.js";

test("卸：九笔分为三个字根，末笔识别码不产生第四幅图", async () => {
  const { strokes, groups } = await loadLookupDiagram("卸", "wubi86");
  assert.equal(strokes.length, 9);
  assert.deepEqual(groups, [[0, 1, 2], [3, 4, 5, 6], [7, 8]]);
});

test("载：戈的笔画不连续，车的笔画不属于戈", async () => {
  const { groups } = await loadLookupDiagram("载", "wubi86");
  assert.deepEqual(groups, [[0, 1], [2, 7, 8, 9], [3, 4, 5, 6]]);
});

test("林：三个方案均保留左右两个木，识别码不产生第三幅图", async () => {
  for (const scheme of ["wubi86", "wubi98", "wubi06"]) {
    const diagram = await loadLookupDiagram("林", scheme);
    assert.deepEqual(diagram.groups, [[0, 1, 2, 3], [4, 5, 6, 7]]);
  }
});

test("98 版卸按 TGHB 分四组，载的 D 不另画一步", async () => {
  assert.deepEqual((await loadLookupDiagram("卸", "wubi98")).groups, [[0, 1], [2], [3, 4, 5, 6], [7, 8]]);
  assert.deepEqual((await loadLookupDiagram("载", "wubi98")).groups, [[0, 1], [2, 7, 8, 9], [3, 4, 5, 6]]);
});

test("新世纪版载按 FLXY 分四组，点是真实字根而非识别码", async () => {
  const { groups } = await loadLookupDiagram("载", "wubi06");
  assert.deepEqual(groups, [[0, 1, 2], [3, 4, 5, 6], [7, 8], [9]]);
});

test("未收录字不显示拆字图", async () => {
  for (const scheme of ["wubi98", "wubi06"]) {
    assert.equal(await loadLookupDiagram("𠀀", scheme), null);
  }
  assert.equal(await loadLookupDiagram("𠀀", "wubi86"), null);
});
