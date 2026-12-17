/**
 * SVG 大纲解析（纯函数，不依赖 vscode API，便于独立单测）。
 * 只输出结构信息（标签名、id、源码偏移），渲染/定位由外层 SvgOutlineProvider 完成。
 */

/** 大纲节点：仅记录标签、id 与源码偏移 */
export interface OutlineNode {
  /** 标签名，如 svg / g / rect */
  tag: string;
  /** id 属性值（无 id 时为 undefined） */
  id?: string;
  /** `<` 的字符偏移 */
  start: number;
  /** 闭合 `>`（或自闭合 `/>`）之后的字符偏移 */
  end: number;
  /** 标签名首字符的偏移（点击定位用） */
  nameStart: number;
  children: OutlineNode[];
}

/**
 * 解析 SVG 文档的大纲结构。
 * 返回 null 表示 XML 不完整 / 结构失衡（调用方可暂时清空大纲，扩展不得崩溃）。
 */
export function parseSvgOutline(text: string): OutlineNode[] | null {
  const roots: OutlineNode[] = [];
  const stack: OutlineNode[] = [];
  let i = 0;
  const n = text.length;

  while (i < n) {
    const lt = text.indexOf('<', i);
    if (lt < 0) break;

    // 注释 <!-- ... -->
    if (text.startsWith('<!--', lt)) {
      const end = text.indexOf('-->', lt + 4);
      if (end < 0) return null;
      i = end + 3;
      continue;
    }
    // 声明 <?xml ...?> 或 DOCTYPE <!...>
    if (text.startsWith('<?', lt) || text.startsWith('<!', lt)) {
      const end = text.indexOf('>', lt);
      if (end < 0) return null;
      i = end + 1;
      continue;
    }

    const gt = text.indexOf('>', lt);
    if (gt < 0) return null; // 未闭合的 '<'
    const raw = text.slice(lt, gt + 1);

    if (raw.startsWith('</')) {
      // 闭合标签
      const name = raw.slice(2).replace(/[\s/>].*$/, '').trim();
      if (stack.length === 0 || stack[stack.length - 1].tag !== name) return null; // 结构失衡
      const el = stack.pop()!;
      el.end = gt + 1;
      attach(roots, stack, el);
    } else if (raw.endsWith('/>')) {
      // 自闭合标签
      const el = parseOpenTag(raw, lt, gt + 1);
      if (!el) return null;
      attach(roots, stack, el);
    } else {
      // 开始标签
      const el = parseOpenTag(raw, lt, gt + 1);
      if (!el) return null;
      stack.push(el);
    }
    i = gt + 1;
  }

  if (stack.length > 0) return null; // 有未闭合元素
  return roots;
}

function parseOpenTag(raw: string, start: number, end: number): OutlineNode | null {
  const m = /^<([A-Za-z][\w.-]*)/.exec(raw);
  if (!m) return null;
  const tag = m[1];
  const idm = /\bid\s*=\s*["']([^"']*)["']/.exec(raw);
  return {
    tag,
    id: idm ? idm[1] : undefined,
    start,
    end,
    nameStart: start + 1,
    children: [],
  };
}

function attach(roots: OutlineNode[], stack: OutlineNode[], el: OutlineNode): void {
  if (stack.length > 0) stack[stack.length - 1].children.push(el);
  else roots.push(el);
}
