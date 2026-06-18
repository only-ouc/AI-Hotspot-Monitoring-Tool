# /monitor-hotspots

触发多数据源扫描，发现与用户关键词相关的最新 AI 热点。

## 前置条件

后端服务必须运行在 `http://localhost:3001`。

## 使用方法

```
/monitor-hotspots
```

可选参数：
- `force` — 是否清空旧数据重新扫描（默认 false）

## 执行步骤

1. 调用扫描 API：

```bash
# 增量扫描（只扫描新内容）
curl -s -X POST http://localhost:3001/api/hotspots/scan \
  -H "Content-Type: application/json" \
  -d '{"force": false}'

# 清空旧数据重新扫描
curl -s -X POST http://localhost:3001/api/hotspots/scan \
  -H "Content-Type: application/json" \
  -d '{"force": true}'
```

2. 解析返回结果，展示给用户

## 返回格式

```json
{
  "success": true,
  "message": "扫描完成，发现 12 条新热点",
  "data": [
    {
      "id": 1,
      "title": "热点标题",
      "summary": "AI 生成的摘要",
      "score": 8,
      "source_platform": "Hacker News"
    }
  ]
}
```

## 输出示例

扫描完成，发现 12 条新热点：

1. **OpenAI 发布 GPT-5** (评分: 9/10) — 来源: OpenAI Blog
2. **Claude 4 实现突破性推理** (评分: 8/10) — 来源: Anthropic Blog
3. **Cursor 获得 1 亿美元融资** (评分: 7/10) — 来源: TechCrunch AI

数据源：Hacker News、Reddit、GitHub Trending、TechCrunch、The Verge、OpenAI/Anthropic/Google/Hugging Face 官方博客

## 相关技能

- `/add-keyword` — 添加监控关键词
- `/get-hotspots` — 获取热点列表
- `/get-trending` — 获取热门热点
