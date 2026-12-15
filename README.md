# Lab1 Phase 2 · 第一部分：VSCode SVG 扩展

这个仓库对应作业「插件实践与插件式重构」的**第一部分**：做一个能在 VS Code 里运行的扩展，完成两件事——

1. 资源管理器里，`.svg` 文件旁边显示 `[]` 标记（只是界面提示，不改文件名、不改文件内容）。
2. 打开 SVG 文本后，在原生「大纲」视图里展示元素嵌套；有 `id` 时显示成 `标签名#id`；点击节点跳到源码；编辑过程中 XML 不完整时允许暂时清空大纲，但不能让扩展崩溃。

小组汇总说明里，本部分的 git 仓库地址填本仓。

## 仓库地址

- GitHub：https://github.com/GanyuCoconut/svg-vscode-extension

## 同组另外两部分

| 部分 | 仓库 |
|---|---|
| 第二部分：命令行 SVG 编辑器的插件式重构 | https://github.com/GanyuCoconut/svg-editor-cli |
| 第三部分：deepseek harness（dsh）插件 | https://github.com/GanyuCoconut/dsh-plugin-lab1 |

## 安装与启动

1. 安装依赖：在本仓库根目录执行 `npm install`。
2. 用 VS Code / Cursor 打开本仓库文件夹。
3. 按 `F5`（或「运行和调试 → 启动扩展」）打开「扩展开发宿主」窗口。
4. 在新窗口中打开 `examples/`，确认：
   - `flowchart.svg` 旁出现 `[]`；
   - 打开该文件后，大纲显示嵌套（含无 `id` 的 `text`）；
   - 点击大纲节点会定位到源码；
   - 打开或编辑 `incomplete.svg` 时扩展不崩溃（大纲可为空）。

> **注意（VS Code 1.97+ 的 SVG 图像预览）**：VS Code 1.97 起默认把 `.svg` 当作「图像预览」打开，而**大纲只对文本编辑器生效**。如果标签页显示「图像预览」，请右键该文件 →「打开方式」→「文本编辑器」，或在命令面板（`F1`）运行 **View: Reopen Editor With Text Editor**。本仓库已在 `.vscode/settings.json` 和 `examples/.vscode/settings.json` 中配置 `"workbench.editorAssociations": { "*.svg": "default" }`，用 VS Code 打开本仓库或 `examples` 文件夹时会默认走文本编辑器。

## 目录说明

| 路径 | 做什么 |
|---|---|
| `src/extension.ts` | 扩展入口：向 VS Code 注册文件装饰与大纲能力 |
| `src/SvgFileDecorationProvider.ts` | A.1 文件标记 |
| `src/SvgOutlineProvider.ts` / `svgOutlineParser.ts` | A.2 大纲；`svgOutlineParser` 为纯函数解析器（可单测） |
| `test/` | 解析器单元测试（`npm test`，11 例） |
| `examples/` | 示例 SVG（含嵌套、无 id、不完整 XML） |
| `docs/images/` | 提交用截图（标记、大纲定位） |
| `docs/images-src/` | 截图 SVG 源与光栅化脚本（可复现） |
| `doc/README.md` | A.3 分析说明（职责、设计模式对照、与 Phase 1 复用评估） |

## 交付对照（作业 A.3）

- [x] 扩展源码（标记 + 大纲；解析器为可单测纯函数，`npm test` 通过）
- [x] 安装/启动步骤（见上文）
- [x] 示例 SVG（`flowchart.svg` 含嵌套 / 无 id；`incomplete.svg` 含残缺 XML）
- [x] 文件标记与大纲定位截图（`docs/images/`）
- [x] `doc/README.md` 中 A.3 三项分析写完

> 截图说明：`vscode-svg-outline.jpg` 为真实运行截图；`vscode-svg-badge.jpg` 因开发沙盒无法启动 VS Code GUI（Electron 依赖命名管道），由 `docs/images-src/` 里的 SVG 高保真还原后光栅化生成（`node docs/images-src/rasterize.js` 可复现）。
