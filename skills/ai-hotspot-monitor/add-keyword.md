# /add-keyword

添加监控关键词。系统会严格按照关键词进行检索，只返回与关键词直接相关的内容。

## 前置条件

后端服务必须运行在 `http://localhost:3001`。

## 使用方法

```
/add-keyword <关键词> [类别]
```

### 参数

- `<关键词>` (必填) — 要监控的关键词，如 "GPT-5"、"Claude"、"Cursor"
- `[类别]` (可选) — 关键词类别：
  - `model` — 大模型相关
  - `tool` — 工具相关
  - `company` — 公司相关
  - `technology` — 技术相关
  - `general` — 通用（默认）

## 执行步骤

1. 调用添加关键词 API：

```bash
curl -s -X POST http://localhost:3001/api/keywords \
  -H "Content-Type: application/json" \
  -d '{"keyword": "Claude", "category": "model"}'
```

2. 解析返回结果，展示给用户

## 返回格式

```json
{
  "success": true,
  "data": {
    "id": 1,
    "keyword": "Claude",
    "category": "model",
    "is_active": 1,
    "created_at": "2025-06-14 10:30:00"
  }
}
```

## 输出示例

✅ 关键词添加成功！

- **关键词**: Claude
- **类别**: 大模型
- **状态**: 监控中

系统将严格按 "Claude" 进行检索，只返回直接涉及 Claude 的热点内容。

## 相关技能

- `/monitor-hotspots` — 立即扫描热点
- `/get-hotspots` — 获取热点列表
- `/get-trending` — 获取热门热点
