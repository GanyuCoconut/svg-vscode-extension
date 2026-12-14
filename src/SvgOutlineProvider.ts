import * as vscode from "vscode";
import { parseSvgOutline } from "./svgOutlineParser";

/**
 * A.2: feed VS Code's native Outline view with SVG element nesting.
 * Incomplete XML returns an empty outline instead of throwing.
 */
export class SvgOutlineProvider implements vscode.DocumentSymbolProvider {
  provideDocumentSymbols(
    document: vscode.TextDocument,
    _token: vscode.CancellationToken
  ): vscode.ProviderResult<vscode.DocumentSymbol[]> {
    try {
      return parseSvgOutline(document);
    } catch {
      // Incomplete or invalid XML during editing: clear outline, do not crash.
      return [];
    }
  }
}
