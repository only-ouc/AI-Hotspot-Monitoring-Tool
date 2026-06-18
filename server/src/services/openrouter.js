import axios from 'axios';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

dotenv.config({ path: path.join(__dirname, '../../../.env') });

// DeepSeek API 配置
const DEEPSEEK_API_URL = 'https://api.deepseek.com/v1/chat/completions';
const API_KEY = process.env.DEEPSEEK_API_KEY;

// DeepSeek V3 模型
const DEFAULT_MODEL = 'deepseek-chat';

console.log(`🤖 AI 模型: ${DEFAULT_MODEL}`);
console.log(`🔑 API Key: ${API_KEY ? '已配置' : '未配置'}`);

/**
 * 调用 DeepSeek API
 */
async function callAI(messages, model = DEFAULT_MODEL) {
  try {
    const response = await axios.post(
      DEEPSEEK_API_URL,
      {
        model,
        messages,
        temperature: 0.3,
        max_tokens: 1500,
      },
      {
        headers: {
          Authorization: `Bearer ${API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    return response.data.choices[0].message.content;
  } catch (error) {
    console.error('DeepSeek API 调用失败:', error.response?.data || error.message);
    throw error;
  }
}

/**
 * 安全解析 JSON
 */
function safeParseJSON(text) {
  try {
    return JSON.parse(text);
  } catch (e) {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      try {
        return JSON.parse(jsonMatch[0]);
      } catch (e2) {
        console.error('JSON 解析失败:', text);
      }
    }
    return null;
  }
}

/**
 * 综合分析热点价值（含关键词相关性判断）
 * @param {string} title - 标题
 * @param {string} content - 内容
 * @param {string} source - 来源
 * @param {string} author - 作者
 * @param {string[]} matchedKeywords - 匹配到的关键词列表
 */
export async function analyzeHotspotValue(title, content, source, author = '', matchedKeywords = []) {
  const keywordList = matchedKeywords.length > 0 ? matchedKeywords.join('、') : 'AI';

  const messages = [
    {
      role: 'system',
      content: `你是一个严格的 AI 信息筛选专家。用户关注的关键词是：${keywordList}

你的任务分两步：

**第一步：判断关键词相关性（必须先判断）**
判断这条内容与用户关键词 "${keywordList}" 的关系：
- "direct"：标题或正文直接提及、讨论、涉及关键词相关内容
- "indirect"：内容与关键词有关联，但不是主要话题（比如提到了相关的产品/公司/技术）
- "none"：内容与关键词没有实质关联，只是碰巧在同一个平台上出现

只有 keyword_relevance 为 "direct" 或 "indirect" 的内容才值得保留。如果为 "none"，必须拒绝。

**第二步：对相关内容进行价值评分（1-10分）**
- 9-10分：直接涉及关键词的重大新闻（产品发布、重大更新、官方公告）
- 7-8分：直接涉及关键词的一般新闻（行业动态、技术讨论）
- 5-6分：间接关联关键词的内容（相关公司/技术的周边新闻）
- 1-4分：关联度很低或内容质量差

**摘要要求：**
摘要必须从用户关键词的角度出发，说明这条内容与关键词 "${keywordList}" 有什么关系，而不是泛泛地介绍内容。

请返回严格的 JSON 格式（不要添加任何其他文字）：
{
  "is_valuable": true/false,
  "keyword_relevance": "direct/indirect/none",
  "relevance_reason": "一句话说明为什么与关键词相关/不相关",
  "score": 1-10,
  "source_reliability": "official/media/influencer/community/unknown",
  "author": "作者或来源名称",
  "category": "product/funding/research/opinion/tutorial/other",
  "key_points": ["要点1", "要点2", "要点3"],
  "summary": "50字以内的中文摘要，必须体现与关键词 ${keywordList} 的关系",
  "rejection_reason": "如果被拒绝，说明原因"
}`,
    },
    {
      role: 'user',
      content: `请分析以下内容与关键词 "${keywordList}" 的相关性：

标题：${title}
内容：${content || '无详细内容'}
来源：${source}
作者：${author || '未知'}`,
    },
  ];

  try {
    const result = await callAI(messages);
    const parsed = safeParseJSON(result);

    if (!parsed) {
      return {
        is_valuable: false,
        keyword_relevance: 'none',
        relevance_reason: 'AI 返回格式异常',
        score: 0,
        source_reliability: 'unknown',
        author: author || '未知',
        category: 'other',
        key_points: [],
        summary: title,
        rejection_reason: 'AI 解析失败',
      };
    }

    // 强制校验：如果 AI 判断不相关，必须拒绝
    if (parsed.keyword_relevance === 'none') {
      parsed.is_valuable = false;
      parsed.score = Math.min(parsed.score, 3);
    }

    return parsed;
  } catch (error) {
    console.error('热点价值分析失败:', error);
    return {
      is_valuable: false,
      keyword_relevance: 'none',
      relevance_reason: 'AI 服务异常',
      score: 0,
      source_reliability: 'unknown',
      author: author || '未知',
      category: 'other',
      key_points: [],
      summary: title,
      rejection_reason: 'AI 调用失败',
    };
  }
}

/**
 * 自动测试：评估已扫描热点的关键词相关性准确率
 * @param {string[]} keywords - 用户关键词列表
 * @param {number} sampleSize - 抽样数量
 */
export async function testRelevanceAccuracy(keywords, sampleSize = 10) {
  const { queryAll } = await import('../models/database.js');

  // 随机抽取最近的热点
  const samples = queryAll(`
    SELECT * FROM hotspots
    ORDER BY created_at DESC
    LIMIT ?
  `, [sampleSize]);

  if (!samples.length) {
    return { error: '没有可测试的热点数据', results: [] };
  }

  const keywordList = keywords.map(k => k.keyword).join('、');
  const results = [];

  for (const sample of samples) {
    try {
      const analysis = await analyzeHotspotValue(
        sample.title,
        sample.content || '',
        sample.source_platform,
        '',
        keywords.map(k => k.keyword)
      );

      results.push({
        id: sample.id,
        title: sample.title,
        source: sample.source_platform,
        keyword_relevance: analysis.keyword_relevance,
        relevance_reason: analysis.relevance_reason,
        score: analysis.score,
        is_valuable: analysis.is_valuable,
        verdict: analysis.keyword_relevance === 'none' ? '❌ 应过滤' : '✅ 保留',
      });
    } catch (e) {
      results.push({
        id: sample.id,
        title: sample.title,
        error: e.message,
      });
    }
  }

  // 统计
  const direct = results.filter(r => r.keyword_relevance === 'direct').length;
  const indirect = results.filter(r => r.keyword_relevance === 'indirect').length;
  const none = results.filter(r => r.keyword_relevance === 'none').length;
  const errors = results.filter(r => r.error).length;

  return {
    summary: {
      total: results.length,
      direct,
      indirect,
      none,
      errors,
      accuracy: `${Math.round(((direct + indirect) / results.length) * 100)}%`,
      shouldFilter: none,
    },
    results,
  };
}

/**
 * 生成热点摘要
 */
export async function generateSummary(title, content) {
  if (!content || content.length < 50) {
    return content || title;
  }

  const messages = [
    {
      role: 'system',
      content: '请用简洁的中文总结以下 AI 热点内容，突出关键信息，不超过 100 字。',
    },
    {
      role: 'user',
      content: `标题：${title}\n内容：${content}`,
    },
  ];

  try {
    return await callAI(messages);
  } catch (error) {
    console.error('摘要生成失败:', error);
    return content.substring(0, 100) + '...';
  }
}

export default {
  analyzeHotspotValue,
  generateSummary,
};
