# Lab1 Phase 2 · 第一部分文档（A.3）

本文档对应作业「VSCode 插件实践」第 A.3 节要求的分析与说明。实现细节与安装/启动步骤见仓库根目录 [`README.md`](../README.md)。

---

## 1. VS Code 与扩展各自的职责，以及注册 / 调用过程

### 职责划分（宿主与插件的边界）

| | 职责 | 具体到本扩展 |
|---|---|---|
| **VS Code（宿主）** | 提供 UI（资源管理器、大纲视图、编辑器）、窗口/文档生命周期、事件调度与渲染时机 | 负责「何时」「在哪个位置」渲染文件项与大纲节点，维护文档文本与光标，处理点击跳转 |
| **扩展（插件）** | 提供领域逻辑：判断哪些文件需要标记、如何从 SVG 文本提取层级 | 实现 `FileDecorationProvider` 与 `DocumentSymbolProvider` 两个接口，提供判断/解析逻辑 |

VS Code 不认识 SVG 的领域语义，扩展不拥有 UI；二者通过**接口**解耦：VS Code 定义接口（契约），扩展实现接口，宿主按需回调。

### 注册过程

在 [`src/extension.ts`](../src/extension.ts) 的 `activate(context)` 中，扩展调用两个注册函数，把实现交给 VS Code 并登记到 `context.subscriptions`（随扩展卸载自动释放）：

```ts
context.subscriptions.push(
  vscode.window.registerFileDecorationProvider(new SvgFileDecorationProvider())
);
context.subscriptions.push(
  vscode.languages.registerDocumentSymbolProvider(
    [{ language: "xml", pattern: "**/*.svg" }, { pattern: "**/*.svg" }],
    new SvgOutlineProvider()
  )
);
```

`package.json` 声明 `activationEvents: ["*"]`（保证扩展被激活并完成注册；大纲选择器为 `{ pattern: "**/*.svg" }`，按路径匹配、与语言无关）。

### 调用过程（控制反转 / 回调）

注册之后扩展并不主动调用 VS Code，而是由 VS Code 在合适时机**回调**扩展：

- 资源管理器渲染每个文件项时，回调 `SvgFileDecorationProvider.provideFileDecoration(uri)` → 返回 `{ badge: "[]" }`（仅 `.svg`）或 `undefined`；
- 打开 `.svg` 文档并需要大纲时，回调 `SvgOutlineProvider.provideDocumentSymbols(document)` → 解析文本、返回 `DocumentSymbol[]`。

「何时调用、结果如何渲染」完全由宿主决定——这是典型的**控制反转（IoC）/ 回调**：扩展只负责「被调用时给出结果」。

---

## 2. 文件装饰与经典 Decorator、Adapter 模式的对应与差异

`FileDecorationProvider` 名字里有「Decoration」，容易联想到装饰器（Decorator）模式，但结构上二者并不相同：

| 维度 | 经典 Decorator | 本扩展的 FileDecorationProvider |
|---|---|---|
| 结构 | 包装（wrap）一个对象，实现**同一接口**，转发调用并在前后附加职责 | 扩展**实现** VSCode 定义的一个接口，宿主渲染时**查询**该接口取回「附加展示信息」 |
| 增强方式 | 运行时给对象**叠加行为**（可链式包装） | 给文件**叠加展示信息**（`badge: "[]"`），不改变文件对象本身 |
| 转发 | 装饰器持有被装饰对象引用并转发 | 无被装饰对象、无转发链 |
| 更贴切的类比 | — | **Adapter**（把「文件/文档」适配成宿主渲染流程需要的「装饰信息/符号树」）或 **Strategy/回调** |

**结论**：「装饰」是**命名层面**（给界面附加信息）；「接口实现 + 注册回调 + 宿主查询」是**结构层面**。它没有 GoF Decorator 的「同接口包装 + 转发 + 叠加」结构，更接近 **Adapter**（`SvgFileDecorationProvider` / `SvgOutlineProvider` 把领域逻辑适配到 VSCode 的 `FileDecorationProvider` / `DocumentSymbolProvider` 接口）与策略/回调的混合。对象组合上：扩展持有的是「提供者」对象，由 VS Code 保存并在需要时回调，而不是在业务代码里手动 `new Decorator(new File(...))`。

---

## 3. 评估能否复用 Phase 1 的解析、模型与遍历代码

Phase 1 命令行 SVG 编辑器（见 [`svg-editor-cli`](https://github.com/GanyuCoconut/svg-editor-cli) 的 `src/`，模块划分以 `phase_cli_1.md` 为准）与本扩展的关系：

| Phase 1 模块（职责） | 能否复用 | 原因 |
|---|---|---|
| 解析器（`io/SvgParser`，XML → 领域模型） | **思路可复用、代码不可直接复用** | CLI 解析目标是**可编辑的领域对象**（几何、样式、序列化、undo 栈）；大纲只需要「标签名 + id + 源码位置（offset→Range）」，且要容忍编辑中的残缺 XML。CLI 解析器不记录源码位置，也不容忍残缺输入。 |
| 领域模型（`model/Shape`、`Container`、叶子类型） | **基本不复用** | VSCode 大纲需要「结构 + 位置」，不需要 move/scale/serialize/undo 等语义；引入领域模型会把无关依赖拖进扩展。 |
| 遍历（`tree` 渲染、`find`/计数） | **思路可复用** | DFS、父子关系与「有 id 显示 `标签名#id`」的约定一致；但 CLI 遍历挂在领域对象方法上，输出是终端字符串，而大纲要边扫描文本、边建树、边记录 offset，再转成 `DocumentSymbol`。 |

**结论**：解析的**算法思想**（扫描标签、提取 `id`、用栈维护嵌套）与树的**遍历思想**（DFS、父子关系）可以复用；但**具体代码**因两个场景的目标差异——CLI 面向「可编辑的语义模型」，VSCode 面向「结构 + 源码定位」——而无法直接复用。因此本扩展保留一个**轻量、纯函数、可独立单测**的解析器 [`src/svgOutlineParser.ts`](../src/svgOutlineParser.ts)（约 100 行），只输出结构信息，避免把 Phase 1 的领域模型耦合进扩展。这本身就是关注点分离：解析逻辑按「用途」而非「格式」切分。

另外按作业要求，VSCode 扩展的指标单独列出、不混入 CLI 重构的 `docs/metrics`，因此本仓与 `svg-editor-cli` 保持独立仓库符合交付约定。

---

## 4. 演示与验证记录

| 用例 | 预期 | 证据 |
|---|---|---|
| 嵌套分组 | 大纲出现 `svg → g#flowchart → g#node1 → rect#start` 等 | 单测 `nested-groups` + 截图 `docs/images/vscode-svg-outline.jpg` |
| 无 id 元素 | 显示为纯标签名，例如 `text` | 单测 `no-id-elements` + 截图（`text` 节点） |
| 编辑更新 | 改 SVG 后大纲刷新 | VSCode 在文档变化后自动重新回调 provider（宿主机制） |
| 不完整 XML | 大纲清空、扩展不崩溃 | 单测 `incomplete-unclosed-null` / `mismatch-close-null` / `unterminated-lt-null` + 打开 `examples/incomplete.svg` |
| 文件标记 | 仅 `.svg` 旁有 `[]`，目录/普通文件无 | 截图 `docs/images/vscode-svg-badge.jpg` |
| SVG 图像预览 | VS Code 1.97+ 默认把 `.svg` 当作图像预览打开；此时大纲为空属正常，需切到**文本编辑器** | 仓库 `.vscode/settings.json` / `examples/.vscode/settings.json` 配置 `workbench.editorAssociations`；README「注意」一节 |

**测试**：`npm test` 覆盖嵌套分组、无 id 元素、注释/声明跳过、单/双引号 id、不完整 XML（未闭合 / 不匹配 / 未终止 `<`）与源码偏移断言，**11 passed, 0 failed**。

---

## 5. 过程记录（与 AI 协作）

1. **基于交接脚手架验证**：`git checkout master` 后先编译（`tsc` 通过），确认 A.1/A.2 注册路径已接通、示例与 `.vscode/launch.json` 就位。
2. **解析器可测性重构**：原 `svgOutlineParser.ts` 接收 `vscode.TextDocument`、直接返回 `DocumentSymbol`，与 vscode API 耦合，无法在纯 Node 下单测。重构为**纯函数** `parseSvgOutline(text): OutlineNode[] | null`（只输出 tag/id/offset），`SvgOutlineProvider` 负责转成 `DocumentSymbol`——解耦后补齐 A.2 要求的测试。
3. **残缺 XML 策略取舍**：原实现「容忍不匹配、弹出到匹配标签、保留部分树」；改为「结构失衡即返回 `null` → 清空大纲」。理由：更可预测、与「允许暂时清空大纲」一致，且便于断言测试。
4. **selectionRange 收紧**：从「整个标签」改为「标签名」，点击节点定位更精确。
5. **示例修复**：`examples/flowchart.svg` 中文文本乱码（编码问题），重写为正确 UTF-8，保留「有 id 的 `text#start-label`」与「无 id 的 `text`」结构用于验收。
6. **截图**：`vscode-svg-outline.jpg` 为真实运行截图；`vscode-svg-badge.jpg` 因开发沙盒无法启动 VS Code GUI（Electron 依赖命名管道，被沙盒限制），改用 SVG 高保真还原界面并光栅化为 JPG；源文件保留在 `docs/images-src/` 可复现，README 中已注明。
7. **大纲不显示排查**：在真实 VS Code 运行后，大纲提示「活动编辑器无法提供大纲信息」。先排查出扩展激活/语言声明的问题（`contributes.languages` 重复声明内置 `xml`、`onStartupFinished` 不够可靠），改为 `activationEvents: ["*"]`、移除语言声明、大纲选择器简化为 `{ pattern: "**/*.svg" }`。进一步发现：VS Code 1.97+ 默认把 `.svg` 当作**图像预览**打开，而大纲只对文本编辑器生效；于是补充 `workbench.editorAssociations` 工作区配置（默认文本编辑器）与 README 说明，并拒绝“图像预览下应有大纲”的错误预期。

---

## 附：实现要点

- **文件标记**：`SvgFileDecorationProvider.provideFileDecoration` 仅对 `uri.fsPath` 以 `.svg`（不区分大小写）结尾的项返回 `new FileDecoration("[]", "SVG file")`，其余返回 `undefined`。
- **大纲**：`SvgOutlineProvider` 用 `**/*.svg` 选择器匹配；`parseSvgOutline` 返回 `OutlineNode[]`（tag/id/start/end/nameStart/children），`selectionRange` 指向标签名用于定位；不完整 XML 返回空数组、不崩溃。
