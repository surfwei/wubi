/**
 * 按需读取单字的笔画路径和字根笔画索引；不同方案的字根边界不能混用。
 * @param {string} char 查询结果中的单个汉字。
 * @param {string} scheme 当前五笔方案。
 * @returns {Promise<{strokes: string[], groups: number[][]} | null>} 无笔画分组时返回 null。
 */
export async function loadLookupDiagram(char, scheme) {
  /** 分片按码点低八位组织，模块加载器复用同一片的请求与解析结果。 */
  const shard = (char.codePointAt(0) % 256).toString(16).padStart(2, "0");
  /** 仅载入本次查询命中的本地分片。 */
  const { default: entries } = await import(`./generated/lookup-diagrams/${shard}.json`, { with: { type: "json" } });
  /** 同一份笔画路径供该字的各拆分步骤复用。 */
  const entry = entries[char];
  return entry && Object.hasOwn(entry[1], scheme)
    ? { strokes: entry[0], groups: entry[1][scheme] }
    : null;
}
