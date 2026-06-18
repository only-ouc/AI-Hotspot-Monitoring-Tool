import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ExternalLink, Clock, TrendingUp, AlertTriangle,
  CheckCircle, ChevronDown, ChevronUp,
  User, MessageSquare, Bookmark, ThumbsUp, Flame
} from 'lucide-react';
import { Hotspot } from '../stores/hotspotStore';

interface HotspotCardProps {
  hotspot: Hotspot;
  index: number;
  allExpanded?: boolean;
}

function getHeatmapClass(score: number): string {
  if (score >= 8) return 'heatmap-critical';
  if (score >= 6) return 'heatmap-high';
  if (score >= 4) return 'heatmap-medium';
  return 'heatmap-low';
}

function formatTime(dateString: string): string {
  if (!dateString) return '';
  const d = new Date(dateString);
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const mins = String(d.getMinutes()).padStart(2, '0');
  return `${month}-${day} ${hours}:${mins}`;
}

function getTimeAgo(dateString: string): string {
  const now = new Date();
  const date = new Date(dateString);
  const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  if (seconds < 60) return '刚刚';
  if (seconds < 3600) return `${Math.floor(seconds / 60)}分钟前`;
  if (seconds < 86400) return `${Math.floor(seconds / 3600)}小时前`;
  return `${Math.floor(seconds / 86400)}天前`;
}

function getSourceIcon(source: string): string {
  const map: Record<string, string> = {
    'OpenAI Blog': '🤖', 'Anthropic News': '🧠', 'Google AI Blog': '🔍',
    'Hugging Face Blog': '🤗', 'TechCrunch AI': '📱', 'The Verge AI': '⚡',
    'MIT Tech Review': '🔬', 'Hacker News': '🟧', 'GitHub Trending': '🐙',
  };
  for (const [key, val] of Object.entries(map)) {
    if (source.includes(key) || source.includes(key.replace(' Blog', ''))) return val;
  }
  if (source.includes('Reddit')) return '🟠';
  return '📰';
}

function getCategoryLabel(category: string): { label: string; color: string } {
  const map: Record<string, { label: string; color: string }> = {
    'product': { label: '产品发布', color: 'bg-cyber-blue/20 text-cyber-blue' },
    'funding': { label: '融资', color: 'bg-cyber-green/20 text-cyber-green' },
    'research': { label: '研究', color: 'bg-cyber-purple/20 text-cyber-purple' },
    'opinion': { label: '观点', color: 'bg-cyber-yellow/20 text-cyber-yellow' },
    'tutorial': { label: '教程', color: 'bg-gray-500/20 text-gray-400' },
    'other': { label: '动态', color: 'bg-cyber-orange/20 text-cyber-orange' },
  };
  return map[category] || map['other'];
}

function getReliabilityBadge(reliability: string): { label: string; color: string } {
  const map: Record<string, { label: string; color: string }> = {
    'official': { label: '官方', color: 'text-cyber-green' },
    'media': { label: '媒体', color: 'text-cyber-blue' },
    'influencer': { label: '大V', color: 'text-cyber-purple' },
    'community': { label: '社区', color: 'text-cyber-yellow' },
    'unknown': { label: '来源', color: 'text-gray-500' },
  };
  return map[reliability] || map['unknown'];
}

export default function HotspotCard({ hotspot, index, allExpanded = false }: HotspotCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);

  const expanded = allExpanded || isExpanded;

  let ai: any = {};
  try { ai = hotspot.ai_analysis ? JSON.parse(hotspot.ai_analysis) : {}; } catch (e) { ai = {}; }

  const reliability = getReliabilityBadge(ai.source_reliability || 'unknown');
  const category = getCategoryLabel(ai.category || 'other');
  const originalScore = ai.original_score;
  const originalComments = ai.original_comments;
  const publishedAt = ai.published_at;
  const relevanceReason = ai.relevance_reason || ai.relevance_detail || '';
  const keywordRelevance = ai.keyword_relevance || '';

  // 相关性标签
  const relevanceBadge = keywordRelevance === 'direct'
    ? { label: '直接相关', color: 'text-cyber-green bg-cyber-green/10 border-cyber-green/20' }
    : keywordRelevance === 'indirect'
    ? { label: '间接相关', color: 'text-cyber-yellow bg-cyber-yellow/10 border-cyber-yellow/20' }
    : null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
      className="card group relative overflow-hidden"
    >
      <div className={`absolute top-0 left-0 right-0 h-1 ${getHeatmapClass(hotspot.score)}`} />
      <div className="pt-4">

        {/* 顶部：来源 + 分类 + 可信度 */}
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2 flex-wrap gap-y-1">
            <span className="text-lg">{getSourceIcon(hotspot.source_platform)}</span>
            <span className="text-sm font-medium text-gray-300">{hotspot.source_platform}</span>
            <span className={`flex items-center space-x-1 text-xs ${reliability.color}`}>
              <CheckCircle className="w-3 h-3" />
              <span>{reliability.label}</span>
            </span>
            <span className={`text-xs px-2 py-0.5 rounded-full ${category.color}`}>{category.label}</span>
            {relevanceBadge && (
              <span className={`text-xs px-2 py-0.5 rounded-full border ${relevanceBadge.color}`}>{relevanceBadge.label}</span>
            )}
          </div>
          <div className="flex items-center space-x-2 opacity-0 group-hover:opacity-100 transition-opacity">
            <button onClick={() => setIsBookmarked(!isBookmarked)} className={`p-1 rounded transition-colors ${isBookmarked ? 'text-cyber-yellow' : 'text-gray-500 hover:text-cyber-yellow'}`}>
              <Bookmark className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* 标题 */}
        <h3 className="text-lg font-semibold text-white group-hover:text-cyber-blue transition-colors mb-2 leading-snug">
          {hotspot.title}
        </h3>

        {/* 摘要 + AI生成标注 */}
        <div className="mb-3">
          <p className="text-gray-300 text-sm leading-relaxed">{hotspot.summary}</p>
          <span className="text-[10px] text-gray-600 mt-1 inline-block">✨ AI 生成摘要</span>
        </div>

        {/* 关键要点 + AI 分析理由 */}
        {((ai.key_points && ai.key_points.length > 0) || relevanceReason) && (
          <div className="mb-3">
            <button onClick={() => setIsExpanded(!expanded)} className="flex items-center space-x-1 text-xs text-cyber-blue hover:text-cyber-purple transition-colors">
              {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              <span>{expanded ? '收起详情' : '展开 AI 分析'}</span>
            </button>
            <AnimatePresence>
              {expanded && (
                <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="overflow-hidden">
                  {/* AI 相关性判断 */}
                  {relevanceReason && (
                    <div className="mt-2 p-2.5 rounded-lg bg-cyber-blue/5 border border-cyber-blue/10">
                      <p className="text-xs text-gray-400 leading-relaxed">
                        <span className="text-cyber-blue font-medium">相关性判断：</span>{relevanceReason}
                      </p>
                    </div>
                  )}
                  {/* 关键要点 */}
                  {ai.key_points && ai.key_points.length > 0 && (
                    <ul className="mt-2 space-y-1">
                      {ai.key_points.map((point: string, i: number) => (
                        <li key={i} className="flex items-start space-x-2 text-sm text-gray-400">
                          <span className="text-cyber-blue mt-1">•</span>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        )}

        {/* 底部信息栏 */}
        <div className="flex items-center justify-between pt-3 border-t border-cyber-border">
          <div className="flex items-center space-x-3 flex-wrap gap-y-1">
            {/* AI 评分 */}
            <div className="flex items-center space-x-1">
              <TrendingUp className="w-4 h-4 text-cyber-blue" />
              <span className="text-sm font-bold text-cyber-blue">{hotspot.score}/10</span>
            </div>

            {/* 原始投票数 */}
            {originalScore > 0 && (
              <div className="flex items-center space-x-1 text-gray-500" title="原始平台投票/点赞数">
                <ThumbsUp className="w-3 h-3" />
                <span className="text-xs">{originalScore.toLocaleString()}</span>
                {originalScore >= 100 && <Flame className="w-3 h-3 text-cyber-orange" />}
              </div>
            )}

            {/* 原始评论数 */}
            {originalComments > 0 && (
              <div className="flex items-center space-x-1 text-gray-500" title="原始平台评论数">
                <MessageSquare className="w-3 h-3" />
                <span className="text-xs">{originalComments.toLocaleString()}</span>
              </div>
            )}

            {/* 作者 */}
            {ai.author && ai.author !== '未知' && (
              <div className="flex items-center space-x-1 text-gray-500">
                <User className="w-3 h-3" />
                <span className="text-xs">{ai.author}</span>
              </div>
            )}

            {/* 匹配关键词 */}
            {ai.matched_keyword && (
              <span className="tag text-xs">{ai.matched_keyword}</span>
            )}
          </div>

          <div className="flex items-center space-x-3">
            {/* 帖子发布时间 */}
            {publishedAt && (
              <div className="flex items-center space-x-1 text-gray-500 text-xs" title="帖子发布时间">
                <Clock className="w-3 h-3" />
                <span>{formatTime(publishedAt)}</span>
              </div>
            )}

            {/* 原文链接 */}
            {hotspot.source_url && (
              <a href={hotspot.source_url} target="_blank" rel="noopener noreferrer" className="flex items-center space-x-1 text-gray-500 hover:text-cyber-blue transition-colors text-xs">
                <ExternalLink className="w-3 h-3" />
                <span>原文</span>
              </a>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
}
