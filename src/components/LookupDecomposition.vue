<script setup>
import { computed, onMounted, shallowRef, useId } from "vue";
import { loadLookupDiagram } from "@/data/lookupDiagrams.js";

/** 查询结果及其所属方案，与父级结果行共用生命周期。 */
const props = defineProps({
  char: { type: String, required: true },
  scheme: { type: String, required: true },
  entry: { type: Object, required: true },
});
/** 本行各步引用的整字轮廓 ID。 */
const glyphId = useId();
/** 按需载入的笔画与分组，不对静态路径做深层响应式转换。 */
const diagram = shallowRef(null);
/** 参与整字拆分的部件，不含末笔识别码。 */
const roots = computed(() =>
  props.entry.idcode ? props.entry.radicals.slice(0, -1) : props.entry.radicals,
);
/** 取码位与文字拆分能否逐项对应。 */
const hasKeys = computed(() => props.entry.radicals.length === props.entry.code.length);
/** 仅在图、部件和取码位对齐时才为每幅图标注键位。 */
const aligned = computed(() => hasKeys.value && diagram.value?.groups.length === roots.value.length);

// The result is keyed by scheme and character, so late loads belong only to their original row.
onMounted(async () => {
  try {
    diagram.value = await loadLookupDiagram(props.char, props.scheme);
  } catch {
    // The dictionary's text decomposition remains usable if the stroke data cannot be loaded.
  }
});

/**
 * 描述本步骤在整字中突出显示的笔画。
 * @param {number[]} group 从零开始的笔画编号。
 * @param {number} index 字根顺序。
 * @returns {string} 供读屏使用的拆分说明。
 */
function describe(group, index) {
  /** 当码表与分组对齐时补充可读的字根名称。 */
  const root = aligned.value ? `「${roots.value[index][0]}」` : "";
  return `${props.char}的第 ${index + 1} 个字根${root}：第 ${group.map((stroke) => stroke + 1).join("、")} 笔`;
}
</script>

<template>
  <ol v-if="diagram" class="diagram-sequence" role="list" aria-label="字根拆分顺序">
    <li v-for="(group, index) in diagram.groups" :key="index">
      <svg viewBox="0 0 1024 1024" role="img" :aria-label="describe(group, index)">
        <defs v-if="index === 0">
          <g :id="glyphId">
            <path v-for="(path, stroke) in diagram.strokes" :key="stroke" :d="path" />
          </g>
        </defs>
        <g transform="translate(0,900) scale(1,-1)">
          <use :href="`#${glyphId}`" class="diagram-context" />
          <path v-for="stroke in group" :key="stroke" :d="diagram.strokes[stroke]" fill="currentColor" />
        </g>
      </svg>
      <kbd v-if="aligned">{{ roots[index][1].toUpperCase() }}</kbd>
    </li>
  </ol>
  <div v-else-if="roots.length" class="text-decomposition">
    <span class="muted">文字拆分：</span>
    <ol role="list" aria-label="码表取码顺序">
      <li v-for="([root, key], index) in roots" :key="index">
        {{ root }} <kbd v-if="hasKeys">{{ key.toUpperCase() }}</kbd>
      </li>
    </ol>
  </div>
  <span v-else class="muted">暂无拆分数据</span>
</template>

<style scoped>
.diagram-sequence,
.text-decomposition,
.text-decomposition ol {
  display: flex;
  flex-wrap: wrap;
  align-items: baseline;
}
ol {
  gap: 0.5rem;
  padding: 0;
  margin: 0;
  list-style: none;
}
.diagram-sequence {
  align-items: flex-start;
  color: var(--ink);
}
.diagram-sequence li {
  display: grid;
  justify-items: center;
  gap: 0.125rem;
}
.diagram-sequence svg {
  display: block;
  inline-size: clamp(2.75rem, 14vw, 4rem);
  block-size: auto;
}
.diagram-context {
  fill: currentColor;
  fill-opacity: 0.08;
  stroke: currentColor;
  stroke-opacity: 0.35;
  stroke-width: 10;
  stroke-linejoin: round;
}
kbd {
  font: 500 0.875rem/1.4 var(--font-mono);
}
.text-decomposition li {
  font-family: var(--font-body);
  white-space: nowrap;
}
</style>
