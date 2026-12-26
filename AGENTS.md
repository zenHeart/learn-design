# AGENTS.md — agent 消费与贡献指南

本站是 agent 的设计信息源。人类读者看 [README.md](README.md)（站点宪法），agent 按本文件消费与贡献。

## 如何消费本站

1. **站点根 `llms.txt`** 是机器索引入口：页面清单 + 一句话摘要。先读它定位目标页。
2. 每页 frontmatter 的 `description` 声明该页内容范围；正文为静态 HTML（Markdown 渲染），锚点为中文原文，可深链引用。
3. **信任规则**：任何事实性论断都带来源编号（[S#]）与取用日期；层级 L0 官方 > L4 权威著作 > L2 行业研究 > L3 转述 > E 本地实证；厂商自测数据一律写作"X 声称"。引用前按编号核对文内信源合集表。
4. **已证伪教条**（三次点击法则、"必须全放首屏"、7±2 菜单上限等）独立立传于 [已证伪设计教条深度考据](docs/principles/falsified-dogmas.md)——产出设计批评时**严禁引用它们作为依据**，并应在代码审查中主动拦截此类伪需求。
5. 数值类规范（对比度、触控目标、动效时长）以 principles 层与 languages 层的表为准，注明快照日期；引用时保留日期。

## 三大判断场景的推荐落地路径（实体 Playbooks）

本站已将三大判断场景实体化为可直接执行的指南：

- **场景 A：设计走查（design review）** → 直接载入 [docs/workflows/design-review.md](docs/workflows/design-review.md)（产品类型约束 → WCAG 2.2 AA 硬红线拦截 → Nielsen 十启发式走查 → 心理学定律归因）。
- **场景 B：风格重构（style refactor）** → 直接载入 [docs/workflows/style-refactor.md](docs/workflows/style-refactor.md)（设计系统选型决策树 → DTCG 三层 Token 架构 → 组件状态迁移 → 明暗与无障碍复核）。
- **场景 C：专业审视（professional critique）** → 直接载入 [docs/workflows/professional-critique.md](docs/workflows/professional-critique.md)（Garrett 五层自底向上提问阶梯 → 四问心智模型 → 跨体系 7 条共性检查维度）。

## 架构与基石索引

- **现代研发全景与 SOP 演进**：[docs/overview/design-landscape.md](docs/overview/design-landscape.md)（研发全周期中 UI/UX 的真实定位、三代交付 SOP 演进与面向工程师的聚焦边界）。
- **信息架构（IA）**：[docs/foundations/information-architecture.md](docs/foundations/information-architecture.md)（北极熊书四大系统、Dan Brown 八原则、Abby Covert 三元模型、Diátaxis 框架、卡片分类与树测试）。
- **站点信息架构治理与部署前门禁**：[docs/foundations/site-ia-governance.md](docs/foundations/site-ia-governance.md)（跨项目通用：用户视角组织、多空间隔离、顶栏高亮覆盖、侧栏只表达当前位置、命名纪律，以及先差异报告再评审再改代码）。
- **视觉组织法则**：[docs/principles/gestalt.md](docs/principles/gestalt.md)（格式塔 5 大经典原则 + 5 大现代扩展原则）。
- **工程设计及格线**：[docs/foundations/quickstart.md](docs/foundations/quickstart.md)（8pt 间距系统、三级灰阶、CRAP 原则极简代码实战）。
- **屏幕度量衡**：[docs/foundations/concept-unit.md](docs/foundations/concept-unit.md)（px/rem/dp/epx 跨平台对账）。
- **Apple HIG 数据源**：[docs/languages/apple-hig.md](docs/languages/apple-hig.md)（中文版 172 项目录登记、八条设计原则、Liquid Glass 分层、硬数字与检查清单；机器登记 `data/sources/apple-hig.json`，规范细节回链官方）。
- **资源生态与符号雷达**：[docs/resources/hubs-tools.md](docs/resources/hubs-tools.md)（状态雷达）、[docs/resources/hubs-learning.md](docs/resources/hubs-learning.md)（大厂团队博客与周刊矩阵）、[docs/resources/hubs-designers.md](docs/resources/hubs-designers.md)（大师思想图谱）。

## 如何贡献内容

放置规则见 README.md「维护与扩展约定」。硬性纪律：

- **无空壳**：不建没有首个真实文件的目录；未完成主题放 `_draft/`
- **时效标注**：版本/状态/数值必须带取用日期；hub 类条目必须先做 HTTP 实证再收录，失效即进证伪清单
- **来源引用**：事实性论断挂 [S#]，文末给信源合集表（层级 + URL + 取用日期）
- **证伪优先**：新增"最佳实践"前先搜反例
- **综合而非拷贝**：提炼 + 交叉对照，规范细节链到官方 canonical URL
- **frontmatter**：新页面必须带 `title` 与 `description`（供 llms.txt 与 agent 索引）
- **隐私红线**：不写入本机路径、个人邮箱、任何 token/密钥；提交前跑 secret 扫描

## 站点自身的设计规范

站点按"印刷档案 × 瑞士网格 × 编辑排版"方向设计（签名元素：藏品编号 + 朱砂批注红）。改主题前先读 `docs/.vitepress/theme/custom.css` 顶部注释的设计纪律：

- 层级靠字阶与 1px 线，不靠阴影；圆角 ≤2px
- 动效只动 transform/opacity；duration/easing 用既有 token；必须尊重 `prefers-reduced-motion`
- 中文排版遵循 W3C clreq（正文行高 1.75–1.8，英文优先字体栈）
- 新组件进 `docs/.vitepress/theme/components/`，交互组件只承担导航索引，正文一律保持静态 Markdown
