import * as vscode from 'vscode';
import { OutlineNode, parseSvgOutline } from './svgOutlineParser';

const KIND: Record<string, vscode.SymbolKind> = {
  svg: vscode.SymbolKind.Module,
  g: vscode.SymbolKind.Module,
  defs: vscode.SymbolKind.Module,
  symbol: vscode.SymbolKind.Module,
  text: vscode.SymbolKind.String,
};

/**
 * A.2：feed VS Code's native Outline view with SVG element nesting.
 * 有 id 显示 `标签名#id`，无 id 仅显示标签名；点击节点定位源码。
 * 不完整 XML 时 parseSvgOutline 返回 null，此处清空大纲、不崩溃。
 */
export class SvgOutlineProvider implements vscode.DocumentSymbolProvider {
  provideDocumentSymbols(
    document: vscode.TextDocument,
    _token: vscode.CancellationToken,
  ): vscode.DocumentSymbol[] {
    const text = document.getText();
    const nodes = parseSvgOutline(text);
    if (!nodes) return []; // 不完整 / 结构失衡：清空大纲，不抛错
    const posAt = makePositionAt(text);
    return nodes.map((n) => toSymbol(n, posAt));
  }
}

function toSymbol(node: OutlineNode, posAt: (offset: number) => vscode.Position): vscode.DocumentSymbol {
  const name = node.id ? `${node.tag}#${node.id}` : node.tag;
  const kind = KIND[node.tag] ?? vscode.SymbolKind.Field;
  const range = new vscode.Range(posAt(node.start), posAt(node.end));
  const selectionRange = new vscode.Range(posAt(node.nameStart), posAt(node.nameStart + node.tag.length));
  const symbol = new vscode.DocumentSymbol(name, '', kind, range, selectionRange);
  symbol.children = node.children.map((c) => toSymbol(c, posAt));
  return symbol;
}

/** 预计算行首偏移，二分定位字符偏移 → (行, 列) */
function makePositionAt(text: string): (offset: number) => vscode.Position {
  const lineStarts = [0];
  for (let i = 0; i < text.length; i++) {
    if (text.charCodeAt(i) === 10) lineStarts.push(i + 1); // '\n'
  }
  return (offset: number) => {
    let lo = 0;
    let hi = lineStarts.length - 1;
    while (lo < hi) {
      const mid = (lo + hi + 1) >> 1;
      if (lineStarts[mid] <= offset) lo = mid;
      else hi = mid - 1;
    }
    return new vscode.Position(lo, offset - lineStarts[lo]);
  };
}
