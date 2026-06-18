# AI 热点监控工具

实时追踪 AI 领域最新动态，让你走在吃瓜第一线！

## ✨ 功能特性

- 🔍 **关键词监控** - 自定义关键词，实时追踪相关热点
- 🌐 **自动发现** - 定时扫描 AI 全领域最新热点
- 🤖 **AI 分析** - 智能识别真假热点，评分排序
- 🔔 **即时通知** - 浏览器推送 + 邮件通知
- 🎨 **赛博朋克 UI** - 独特的"热点雷达"界面设计

## 🛠️ 技术栈

- **前端**: React 18 + TypeScript + Tailwind CSS + Framer Motion
- **后端**: Node.js + Express + SQLite
- **AI**: OpenRouter API
- **通知**: WebSocket + Web Push API

## 🚀 快速开始

### 1. 安装依赖
```bash
npm run install:all
```

### 2. 配置环境变量
复制 `.env.example` 到 `.env` 并填入你的 API Key：
```bash
cp .env.example .env
```

### 3. 启动开发服务器
```bash
npm run dev
```

访问 http://localhost:5173 查看应用

## 📁 项目结构

```
ai-hotspot-monitoring-tool/
├── client/          # 前端 React 应用
│   ├── src/
│   │   ├── components/  # UI 组件
│   │   ├── pages/       # 页面
│   │   ├── stores/      # 状态管理
│   │   └── utils/       # 工具函数
│   └── package.json
├── server/          # 后端 Express 应用
│   ├── src/
│   │   ├── routes/      # API 路由
│   │   ├── services/    # 业务逻辑
│   │   ├── models/      # 数据模型
│   │   └── utils/       # 工具函数
│   └── package.json
├── skills/          # Agent Skills
└── package.json
```

## 📝 API 文档

### 关键词管理
- `GET /api/keywords` - 获取所有关键词
- `POST /api/keywords` - 添加关键词
- `DELETE /api/keywords/:id` - 删除关键词

### 热点管理
- `GET /api/hotspots` - 获取热点列表
- `GET /api/hotspots/trending` - 获取热门热点
- `POST /api/hotspots/scan` - 手动触发扫描

### 通知
- `GET /api/notifications` - 获取通知历史
- `POST /api/notifications/test` - 测试通知

## 🤖 Agent Skills

本工具封装为 Agent Skills，可供其他 AI 调用：

```bash
# 安装技能
claude plugin install ./skills/ai-hotspot-monitor

# 使用技能
/monitor-hotspots
/add-keyword "GPT-5"
/get-trending
```

## 📄 License

MIT
