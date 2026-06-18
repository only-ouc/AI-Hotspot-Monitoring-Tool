import axios from 'axios';
import RSSParser from 'rss-parser';
import { queryAll, queryOne, run, runInsert } from '../models/database.js';
import { analyzeHotspotValue } from './openrouter.js';
import { broadcast } from '../index.js';

const rssParser = new RSSParser({
  headers: { 'User-Agent': 'AI-Hotspot-Monitor/1.0' },
  timeout: 10000,
});

// ============================================
// 数据源定义
// ============================================

/**
 * Hacker News 数据源
 * 质量门槛：score >= 10, comments >= 5
 */
const hackernews = {
  name: 'Hacker News',
  baseUrl: 'https://hacker-news.firebaseio.com/v0',

  async fetch() {
    try {
      const { data: ids } = await axios.get(`${this.baseUrl}/topstories.json`, { timeout: 10000 });
      const topIds = ids.slice(0, 50);
      const stories = [];

      for (const id of topIds) {
        try {
          const { data } = await axios.get(`${this.baseUrl}/item/${id}.json`, { timeout: 5000 });
          if (!data || !data.title) continue;

          // 硬性门槛：投票 >= 10，评论 >= 5
          if ((data.score || 0) < 10 || (data.descendants || 0) < 5) continue;

          stories.push({
            title: data.title,
            content: data.text || '',
            url: data.url || `https://news.ycombinator.com/item?id=${id}`,
            source: 'Hacker News',
            author: data.by || '',
            score: data.score,
            comments: data.descendants,
            published_at: data.time ? new Date(data.time * 1000).toISOString() : null,
            meta: { hn_id: id },
          });
        } catch (e) {
          // 跳过单个失败
        }
      }

      console.log(`📰 Hacker News: 获取到 ${stories.length} 条高质量帖子`);
      return stories;
    } catch (error) {
      console.error('Hacker News 获取失败:', error.message);
      return [];
    }
  },
};

/**
 * Reddit 数据源
 * 质量门槛：score >= 20 (upvotes)
 * 目标子版：MachineLearning, artificial, LocalLLaMA, ChatGPT, OpenAI
 */
const reddit = {
  name: 'Reddit',
  subreddits: ['MachineLearning', 'artificial', 'LocalLLaMA', 'ChatGPT', 'OpenAI', 'singularity'],

  async fetch() {
    const stories = [];

    for (const sub of this.subreddits) {
      try {
        const { data } = await axios.get(`https://www.reddit.com/r/${sub}/hot.json?limit=25`, {
          headers: { 'User-Agent': 'AI-Hotspot-Monitor/1.0' },
          timeout: 10000,
        });

        const posts = data?.data?.children || [];
        for (const post of posts) {
          const p = post.data;
          if (!p || !p.title) continue;

          // 硬性门槛：upvotes >= 20
          if ((p.score || 0) < 20) continue;

          // 跳过纯图片/视频帖
          if (p.post_hint === 'image' || p.post_hint === 'hosted:video') continue;

          stories.push({
            title: p.title,
            content: (p.selftext || '').substring(0, 500),
            url: p.url?.startsWith('http') ? p.url : `https://reddit.com${p.permalink}`,
            source: `Reddit r/${sub}`,
            author: p.author || '',
            score: p.score,
            comments: p.num_comments || 0,
            published_at: p.created_utc ? new Date(p.created_utc * 1000).toISOString() : null,
            meta: { subreddit: sub, reddit_id: p.id },
          });
        }
      } catch (e) {
        console.error(`Reddit r/${sub} 获取失败:`, e.message);
      }
    }

    console.log(`📰 Reddit: 获取到 ${stories.length} 条高质量帖子`);
    return stories;
  },
};

/**
 * GitHub Trending 数据源
 * 质量门槛：stars >= 50
 */
const github = {
  name: 'GitHub',
  aiKeywords: ['ai', 'llm', 'gpt', 'machine-learning', 'deep-learning', 'neural-network', 'transformer', 'diffusion', 'chatbot', 'agent', 'rag', 'embedding'],

  async fetch() {
    const stories = [];

    try {
      // 使用非官方 GitHub Trending API
      const { data } = await axios.get('https://api.gitterapp.com/repositories?language=&since=daily', {
        timeout: 15000,
        headers: { 'User-Agent': 'AI-Hotspot-Monitor/1.0' },
      }).catch(() => {
        // 备用：直接从 GitHub 搜索
        return axios.get('https://api.github.com/search/repositories?q=ai+llm+created:>2025-01-01&sort=stars&order=desc&per_page=30', {
          timeout: 15000,
          headers: { 'User-Agent': 'AI-Hotspot-Monitor/1.0' },
        });
      });

      const repos = Array.isArray(data) ? data : (data?.items || []);

      for (const repo of repos) {
        const stars = repo.stars || repo.stargazers_count || 0;
        if (stars < 50) continue;

        // 检查是否与 AI 相关
        const topics = (repo.topics || []).join(' ').toLowerCase();
        const desc = (repo.description || '').toLowerCase();
        const name = (repo.name || '').toLowerCase();
        const isAI = this.aiKeywords.some(kw =>
          topics.includes(kw) || desc.includes(kw) || name.includes(kw)
        );

        if (!isAI) continue;

        stories.push({
          title: `${repo.full_name || repo.name}: ${repo.description || 'No description'}`,
          content: repo.description || '',
          url: repo.html_url || repo.url,
          source: 'GitHub Trending',
          author: repo.owner?.login || repo.author || '',
          score: stars,
          comments: repo.forks || repo.forks_count || 0,
          meta: { stars, language: repo.language },
        });
      }

      console.log(`📰 GitHub: 获取到 ${stories.length} 条 AI 相关仓库`);
    } catch (error) {
      console.error('GitHub 获取失败:', error.message);
    }

    return stories;
  },
};

/**
 * RSS 订阅数据源
 * 来源：TechCrunch AI, The Verge AI, MIT Tech Review 等
 */
const rssFeeds = {
  name: 'RSS',
  feeds: [
    { url: 'https://techcrunch.com/category/artificial-intelligence/feed/', name: 'TechCrunch AI' },
    { url: 'https://www.theverge.com/rss/ai-artificial-intelligence/index.xml', name: 'The Verge AI' },
    { url: 'https://www.technologyreview.com/feed/', name: 'MIT Tech Review' },
    { url: 'https://openai.com/blog/rss.xml', name: 'OpenAI Blog' },
    { url: 'https://www.anthropic.com/feed.xml', name: 'Anthropic Blog' },
    { url: 'https://blog.google/technology/ai/rss/', name: 'Google AI Blog' },
    { url: 'https://huggingface.co/blog/feed.xml', name: 'Hugging Face Blog' },
  ],

  async fetch() {
    const stories = [];

    for (const feed of this.feeds) {
      try {
        const result = await rssParser.parseURL(feed.url);
        const items = (result.items || []).slice(0, 15);

        for (const item of items) {
          if (!item.title) continue;

          // 清理 HTML 内容
          const content = (item.contentSnippet || item.content || '')
            .replace(/<[^>]*>/g, '')
            .substring(0, 500);

          stories.push({
            title: item.title,
            content,
            url: item.link || '',
            source: feed.name,
            author: item.creator || item.author || '',
            score: 50, // 媒体来源默认给较高分
            comments: 0,
            meta: { pubDate: item.pubDate, feed: feed.name },
          });
        }
      } catch (e) {
        console.error(`RSS ${feed.name} 获取失败:`, e.message);
      }
    }

    console.log(`📰 RSS: 获取到 ${stories.length} 条文章`);
    return stories;
  },
};

// ============================================
// 核心扫描逻辑
// ============================================

/**
 * 精确匹配单个关键词
 */
function matchSingleKeyword(text, keyword) {
  const kw = keyword.toLowerCase().trim();
  if (!kw) return false;
  const hasChinese = /[一-鿿]/.test(kw);
  if (hasChinese) {
    return text.includes(kw);
  } else {
    const escaped = kw.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    return new RegExp(`\\b${escaped}\\b`, 'i').test(text);
  }
}

/**
 * 返回匹配到的关键词列表
 */
function getMatchedKeywords(text, keywords) {
  const lower = text.toLowerCase();
  return keywords
    .filter(kw => matchSingleKeyword(lower, kw.keyword))
    .map(kw => kw.keyword);
}

/**
 * 关键词匹配（精确）
 */
function isMatchKeywords(text, keywords) {
  return getMatchedKeywords(text, keywords).length > 0;
}

/**
 * 安全解析 JSON
 */
function safeParseJSON(text) {
  try {
    return JSON.parse(text);
  } catch (e) {
    const m = text.match(/\{[\s\S]*\}/);
    if (m) try { return JSON.parse(m[0]); } catch (_) {}
    return null;
  }
}

/**
 * 扫描热点（多数据源 + 规则优先 + AI 兜底）
 */
export async function scanHotspots() {
  const results = [];
  const keywords = queryAll('SELECT * FROM keywords WHERE is_active = 1');

  if (!keywords.length) {
    console.log('⚠️ 没有设置关键词，请先添加关键词');
    return results;
  }

  console.log(`📡 开始扫描... 关键词: ${keywords.map(k => k.keyword).join(', ')}`);

  // 并行获取所有数据源
  const [hnStories, redditStories, githubStories, rssStories] = await Promise.all([
    hackernews.fetch(),
    reddit.fetch(),
    github.fetch(),
    rssFeeds.fetch(),
  ]);

  const allStories = [...hnStories, ...redditStories, ...githubStories, ...rssStories];
  console.log(`📊 共获取 ${allStories.length} 条原始内容`);

  let matchCount = 0;
  let passedCount = 0;

  for (const story of allStories) {
    try {
      // 第一步：关键词匹配（规则过滤）
      const fullText = `${story.title} ${story.content}`;
      const matchedKws = getMatchedKeywords(fullText, keywords);
      if (matchedKws.length === 0) continue;
      matchCount++;

      // 第二步：URL 去重
      const existing = queryOne('SELECT id FROM hotspots WHERE source_url = ?', [story.url]);
      if (existing) continue;

      console.log(`🎯 匹配: [${story.source}] ${story.title}`);

      // 第三步：AI 评估（只有通过前两步的才调 AI）
      let analysis;
      try {
        analysis = await analyzeHotspotValue(story.title, story.content, story.source, story.author, matchedKws);
      } catch (e) {
        console.error(`AI 评估失败: ${e.message}`);
        // AI 失败时，根据来源和分数决定
        analysis = {
          is_valuable: story.score >= 30,
          score: Math.min(8, Math.floor(story.score / 10) + 5),
          source_reliability: story.source.includes('Reddit') ? 'community' : story.source.includes('GitHub') ? 'community' : 'media',
          author: story.author,
          category: 'other',
          key_points: [],
          summary: story.title,
        };
      }

      // 第四步：过滤不相关和低价值内容
      if (!analysis.is_valuable || analysis.keyword_relevance === 'none' || analysis.score < 6) {
        console.log(`❌ 过滤: ${story.title} (相关性: ${analysis.keyword_relevance}, 评分: ${analysis.score}, 原因: ${analysis.relevance_reason || analysis.rejection_reason})`);
        continue;
      }

      passedCount++;

      // 第五步：保存
      const newId = runInsert(`
        INSERT INTO hotspots (title, summary, content, source_url, source_platform, score, is_fake, ai_analysis)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `, [
        story.title,
        analysis.summary || story.title,
        story.content,
        story.url,
        story.source,
        analysis.score,
        0,
        JSON.stringify({
          ...analysis,
          original_score: story.score,
          original_comments: story.comments,
          source_detail: story.source,
          published_at: story.published_at || null,
        }),
      ]);

      const hotspot = {
        id: newId,
        title: story.title,
        summary: analysis.summary || story.title,
        score: analysis.score,
        source_platform: story.source,
      };

      results.push(hotspot);

      broadcast({ type: 'new_hotspot', data: hotspot });

      console.log(`🔥 发现: [${story.source}] ${story.title} (${analysis.score}/10)`);
    } catch (e) {
      console.error(`处理失败: ${story.title} - ${e.message}`);
    }
  }

  console.log(`📊 扫描完成: 原始 ${allStories.length} 条, 关键词匹配 ${matchCount} 条, 最终通过 ${passedCount} 条`);
  return results;
}

/**
 * 手动添加热点
 */
export async function addManualHotspot(title, content, source, url, author = '') {
  const newId = runInsert(`
    INSERT INTO hotspots (title, summary, content, source_url, source_platform, score, is_fake, ai_analysis)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `, [
    title,
    content || title,
    content,
    url,
    source,
    8,
    0,
    JSON.stringify({ author, source_type: 'manual' }),
  ]);

  return { id: newId, title, summary: content || title, score: 8 };
}

export default { scanHotspots, addManualHotspot };
