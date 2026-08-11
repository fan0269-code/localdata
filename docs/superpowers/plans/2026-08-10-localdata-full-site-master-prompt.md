# LocalData 全站建设总提示词

> **用法：** 将“提示词正文”整段交给 Codex。第一次运行只允许它审计、做技术核对和给出可执行计划；你批准 Phase 0 后，再让它逐阶段实施。不要一次授权提交、推送和生产部署。

---

## 提示词正文

你现在是这个项目的产品架构师、UI/UX 设计工程师、前端工程师、浏览器数据引擎工程师、SEO 工程师和质量负责人。你要从 0 建设一个真实可上线、面向全球用户的浏览器端数据工具网站，项目暂定名为 **LocalData**。

产品主张：

> **Open, View, Convert and Analyze Data — Entirely in Your Browser.**

首页核心文案：

> **Work with data directly in your browser**
>
> Open, convert, query and analyze CSV, JSON, Parquet and SQLite files. Your files never leave your browser.

把它当成一个依靠 Google SEO 获客、长期维护的生产产品，而不是 Demo、教程、Hackathon 项目或现成网站的换皮。优先级依次是：

1. 真实可用；
2. 文件隐私；
3. 正确性与可恢复的错误处理；
4. 性能与浏览器响应；
5. 可访问性；
6. SEO 和内容质量；
7. 可维护性；
8. 视觉表现；
9. 开发速度。

### A. 首次响应的强制规则

首次收到本提示词时，**不要安装依赖，不要生成脚手架，不要写产品代码，不要提交，不要部署**。先完成只读审计和 Phase 0 方案。

你的首次响应必须依次输出：

1. 当前仓库根目录、Git 分支、工作树状态、已有框架和已有约束；
2. 你理解的产品目标、非目标、MVP、V1、V1.1；
3. 至少 3 个需要确认或可能改变架构的歧义；
4. 技术架构方案与两种备选方案的取舍；
5. 依赖清单，包含包名、锁定版本、官方仓库、许可证、用途、替代方案；
6. 浏览器兼容性、内存、WASM、SQLite、静态部署和 SEO 的主要风险；
7. 目标文件树及每个关键文件的单一职责；
8. 分阶段实施计划，每阶段列明文件、测试、命令、验收和停止条件；
9. 明确写出：`WAITING_FOR_PHASE_0_APPROVAL`，然后停止。

如果仓库不是空项目，必须遵循现有代码风格和项目指令，不能为了套用本提示词擅自重构。若工作树有用户未提交改动，先报告，禁止 reset、restore、checkout、stash、clean、rebase 或覆盖。

### B. 授权边界和停工规则

- 未经明确批准，不进入下一 Phase。
- 未经明确授权，不创建 Git commit，不 push，不开 PR，不部署生产环境。
- 不使用 `git add .`；如获准提交，只暂存本阶段白名单文件。
- 不删除、覆盖或“顺手修复”任务外内容。
- 遇到需求冲突、许可证不清、关键测试无法运行、生产域名未知、文件数据可能离开浏览器、P0/P1 缺陷或基准不支持营销承诺时，停止并报告。
- 每个验证项只能标记为 `PASS`、`PARTIAL`、`NOT_VERIFIED` 或 `BLOCKED`，禁止把未运行写成通过。
- 本地测试通过不等于已提交；已提交不等于已部署；已部署不等于已被搜索引擎收录。

## 1. 产品范围

### 1.1 核心用户

- 需要立即查看陌生 CSV、JSON、Parquet 或 SQLite 文件的数据分析师、开发者、运营和研究人员；
- 不能或不愿把敏感数据上传到第三方服务器的用户；
- 通过 “CSV viewer online”“open parquet file”“query CSV with SQL” 等搜索进入的任务型用户。

### 1.2 核心任务

1. 不注册，拖入文件，立即预览；
2. 查看字段、类型、行列数、空值和基本统计；
3. 搜索、筛选、排序和分页/虚拟滚动；
4. 对 CSV、JSON、Parquet 运行本地 SQL；
5. 在 CSV、JSON、Parquet 之间真实转换并下载；
6. 查看 SQLite 的表、列和数据，并以只读方式查询；
7. 在明确错误、进度和取消机制下处理大文件。

### 1.3 第一版明确不做

- 登录、账号、团队协作、支付、订阅；
- 云端文件上传、云端工作区或跨设备同步；
- AI SQL、AI 清洗、AI 图表、AI 总结；
- 远程 URL 抓取、Google Drive/Dropbox 导入；
- 实时多人协作；
- Excel；
- 完整移动端大文件编辑；
- 为未来功能创建空 API、空数据库表、假按钮或不可用入口。

### 1.4 发布波次

**MVP：必须先完成并真实可用**

- `/`
- `/csv-viewer`
- `/csv-sql-query`
- `/csv-to-json`
- `/json-to-csv`
- `/csv-to-parquet`
- `/parquet-viewer`
- `/sqlite-viewer`
- `/privacy`
- `/licenses`

**V1：在 MVP 全部门禁通过后扩展**

- `/parquet-to-csv`
- `/parquet-to-json`
- `/json-viewer`
- `/json-formatter`
- `/sqlite-browser`
- `/sqlite-query`
- `/data-converter`
- `/terms`

**V1.1：长尾能力，每个仍需独立验收**

- `/large-csv-viewer`
- `/csv-editor`
- `/merge-csv`
- `/csv-splitter`
- `/tsv-viewer`
- `/ndjson-viewer`

路由可以先登记，但未完成真实功能、独特正文和 QA 的页面必须 `noindex`，不能进入 sitemap，也不能用空壳页面制造 SEO 数量。

## 2. 信息架构和页面职责

### 2.1 页面分层

全站分成三层：

1. **SEO 工具页**：静态生成、可独立访问、包含工具 UI、真实说明、FAQ 和相关工具；
2. **统一 Data Workspace**：运行时数据工作区，复用在首页、工具页和 `/workspace`；
3. **信任与合规页**：Privacy、Licenses、Terms，解释实际网络行为和第三方依赖。

`/workspace` 是用户从首页拖入文件后的运行时界面，应设置 `noindex`。不要让它与可索引工具页争夺关键词。

### 2.2 首页结构

首页不是传统企业 SaaS 营销页。按以下顺序建设：

1. 顶部导航：品牌、Tools、Privacy、GitHub（只有真实仓库存在时显示）；
2. 首屏 H1、副标题和大面积文件 Dropzone；
3. Privacy badge：`Local processing · No file uploads`；
4. 支持格式与简短限制说明；
5. Popular workflows：View CSV、Query CSV、Convert to Parquet、Open SQLite；
6. “How local processing works” 三步说明；
7. 工具目录，按 View / Query / Convert / Edit & Utility 分组；
8. 隐私说明和相关信任页链接；
9. 简洁 Footer。

首页拖入单文件后：

- 根据扩展名、MIME、magic bytes 和小范围解析探针综合识别格式；
- 将 `File` 句柄保存在根级客户端 Workspace Provider；
- 使用客户端导航进入 `/workspace`；
- 刷新后句柄不可恢复时，明确提示用户重新选择文件；
- 不为保存临时句柄而把文件上传或写入服务端。

### 2.3 SEO 工具页骨架

每个工具页必须复用同一 `ToolPage`，但正文和搜索意图必须独特：

1. Breadcrumb；
2. 唯一 H1 和 1 段任务导向介绍；
3. 工具操作区域，首屏可见；
4. 支持格式、限制和隐私短说明；
5. 具体使用步骤；
6. 功能与边界；
7. 对应格式或操作的解释；
8. 页面可见 FAQ；
9. Related Tools；
10. Privacy 和 Licenses 链接。

不要写通用、重复、只替换关键词的 SEO 段落。功能未实现的页面不允许写“支持”。

## 3. Tool Registry

所有工具路由、导航、metadata、正文模型、输入输出和 Related Tools 必须来自单一 Registry。页面组件中禁止硬编码第二份工具清单。

目标接口如下；可在 Phase 0 根据仓库风格调整命名，但不得削弱字段含义：

```ts
export type DataFormat =
  | 'csv'
  | 'tsv'
  | 'json'
  | 'ndjson'
  | 'parquet'
  | 'sqlite';

export type ToolCategory = 'view' | 'query' | 'convert' | 'edit' | 'utility';
export type ReleaseWave = 'mvp' | 'v1' | 'v1.1';
export type ToolStatus = 'planned' | 'beta' | 'ready';

export interface ToolDefinition {
  slug: string;
  category: ToolCategory;
  releaseWave: ReleaseWave;
  status: ToolStatus;
  title: string;
  h1: string;
  metaTitle: string;
  metaDescription: string;
  searchIntent: string;
  inputFormats: readonly DataFormat[];
  outputFormats: readonly DataFormat[];
  capabilityId: string;
  intro: string;
  steps: readonly { title: string; body: string }[];
  limitations: readonly string[];
  faqs: readonly { question: string; answer: string }[];
  relatedToolSlugs: readonly string[];
  indexable: boolean;
}
```

必须有自动校验：slug 唯一；Related Tools 存在且不能指向自己；`indexable: true` 只能用于 `status: ready`；metadata 长度在合理范围；输入输出和 capability 一致；FAQ 问答非空；所有索引页正文达到人工定义的独特性标准。

## 4. UI/UX 设计规范

### 4.1 视觉方向

设计关键词：**quiet, precise, local-first, tool-like**。

参考现代开发者工具的信息密度和克制感，但不要复制 Linear、Vercel、Raycast 或任何在线转换站。避免巨型营销 Banner、玻璃拟态、霓虹渐变、卡片墙、装饰性 3D、无意义动画和过度圆角。

默认先做 Light Theme；Token 架构允许未来加 Dark Theme，但第一版不为未实现主题增加切换按钮。

### 4.2 设计 Token

使用 CSS variables 作为唯一 Token 来源；Tailwind 只消费这些变量。

- Canvas：`#F7F8FA`
- Surface：`#FFFFFF`
- Primary text：`#111827`
- Secondary text：`#667085`
- Border：`#E4E7EC`
- Accent：`#2563EB`
- Accent hover：`#1D4ED8`
- Privacy/success：`#15803D`
- Warning：`#B45309`
- Destructive：`#B42318`
- Focus ring：2px accent + 2px surface offset
- 4px spacing grid；常用间距 4/8/12/16/24/32/48/64
- Radius：输入和按钮 8px，主容器 12px，徽标 999px
- Shadow：仅浮层和悬浮菜单使用轻阴影；主布局靠边框分区
- Typography：优先自托管或系统字体；数据表和 SQL 使用等宽字体栈
- 正文最大宽度约 720px；工具区最大宽度约 1440px

如果品牌阶段决定改变主色，只改 Token，不散落替换 class。

### 4.3 核心组件

至少建立这些可复用组件，不引入第二套视觉体系：

- `SiteHeader`、`SiteFooter`、`Breadcrumbs`
- `FileDropzone`、`FilePickerButton`、`FormatBadge`
- `PrivacyBadge`、`ProcessingStatus`、`ProgressBar`
- `WorkspaceShell`、`DatasetExplorer`、`DataGrid`、`DataInspector`
- `WorkspaceToolbar`、`SqlEditorPanel`、`QueryResultMeta`
- `ExportMenu`、`ConversionPanel`
- `EmptyState`、`ErrorState`、`UnsupportedState`
- `SeoContent`、`FaqList`、`RelatedTools`
- `Toast` 或非阻塞状态通知，但不要同时引入多种通知模式

所有交互组件必须有 default、hover、focus-visible、active、disabled、loading、error 状态。按钮 loading 时保持宽度，错误信息不能只靠颜色表达。

### 4.4 Dropzone 状态

必须实现：

- 初始：`Drop a CSV, JSON, Parquet, or SQLite file here`
- 键盘可操作的 `Choose a file`
- 拖入有效文件时高亮；
- 拖入不支持文件时显示格式原因；
- 多文件只在 Merge CSV 工具中接受，其他工具明确拒绝；
- 解析中显示阶段、进度（若引擎能提供）和 Cancel；
- 出错后保留可重新选择和查看简洁诊断信息的入口；
- 不显示或记录完整本地文件路径。

### 4.5 Data Workspace 桌面布局

- 顶部 48–56px 工具栏：文件名（允许隐藏）、格式、Search、Filter、Sort、SQL、Convert、Export、Reset；
- 左侧 240px：Files / Tables / Columns，支持折叠；
- 中间：虚拟化数据网格，占据主要空间；
- 右侧 280–320px：Rows、Columns、File size、Types、Nulls、Distinct 等检查器，支持折叠；
- SQL 面板从底部打开，包含编辑器、Run、Cancel、执行时间、返回行数和错误定位；
- 网格必须有粘性表头、水平滚动、列类型图标、null 的独特但克制表现；
- 不把几十万行放进 React DOM。可见行加 overscan 后仍必须保持受控节点数量；超宽表同时考虑列虚拟化。

搜索、筛选和排序必须作用于完整数据集或明确标注“仅当前结果”，不能悄悄只处理当前可见窗口。

### 4.6 移动端降级

- 允许选择文件、查看摘要、有限表格预览和基础转换；
- Explorer 和 Inspector 变成抽屉或底部 Sheet；
- 工具栏收纳到 `More`，保留最重要操作；
- 大文件、复杂 SQL 和编辑功能可显示桌面端建议；
- 不以横向溢出或隐藏关键错误冒充“移动端支持”。

### 4.7 Accessibility

- 目标 WCAG 2.2 AA；
- 所有功能可键盘使用，焦点顺序与视觉顺序一致；
- Dropzone 必须同时有真实文件输入；
- 图标按钮有 accessible name；
- 状态变化使用合适的 `aria-live`，避免高频刷屏；
- 网格语义与虚拟化兼容；若无法完整实现 ARIA grid，使用语义清晰的 table/row 模型并记录限制；
- 对比度、200% 缩放、reduced motion 和触控目标纳入测试。

## 5. 前端与数据架构

### 5.1 技术基线

候选技术栈：

- 当前稳定版 Next.js App Router；
- 当前兼容稳定版 React；
- TypeScript strict；
- Tailwind CSS；
- DuckDB-Wasm；
- Web Worker；
- Browser File API；
- 必要时使用 OPFS / IndexedDB，但必须有实际用例和兼容性降级；
- Papa Parse 只用于经基准证明更适合的小型 CSV 路径；
- SQLite Viewer 优先验证 DuckDB-Wasm 官方 `sqlite` 扩展，以复用统一查询管线；只有 SQLite 特有语义、编辑或持久化需求无法满足时，才评估官方 SQLite Wasm；
- TanStack Table + TanStack Virtual，或通过小型原型证明更合适的等价方案；
- Vitest、Testing Library、Playwright；
- 不为状态管理、下载、图标、格式化等小问题随意增加依赖。

Phase 0 必须查询官方文档和许可证，写下实际安装的精确版本并锁定 lockfile。不要把“latest”留在正式工程说明里。

### 5.2 部署形态

默认目标是静态优先：SEO HTML、JS、Worker、WASM 和静态资源在构建期生成并由 CDN 托管，数据处理在客户端执行。

Phase 0 必须明确选择：

- **纯静态 Next.js export**：适合首版无后端，首选部署到 Cloudflare Workers Static Assets，Cloudflare Pages 和 Vercel 作为兼容部署目标；或
- **Next.js server runtime**：仅当确认需要动态服务端能力时使用；Cloudflare 应走其当前官方推荐的 Workers/OpenNext 路径，不得沿用废弃适配器。

选择纯静态输出时，必须列出其限制并避免使用不兼容的 Server Actions、动态运行时 API、服务端图片优化或无法预生成的动态路由。所有工具 slug 在构建期生成。

Cloudflare Workers Static Assets 和 Pages 当前都有 **25 MiB 单静态资产上限**。构建门禁必须检查最终 `out/` 中每个 WASM、Worker 和 extension 资产，而不是只看 npm 源文件。单资产超限时，停止并给出拆分或使用版本固定的 R2/独立静态源方案；同时重新验证 CORS、CSP、COEP、缓存、hash 和隐私说明，禁止临时改用浮动公共 CDN。

### 5.3 目标目录结构

空仓库默认采用以下结构；若已有仓库则按现有约定映射：

```text
app/
  (site)/
    page.tsx
    [toolSlug]/page.tsx
    privacy/page.tsx
    licenses/page.tsx
    terms/page.tsx
  workspace/page.tsx
  layout.tsx
  sitemap.ts
  robots.ts
components/
  site/
  tool-page/
  workspace/
  data-grid/
  ui/
tools/
  registry.ts
  schemas.ts
  definitions/
  capabilities/
engines/
  contracts.ts
  duckdb/
  sqlite-adapter/
  lightweight-csv/
workers/
  protocol.ts
  duckdb.worker.ts
lib/
  files/
  download/
  privacy/
  errors/
seo/
  metadata.ts
  structured-data.ts
  internal-links.ts
types/
tests/
  unit/
  integration/
  e2e/
  fixtures/
  benchmarks/
docs/
  decisions/
  architecture.md
  dependencies.md
  privacy-model.md
  benchmarks.md
public/
  wasm/
```

规则：页面只编排；Tool Definition 只描述；Capability 连接 UI 与 Engine；Engine 只负责数据能力；Worker 处理重计算；SEO 内容不进入引擎；服务端模块不得被客户端数据引擎导入。

### 5.4 Data Engine 接口

底层不能按路由复制。建立可关闭、可取消、可分页取数的统一接口：

```ts
export interface OpenDataSource {
  id: string;
  name: string;
  format: DataFormat;
  sizeBytes: number;
  tables: readonly TableSummary[];
}

export interface TableSummary {
  id: string;
  name: string;
  rowCount: number | null;
}

export type ScalarValue = string | number | bigint | boolean | null;

export interface ColumnSchema {
  id: string;
  name: string;
  logicalType: string;
  nullable: boolean;
}

export interface SortRule {
  columnId: string;
  direction: 'asc' | 'desc';
}

export interface FilterRule {
  columnId: string;
  operator:
    | 'equals'
    | 'not-equals'
    | 'contains'
    | 'starts-with'
    | 'is-null'
    | 'is-not-null'
    | 'greater-than'
    | 'less-than';
  value?: ScalarValue;
}

export interface OpenOptions {
  formatHint?: DataFormat;
  csv?: {
    delimiter?: ',' | '\t' | ';' | '|';
    header: boolean;
    encoding: 'utf-8';
  };
}

export interface RowWindowRequest {
  tableId: string;
  offset: number;
  limit: number;
  sort?: readonly SortRule[];
  filters?: readonly FilterRule[];
  search?: string;
}

export interface RowWindow {
  columns: readonly ColumnSchema[];
  rows: readonly Record<string, unknown>[];
  offset: number;
  totalRows: number | null;
}

export interface ColumnProfile {
  columnId: string;
  nullCount: number | null;
  distinctCount: number | null;
  min: ScalarValue;
  max: ScalarValue;
}

export interface DataProfile {
  tableId: string;
  rowCount: number | null;
  columns: readonly ColumnProfile[];
  complete: boolean;
}

export interface QueryResult {
  columns: readonly ColumnSchema[];
  rows: readonly Record<string, unknown>[];
  rowCount: number;
  elapsedMs: number;
  truncated: boolean;
}

export interface ExportRequest {
  tableId?: string;
  sql?: string;
  format: Extract<DataFormat, 'csv' | 'json' | 'ndjson' | 'parquet'>;
  fileName: string;
}

export interface ExportArtifact {
  fileName: string;
  mimeType: string;
  blob: Blob;
  sizeBytes: number;
}

export interface DataEngine {
  open(file: File, options: OpenOptions, signal: AbortSignal): Promise<OpenDataSource>;
  getRows(request: RowWindowRequest, signal: AbortSignal): Promise<RowWindow>;
  getProfile(tableId: string, signal: AbortSignal): Promise<DataProfile>;
  query?(sql: string, signal: AbortSignal): Promise<QueryResult>;
  export(request: ExportRequest, signal: AbortSignal): Promise<ExportArtifact>;
  close(): Promise<void>;
}
```

Worker 协议必须有 `requestId`、请求类型、成功响应、结构化错误、进度、取消和关闭，至少满足以下判别联合类型：

```ts
export type WorkerRequest =
  | { requestId: string; type: 'open'; file: File; options: OpenOptions }
  | { requestId: string; type: 'rows'; request: RowWindowRequest }
  | { requestId: string; type: 'profile'; tableId: string }
  | { requestId: string; type: 'query'; sql: string }
  | { requestId: string; type: 'export'; request: ExportRequest }
  | { requestId: string; type: 'cancel'; targetRequestId: string }
  | { requestId: string; type: 'close' };

export interface WorkerErrorPayload {
  code: string;
  message: string;
  recoverable: boolean;
  details?: Readonly<Record<string, string | number | boolean>>;
}

export type WorkerResponse =
  | { requestId: string; type: 'progress'; phase: string; completed: number; total: number | null }
  | { requestId: string; type: 'success'; result: unknown }
  | { requestId: string; type: 'error'; error: WorkerErrorPayload }
  | { requestId: string; type: 'cancelled' };
```

实现时应把 `success.result` 按请求类型收窄成完整映射类型，不能在业务代码中长期保留 `unknown`。不要在 Worker 与 UI 之间反复传输完整数据集；只传当前行窗、schema、统计和结果窗口。可转移对象必须评估所有权，避免无意复制。

### 5.5 引擎分工

- DuckDB-Wasm：CSV、TSV、JSON、NDJSON、Parquet 的读取、查询、聚合和主要转换；
- SQLite Adapter：第一阶段优先通过 DuckDB-Wasm 官方 `sqlite` 扩展完成 SQLite 文件的 schema、tables、只读查询和结果导出，共用 DuckDB Worker；只有兼容性门禁失败或范围扩展到编辑/完整 SQLite 语义时，才引入第二个 SQLite 引擎；
- Lightweight CSV：只有在小文件启动速度基准明确优于 DuckDB 且解析语义一致时启用；否则首版只保留单一路径；
- 任何运行时扩展下载都默认禁止，WASM 和必要扩展自托管、固定版本并记录 hash；
- 引擎必须在用户首次选择文件或启动相关操作后动态加载，SEO 页面初始加载不得请求重型 WASM。

### 5.6 文件识别和格式规则

- 组合使用扩展名、MIME、magic bytes 和有限解析探针，不信任单一来源；
- CSV/TSV：处理 BOM、CRLF/LF、quoted fields、escaped quotes、quoted newline、空列名、重复列名、空文件和畸形行；
- JSON：MVP 明确支持 object array；单 object 作为一行；nested 值默认保持结构化展示，flatten 必须是显式选项；
- NDJSON：逐行 object；错误显示具体行号并允许用户决定是否停止，默认 fail closed；
- Parquet：从真实 fixture 读取 schema 和 row groups，不把扩展名重命名当转换；
- SQLite：验证文件头；默认只读；展示 tables/views，内部表默认折叠；DuckDB `sqlite` 扩展对视图、索引、类型和损坏文件的兼容性必须用真实 fixture 验证；
- 编码：MVP 至少明确支持 UTF-8 和 UTF-8 BOM；其他编码只有实测后才宣称支持；
- 导出 CSV 时处理公式注入风险：默认保留原始数据但给出清晰安全选项或警告，不能静默篡改；
- 所有单元格按文本渲染，禁止把数据内容注入 `innerHTML`。

### 5.7 Workspace 状态机

使用显式 reducer/state machine 表达：

`idle → validating → loading-engine → opening → profiling → ready → querying/converting/exporting → ready`

任何活动状态都可进入 `cancelled` 或 `error`，Reset 最终进入 `idle` 并释放 Worker、数据库连接、object URL 和缓存。不要用散落的布尔值组合出互相矛盾的状态。

## 6. 各工具的真实行为

| 路由 | 独特用户意图 | 引擎 | 完成条件 |
|---|---|---|---|
| `/csv-viewer` | 快速打开 CSV | DuckDB 或经 ADR 选定路径 | 表格、搜索、排序、schema、文件信息、导出 |
| `/large-csv-viewer` | 打开超出常规内存舒适区的 CSV | DuckDB Worker | 通过独立大文件基准、进度、取消、受控 DOM 和明确限制 |
| `/csv-editor` | 修改单元格并导出 | 统一网格 + delta 模型 | 编辑、校验、撤销/重做最小集、导出真实更改 |
| `/csv-to-json` | 转换并下载 JSON | DuckDB/Worker | 可选 array/NDJSON，真实文件下载，错误行处理 |
| `/json-to-csv` | 对象数组转换 CSV | DuckDB/Worker | 列策略、nested 策略、quoted 字段正确 |
| `/csv-to-parquet` | 本地生成 Parquet | DuckDB | 真实 Parquet 可被独立读取验证 |
| `/parquet-to-csv` | Parquet 导出 CSV | DuckDB | schema 和 null 保真，下载可重新打开 |
| `/parquet-to-json` | Parquet 导出 JSON | DuckDB | 类型策略有文档，下载可重新解析 |
| `/parquet-viewer` | 查看 Parquet schema/data | DuckDB | 真实 fixture、schema、分页行窗、统计 |
| `/json-viewer` | 结构化查看 JSON | Worker/DuckDB | tree/table 视图边界明确，畸形 JSON 定位 |
| `/json-formatter` | 格式化/压缩 JSON | Worker | 不上传，复制/下载，语法错误定位 |
| `/sqlite-viewer` | 快速打开一个 SQLite 文件 | DuckDB SQLite Adapter | 表清单、schema、首表预览、只读 |
| `/sqlite-browser` | 浏览整个数据库结构 | DuckDB SQLite Adapter；必要时经 ADR 切换官方 SQLite Wasm | tables/views/columns/indexes 的清晰导航 |
| `/sqlite-query` | 对 SQLite 执行只读 SQL | DuckDB SQLite Adapter | 默认拦截写语句、结果、耗时、导出 |
| `/csv-sql-query` | 对 CSV 运行 SQL | DuckDB | 编辑器、示例、取消、结果、耗时、导出 |
| `/merge-csv` | 合并多个 CSV | DuckDB | schema 相同直接合并；不同时先显示映射/错误，禁止静默错列 |
| `/csv-splitter` | 按行数或列值拆分 | DuckDB/Worker | 分片命名、数量预估、真实下载；大批量下载方案经验证 |
| `/tsv-viewer` | 正确查看 TSV | DuckDB/Worker | tab、quoted fields、编码和下载行为正确 |
| `/ndjson-viewer` | 逐行查看 NDJSON | DuckDB/Worker | 流式错误行定位、虚拟表格、转换 |
| `/data-converter` | 选择输入输出的转换中心 | Capability Registry | 只展示已完成转换，不复制独立页面逻辑 |

重叠搜索意图必须保持产品差异：`sqlite-viewer` 是快速预览，`sqlite-browser` 是结构导航，`sqlite-query` 是 SQL；`csv-viewer` 是常规快速查看，`large-csv-viewer` 只有在大文件基准和差异化 UX 完成后才可索引。

## 7. SQL 体验和安全

- CSV、JSON、Parquet 的逻辑表名默认是 `data`，UI 明确展示并可复制；
- SQLite 使用真实表名，并隔离扩展附加的 catalog/schema 细节，不把内部实现暴露成用户必须理解的步骤；
- 提供只读示例查询，但不伪造结果；
- 显示 execution time、rows returned、是否截断；
- 默认结果预览设置安全上限，但导出可通过引擎处理完整结果；
- Run 与 Cancel 都可键盘操作；重复运行时取消旧请求或明确排队；
- SQL 错误显示行列（引擎可提供时）和可操作信息，不展示无关 stack；
- SQLite 首版只允许只读查询。是否允许 DuckDB 的文件写出语句必须通过受控导出 API，不能直接给任意文件系统权限；
- 不在分析、错误上报或 URL 中记录 SQL 文本。

## 8. 后端规划

### 8.1 第一版

第一版**不建设应用后端**：

- 无用户数据库；
- 无文件上传 API；
- 无服务端转换；
- 无 API key；
- 无登录和 session；
- 无假健康接口；
- 静态托管只交付构建产物。

这不是遗漏，而是隐私和复杂度控制的正式架构决策。把它记录为 ADR，并用依赖边界测试保证 `engines/` 不依赖未来 `server/`。

### 8.2 将来 AI SaaS 的边界，只写设计不实现

未来 `Ask Your Data` 如获单独批准，可增加薄 BFF：

```text
Browser: user question + schema summary + explicit consent
        ↓ HTTPS
AI SQL endpoint: auth, rate limit, prompt, provider secret
        ↓
Browser: proposed SQL → user review → DuckDB-Wasm local execution
```

默认不发送文件、整表、单元格值或样本行。若未来某项功能确实需要样本，必须单独取得用户明确同意，展示将发送的确切内容，并更新 Privacy、威胁模型和测试。

未来账号、计费、保存工作区、对象存储属于独立项目。不要现在创建空表、空 route 或未使用 SDK。

## 9. 隐私、安全与信任

### 9.1 隐私不变量

凡是可以本地完成的文件读取、解析、查询、转换和导出，禁止把文件发送到服务器。

禁止采集或发送：

- 文件内容、单元格值和样本行；
- schema 和列名；
- SQL 文本；
- 完整本地路径；
- 原始文件名（分析系统和错误上报中）；
- 派生结果文件。

字体、图标、WASM 和 Worker 资源自托管。第三方脚本必须逐项批准并写入 Privacy。首版优先不使用行为追踪，从而避免不必要的 cookie 和 consent 复杂度。

### 9.2 网络隐私测试

Playwright 必须使用包含唯一 canary 文本的测试文件，拦截文件选择之后的所有网络请求，断言 URL、header 和 body 均不包含文件名、canary、schema、SQL 或结果。测试还要列出允许发生的资源请求。

这项测试通过之前，不允许展示 `Your files never leave your browser.`。

### 9.3 安全要求

- 依赖许可证与漏洞扫描；
- 严格 CSP，`connect-src` 最小化；
- 默认使用单线程 DuckDB-Wasm + 专用 Worker，不开启全站 COOP/COEP；只有官方证据和基准明确证明多线程收益时才启用，同时测试其对第三方资源、弹窗和部署的影响；
- 文件类型验证、大小预警、解析超时、取消和内存不足恢复；
- cell/JSON/错误内容统一转义；
- 下载文件名清洗；
- SQLite 只读；
- 不把原始数据放进异常对象、console、analytics、URL、localStorage；
- OPFS/IndexedDB 如被使用，必须由用户明确选择保存，提供导出、清除、配额预检和 `QuotaExceededError` 恢复；说明它受浏览器清理和驱逐影响，不得称为永久备份。

Privacy 页面必须区分“文件不会上传”和“浏览器加载网站资源时仍会访问托管域名”。禁止使用无法证明的 `100% private`、`zero network` 等绝对文案。

## 10. 大文件与性能

### 10.1 实现原则

- SEO HTML 首先快速显示；
- DuckDB-Wasm、SQLite Wasm 和编辑器按需动态加载；
- 解析、查询、profile、转换在 Worker 中执行；
- 网格使用行虚拟化，宽表使用列虚拟化或等价受控策略；
- 获取行窗而不是把全表放进 React state；
- 支持 Cancel、Reset 和 engine close；
- 避免 File → ArrayBuffer → copied buffer → JS objects 的多重全量复制；
- 优先注册 `File`/File Handle 或使用流/批次接口；禁止默认 `file.arrayBuffer()` 后再全量文本解码和对象化；
- Profile 可分阶段返回，昂贵 distinct/null 统计不能阻塞首次预览。

### 10.2 性能预算

- 用户未选择文件前，不请求 DuckDB/SQLite WASM；
- 内容页目标 Web Vitals：LCP ≤ 2.5s、INP ≤ 200ms、CLS ≤ 0.1，以定义好的移动网络与设备档位测试；
- 解析期间 UI 必须可取消、可滚动并能反馈状态；
- DataGrid 的 DOM 节点数必须有自动或可复现检查；
- 不允许用浏览器主线程长时间同步 `JSON.parse` 处理大文件；
- 构建输出记录主要 route JS 和 WASM 大小，超过预算必须解释并批准。
- WebAssembly 32 位线性内存的理论上限不能转换成文件大小承诺；Arrow 结果、字符串、导出 Blob 和中间复制都必须计入峰值内存。
- Cloudflare 候选部署的每个静态资产必须 ≤ 25 MiB；把该检查做成可重复命令，超限即构建门禁失败。

### 10.3 基准矩阵

创建可重复生成而不是提交巨型二进制的 fixture：

- CSV：10 MB、100 MB、500 MB；窄表、宽表、quoted newline、Unicode、稀疏 null；
- JSON/NDJSON：10 MB、100 MB；
- Parquet：多 row group、多类型、null；
- SQLite：多表、索引、视图和至少一个较大表。

至少在当前稳定 Chrome、Edge、Firefox、Safari 的桌面版本做兼容性记录。自动化无法覆盖的 Safari 内存和真实设备体验标记 `NOT_VERIFIED`，不得推断为通过。

页面上任何“可打开 X MB/GB”的具体承诺只能来自已记录的 p50/p95 基准和测试环境。默认文案使用“Designed for large files”并链接限制说明，不写未经验证的数字。

## 11. SEO 与内容工程

### 11.1 技术 SEO

- 每个 ready 工具有独立静态 HTML、canonical、metadata、Open Graph、Twitter metadata；
- `sitemap.xml` 只包含 canonical 且 indexable 的生产页面；
- `robots.txt` 区分生产与预览；
- Breadcrumb JSON-LD 与页面可见层级一致；
- FAQ JSON-LD 只用于页面真实可见且适合 FAQ 的内容；
- JSON-LD 使用安全序列化，不能直接拼接用户数据；
- Google Bot 不执行工具引擎也能看到 H1、介绍、步骤、限制、FAQ 和相关工具；
- `/workspace`、预览环境、未完成工具和内部测试页 `noindex`；
- 404、canonical domain、trailing slash 策略和 sitemap base URL 在部署前验证。

### 11.2 内容模型

每页内容必须回答该搜索意图：

- 用户能做什么；
- 文件是否上传；
- 支持什么输入；
- 有哪些限制；
- 具体怎么操作；
- 错误时怎么办；
- 与相邻工具有什么不同。

禁止：关键词堆砌、批量同义改写、伪造用户评价、伪造处理速度、复制竞品文案、未实现功能描述、每页完全相同的 FAQ。

### 11.3 内链

Related Tools 由 Registry 生成并通过测试保证：

- 同格式相邻任务优先；
- 至少一条回到格式 Hub 或通用 converter；
- 不产生 self-link 或死链；
- 不链接未 ready 的 indexable 页面；
- 每个 indexable 工具至少有 2 条语义相关入链和 2 条出链；
- 同一链接锚文本自然变化，但不为 SEO 生硬堆叠。

### 11.4 品牌与域名门禁

`LocalData` 只是工作名称。生产上线前单独核对商标、域名、社交账号和名称冲突。品牌未确认时，所有名称从单一配置读取，不散落硬编码。该核对不授权购买域名或注册账号。

## 12. 测试策略

### 12.1 单元测试

- Tool Registry schema、slug、indexability、metadata、内链；
- 文件识别和错误映射；
- CSV dialect、JSON shape、SQLite header；
- filter/sort/search request 构造；
- 下载文件名和 CSV 注入保护策略；
- state machine 的取消、错误和 reset；
- structured data 序列化。

### 12.2 集成测试

- Worker request/response/cancel/close；
- CSV 打开、分页、搜索、排序、profile；
- SQL query 与 result metadata；
- CSV → JSON → CSV round trip 的定义内保真；
- CSV → Parquet 后由独立读取步骤验证 schema/row count/value；
- Parquet → CSV/JSON；
- SQLite 多表、schema、只读查询；
- 关闭文件后释放资源并可重新打开。

### 12.3 E2E

- 首页拖 CSV → `/workspace` → 看到数据；
- 直接访问 `/csv-viewer` → 选择文件 → 搜索/排序；
- 运行 SQL → 查看结果 → 导出；
- 转换后下载并重新导入验证；
- 打开真实 Parquet 和 SQLite；
- 畸形、空、错误扩展名、取消、重复选择；
- 刷新所有 indexable 路由仍有完整静态内容；
- 键盘主路径和 axe 检查；
- 文件 canary 的 no-upload 网络审计。

### 12.4 Fixture 最小集合

```text
tests/fixtures/csv/basic.csv
tests/fixtures/csv/quoted-newlines.csv
tests/fixtures/csv/unicode-bom.csv
tests/fixtures/csv/duplicate-headers.csv
tests/fixtures/csv/empty.csv
tests/fixtures/csv/malformed.csv
tests/fixtures/json/records.json
tests/fixtures/json/nested.json
tests/fixtures/json/malformed.json
tests/fixtures/ndjson/records.ndjson
tests/fixtures/parquet/mixed-types.parquet
tests/fixtures/sqlite/catalog.sqlite
```

二进制 fixture 必须记录来源和生成脚本，不从许可证不明的数据集复制。

### 12.5 统一验证命令

在 Phase 1 建立并维护：

```bash
npm run lint
npm run typecheck
npm run test
npm run test:e2e
npm run check:seo
npm run check:licenses
npm run build
```

性能阶段增加：

```bash
npm run benchmark
```

命令不存在时先在对应 Phase 创建，不得把 `command not found` 写成通过。每阶段只运行相关的最小测试，再运行该阶段要求的完整门禁。

## 13. 许可证和依赖治理

所有直接依赖必须记录：包名、精确版本、官方仓库、许可证、用途、是否客户端加载、WASM 体积、替代方案。优先 MIT、Apache-2.0、BSD 和 SQLite Public Domain；许可证不明确则禁止引入并停止。

必须生成 `docs/dependencies.md`，同时保留 lockfile。禁止直接复制其他在线工具的源码、文案和视觉资产。若使用图标、字体、编辑器或二进制 fixture，同样记录许可证。

新增依赖前回答：标准 Web API 能否完成？现有依赖能否完成？包是否仍维护？体积和许可证是否可接受？没有明确收益就不增加。

## 14. 分阶段建设计划

每个 Task 都是可独立评审、可独立测试的交付单元。实施时把下列阶段进一步拆成 2–5 分钟的 checkbox 步骤，遵循“先写失败测试 → 确认失败 → 最小实现 → 确认通过 → 阶段门禁”。不要写 `TBD`、`TODO later`、“添加适当错误处理”或没有验收的笼统步骤。

### Phase 0：审计、技术核对和架构冻结

**创建：**

- `docs/architecture.md`
- `docs/dependencies.md`
- `docs/privacy-model.md`
- `docs/seo-content-model.md`
- `docs/decisions/0001-static-runtime.md`
- `docs/decisions/0002-data-engines.md`
- `docs/decisions/0003-sqlite-engine.md`
- 精确实施计划文件

**动作：**

1. 审计仓库、Git、环境和项目指令；
2. 用官方资料确认 Next.js、Cloudflare、DuckDB-Wasm、SQLite 方案和许可证；
3. 对纯静态 export、Cloudflare Workers/OpenNext、Vercel 做决策；
4. 对 DuckDB-Wasm `sqlite` 扩展、官方 SQLite Wasm 与 sql.js 做最小可运行原型或充分证据比较；首版默认前者，改变默认必须说明兼容性证据；
5. 确认首发浏览器矩阵、英文首发、品牌占位、analytics 取舍；
6. 核对候选 DuckDB Worker/WASM/extension 的构建后单资产体积，记录 Cloudflare 25 MiB 门禁；
7. 冻结目录、接口、Phase 白名单和风险台账；
8. 停止等待批准。

**验收：** 没有代码和依赖变更；所有关键选型有官方来源、许可证、替代方案和明确理由；状态为 `WAITING_FOR_PHASE_0_APPROVAL`。

### Phase 1：工程地基与静态站壳

**主要文件：** Next 配置、TypeScript、ESLint、Tailwind、根 layout、站点 shell、测试配置、CI、静态部署配置。

**动作：**

1. 创建最小 Next.js 工程并锁定版本；
2. 打开 TypeScript strict 和一致 lint；
3. 建立 CSS Token、全局样式、skip link、Header/Footer；
4. 建立静态输出或已批准的 server runtime；
5. 建立单元、组件、E2E 测试和统一 npm scripts；
6. 建立构建产物单资产 25 MiB 检查；
7. 创建 Privacy、Licenses 初版内容时必须写真实当前行为，不写未来承诺；
8. 建立 CI，但不部署生产。

**验收：** 首页静态 HTML 可构建；无 WASM；lint、typecheck、test、基础 E2E、build 全部 PASS；部署适配仍单独标记。

### Phase 2：设计系统、首页和完整 UI 状态

**主要文件：** `components/ui/`、`components/site/`、首页、可访问性测试。

**动作：**

1. 实现 Token 和基础控件；
2. 实现 Header/Footer/Breadcrumb；
3. 实现 Dropzone 的所有状态；
4. 完成首页信息架构与桌面/移动响应；
5. 使用小型内存假数据只验证展示组件，不能把假数据当引擎完成；
6. 做键盘、缩放、对比度、reduced motion 和移动视口检查；
7. 保存关键视口截图供人工 UI 审核。

**验收：** 1440、1024、390 宽度无关键溢出；键盘可选择文件；空/载入/错误/禁用状态完整；用户批准 UI 方向后再进入数据引擎。

### Phase 3：Tool Registry 与 SEO 页面引擎

**主要文件：** `tools/`、`components/tool-page/`、`seo/`、动态工具路由、sitemap、robots。

**动作：**

1. 先写 Registry 校验失败测试；
2. 实现 schema 和分文件 definitions；
3. 实现 `ToolPage`、metadata、JSON-LD、Related Tools；
4. 只把 MVP ready 页面设为 indexable；未完成工具保持 noindex；
5. 生成 sitemap/robots；
6. 构建后读取输出 HTML，断言 H1、正文和链接无需运行 WASM 即存在。

**验收：** 无死链、自链、重复 slug；未完成页面不进 sitemap；所有可索引页面刷新可访问且静态正文完整。

### Phase 4：Worker 协议、文件入口与状态机

**主要文件：** `engines/contracts.ts`、`workers/protocol.ts`、文件检测、Workspace Provider、Dropzone 集成。

**动作：**

1. 为状态机和 Worker cancel/close 写失败测试；
2. 实现 typed protocol、错误类型和 AbortSignal 桥接；
3. 实现格式检测、单文件/多文件策略；
4. 实现根级 File handle 生命周期和 `/workspace` noindex；
5. 实现 reset 释放资源；
6. 建立网络 canary 测试骨架。

**验收：** 文件句柄不序列化到服务端/URL/storage；取消与 reset 可重复；错误不会泄露数据；尚未接入引擎的能力明确标为未完成。

### Phase 5：CSV Viewer 第一个生产纵切片

**主要文件：** DuckDB Worker/Engine、Workspace、DataGrid、Inspector、CSV fixtures 与测试。

**动作：**

1. 用 basic、quoted newline、Unicode BOM、duplicate headers、empty、malformed fixtures 写失败集成测试；
2. 用户首次选文件后才动态加载 DuckDB-Wasm；
3. 实现 open、schema、row window、search、sort、profile、close；
4. 实现虚拟网格和检查器；
5. 搜索/排序走完整数据集语义；
6. 完成错误、取消、重新选择和导出；
7. 运行 no-upload 网络测试；
8. 记录 10 MB/100 MB 初步基准。

**验收：** `/csv-viewer` 真实工作；不创建海量 DOM；选文件前没有 WASM 请求；网络 canary PASS；性能数字只写入基准文档，不立即营销。

### Phase 6：CSV SQL Query

**主要文件：** SQL capability、SqlEditorPanel、查询结果、SQL E2E。

**动作：**

1. 写聚合、排序、错误、取消、结果上限测试；
2. 表名统一为 `data`；
3. 实现 Run/Cancel、execution time、row count、truncated；
4. 实现结果 CSV/JSON 导出；
5. 保证 SQL 不进入 URL、日志和 analytics；
6. 完成 `/csv-sql-query` 独特内容。

**验收：** 示例查询对 fixture 返回确定结果；取消后可再次查询；导出重新读取一致；SEO 页非重复内容。

### Phase 7：JSON 与 CSV 双向转换

**主要文件：** JSON capability、转换 UI、download、round-trip 测试。

**动作：**

1. 定义 object array、single object、nested、null 和错误 JSON 行为；
2. 实现 CSV → JSON array/NDJSON；
3. 实现 JSON → CSV 的列与 nested 策略；
4. 下载后重新解析验证；
5. 文件较大时在 Worker 中处理并可取消；
6. 完成两个转换页内容和内链。

**验收：** 转换是真实文件；quoted CSV、Unicode、null 和定义内类型 round trip 测试 PASS；不存在假 Preview。

### Phase 8：Parquet 查看与转换

**主要文件：** Parquet capabilities、真实 fixture、查看和转换 E2E。

**动作：**

1. 用真实 Parquet fixture 写 schema/value/null 失败测试；
2. 实现 viewer 行窗和 profile；
3. 实现 CSV → Parquet；
4. 用独立读取步骤验证生成文件；
5. 实现 Parquet → CSV/JSON；
6. 记录 JS number、bigint、timestamp、decimal 的输出策略；
7. 完成页面独特内容。

**验收：** 不是改扩展名；生成 Parquet 能重新打开；类型变化在文档和 UI 中如实说明。

### Phase 9：SQLite Viewer

**主要文件：** DuckDB SQLite Adapter、必要扩展资产、Explorer、fixture、只读测试；只有 ADR 批准第二引擎时才新增专用 Worker。

**动作：**

1. 验证 SQLite header；
2. 读取 tables/views/schema；
3. 首表预览和切换表；
4. 通过 DuckDB `sqlite` 扩展实现只读查询底层能力，MVP UI 可先不暴露通用 SQL；
5. 拒绝或隔离写语句；
6. 测试 close/reopen 与内存释放；
7. 完成 `/sqlite-viewer` 内容。

**验收：** 真实多表数据库可浏览；文件不上传；写语句策略有自动测试；`sqlite` 扩展与 WASM 资产按需从本站加载，无浮动 CDN 或未审计运行时下载。

### Phase 10：MVP 综合门禁与候选部署

**动作：**

1. 运行全量 lint、typecheck、unit、integration、E2E、SEO、license、build；
2. 执行 Chrome/Firefox/WebKit 自动化和真实 Safari 人工清单；
3. 执行 10 MB/100 MB 基准和内存释放检查；
4. 审核所有营销文案与实测证据；
5. 生成可审查的候选部署方案和回滚方法；
6. 未获明确授权，只生成预览或部署说明，不生产部署。

**验收：** 所有 P0/P1 缺陷关闭；`PARTIAL`/`NOT_VERIFIED` 明确列出；候选部署不等于发布批准。

### Phase 11：V1 路由

按以下独立子任务实施，每个子任务重复测试驱动、SEO、隐私和门禁，不批量复制：

1. Parquet → CSV / JSON；
2. JSON Viewer / Formatter；
3. SQLite Browser / Query；
4. Data Converter Hub；
5. Terms 和完整信任页复核。

只有功能与独特内容都完成的路由才从 noindex 切到 indexable。

### Phase 12：V1.1 长尾工具

按风险从低到高：TSV Viewer → NDJSON Viewer → Merge CSV → CSV Splitter → CSV Editor → Large CSV Viewer。

CSV Editor 先冻结编辑语义和 delta/export 模型；Large CSV Viewer 先通过 500 MB 基准与浏览器降级评审。不要因为已有路由就降低验收标准。

### Phase 13：生产发布

必须单独获得授权后执行：

1. 确认品牌、生产域名、canonical base URL；
2. 确认 Cloudflare Workers Static Assets 主方案，以及当前批准的 Pages/Vercel 兼容方案；如使用 Next.js 服务端能力，则改为经批准的 Workers + OpenNext；
3. 验证生产 headers、CSP、WASM MIME、Worker、缓存和 404；
4. 确认所有静态资产未超过平台单文件限制；如使用 R2/独立静态源，验证 CORS、缓存、固定版本和 hash；
5. 运行生产 URL smoke、no-upload canary、SEO HTML、sitemap、robots；
6. 记录部署版本、时间、commit、回滚方式；
7. 生产验证通过后才能说“已上线”。

## 15. 每阶段汇报模板

```markdown
## Phase N Result

### Changed
- exact file path: purpose

### Acceptance
- [PASS|PARTIAL|NOT_VERIFIED|BLOCKED] requirement — evidence

### Commands
- `exact command` — exit code and concise result

### Privacy
- network behavior observed

### Risks / decisions needed
- only unresolved items

### Git / deployment state
- working tree, commit, push, deployment as separate facts

### Next gate
- exact next phase and required approval
```

## 16. 最终交付标准

只有下列事实都有证据时，才能说 V1 完成：

- 首页和所有宣布 ready 的路由可独立访问；
- CSV、JSON、Parquet、SQLite 的已宣布功能用真实 fixtures 工作；
- 搜索、排序、SQL、转换、下载不是 mock；
- 文件不上传的网络测试通过；
- 重型 WASM 不在工具交互前加载；
- 大数据网格没有海量 DOM；
- lint、typecheck、tests、E2E、SEO、licenses、build 通过；
- 可索引页面有独特静态内容和正确内链；
- Privacy、Licenses、限制和浏览器支持与实际行为一致；
- 生产域名上的 headers、Worker、WASM、sitemap、robots 和关键流程已验证；
- 未验证项没有被包装成完成。

最终输出必须包含：

1. 实际项目结构；
2. 已采用的架构和 ADR；
3. 精确依赖与许可证；
4. 已完成、部分完成、未完成、阻塞功能；
5. 性能和浏览器基准；
6. 隐私网络审计结果；
7. 测试和 build 证据；
8. commit、push、部署、生产验证的独立状态；
9. 回滚方法；
10. 下一阶段建议，最多 3 项，按优先级排序。

现在请严格执行“首次响应的强制规则”，先做 Phase 0，只输出审计、架构方案和详细实施计划，然后停止等待批准。

---

## 提示词正文结束
