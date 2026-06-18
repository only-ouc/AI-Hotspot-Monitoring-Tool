import { Router } from 'express';
import { queryAll, queryOne, run, runInsert, getLastInsertId } from '../models/database.js';

const router = Router();

/**
 * 获取所有关键词
 */
router.get('/', (req, res) => {
  try {
    const keywords = queryAll('SELECT * FROM keywords ORDER BY created_at DESC');
    res.json({ success: true, data: keywords });
  } catch (error) {
    console.error('获取关键词失败:', error);
    res.status(500).json({ success: false, error: '获取关键词失败' });
  }
});

/**
 * 添加关键词
 */
router.post('/', (req, res) => {
  try {
    const { keyword, category = 'general' } = req.body;

    if (!keyword || keyword.trim() === '') {
      return res.status(400).json({ success: false, error: '关键词不能为空' });
    }

    // 检查是否已存在
    const existing = queryOne('SELECT id FROM keywords WHERE keyword = ?', [keyword.trim()]);

    if (existing) {
      return res.status(400).json({ success: false, error: '关键词已存在' });
    }

    const newId = runInsert('INSERT INTO keywords (keyword, category) VALUES (?, ?)', [keyword.trim(), category]);

    const newKeyword = queryOne('SELECT * FROM keywords WHERE id = ?', [newId]);

    res.json({ success: true, data: newKeyword });
  } catch (error) {
    console.error('添加关键词失败:', error);
    res.status(500).json({ success: false, error: '添加关键词失败' });
  }
});

/**
 * 更新关键词
 */
router.put('/:id', (req, res) => {
  try {
    const { id } = req.params;
    const { keyword, category, is_active } = req.body;

    // 检查关键词是否存在
    const existing = queryOne('SELECT * FROM keywords WHERE id = ?', [id]);

    if (!existing) {
      return res.status(404).json({ success: false, error: '关键词不存在' });
    }

    run(`
      UPDATE keywords
      SET keyword = COALESCE(?, keyword),
          category = COALESCE(?, category),
          is_active = COALESCE(?, is_active),
          updated_at = CURRENT_TIMESTAMP
      WHERE id = ?
    `, [keyword, category, is_active, id]);

    const updated = queryOne('SELECT * FROM keywords WHERE id = ?', [id]);

    res.json({ success: true, data: updated });
  } catch (error) {
    console.error('更新关键词失败:', error);
    res.status(500).json({ success: false, error: '更新关键词失败' });
  }
});

/**
 * 删除关键词
 */
router.delete('/:id', (req, res) => {
  try {
    const { id } = req.params;

    // 检查关键词是否存在
    const existing = queryOne('SELECT * FROM keywords WHERE id = ?', [id]);

    if (!existing) {
      return res.status(404).json({ success: false, error: '关键词不存在' });
    }

    run('DELETE FROM keywords WHERE id = ?', [id]);

    res.json({ success: true, message: '关键词已删除' });
  } catch (error) {
    console.error('删除关键词失败:', error);
    res.status(500).json({ success: false, error: '删除关键词失败' });
  }
});

/**
 * 获取关键词相关的热点
 */
router.get('/:id/hotspots', (req, res) => {
  try {
    const { id } = req.params;

    const hotspots = queryAll(`
      SELECT * FROM hotspots
      WHERE keyword_id = ?
      ORDER BY score DESC, created_at DESC
    `, [id]);

    res.json({ success: true, data: hotspots });
  } catch (error) {
    console.error('获取关键词热点失败:', error);
    res.status(500).json({ success: false, error: '获取关键词热点失败' });
  }
});

export default router;
