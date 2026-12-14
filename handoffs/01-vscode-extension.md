# Part 1 Handoff · VSCode SVG 扩展

把本文完整交给你的 Agent。目标：完成作业 Phase 2 **第一部分**，可演示、可截图、文档写完。

## 1. 仓库与作业依据

- 仓库：https://github.com/GanyuCoconut/svg-vscode-extension  
- 本地建议路径：`Desktop/工作/svg-vscode-extension`  
- 作业原文：CLI 仓里的 `phase_cli_2-研-1.md` 第一节「第一部分：VSCode 插件实践」（A.1 / A.2 / A.3）  
- **不要**往 `svg-editor-cli` 里塞 VSCode 扩展源码；指标也不要混进 CLI 的 `docs/metrics`。

## 2. 已经替你搭好的东西

| 路径 | 作用 |
|---|---|
| `src/extension.ts` | 扩展入口，已注册文件装饰与大纲 |
| `src/SvgFileDecorationProvider.ts` | A.1：`.svg` 旁显示 `[]` |
| `src/SvgOutlineProvider.ts` + `svgOutlineParser.ts` | A.2：大纲符号树（残缺 XML 返回空数组，不抛崩） |
| `examples/flowchart.svg` | 嵌套 + 有/无 id |
| `examples/incomplete.svg` | 不完整 XML |
| `doc/README.md` | A.3 分析草稿（你要改成最终版） |
| `README.md` | 安装启动步骤 |
| `.vscode/launch.json` | F5 启动扩展开发宿主 |

## 3. 你要交付的结果

1. **A.1** 资源管理器中仅 `.svg` 旁有 `[]`；不改文件名与内容。  
2. **A.2** 大纲显示嵌套；有 id → `标签名#id`；无 id → 仅标签名；点击跳源码；编辑后更新；残缺 XML 不崩溃。  
3. **A.3 文档**（在 `doc/README.md`）写清：  
   - VS Code 与扩展职责，以及「扩展注册 → 宿主回调」过程；  
   - 文件装饰 vs 经典装饰器模式、适配器模式的对应与差异；  
   - 能否复用 Phase 1（https://github.com/GanyuCoconut/svg-editor-cli）的解析/模型/遍历，能复用什么、不能为什么。  
4. 截图放入 `docs/images/`：`vscode-svg-badge.jpg`、`vscode-svg-outline.jpg`。  
5. 根 README 勾选交付清单。

## 4. 建议实现顺序（给 Agent）

1. `npm install`，F5 打开扩展开发宿主，打开 `examples/`。  
2. 先验收标记；再验收大纲跳转与嵌套。  
3. 用 `incomplete.svg` 和故意删半个标签测容错。  
4. 若轻量解析不够稳，可换更稳妥的 XML 解析，但**仍须容忍不完整输入**。  
5. 写完 `doc/README.md` 与截图；分步 commit，推到 `master`。

## 5. 验收自检

- [ ] 非 svg / 目录无 `[]`  
- [ ] `flowchart.svg` 大纲含 `g#flowchart`、`rect#start`、无 id 的 `text`  
- [ ] 点击大纲定位正确行  
- [ ] 残缺 XML 扩展不崩  
- [ ] A.3 三节分析写完且可读  

## 6. 协作边界

- 不依赖 CLI 的 `ExtensionRegistry`。  
- 若文档要对比 Phase 1 模块名，以 CLI 仓 `doc/README.md` 与 `src/` 为准。  
- 完成后在群里丢仓库链接 + 两张截图，方便 Part 6 汇总。
