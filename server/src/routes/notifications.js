import { Router } from 'express';
import { queryAll, run, getLastInsertId } from '../models/database.js';
import { testNotification } from '../services/notification.js';

const router = Router();

/**
 * 获取通知历史
 */
router.get('/', async (req, res) => {
  try {
    const { limit = 50 } = req.query;

    const notifications = queryAll(`
      SELECT n.*, h.title, h.score
      FROM notifications n
      LEFT JOIN hotspots h ON n.hotspot_id = h.id
      ORDER BY n.created_at DESC
      LIMIT ?
    `, [parseInt(limit)]);

    res.json({ success: true, data: notifications });
  } catch (error) {
    console.error('获取通知历史失败:', error);
    res.status(500).json({ success: false, error: '获取通知历史失败' });
  }
});

/**
 * 测试通知
 */
router.post('/test', async (req, res) => {
  try {
    const { channel = 'email' } = req.body;

    const result = await testNotification(channel);

    res.json({
      success: true,
      message: '测试通知已发送',
      data: result,
    });
  } catch (error) {
    console.error('测试通知失败:', error);
    res.status(500).json({ success: false, error: '测试通知失败' });
  }
});

export default router;
