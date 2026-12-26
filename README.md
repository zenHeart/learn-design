# learn-design — 体系化设计认知知识库

面向 Agent 与工程师的设计判断层知识库。**不做权威信息的简单拷贝**：规范以官方站为准，这里沉淀的是判断层——跨信源综合的共性、可执行的硬数字、已验证的信源地图，以及“什么已被证伪”。

## 定位与架构理念

采用**「全景大图先行（Landscape First） × 实战任务轨（Task-Driven） × 知识基座轨（Knowledge-Based）」**架构，拒绝无意义平铺冗余导航，以克制、高阶意图直达硬结论：

1. **先看全景大图，明确定位与 SOP 演进** → 载入 [现代研发全景中的设计体系](docs/overview/design-landscape.md)
2. **判断现有设计是否有问题**（design review）→ 载入 [场景 A：设计走查体检表](docs/workflows/design-review.md)
3. **按某个设计风格重构**（style refactor）→ 载入 [场景 B：风格选型与重构指南](docs/workflows/style-refactor.md)
4. **以专业设计师视角审视**（professional critique）→ 载入 [场景 C：专业设计审视框架](docs/workflows/professional-critique.md)

与 `learn-css` 互补：这里记设计判断与认知架构，那边记前端实现手法。

---

## 知识地图（全景先行与核心矩阵）

```
├─ README.md                                  ← 本文件：站点宪法、放置规则、执行 goal
├─ AGENTS.md                                  ← Agent 消费与贡献指南（机器可读入口）
├─ data/sources/                              ← 数据源登记层（机器可读 JSON：目录/覆盖状态/版本标记）
└─ docs/
   ├─ overview/                               【全景先行：现代研发体系与 SOP 演进】
   │  └─ design-landscape.md                  全景大图：UI/UX 处于什么环节、20年 SOP 演进与聚焦边界
   ├─ workflows/                              【第一轨：实战任务轨 Playbooks】
   │  ├─ design-review.md                     场景 A：10分钟设计走查体检表（WCAG 红线+启发式）
   │  ├─ style-refactor.md                    场景 B：设计系统选型与重构指南（决策树+Token落地）
   │  └─ professional-critique.md             场景 C：专业设计师视角的深度审视（Garrett 五层提问）
   ├─ foundations/                            【第二轨：知识基座轨 - 基础与架构】
   │  ├─ quickstart.md                        工程师设计及格线（15分钟上手：间距、灰阶、CRAP）
   │  ├─ information-architecture.md          信息架构核心体系（北极熊书四大系统、八原则、Diátaxis）
   │  ├─ term.md                              UI/UX 核心术语与概念速查表（Affordance、Signifier等）
   │  ├─ concept-unit.md                      数字界面度量衡（px/rem/pt/dp/epx 跨平台对账）
   │  └─ concept-bleeding.md                  物理介质到数字屏幕（从印刷出血到现代安全区）
   ├─ books/                                  【认知入口：经典著作提炼】
   │  └─ design-books.md                      9 本公认经典共性提炼 → 四层认知模型
   ├─ principles/                             【第二轨：知识基座轨 - 法则与规约】
   │  ├─ lawsofux.md                          UX 设计法则 26 条全量沉淀（含 BAD/GOOD 对比与 SVG）
   │  ├─ heuristics-wcag.md                   Nielsen 十大启发式走查问句 + WCAG 2.2 AA 硬指标
   │  ├─ gestalt.md                           格式塔知觉组织原则（5 经典 + 5 现代扩展法则）
   │  ├─ falsified-dogmas.md                  已证伪设计教条深度考据（3次点击、首屏折叠、7±2 迷思）
   │  ├─ personal-design-philosophy.md         个人设计哲学：决策优先、稳定工作区与渐进披露
   │  └─ images/                              法则与心理学配图
   ├─ process/                                【方法流程】
   │  └─ design-process.md                    双钻模型 / Sprint / IBM EDT / Lean UX / 跨体系 7 共性
   ├─ languages/                              【参照体系：设计系统】
   │  ├─ design-languages.md                  Material 3 / Apple HIG / Fluent 2 / Ant Design v6 等索引与借鉴
   │  └─ apple-hig.md                         Apple HIG 数据源登记与知识点深度提炼（172 项目录）
   ├─ patterns/                               【场景落地：产品模式】
   │  └─ product-patterns.md                  七类产品约束矩阵（SaaS 仪表盘、AI Agent、落地页等）
   ├─ resources/                              【持续追踪：资源生态 Hubs（图形雷达化）】
   │  ├─ hubs-tools.md                        工具 Hub · 状态雷达（带生命周期状态药丸与协议风险提示）
   │  ├─ hubs-learning.md                     学习索引 Hub · 官方博客与周刊矩阵（大厂设计博客 + rss-workflow 源）
   │  ├─ hubs-designers.md                    设计师 Hub · 先驱思想图谱（14 位大师头像徽章墙与第一手信源）
   │  └─ hubs-inspiration.md                  灵感资源 Hub · 真实产品库（Mobbin / Page Flows 生产级产品调研）
   ├─ index.md                                站点首页（双轨看板 + 统计数据 + 给 Agent 指南）
   ├─ public/llms.txt                         Agent 全站机器索引入口
   └─ .vitepress/theme/                       站点自身的设计系统（印刷档案 × 瑞士网格）
```

---

## 核心认知摘要

- **全景大图先行**：理清 UI（感知层：视觉、间距、微动效）与 UX（认知层：信息流转、任务闭环、心智模型）的分野；理解从 PS 切图标注（1.0）到 Sketch 组件库（2.0）再到 Figma + DTCG Tokens 现代同构（3.0）的 SOP 演进；明确本站边界在于培养工程师的审美直觉与硬性红线。
- **实战 Playbooks**：将设计口号实体化为落地单。Review 阶段用 4.5:1 对比度与 24px 触控目标一票否决；重构阶段用 DTCG 三层 Token（Global-Semantic-Component）解耦样式；评审阶段用 Garrett 五层模型逆向提问。
- **信息架构（IA）**：任何数字界面的骨架均由四大系统（组织、标签、导航、搜索）构成；遵循 Dan Brown 渐进披露与前门原则；技术文档严格按 Diátaxis 四象限（教程/操作/参考/解释）分流。
- **基础及格线**：工程师界面的核心是“视觉秩序”。8pt 网格建立间距数学节奏，三级灰阶取代彩色滥用，CRAP 四原则（对比、重复、对齐、亲密性）统揽排版。
- **法则与知觉**：Nielsen 十启发式负责走查发现问题，Laws of UX 26 条负责归因心理机制，格式塔知觉法则（接近、相似、连续、闭合、图底、共同区域）负责解释视觉编组。
- **已证伪教条（红线拦截）**：三次点击法则（与成功率零相关）、首屏必须塞满（现代用户自然滚动）、7±2 菜单上限（人机界面依赖视觉识别而非工作记忆回忆）已被科学实证彻底推翻，**严禁作为设计批评依据**。

---

## 站点自身的设计语言

站点按“印刷档案 × 瑞士网格 × 编辑排版”方向设计：
- **签名元素**：藏品编号系统（Space Grotesk tabular figures）+ 朱砂批注红 + 档案戳
- **纪律**：层级靠字阶与 1px 细线，不靠厚重阴影；圆角 $\le 2\text{px}$；动效只动 transform/opacity 且必须尊重 `prefers-reduced-motion`；正文遵循 W3C clreq 中文排版（行高 1.75~1.8）
- **实现位置**：`docs/.vitepress/theme/`（CSS 变量与组件规则见 `custom.css`）

---

## 维护与扩展约定

| 内容性质 | 放置位置 | 规范要求 |
|---|---|---|
| 全景大图与定位 | `docs/overview/` | 强调产品研发生命周期与设计在工程中的位置 |
| 可执行的场景落地手册 | `docs/workflows/` | 提供明确的步骤、Checklist 与评级模板 |
| 基础概念/术语/单位 | `docs/foundations/` | 无空壳、消灭历史无意义占位符、附跨平台对账 |
| 法则、原则、合规数字 | `docs/principles/` | 挂载 L0 国际规范或权威实验证据，一主题一文件 |
| 流程体系与工作流 | `docs/process/` | 强调跨体系共性与适用边界 |
| 设计系统与语言深度展开 | `docs/languages/` | 提炼“最值得借鉴的一点”，链接官方 Canonical URL |
| 产品形态约束与前沿模式 | `docs/patterns/` | 区分产品类型，强化 AI Agent 与 SaaS 约束 |
| 工具/灵感/站点生态 | `docs/resources/` | 必须附带 HTTP 实证状态与取用日期，图形雷达化展示 |
| 未完成主题 | `_draft/` | 完成并通过验证后迁入正式层 |

---

## 执行队列进展

1. ✅ **现代产品研发全景大图上线**：`overview/design-landscape.md` 全景拆解 UI/UX 定位、三代 SOP 演进与聚焦边界。
2. ✅ **顶栏与导航栏极简克制重构**：收敛为 4 个核心意图入口，消灭章节平铺碎片化反模式。
3. ✅ **资源生态交互雷达化升级**：完成 `ResourceGrid`、`DesignerWall`、`ToolWall` 组件，赋能四大 Hub 页面。
4. ✅ **三大实战场景 Playbook 实体化**：`workflows/design-review.md`、`style-refactor.md`、`professional-critique.md`。
5. ✅ **信息架构（IA）核心体系入库**：北极熊书、Dan Brown 八原则、Abby Covert 模型、Diátaxis。
11. ✅ **站点信息架构治理与部署前门禁**（2026-12-26）：`docs/foundations/site-ia-governance.md` 沉淀跨项目通用的空间隔离、顶栏高亮、侧栏层级与先差异报告再改代码的流程。
6. ✅ **工程师设计及格线实战入库**：`foundations/quickstart.md` 提供 15 分钟建立界面视觉秩序指南。
7. ✅ **格式塔知觉组织原则专篇**：`principles/gestalt.md` 沉淀 5 经典 + 5 现代扩展法则。
8. ✅ **已证伪设计教条深度考据专篇**：`principles/falsified-dogmas.md` 沉淀三次点击、首屏折叠与 7±2 迷思的铁证。
9. ✅ **AI 对话 / Agent 交互模式深化**：`patterns/product-patterns.md` 深度整合微软 HAX 18 条与 Google PAIR 23 模式。
10. ✅ **Apple HIG 数据源入库**（2026-12-21）：`data/sources/apple-hig.json` 全量登记中文版 172 项目录与覆盖状态，`docs/languages/apple-hig.md` 提炼八条设计原则、Liquid Glass 分层与五层知识点。

---

## 信源合集与检索档案

基准快照日期：**2026-09-10**。全站论断带 `[Sn]` 引用编号，文内附完整信源合集表（层级 + URL + 取用日期）。
核心信源覆盖：W3C WCAG 2.2、W3C DTCG 2025.10、Diátaxis、Material 3、Apple HIG、Fluent 2、Ant Design v6、NN/g、Linear Readme、Airbnb Design、Stripe Increment、UIE (Joshua Porter)、Miller (1956)、Wertheimer (1923)、Rosenfeld (Polar Bear Book)、Garrett (Elements of UX)。
