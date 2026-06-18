import { useEffect, useState, useMemo } from 'react';
import { TrendingUp, Filter, Search, RefreshCw, X, Clock, Globe, Shield, ChevronDown, ChevronUp } from 'lucide-react';
import { useHotspotStore } from '../stores/hotspotStore';
import HotspotCard from '../components/HotspotCard';

// 来源权威度排序权重
const SOURCE_AUTHORITY: Record<string, number> = {
  'OpenAI Blog': 5,
  'Anthropic Blog': 5,
  'Google AI Blog': 5,
  'Hugging Face Blog': 5,
  'TechCrunch AI': 4,
  'The Verge AI': 4,
  'MIT Tech Review': 4,
  'Hacker News': 3,
  'GitHub Trending': 3,
  'Reddit r/MachineLearning': 2,
  'Reddit r/artificial': 2,
  'Reddit r/LocalLLaMA': 2,
  'Reddit r/ChatGPT': 2,
  'Reddit r/OpenAI': 2,
  'Reddit r/singularity': 2,
};

// 来源平台分组
const SOURCE_GROUPS = [
  { value: 'all', label: '全部来源' },
  { value: 'official', label: '官方博客', platforms: ['OpenAI Blog', 'Anthropic Blog', 'Google AI Blog', 'Hugging Face Blog'] },
  { value: 'media', label: '科技媒体', platforms: ['TechCrunch AI', 'The Verge AI', 'MIT Tech Review'] },
  { value: 'community', label: '社区论坛', platforms: ['Hacker News', 'GitHub Trending'] },
  { value: 'reddit', label: 'Reddit', platforms: ['Reddit r/MachineLearning', 'Reddit r/artificial', 'Reddit r/LocalLLaMA', 'Reddit r/ChatGPT', 'Reddit r/OpenAI', 'Reddit r/singularity'] },
];

// 时间范围
const TIME_RANGES = [
  { value: 'all', label: '全部时间' },
  { value: 'today', label: '今天', hours: 24 },
  { value: '3days', label: '近3天', hours: 72 },
  { value: 'week', label: '近一周', hours: 168 },
];

export default function Hotspots() {
  const { hotspots, fetchHotspots, scanHotspots, isLoading } = useHotspotStore();

  // 筛选状态
  const [searchQuery, setSearchQuery] = useState('');
  const [sourceGroup, setSourceGroup] = useState('all');
  const [timeRange, setTimeRange] = useState('all');
  const [sortBy, setSortBy] = useState<'latest' | 'authority'>('latest');
  const [showFilters, setShowFilters] = useState(false);
  const [allExpanded, setAllExpanded] = useState(false);

  useEffect(() => { fetchHotspots(200); }, [fetchHotspots]);

  // 计算筛选和排序后的结果
  const filteredHotspots = useMemo(() => {
    let result = [...hotspots];

    // 搜索筛选
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(h =>
        h.title.toLowerCase().includes(q) ||
        h.summary.toLowerCase().includes(q)
      );
    }

    // 来源平台筛选
    if (sourceGroup !== 'all') {
      const group = SOURCE_GROUPS.find(g => g.value === sourceGroup);
      if (group?.platforms) {
        result = result.filter(h => group.platforms.includes(h.source_platform));
      }
    }

    // 时间范围筛选
    if (timeRange !== 'all') {
      const range = TIME_RANGES.find(t => t.value === timeRange);
      if (range?.hours) {
        const cutoff = Date.now() - range.hours * 60 * 60 * 1000;
        result = result.filter(h => new Date(h.created_at).getTime() > cutoff);
      }
    }

    // 排序
    if (sortBy === 'authority') {
      result.sort((a, b) => {
        const authA = SOURCE_AUTHORITY[a.source_platform] || 1;
        const authB = SOURCE_AUTHORITY[b.source_platform] || 1;
        if (authB !== authA) return authB - authA;
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
    } else {
      result.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
    }

    return result;
  }, [hotspots, searchQuery, sourceGroup, timeRange, sortBy]);

  // 当前筛选条件数量
  const activeFilterCount = [sourceGroup !== 'all', timeRange !== 'all', searchQuery.trim()].filter(Boolean).length;

  const clearFilters = () => {
    setSearchQuery('');
    setSourceGroup('all');
    setTimeRange('all');
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold neon-glow text-cyber-blue mb-2">热点列表</h1>
          <p className="text-gray-400">
            共 {filteredHotspots.length} 条热点
            {activeFilterCount > 0 && <span className="text-cyber-blue ml-1">（{activeFilterCount} 个筛选条件）</span>}
          </p>
        </div>
        <div className="flex items-center space-x-3">
          <button onClick={() => scanHotspots()} disabled={isLoading} className="btn-primary flex items-center space-x-2">
            <Search className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>{isLoading ? '扫描中...' : '立即扫描'}</span>
          </button>
          <button onClick={() => { if (confirm('确定要清空并重新扫描吗？')) scanHotspots(true); }} disabled={isLoading} className="btn-secondary flex items-center space-x-2">
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* 搜索栏 */}
      <div className="card">
        <div className="flex flex-col md:flex-row gap-3">
          {/* 搜索输入框 */}
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="搜索热点标题或摘要..."
              className="w-full h-10 pl-10 pr-10 rounded-lg bg-cyber-bg border border-cyber-border text-white text-sm placeholder:text-gray-600 focus:outline-none focus:border-cyber-blue/40"
            />
            {searchQuery && (
              <button onClick={() => setSearchQuery('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          {/* 排序切换 */}
          <div className="flex items-center space-x-2">
            <button
              onClick={() => setSortBy('latest')}
              className={`flex items-center space-x-1.5 px-3 h-10 rounded-lg text-sm transition-colors ${
                sortBy === 'latest' ? 'bg-cyber-blue/20 text-cyber-blue border border-cyber-blue/30' : 'text-gray-400 border border-cyber-border hover:text-white'
              }`}
            >
              <Clock className="w-4 h-4" />
              <span>最新</span>
            </button>
            <button
              onClick={() => setSortBy('authority')}
              className={`flex items-center space-x-1.5 px-3 h-10 rounded-lg text-sm transition-colors ${
                sortBy === 'authority' ? 'bg-cyber-purple/20 text-cyber-purple border border-cyber-purple/30' : 'text-gray-400 border border-cyber-border hover:text-white'
              }`}
            >
              <Shield className="w-4 h-4" />
              <span>权威</span>
            </button>
          </div>

          {/* 筛选按钮 */}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className={`flex items-center space-x-2 px-4 h-10 rounded-lg text-sm transition-colors ${
              showFilters || activeFilterCount > 0 ? 'bg-cyber-blue/20 text-cyber-blue border border-cyber-blue/30' : 'text-gray-400 border border-cyber-border hover:text-white'
            }`}
          >
            <Filter className="w-4 h-4" />
            <span>筛选</span>
            {activeFilterCount > 0 && (
              <span className="w-5 h-5 rounded-full bg-cyber-blue text-white text-xs flex items-center justify-center">{activeFilterCount}</span>
            )}
          </button>
        </div>

        {/* 展开的筛选面板 */}
        {showFilters && (
          <div className="mt-4 pt-4 border-t border-cyber-border space-y-4">
            {/* 来源平台 */}
            <div>
              <div className="flex items-center space-x-2 mb-2">
                <Globe className="w-4 h-4 text-gray-500" />
                <span className="text-xs text-gray-500 uppercase tracking-wider">来源平台</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {SOURCE_GROUPS.map((g) => (
                  <button
                    key={g.value}
                    onClick={() => setSourceGroup(g.value)}
                    className={`px-3 py-1.5 rounded-lg text-xs transition-colors ${
                      sourceGroup === g.value
                        ? 'bg-cyber-blue text-white'
                        : 'bg-cyber-bg text-gray-400 hover:text-white border border-cyber-border'
                    }`}
                  >
                    {g.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 时间范围 */}
            <div>
              <div className="flex items-center space-x-2 mb-2">
                <Clock className="w-4 h-4 text-gray-500" />
                <span className="text-xs text-gray-500 uppercase tracking-wider">时间范围</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {TIME_RANGES.map((t) => (
                  <button
                    key={t.value}
                    onClick={() => setTimeRange(t.value)}
                    className={`px-3 py-1.5 rounded-lg text-xs transition-colors ${
                      timeRange === t.value
                        ? 'bg-cyber-blue text-white'
                        : 'bg-cyber-bg text-gray-400 hover:text-white border border-cyber-border'
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 清除筛选 */}
            {activeFilterCount > 0 && (
              <button onClick={clearFilters} className="text-xs text-cyber-blue hover:text-cyber-purple transition-colors">
                清除所有筛选条件
              </button>
            )}
          </div>
        )}
      </div>

      {/* 热点列表 */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-white flex items-center space-x-2">
            <TrendingUp className="w-5 h-5 text-cyber-blue" />
            <span>热点列表</span>
          </h2>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setAllExpanded(!allExpanded)}
              className="flex items-center space-x-1 text-xs text-gray-400 hover:text-cyber-blue transition-colors px-3 py-1.5 rounded-lg border border-cyber-border hover:border-cyber-blue/30"
            >
              {allExpanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
              <span>{allExpanded ? '折叠全部' : '展开全部 AI 分析'}</span>
            </button>
            <span className="text-sm text-gray-500">{filteredHotspots.length} / {hotspots.length}</span>
          </div>
        </div>
        {filteredHotspots.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <TrendingUp className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>{hotspots.length === 0 ? '暂无热点数据' : '没有匹配的热点'}</p>
            <p className="text-sm mt-2">{hotspots.length === 0 ? '点击"立即扫描"开始发现热点' : '尝试调整筛选条件'}</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredHotspots.map((h, i) => (<HotspotCard key={h.id} hotspot={h} index={i} allExpanded={allExpanded} />))}
          </div>
        )}
      </div>
    </div>
  );
}
