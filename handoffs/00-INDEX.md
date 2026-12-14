# Lab1 Phase 2 · Handoff 总览

把对应编号的 handoff 丢给你的 Agent，按里面的仓库、接口、验收标准开工即可。

**共用框架已经在 CLI 仓库落地**（扩展点、注册、装配、内置六种图形插件化）。Part 3/4/5 只实现自己的插件包，不要改内核接口签名；若必须改，先在群里同步并改这份 INDEX。

## 仓库

| Part | 内容 | 仓库 |
|---|---|---|
| 1 | VSCode 扩展 | https://github.com/GanyuCoconut/svg-vscode-extension |
| 2–5 | CLI 插件化（同一仓） | https://github.com/GanyuCoconut/svg-editor-cli |
| 6 | dsh 插件 | https://github.com/GanyuCoconut/dsh-plugin-lab1 |

作业原文：`phase_cli_1.md`、`phase_cli_2-研-1.md`（在 CLI 仓根目录）。

## 认领表

| Part | 文件 | 主责 |
|---|---|---|
| 1 | [01-vscode-extension.md](./01-vscode-extension.md) | （姓名） |
| 2 | [02-cli-framework-metrics.md](./02-cli-framework-metrics.md) | （姓名） |
| 3 | [03-command-stats-dir.md](./03-command-stats-dir.md) | （姓名） |
| 4 | [04-shape-box.md](./04-shape-box.md) | （姓名） |
| 5 | [05-tree-and-dual-load.md](./05-tree-and-dual-load.md) | （姓名） |
| 6 | [06-dsh-plugin.md](./06-dsh-plugin.md) | （姓名） |

## 已冻结的共享约定（不要各写一套）

内核接口：`src/plugin/types.ts`  
注册表：`src/plugin/ExtensionRegistry.ts`  
唯一激活路径：`src/plugin/activatePlugin.ts`（代码装配与配置装配都必须走它）  
组合根：`src/host/createApp.ts` + `src/host/assembleDefaults.ts`  
配置加载器：`src/host/ConfigPluginLoader.ts`（不属于内核）  
配置文件：根目录 `plugins.config.json`  
插件包目录：`src/plugins/<name>/`（含 `package.json` 的 `contributes`）

四个扩展点名字与注册 API：

- `registerShape(ShapeProvider)` — 图形类型  
- `registerCommand(CommandContribution)` — 命令  
- `registerTreeDecorator(TreeDecorator)` — 结构树行尾标签  
- `registerAttributeHandler(AttributeHandler)` — `set` 的领域语义  

冲突策略（已实现）：多个 AttributeHandler 同时 `handles` 同一 `(id, attr)` → 报错，不静默覆盖。  
`ungroup`：`shape.isCompositeShape()===true` → `error: cannot ungroup composite shape: <id>`。  
SVG 写回：`Group.getDataKind()` 非空时写出 `data-kind="..."`。

## 启动方式

```bash
cd svg-editor-cli
npm install
npm run cli                          # 仅默认装配（Phase 1 行为）
npm run cli -- --config plugins.config.json
```

## 交作业汇总

模板：`doc/GROUP_SUBMISSION.md`。Part 6 同学收齐组号、名单、三仓地址。CLI 最终打 tag `p2`。
