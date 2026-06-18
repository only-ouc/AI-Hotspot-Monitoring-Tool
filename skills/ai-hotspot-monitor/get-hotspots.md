# /get-hotspots

获取已发现的热点列表，支持搜索和筛选。

## 前置条件

后端服务必须运行在 `http://localhost:3001`。

## 使用方法

```
/get-hotspots [关键词] [来源] [时间范围]
```

### 参数（均可选）

- `[关键词]` — 搜索标题或摘要中的文本
- `[来源]` — 筛选来源平台：`official`（官方博客）、`media`（科技媒体）、`community`（社区）
- `[时间范围]` — 筛选时间：`today`（今天）、`3days`（近3天）、`week`（近一周）

## 执行步骤

1. 获取热点列表：

```bash
curl -s http://localhost:3001/api/hotspots?limit=50
```

2. 如需搜索，获取后在标题和摘要中筛选

3. 解析返回结果，展示给用户

## 返回格式

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "热点标题",
      "summary": "AI 生成的摘要",
      "source_platform": "Hacker News",
      "score": 8,
      "ai_analysis": "{\"keyword_relevance\":\"direct\",\"relevance_reason\":\"...\",\"key_points\":[\"...\"],\"original_score\":234,\"original_comments\":56}",
      "created_at": "2025-06-14 10:30:00"
    }
  ],
  "pagination": { "total": 50, "limit": 50, "offset": 0 }
}
```

## 输出示例

共 35 条热点：

| # | 标题 | 来源 | 评分 | 投票 | 评论 |
|---|------|------|------|------|------|
| 1 | OpenAI 发布 GPT-5 | OpenAI Blog | 9 | — | — |
| 2 | Claude 4 突破性推理 | Anthropic Blog | 8 | — | — |
| 3 | Cursor 融资 1 亿美元 | TechCrunch AI | 7 | 342 | 89 |

## 相关技能

- `/monitor-hotspots` — 触发扫描
- `/get-trending` — 获取热门热点
- `/add-keyword` — 添加关键词
