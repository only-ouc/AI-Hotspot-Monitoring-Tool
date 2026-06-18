import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { WebSocketServer } from 'ws';
import http from 'http';
import { initDatabase } from './models/database.js';
import { setupCronJobs } from './services/scheduler.js';
import keywordRoutes from './routes/keywords.js';
import hotspotRoutes from './routes/hotspots.js';
import notificationRoutes from './routes/notifications.js';

dotenv.config({ path: '../.env' });

const app = express();
const PORT = process.env.PORT || 3001;

// 中间件
app.use(cors());
app.use(express.json());

// API 路由
app.use('/api/keywords', keywordRoutes);
app.use('/api/hotspots', hotspotRoutes);
app.use('/api/notifications', notificationRoutes);

// 健康检查
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// 创建 HTTP 服务器
const server = http.createServer(app);

// WebSocket 服务器
const wss = new WebSocketServer({ server });

wss.on('connection', (ws) => {
  console.log('客户端已连接');

  ws.on('close', () => {
    console.log('客户端已断开');
  });
});

// 广播消息到所有客户端
export function broadcast(data) {
  wss.clients.forEach((client) => {
    if (client.readyState === 1) {
      client.send(JSON.stringify(data));
    }
  });
}

// 初始化数据库并启动服务器
async function startServer() {
  try {
    // 初始化数据库
    await initDatabase();
    console.log('✅ 数据库初始化完成');

    // 设置定时任务
    setupCronJobs();
    console.log('✅ 定时任务已配置');

    // 启动服务器
    server.listen(PORT, () => {
      console.log(`🚀 服务器已启动: http://localhost:${PORT}`);
      console.log(`📡 WebSocket 已启动: ws://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('❌ 服务器启动失败:', error);
    process.exit(1);
  }
}

startServer();
