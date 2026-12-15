import { parseSvgOutline, OutlineNode } from '../src/svgOutlineParser';

let passed = 0;
let failed = 0;

function ok(cond: boolean, label: string): void {
  if (cond) passed++;
  else {
    failed++;
    console.log(`FAIL ${label}`);
  }
}

function eq(actual: unknown, expected: unknown, label: string): void {
  const a = JSON.stringify(actual);
  const b = JSON.stringify(expected);
  if (a === b) passed++;
  else {
    failed++;
    console.log(`FAIL ${label}\n  expected: ${b}\n  actual:   ${a}`);
  }
}

/** 抽成只含 tag/id/children 的简化树，便于比对 */
function shape(nodes: OutlineNode[]): Array<{ tag: string; id?: string; children: unknown }> {
  return nodes.map((n) => ({ tag: n.tag, id: n.id, children: shape(n.children) }));
}

// 1) 嵌套分组 + 有 id
{
  const xml = `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="200">
  <g id="flow">
    <rect id="start" x="30" y="70" width="120" height="60" fill="#4a90d9"/>
    <line id="edge" x1="150" y1="100" x2="250" y2="100" stroke="black"/>
    <rect id="end" x="250" y="70" width="120" height="60" fill="#f5a623"/>
  </g>
</svg>`;
  const r = parseSvgOutline(xml);
  eq(
    shape(r!),
    [
      {
        tag: 'svg',
        id: undefined,
        children: [
          {
            tag: 'g',
            id: 'flow',
            children: [
              { tag: 'rect', id: 'start', children: [] },
              { tag: 'line', id: 'edge', children: [] },
              { tag: 'rect', id: 'end', children: [] },
            ],
          },
        ],
      },
    ],
    'nested-groups',
  );
}

// 2) 无 id 元素 + 自闭合 + 文本内容
{
  const xml = `<svg><rect x="0" y="0"/><text x="10" y="20">hi &amp; bye</text></svg>`;
  const r = parseSvgOutline(xml);
  eq(
    shape(r!),
    [
      {
        tag: 'svg',
        id: undefined,
        children: [
          { tag: 'rect', id: undefined, children: [] },
          { tag: 'text', id: undefined, children: [] },
        ],
      },
    ],
    'no-id-elements',
  );
}

// 3) 注释与 XML 声明被跳过
{
  const xml = `<?xml version="1.0"?>
<!-- a comment -->
<svg>
  <!-- nested comment -->
  <g id="g1"></g>
</svg>`;
  const r = parseSvgOutline(xml);
  ok(r !== null && r.length === 1 && r[0].children.length === 1 && r[0].children[0].id === 'g1', 'comments-skipped');
}

// 4) 不完整 XML（未闭合）→ null
{
  const xml = `<svg><g><rect/></svg>`;
  ok(parseSvgOutline(xml) === null, 'incomplete-unclosed-null');
}

// 5) 结构失衡（闭合标签不匹配）→ null
{
  const xml = `<svg></g></svg>`;
  ok(parseSvgOutline(xml) === null, 'mismatch-close-null');
}

// 6) 未闭合的 '<' → null
{
  const xml = `<svg><g`;
  ok(parseSvgOutline(xml) === null, 'unterminated-lt-null');
}

// 7) nameStart 指向标签名首字符
{
  const xml = `<svg>\n  <rect id="r1" x="0" y="0"/>\n</svg>`;
  const r = parseSvgOutline(xml)!;
  const rect = r[0].children[0];
  eq(xml[rect.nameStart], 'r', 'nameStart-first-char');
  eq(xml[rect.start], '<', 'start-is-lt');
  eq(xml[rect.end - 1], '>', 'end-is-gt');
}

// 8) id 属性带单引号
{
  const xml = `<svg><g id='flow'><circle id="c1" cx="1" cy="2" r="3"/></g></svg>`;
  const r = parseSvgOutline(xml);
  eq(
    shape(r!),
    [
      {
        tag: 'svg',
        id: undefined,
        children: [{ tag: 'g', id: 'flow', children: [{ tag: 'circle', id: 'c1', children: [] }] }],
      },
    ],
    'single-quote-id',
  );
}

// 9) 空文档 → 空数组
{
  eq(parseSvgOutline('') ?? null, [], 'empty-doc');
}

console.log(`\n${passed} passed, ${failed} failed`);
if (failed > 0) process.exit(1);
