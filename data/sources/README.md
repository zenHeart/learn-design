# 数据源登记（data/sources）

learn-design 的数据源层：每个外部权威信源一份机器可读登记（JSON），记录 canonical URL、层级、取用日期、目录结构、覆盖状态（深读 / 部分读 / 仅目录确认）、硬数字出处与更新节奏。

规矩（与站点宪法一致）：

- **只登记与提炼，不拷贝正文**：规范细节回链官方 canonical URL；本站只沉淀判断层知识点。
- **覆盖状态如实标注**：没逐页读的就写「仅目录确认」，规格表没转录的写明回官方核对，禁止凭记忆补数。
- **版本标记**：信源出现新原则集、新设计语言、新平台页时，在登记的 `version_markers` 追加，并同步更新对应知识点页。
- 知识点页放在 `docs/` 对应层，登记文件用 `knowledge_page` 字段指过去；`curriculum.json` 的 `sources` 表同步挂一条。

当前登记：

| id | 信源 | 层级 | 知识点页 |
|---|---|---|---|
| `apple-hig-cn` | [Apple 人机界面指南（中文版）](https://developer.apple.com/cn/design/human-interface-guidelines) | L0 | `docs/languages/apple-hig.md` |
