# LocalData 技术栈一手资料核验

> 核验日期：2026-08-10
>
> 范围：Next.js / Cloudflare、DuckDB-Wasm、浏览器 SQLite、核心依赖许可证、浏览器隔离与大文件边界。
> 资料规则：仅采用项目官方文档、官方仓库与浏览器平台文档；本文是架构输入，不等同于完成兼容性或性能验收。

## 结论先行

1. **Cloudflare Pages 不应再写成新项目首选。** Cloudflare 当前明确建议新项目使用 Workers；LocalData 若坚持纯静态、浏览器计算架构，应采用 `output: 'export'`，把 `out/` 部署到 **Workers Static Assets**。只有使用 SSR、Server Actions、动态 Route Handlers 等 Next.js 服务端能力时，才需要 `@opennextjs/cloudflare` 部署到 Workers。Pages 仍能承载静态导出，但只是兼容方案。
2. **DuckDB-Wasm 适合作为第一阶段统一分析引擎。** 它能在浏览器内读取 CSV、JSON、Parquet，执行 SQL，并导出 Parquet；异步 API 在 Web Worker 中执行。默认单线程足以作为兼容基线，不应把实验性多线程写成必需条件。
3. **SQLite Viewer 首选 DuckDB-Wasm 的官方 `sqlite` 扩展做只读扫描。** 只有明确要编辑 SQLite、保持完整 SQLite 语义或持久化工作区时，才增加官方 SQLite WASM；不要第一阶段同时维护两套数据库引擎。
4. **不能承诺统一的文件大小上限。** DuckDB-Wasm 的 32 位 Wasm 线性内存理论上限为 4 GB，浏览器和设备的实际可用量通常更低；整文件 `arrayBuffer()`、字符串解码、Arrow 结果与导出 Blob 还可能造成多份内存占用。“数百 MB 可用”必须由浏览器 × 设备 × 格式基准测试证明。
5. **不要为了多线程在全站强开 COOP/COEP。** 默认 DuckDB-Wasm 单线程 + Worker 不要求 cross-origin isolation；开启隔离会约束第三方字体、分析、广告、OAuth/登录弹窗等跨源资源。只有基准测试证明收益后，才考虑给独立工作区域启用。

## 推荐决策表

| 主题 | 生产建议 | 依据 | 暂不采用 / 触发条件 |
|---|---|---|---|
| Next.js 渲染 | 工具介绍、FAQ、内链、元数据全部 SSG；交互工作台为 Client Component | 静态导出会为每个路由生成 HTML，客户端 API 只能在浏览器阶段访问 | 需要请求态数据、Cookie、Server Actions、ISR 时退出纯静态模式 |
| Cloudflare 部署 | `output: 'export'` + Workers Static Assets；无 Worker 脚本也可只部署静态资产 | Cloudflare 已明确“新项目用 Workers，Pages 继续可用但新特性集中在 Workers” | Pages 仅作为旧项目或明确静态导出的兼容选项 |
| Cloudflare 静态资产体积 | 构建时检查每个 Wasm/Worker/extension 资产均 `<= 25 MiB` | Workers Static Assets 与 Pages 均限制单文件 25 MiB | 单资产超限时改用 R2/其他静态源，并重验 CORS、COEP、缓存与版本固定 |
| Next.js 全栈运行时 | 若未来需要 Next SSR/动态 API，使用 `@opennextjs/cloudflare` on Workers | Cloudflare 的 Next.js Workers 指南把 OpenNext 作为正式路径 | 不要为当前纯浏览器计算提前引入服务端运行时 |
| 分析引擎 | DuckDB-Wasm 按需加载，在专用 Worker 中运行；固定并自托管 JS/Wasm/必要扩展 | 官方支持浏览器 SQL、CSV/JSON/Parquet、Worker 与扩展 | 不默认使用 CDN 浮动版本；不默认启用实验性多线程 |
| CSV 轻量预览 | 小文件可用 Papa Parse 的 chunk/worker；大文件和 SQL 统一走 DuckDB-Wasm | Papa Parse 官方支持流式回调和 Worker | 不要同一流程重复解析一份文件 |
| SQLite 只读查看/查询 | DuckDB-Wasm `sqlite` 扩展 | DuckDB-Wasm 官方扩展表列明读取 SQLite 文件 | 若元数据或 SQLite 特有语义不完整，再切换官方 SQLite WASM |
| SQLite 编辑/持久化 | 第二阶段采用官方 SQLite WASM + 合适 OPFS VFS | 官方实现、Public Domain、具备 OPFS 持久化选项 | 第一阶段不做编辑；`sql.js` 仅适合较小文件/简单导入导出 |
| 浏览器持久化 | 临时会话默认内存；用户明确选择保存时才写 OPFS，并提供清除/导出 | OPFS 属于站点私有配额，可能被清除或因配额失败 | 不把 OPFS 描述成永久备份或用户可见文件夹 |
| cross-origin isolation | 默认关闭；运行 `crossOriginIsolated` 能力探测并保留单线程回退 | `SharedArrayBuffer` 需要安全上下文和 COOP/COEP | 仅当真实数据表明多线程收益显著且第三方资源兼容时启用 |
| 文件大小文案 | 写“取决于浏览器、设备内存和数据结构”，处理前做预检并允许取消 | Wasm 4 GB 上限不是可用文件上限，浏览器可更严格 | 不写未经基准测试的“支持 GB 级/数百 MB”硬承诺 |

## 1. Next.js 静态导出与 Cloudflare

### 已确认事实

- Next.js 使用 `output: 'export'` 后，`next build` 会为每个可静态确定的路由生成 HTML/CSS/JS，默认输出到 `out/`，可以托管在任何静态文件服务器。[Next.js Static Exports](https://nextjs.org/docs/app/guides/static-exports)
- Server Components 可以在构建时运行；Client Components 仍会被预渲染为 HTML，但 `window`、`localStorage`、`navigator` 等浏览器 API 必须在浏览器阶段安全访问。[Next.js Static Exports — Server Components / Browser APIs](https://nextjs.org/docs/app/guides/static-exports)
- 静态导出不支持依赖请求或常驻服务端的功能，包括：未提供 `generateStaticParams()` 的动态路由、`dynamicParams: true`、依赖 Request 的 Route Handlers、Cookie、rewrites、redirects、headers、Proxy、ISR、默认 `next/image` 优化器、Draft Mode、Server Actions 和 Intercepting Routes。[Next.js Static Exports — Unsupported Features](https://nextjs.org/docs/app/guides/static-exports#unsupported-features)
- Cloudflare 的静态 Next.js Pages 指南明确提示：除非有特定静态导出需求，否则应使用 Workers 部署 Next.js；其 Pages 路径要求静态导出，构建目录为 `out`。[Cloudflare Pages: Static Next.js](https://developers.cloudflare.com/pages/framework-guides/nextjs/deploy-a-static-nextjs-site/)
- Cloudflare 的 Workers 最佳实践现在明确写明：新项目使用 **Workers Static Assets**，Pages 继续工作，但新功能与优化集中在 Workers；纯静态站点只需把 `assets.directory` 指向构建目录，无需 Worker 脚本。[Cloudflare Workers Best Practices](https://developers.cloudflare.com/workers/best-practices/workers-best-practices/#use-workers-static-assets-for-new-projects)
- Workers Static Assets 与 Pages 的单个静态资产上限均为 25 MiB；这是自托管 DuckDB-Wasm 与扩展时的实际部署门槛，必须对最终构建产物而非 npm 源文件验证。[Cloudflare Workers Platform Limits](https://developers.cloudflare.com/workers/platform/limits/#static-assets) · [Cloudflare Pages Limits](https://developers.cloudflare.com/pages/platform/limits/#file-size)
- 对需要 Next.js 运行时的应用，Cloudflare 官方路径是 Workers + `@opennextjs/cloudflare`；官方支持表列出 App Router、Pages Router、Route Handlers、RSC、SSG、SSR、ISR、Server Actions、流式响应等，Node.js Middleware 仍未完全支持。[Cloudflare Next.js on Workers](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/)

### 限制与风险

- “SSG 页面”与“静态导出”不是同义的无限能力：`output: 'export'` 没有线上 Next.js 服务器，运行时不能再增量生成新工具页或响应请求态 metadata。
- Next.js 静态导出中的 `headers()` 配置不可用。若将来启用 COOP/COEP、CSP 或缓存策略，应由 Workers Static Assets / 平台配置负责，并进行线上响应头验证。
- `next/image` 默认优化器依赖服务器；静态导出必须使用自定义 loader，或对当前产品直接使用经过构建优化的静态图片。
- 自托管 DuckDB-Wasm 必须把 25 MiB 单资产限制加入构建门；若实际 bundle 或扩展超限，需使用 R2/独立静态源或重做 bundle 选择，不能回退到浮动 CDN URL。

### LocalData 产品决策

- 第一阶段所有工具 slug 来自构建时 Tool Registry；用 `generateStaticParams()` 和静态 metadata 生成完整可抓取 HTML。
- 主工作台使用 Client Component，文件读取、DuckDB-Wasm、OPFS 全部只在浏览器初始化；SEO HTML 不等待 Wasm。
- Cloudflare 主部署改为 **Workers Static Assets**。保留纯静态输出使同一 `out/` 仍可放到其他静态宿主；Vercel 兼容性作为独立部署验收，不把 Cloudflare 配置写入数据引擎。
- 未来若需要账户、远程保存或 AI 代理：优先新建边界清晰的 API Worker；只有必须使用 Next.js 动态运行时才整体切到 OpenNext。

## 2. DuckDB-Wasm 能力边界

### 已确认事实

- DuckDB-Wasm 是在浏览器内运行的 DuckDB WebAssembly 客户端。官方概览说明默认单线程，Wasm 可用内存上限为 4 GB，浏览器还可能设置更严格限制。[DuckDB-Wasm Overview](https://duckdb.org/docs/stable/clients/wasm/overview)
- 官方部署文档将组成部分拆为主 JS/TS 库、JS Worker、Wasm 模块和可选扩展；`mvp`、`eh`、`threads` 是不同构建变体。[Deploying DuckDB-Wasm](https://duckdb.org/docs/stable/clients/wasm/deploying_duckdb_wasm)
- 官方项目说明异步 SQL 在 Web Worker 中执行；这能把计算移出 UI 主线程，但不等于数据库内部已经多线程。[DuckDB-Wasm project](https://github.com/duckdb/duckdb-wasm)
- 数据注册 API 支持文本、Buffer、URL 和浏览器 File Handle；CSV 可用 `insertCSVFromPath`，JSON 可用 `insertJSONFromPath`，Parquet 可通过本地文件、远程 URL、Buffer 或 SQL 直接读取。[DuckDB-Wasm Data Ingestion](https://duckdb.org/docs/stable/clients/wasm/data_ingestion)
- 查询 API 可返回 Arrow Table，也可用 `send()` 按结果批次迭代；查询结果可以通过 `COPY ... FORMAT parquet` 导出为 Parquet Buffer。[DuckDB-Wasm Query](https://duckdb.org/docs/stable/clients/wasm/query)
- 官方可用扩展列表包含 JSON、Parquet 和 SQLite；SQLite 扩展描述为读取 SQLite database files。Wasm 的远程请求受浏览器 CORS 约束。[DuckDB-Wasm Extensions](https://duckdb.org/docs/stable/clients/wasm/extensions)
- 当前类型 API 已暴露 `DuckDBConfig.path`、`opfs` 配置和 `registerOPFSFileName()`；`maximumThreads` 注明只有 cross-origin isolated 网站才能使用，因为它需要 `SharedArrayBuffer`。[DuckDBConfig API](https://shell.duckdb.org/docs/interfaces/index.DuckDBConfig.html) · [DuckDBOPFSConfig API](https://shell.duckdb.org/docs/interfaces/index.DuckDBOPFSConfig.html) · [registerOPFSFileName API](https://shell.duckdb.org/docs/classes/index.DuckDBBindingsBase.html#registerOPFSFileName)

### 限制与风险

- 默认单线程是生产兼容基线；项目 README 将 Wasm 多线程标为实验性。**Web Worker 保持 UI 响应**与**DuckDB 内部多线程执行**必须在文档和代码中分开描述。[DuckDB-Wasm README](https://github.com/duckdb/duckdb-wasm#duckdb-and-duckdb-wasm)
- 扩展可能在第一次 `LOAD` 时动态下载。若依赖公共 CDN 或远程扩展仓库，首次使用、离线、CSP/COEP、供应链固定性都受影响；这不上传用户数据，但会削弱“所有运行资产可审计”的说明。[DuckDB-Wasm Extensions](https://duckdb.org/docs/stable/clients/wasm/extensions)
- 远程 Parquet/CSV/JSON 必须由数据源允许 CORS；本地用户文件不涉及该跨域条件。
- OPFS API 的存在不代表所有 DuckDB 流程都天然跨会话可靠。必须做关闭/重开、浏览器重启、配额耗尽和异常中断测试，再把持久化列为产品能力。

### LocalData 产品决策

- 按需加载 `eh`/兼容 bundle，使用一个明确生命周期的专用 Worker；文件切换时关闭 connection、释放结果和 Object URL。
- 自托管并固定 DuckDB-Wasm Worker、Wasm 和第一阶段必要的已签名扩展，避免运行时依赖浮动 CDN；构建产物记录版本与 hash。
- 表格只保留可视窗口和有限结果批次；SQL 默认强制预览 `LIMIT`，明确允许用户再执行全量导出。
- CSV/JSON/Parquet 优先只注册 File/Handle，避免无必要地先把完整文件复制到 `ArrayBuffer`。CSV 小文件的即时预览才考虑 Papa Parse。
- SQLite 第一阶段通过 DuckDB-Wasm `sqlite` 扩展完成真实文件扫描和查询；验收样本必须覆盖多表、空表、Unicode、索引、视图、损坏文件和较大文件。

## 3. 浏览器 SQLite 方案与许可证

| 方案 | 官方能力 | License | LocalData 适用性 |
|---|---|---|---|
| DuckDB-Wasm `sqlite` 扩展 | 官方扩展列表支持读取 SQLite 文件，并可与统一 DuckDB SQL/Arrow 结果管线衔接 | DuckDB-Wasm 为 MIT：[LICENSE](https://github.com/duckdb/duckdb-wasm/blob/main/LICENSE) | **第一阶段首选**：Viewer、表浏览、只读查询；先验证 SQLite 特有对象/类型兼容性 |
| SQLite 官方 WASM/JS | SQLite 官方浏览器实现；提供内存及多种 OPFS 持久化 VFS，完整 SQLite 语义 | 交付代码和文档为 Public Domain：[SQLite Copyright](https://www.sqlite.org/copyright.html) · [WASM/JS license](https://sqlite.org/wasm/doc/trunk/license.md) | 需要编辑、事务和持久化工作区时首选；Worker/VFS/并发选型复杂度更高 |
| `sql.js` | Emscripten 编译的 SQLite；浏览器内存数据库，可导入 SQLite 文件并导出 TypedArray；官方 README 明确不自动持久化，整个 DB 在内存中 | MIT：[LICENSE](https://github.com/sql-js/sql.js/blob/master/LICENSE) | 小文件/简单 fallback 可用；**不建议作为 Large SQLite 主引擎** |
| `wa-sqlite` | 支持用 JS 编写 VFS，官方仓库提供 IndexedDB 与多种 OPFS 示例，支持同步或 Asyncify/JSPI 构建 | MIT：[LICENSE](https://github.com/rhashimoto/wa-sqlite/blob/master/LICENSE) | 只有官方 SQLite WASM 无法满足特定 VFS 需求时再评估；社区维护面更大 |

补充事实：SQLite 官方实现的 OPFS VFS 需在 Worker 中加载；经典 `opfs` VFS 依赖 `SharedArrayBuffer` 与 COOP/COEP，而 `opfs-sahpool` 更偏性能、无需 COOP/COEP，但不提供同等级多标签并发。[SQLite WASM Persistent Storage](https://sqlite.org/wasm/doc/trunk/persistence.md)

## 4. 核心依赖许可证

| 依赖 | 官方许可证 | 用途 / 备注 |
|---|---|---|
| DuckDB-Wasm | MIT — [official LICENSE](https://github.com/duckdb/duckdb-wasm/blob/main/LICENSE) | 浏览器分析、SQL、CSV/JSON/Parquet、SQLite 扫描 |
| Papa Parse | MIT — [official LICENSE](https://github.com/mholt/PapaParse/blob/master/LICENSE) | 轻量 CSV 解析；官方文档支持 chunk/step streaming 和 Worker |
| TanStack Table | MIT — [official LICENSE](https://github.com/TanStack/table/blob/main/LICENSE) | Headless 表格状态、排序/筛选模型；不等于自动虚拟化 |
| TanStack Virtual | MIT — [official LICENSE](https://github.com/TanStack/virtual/blob/main/LICENSE) | 行/列虚拟化 |
| Zod | MIT — [official LICENSE](https://github.com/colinhacks/zod/blob/main/LICENSE) | Tool Registry、配置和文件元数据的运行时 schema 校验 |
| SQLite 官方 WASM | Public Domain — [SQLite Copyright](https://www.sqlite.org/copyright.html) | 第二阶段 SQLite 编辑/持久化候选 |
| `sql.js` | MIT — [official LICENSE](https://github.com/sql-js/sql.js/blob/master/LICENSE) | 只作为小文件候选或兼容 fallback |
| `wa-sqlite` | MIT — [official LICENSE](https://github.com/rhashimoto/wa-sqlite/blob/master/LICENSE) | 特殊 OPFS/IndexedDB VFS 候选 |

所有 MIT 依赖在发布物/第三方声明中保留 copyright 与 permission notice；实现时必须记录**实际锁定版本**与直接/传递依赖扫描结果，不能只依据本研究快照。

## 5. cross-origin isolation、内存、文件与 OPFS 边界

### 已确认事实

- `SharedArrayBuffer` 要求安全上下文并且页面 cross-origin isolated。常见配置是 `Cross-Origin-Opener-Policy: same-origin` 与 `Cross-Origin-Embedder-Policy: require-corp`（或 `credentialless`），且不能被 `Permissions-Policy: cross-origin-isolated` 禁止。[MDN: crossOriginIsolated](https://developer.mozilla.org/en-US/docs/Web/API/Window/crossOriginIsolated) · [MDN: SharedArrayBuffer security requirements](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SharedArrayBuffer#security_requirements)
- COEP `require-corp` 会要求跨源子资源通过 CORS 或 CORP 显式允许嵌入；COOP 会改变页面与跨源 opener/popup 的 browsing-context 关系。[MDN: Cross-Origin Resource Policy](https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cross-Origin_Resource_Policy) · [MDN: COOP](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cross-Origin-Opener-Policy)
- DuckDB-Wasm 官方上限说明是 4 GB Wasm 线性内存，浏览器可能更严格；该值不是可承诺的文件大小。[DuckDB-Wasm Overview](https://duckdb.org/docs/stable/clients/wasm/overview)
- `Blob.arrayBuffer()` 会返回包含 **整个 Blob 内容**的 ArrayBuffer；`Blob.stream()` 则提供 ReadableStream，可按流读取。[MDN: Blob](https://developer.mozilla.org/en-US/docs/Web/API/Blob) · [MDN: Blob.stream()](https://developer.mozilla.org/en-US/docs/Web/API/Blob/stream)
- Papa Parse 官方文档明确：对大文件应使用 streaming；`worker: true` 可保持页面响应，但可能略慢；chunk/step 结果需要消费后及时释放。[Papa Parse Documentation](https://www.papaparse.com/docs)
- OPFS 仅在 HTTPS 安全上下文可用，站点清除数据会删除 OPFS；它受浏览器配额限制，可用 `navigator.storage.estimate()` 估算使用量。同步 Access Handle 只在 Dedicated Worker 中可用。[MDN: OPFS](https://developer.mozilla.org/en-US/docs/Web/API/File_System_API/Origin_private_file_system) · [MDN: FileSystemSyncAccessHandle](https://developer.mozilla.org/en-US/docs/Web/API/FileSystemSyncAccessHandle)
- OPFS、IndexedDB 等默认通常是 best-effort storage，可能在存储压力下被驱逐；写满配额会抛 `QuotaExceededError`。应用可以请求 `navigator.storage.persist()`，但不能假设一定获批。[MDN: Storage quotas and eviction](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)

### LocalData 必须落入总提示词的约束

1. **能力探测而非浏览器猜测**：启动时检测 Worker、Wasm、OPFS、`crossOriginIsolated`、可用 bundle 和估算配额；缺失时降级并解释，不白屏。
2. **内存预算**：禁止默认执行 `await file.arrayBuffer()` + 全量文本解码 + 全量 JSON 对象化；解析、查询结果、虚拟列表与导出分别设预算和取消点。
3. **复制次数验收**：对 CSV→JSON、CSV→Parquet、Parquet→CSV 记录峰值内存和关键复制路径；大导出优先流/分块，无法流式时提前告知空间需求。
4. **文件大小文案**：营销页只能使用经过测试的分级结果，并注明浏览器/设备/列宽/字符串比例；不得从 4 GB 理论上限推导“支持 4 GB 文件”。
5. **隔离策略**：第一阶段默认单线程，不开启全站 COOP/COEP。若实验多线程，必须验证第三方字体、analytics、广告、OAuth/登录弹窗、下载与所有 Wasm/Worker/extension 资产。
6. **持久化不是备份**：写入 OPFS 前征得用户选择，提供“导出到用户文件系统”“清除本地工作区”和配额错误恢复；隐私页说明站点数据清除/无痕模式会影响持久化。
7. **真实验收矩阵**：Chrome、Firefox、Safari 最新稳定版 × macOS/Windows 桌面；移动端只承诺基本查看，Large Data 能力另设门槛。记录成功文件大小、峰值内存、首行时间、查询时间、导出时间和取消恢复。

## 6. 写入总提示词的精简技术决策文本

```text
部署与渲染：第一阶段采用 Next.js App Router + output:'export'。所有工具 slug、metadata、FAQ、JSON-LD、内链、sitemap 和 robots 在构建期生成可抓取 HTML；文件工作台在客户端启动。Cloudflare 的当前首选部署是 Workers Static Assets，不再把 Pages 写成新项目首选。构建必须验证每个静态资产不超过 25 MiB；超限资产改用 R2/独立静态源，并重验 CORS、COEP、缓存和版本固定。若将来必须使用 SSR、Server Actions 或动态 Next Route Handlers，才切换到 @opennextjs/cloudflare on Workers；当前不得为未来需求提前加入服务器。

数据引擎：DuckDB-Wasm 是 CSV/JSON/Parquet/SQL 及第一阶段只读 SQLite 的统一引擎，必须按需加载并在专用 Web Worker 中运行。固定并自托管 JS、Worker、Wasm 与必要签名扩展。默认采用单线程兼容基线；多线程是实验优化，不是验收前提。Papa Parse 仅用于经过规则定义的小型 CSV 快速预览，不能与 DuckDB 重复全量解析同一文件。

SQLite：第一阶段用 DuckDB-Wasm 官方 sqlite 扩展完成真实 SQLite 文件的表发现与只读查询。只有产品范围明确包含编辑、事务或跨会话持久化时，才引入官方 SQLite WASM + OPFS；sql.js 仅可作为小文件候选，不得用于宣传 Large SQLite。

大文件：不得写死一个跨浏览器通用文件上限，也不得把 Wasm 4 GB 理论内存上限当作文件承诺。禁止不必要的整文件 ArrayBuffer、全量字符串/JSON 和全量 DOM；必须使用 Worker、分块/流式处理、结果分页或 Arrow batch、虚拟化、取消、超限预检和峰值内存测试。所有“数百 MB/GB 级”文案须由 Chrome/Firefox/Safari 的真实设备基准测试支持。

跨源隔离与存储：默认不开启全站 COOP/COEP；默认单线程 Worker 不需要 cross-origin isolation。只有性能基准证明多线程收益且所有第三方资源/广告/OAuth 流程通过后，才在受控范围启用。OPFS 是受配额和清理策略影响的站点私有存储，不是永久备份；写入前须由用户选择，并提供导出、清除、QuotaExceededError 恢复和 storage.persist/estimate 能力探测。
```

## 来源索引

- [Next.js Static Exports](https://nextjs.org/docs/app/guides/static-exports)
- [Cloudflare Workers Best Practices — Workers Static Assets for new projects](https://developers.cloudflare.com/workers/best-practices/workers-best-practices/#use-workers-static-assets-for-new-projects)
- [Cloudflare Next.js on Workers](https://developers.cloudflare.com/workers/framework-guides/web-apps/nextjs/)
- [Cloudflare Pages: Static Next.js](https://developers.cloudflare.com/pages/framework-guides/nextjs/deploy-a-static-nextjs-site/)
- [Cloudflare Workers Platform Limits](https://developers.cloudflare.com/workers/platform/limits/#static-assets)
- [Cloudflare Pages Limits](https://developers.cloudflare.com/pages/platform/limits/#file-size)
- [DuckDB-Wasm Overview](https://duckdb.org/docs/stable/clients/wasm/overview)
- [DuckDB-Wasm Data Ingestion](https://duckdb.org/docs/stable/clients/wasm/data_ingestion)
- [DuckDB-Wasm Query](https://duckdb.org/docs/stable/clients/wasm/query)
- [DuckDB-Wasm Extensions](https://duckdb.org/docs/stable/clients/wasm/extensions)
- [DuckDB-Wasm TypeDoc](https://shell.duckdb.org/docs/)
- [SQLite WASM Persistent Storage](https://sqlite.org/wasm/doc/trunk/persistence.md)
- [SQLite Copyright](https://www.sqlite.org/copyright.html)
- [Papa Parse Documentation](https://www.papaparse.com/docs)
- [MDN: crossOriginIsolated](https://developer.mozilla.org/en-US/docs/Web/API/Window/crossOriginIsolated)
- [MDN: OPFS](https://developer.mozilla.org/en-US/docs/Web/API/File_System_API/Origin_private_file_system)
- [MDN: Storage quotas and eviction](https://developer.mozilla.org/en-US/docs/Web/API/Storage_API/Storage_quotas_and_eviction_criteria)
