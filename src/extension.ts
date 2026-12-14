import * as vscode from "vscode";
import { SvgFileDecorationProvider } from "./SvgFileDecorationProvider";
import { SvgOutlineProvider } from "./SvgOutlineProvider";

/**
 * Lab1 Phase 2 Part A entry.
 * A.1 registers a file decoration provider so Explorer shows [] beside .svg files.
 * A.2 registers a document symbol provider so Outline shows SVG nesting.
 */
export function activate(context: vscode.ExtensionContext): void {
  const decorationProvider = new SvgFileDecorationProvider();
  context.subscriptions.push(
    vscode.window.registerFileDecorationProvider(decorationProvider)
  );

  const outlineProvider = new SvgOutlineProvider();
  context.subscriptions.push(
    vscode.languages.registerDocumentSymbolProvider(
      [{ language: "xml", pattern: "**/*.svg" }, { pattern: "**/*.svg" }],
      outlineProvider
    )
  );
}

export function deactivate(): void {
  // no-op
}
