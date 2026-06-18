import { Router } from 'express';
import { getTrustedSources, getInfluencers } from '../services/scanner.js';

const router = Router();

/**
 * 获取可靠信息源列表
 */
router.get('/trusted', (req, res) => {
  try {
    const sources = getTrustedSources();
    res.json({ success: true, data: sources });
  } catch (error) {
    console.error('获取信息源失败:', error);
    res.status(500).json({ success: false, error: '获取信息源失败' });
  }
});

/**
 * 获取关键词相关的大 V
 */
router.get('/influencers/:keyword', (req, res) => {
  try {
    const { keyword } = req.params;
    const influencers = getInfluencers(keyword);
    res.json({ success: true, data: influencers });
  } catch (error) {
    console.error('获取大V失败:', error);
    res.status(500).json({ success: false, error: '获取大V失败' });
  }
});

/**
 * 获取所有大 V 配置
 */
router.get('/influencers', (req, res) => {
  try {
    // 返回完整的大 V 配置
    const allInfluencers = {
      'OpenAI 相关': ['@OpenAI', '@sama', '@maboroshi'],
      'Anthropic 相关': ['@AnthropicAI', '@AmandaAskell', '@DarioAmodei'],
      'Google 相关': ['@GoogleDeepMind', '@GoogleAI', '@JeffDean'],
      'Meta 相关': ['@MetaAI', '@ylecun'],
      'LLM 领域': ['@ylecun', '@DrJimFan', '@kaborez'],
      'AI 编程': ['@cursor_ai', '@getcursor', '@GitHubCopilot'],
    };
    res.json({ success: true, data: allInfluencers });
  } catch (error) {
    console.error('获取大V配置失败:', error);
    res.status(500).json({ success: false, error: '获取大V配置失败' });
  }
});

export default router;
