# AI 热点监控 Agent Skills

自动发现和追踪 AI 领域最新动态的 Claude Code 技能包。

## 功能特性

- 🔍 **多数据源扫描** — Hacker News、Reddit、GitHub Trending、科技媒体 RSS、官方博客
- 🤖 **AI 相关性判断** — 严格判断内容与关键词的相关性，过滤无关内容
- ⭐ **智能评分** — AI 从信息价值、来源可信度、时效性等维度评分
- 🏷️ **关键词匹配** — 精确匹配用户设置的关键词

## 安装

```bash
# 从本地安装
claude plugin install ./skills/ai-hotspot-monitor
```

## 前置条件

后端服务必须运行在 `http://localhost:3001`：

```bash
cd AI-Hotspot-Monitoring-Tool
npm run dev
```

## 技能列表

| 技能 | 触发词 | 功能 |
|------|--------|------|
| 扫描热点 | `/monitor-hotspots` | 触发多数据源扫描，发现新热点 |
| 添加关键词 | `/add-keyword <关键词> [类别]` | 添加监控关键词 |
| 获取热点 | `/get-hotspots [搜索词] [来源] [时间]` | 获取热点列表，支持筛选 |
| 热门热点 | `/get-trending [数量] [最低分]` | 获取高分热门热点 |

## 数据源

| 数据源 | 类型 | 质量门槛 |
|--------|------|----------|
| Hacker News | 社区 | 投票 ≥ 10，评论 ≥ 5 |
| Reddit | 社区 | upvotes ≥ 20 |
| GitHub Trending | 社区 | stars ≥ 50 |
| TechCrunch AI | 媒体 | RSS 订阅 |
| The Verge AI | 媒体 | RSS 订阅 |
| OpenAI Blog | 官方 | RSS 订阅 |
| Anthropic Blog | 官方 | RSS 订阅 |
| Google AI Blog | 官方 | RSS 订阅 |
| Hugging Face Blog | 官方 | RSS 订阅 |

## 配置

在项目根目录的 `.env` 文件中配置：

```env
DEEPSEEK_API_KEY=sk-xxxxx
```

## License

MIT
