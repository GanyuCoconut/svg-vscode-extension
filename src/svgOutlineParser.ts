import * as vscode from "vscode";

interface OutlineNode {
  name: string;
  detail: string;
  range: vscode.Range;
  selectionRange: vscode.Range;
  children: OutlineNode[];
}

/**
 * Lightweight tag scanner for Outline only.
 * Not a full SVG validator; tolerates incomplete edits by returning [].
 */
export function parseSvgOutline(
  document: vscode.TextDocument
): vscode.DocumentSymbol[] {
  const text = document.getText();
  if (!text.trim()) {
    return [];
  }

  const tagRe =
    /<!--[\s\S]*?-->|<!\[CDATA\[[\s\S]*?\]\]>|<\/\s*([A-Za-z_][\w:.-]*)\s*>|<([A-Za-z_][\w:.-]*)([^<>]*?)(\/?)\s*>/g;

  const rootChildren: OutlineNode[] = [];
  const stack: OutlineNode[] = [];
  let match: RegExpExecArray | null;

  while ((match = tagRe.exec(text)) !== null) {
    const full = match[0];
    if (full.startsWith("<!--") || full.startsWith("<![CDATA[")) {
      continue;
    }

    const closeName = match[1];
    const openName = match[2];
    const attrs = match[3] ?? "";
    const selfClosing = match[4] === "/";
    const startOffset = match.index;
    const endOffset = match.index + full.length;

    if (closeName) {
      // Pop until matching open tag; tolerate mismatch on incomplete edits.
      while (stack.length > 0) {
        const top = stack.pop()!;
        top.range = new vscode.Range(
          top.range.start,
          document.positionAt(endOffset)
        );
        if (top.name.split("#")[0] === closeName) {
          break;
        }
      }
      continue;
    }

    if (!openName) {
      continue;
    }

    const idMatch = /\bid\s*=\s*(?:"([^"]*)"|'([^']*)')/i.exec(attrs);
    const id = idMatch?.[1] ?? idMatch?.[2];
    const label = id ? `${openName}#${id}` : openName;
    const startPos = document.positionAt(startOffset);
    const endPos = document.positionAt(endOffset);
    const node: OutlineNode = {
      name: label,
      detail: openName,
      range: new vscode.Range(startPos, endPos),
      selectionRange: new vscode.Range(startPos, endPos),
      children: [],
    };

    if (stack.length === 0) {
      rootChildren.push(node);
    } else {
      stack[stack.length - 1].children.push(node);
    }

    if (!selfClosing) {
      stack.push(node);
    }
  }

  // Unclosed tags (incomplete XML): keep what we have; ranges already set.
  return rootChildren.map(toDocumentSymbol);
}

function toDocumentSymbol(node: OutlineNode): vscode.DocumentSymbol {
  const symbol = new vscode.DocumentSymbol(
    node.name,
    node.detail,
    vscode.SymbolKind.Module,
    node.range,
    node.selectionRange
  );
  symbol.children = node.children.map(toDocumentSymbol);
  return symbol;
}
