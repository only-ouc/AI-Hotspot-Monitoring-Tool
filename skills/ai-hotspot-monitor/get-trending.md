# /get-trending

获取高分热门热点，按 AI 评分排序。

## 前置条件

后端服务必须运行在 `http://localhost:3001`。

## 使用方法

```
/get-trending [数量] [最低分数]
```

### 参数（均可选）

- `[数量]` — 返回的热点数量（默认 10，最大 50）
- `[最低分数]` — 最低分数阈值（默认 5）

## 执行步骤

1. 获取热门热点：

```bash
curl -s "http://localhost:3001/api/hotspots/trending?limit=10&min_score=7"
```

2. 解析返回结果，展示给用户

## 返回格式

```json
{
  "success": true,
  "data": [
    {
      "id": 1,
      "title": "热点标题",
      "summary": "AI 生成的摘要",
      "source_platform": "OpenAI Blog",
      "score": 9,
      "ai_analysis": "{\"keyword_relevance\":\"direct\",\"relevance_reason\":\"直接涉及关键词\",\"key_points\":[\"要点1\",\"要点2\"]}"
    }
  ]
}
```

## 输出示例

🔥 Top 5 热门热点：

1. **OpenAI 发布 GPT-5** ⭐ 9/10
   - 来源: OpenAI Blog | 2小时前
   - 相关性: 直接相关
   - 要点: 多模态能力大幅提升、推理能力提升 40%

2. **Claude 4 实现突破性推理** ⭐ 8/10
   - 来源: Anthropic Blog | 5小时前
   - 相关性: 直接相关
   - 要点: 数学推理表现优异

## 相关技能

- `/monitor-hotspots` — 触发扫描
- `/get-hotspots` — 获取完整列表
- `/add-keyword` — 添加关键词
