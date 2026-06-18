import { Router } from 'express';
import { queryAll, queryOne, run, getLastInsertId } from '../models/database.js';
import { manualScan } from '../services/scheduler.js';
import { addManualHotspot } from '../services/scanner.js';
import { testRelevanceAccuracy } from '../services/openrouter.js';

const router = Router();

/**
 * 获取热点列表
 */
router.get('/', (req, res) => {
  try {
    const { limit = 50, offset = 0, sort = 'created_at', order = 'DESC' } = req.query;

    // 验证排序字段
    const allowedSorts = ['created_at', 'score', 'title'];
    const sortField = allowedSorts.includes(sort) ? sort : 'created_at';
    const sortOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

    const hotspots = queryAll(`
      SELECT h.*, k.keyword
      FROM hotspots h
      LEFT JOIN keywords k ON h.keyword_id = k.id
      ORDER BY h.${sortField} ${sortOrder}
      LIMIT ? OFFSET ?
    `, [parseInt(limit), parseInt(offset)]);

    const totalResult = queryOne('SELECT COUNT(*) as count FROM hotspots');
    const total = totalResult?.count || 0;

    res.json({
      success: true,
      data: hotspots,
      pagination: {
        total,
        limit: parseInt(limit),
        offset: parseInt(offset),
      },
    });
  } catch (error) {
    console.error('获取热点列表失败:', error);
    res.status(500).json({ success: false, error: '获取热点列表失败' });
  }
});

/**
 * 获取热门热点（按评分排序）
 */
router.get('/trending', (req, res) => {
  try {
    const { limit = 10, min_score = 5 } = req.query;

    const hotspots = queryAll(`
      SELECT h.*, k.keyword
      FROM hotspots h
      LEFT JOIN keywords k ON h.keyword_id = k.id
      WHERE h.score >= ?
      ORDER BY h.score DESC, h.created_at DESC
      LIMIT ?
    `, [parseInt(min_score), parseInt(limit)]);

    res.json({ success: true, data: hotspots });
  } catch (error) {
    console.error('获取热门热点失败:', error);
    res.status(500).json({ success: false, error: '获取热门热点失败' });
  }
});

/**
 * 获取单个热点详情
 */
router.get('/:id', (req, res) => {
  try {
    const { id } = req.params;

    const hotspot = queryOne(`
      SELECT h.*, k.keyword
      FROM hotspots h
      LEFT JOIN keywords k ON h.keyword_id = k.id
      WHERE h.id = ?
    `, [id]);

    if (!hotspot) {
      return res.status(404).json({ success: false, error: '热点不存在' });
    }

    res.json({ success: true, data: hotspot });
  } catch (error) {
    console.error('获取热点详情失败:', error);
    res.status(500).json({ success: false, error: '获取热点详情失败' });
  }
});

/**
 * 手动触发扫描
 */
router.post('/scan', async (req, res) => {
  try {
    const { force = false } = req.body;

    // 如果强制扫描，先清空旧数据
    if (force) {
      console.log('🗑️ 清空旧热点数据...');
      run('DELETE FROM hotspots');
    }

    console.log('🔍 手动触发扫描...');
    const results = await manualScan();
    res.json({
      success: true,
      message: `扫描完成，发现 ${results.length} 条新热点`,
      data: results,
    });
  } catch (error) {
    console.error('手动扫描失败:', error);
    res.status(500).json({ success: false, error: error.message || '扫描失败' });
  }
});

/**
 * 清空所有热点
 */
router.delete('/clear/all', async (req, res) => {
  try {
    run('DELETE FROM hotspots');
    res.json({ success: true, message: '所有热点已清空' });
  } catch (error) {
    console.error('清空热点失败:', error);
    res.status(500).json({ success: false, error: '清空热点失败' });
  }
});

/**
 * 手动添加热点
 */
router.post('/', async (req, res) => {
  try {
    const { title, content, source, url } = req.body;

    if (!title) {
      return res.status(400).json({ success: false, error: '标题不能为空' });
    }

    const result = await addManualHotspot(title, content || '', source || '手动添加', url || '');

    res.json({ success: true, data: result });
  } catch (error) {
    console.error('添加热点失败:', error);
    res.status(500).json({ success: false, error: '添加热点失败' });
  }
});

/**
 * 删除热点
 */
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;

    const existing = queryOne('SELECT * FROM hotspots WHERE id = ?', [id]);

    if (!existing) {
      return res.status(404).json({ success: false, error: '热点不存在' });
    }

    run('DELETE FROM hotspots WHERE id = ?', [id]);

    res.json({ success: true, message: '热点已删除' });
  } catch (error) {
    console.error('删除热点失败:', error);
    res.status(500).json({ success: false, error: '删除热点失败' });
  }
});

/**
 * 获取热点统计
 */
router.get('/stats/overview', (req, res) => {
  try {
    const stats = {
      total: queryOne('SELECT COUNT(*) as count FROM hotspots')?.count || 0,
      today: queryOne("SELECT COUNT(*) as count FROM hotspots WHERE DATE(created_at) = DATE('now')")?.count || 0,
      highScore: queryOne('SELECT COUNT(*) as count FROM hotspots WHERE score >= 7')?.count || 0,
      fake: queryOne('SELECT COUNT(*) as count FROM hotspots WHERE is_fake = 1')?.count || 0,
    };

    res.json({ success: true, data: stats });
  } catch (error) {
    console.error('获取统计信息失败:', error);
    res.status(500).json({ success: false, error: '获取统计信息失败' });
  }
});

/**
 * 自动测试：评估关键词相关性准确率
 */
router.post('/test-relevance', async (req, res) => {
  try {
    const { sampleSize = 10 } = req.body;
    const keywords = queryAll('SELECT * FROM keywords WHERE is_active = 1');

    if (!keywords.length) {
      return res.status(400).json({ success: false, error: '请先添加关键词' });
    }

    console.log('🧪 开始相关性测试...');
    const result = await testRelevanceAccuracy(keywords, sampleSize);
    console.log(`🧪 测试完成: ${JSON.stringify(result.summary)}`);

    res.json({ success: true, data: result });
  } catch (error) {
    console.error('相关性测试失败:', error);
    res.status(500).json({ success: false, error: error.message || '测试失败' });
  }
});

export default router;
