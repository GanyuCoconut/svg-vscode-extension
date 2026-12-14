import * as vscode from "vscode";

/**
 * A.1: attach a non-destructive [] badge to .svg files in Explorer.
 * This uses VS Code's FileDecorationProvider; it does not rename or edit files.
 */
export class SvgFileDecorationProvider implements vscode.FileDecorationProvider {
  private readonly _onDidChangeFileDecorations = new vscode.EventEmitter<
    vscode.Uri | vscode.Uri[] | undefined
  >();
  readonly onDidChangeFileDecorations = this._onDidChangeFileDecorations.event;

  provideFileDecoration(
    uri: vscode.Uri,
    _token: vscode.CancellationToken
  ): vscode.ProviderResult<vscode.FileDecoration> {
    if (!uri.fsPath.toLowerCase().endsWith(".svg")) {
      return undefined;
    }
    return new vscode.FileDecoration("[]", "SVG file");
  }
}
