import { useEffect } from 'react';
import { TrendingUp, Search, Bell, AlertTriangle, Zap, RefreshCw } from 'lucide-react';
import { useHotspotStore } from '../stores/hotspotStore';
import StatsCard from '../components/StatsCard';
import RadarChart from '../components/RadarChart';
import DataFlow from '../components/DataFlow';
import HotspotCard from '../components/HotspotCard';

export default function Dashboard() {
  const { trending, stats, fetchTrending, fetchStats, scanHotspots, isLoading } = useHotspotStore();

  useEffect(() => {
    fetchTrending(10);
    fetchStats();
  }, [fetchTrending, fetchStats]);

  const radarData = [
    { label: '大模型', value: 85 },
    { label: 'AI编程', value: 72 },
    { label: 'AI产品', value: 68 },
    { label: 'AI融资', value: 45 },
    { label: 'AI政策', value: 32 },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold neon-glow text-cyber-blue mb-2">热点雷达</h1>
          <p className="text-gray-400">实时监控 AI 领域最新动态</p>
        </div>
        <div className="flex items-center space-x-3">
          <button onClick={() => scanHotspots()} disabled={isLoading} className="btn-primary flex items-center space-x-2">
            <Search className={`w-5 h-5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>{isLoading ? '扫描中...' : '立即扫描'}</span>
          </button>
          <button onClick={() => { if (confirm('确定要清空所有数据并重新扫描吗？')) scanHotspots(true); }} disabled={isLoading} className="btn-secondary flex items-center space-x-2">
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            <span>重新扫描</span>
          </button>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center space-x-2 mb-4">
          <Zap className="w-5 h-5 text-cyber-yellow" />
          <span className="text-sm font-medium text-gray-400">实时数据流</span>
        </div>
        <DataFlow hotspots={trending} />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard title="热点总数" value={stats.total} icon={TrendingUp} color="blue" index={0} />
        <StatsCard title="今日新增" value={stats.today} icon={Zap} color="green" change="+12%" index={1} />
        <StatsCard title="高分热点" value={stats.highScore} icon={AlertTriangle} color="orange" index={2} />
        <StatsCard title="疑似虚假" value={stats.fake} icon={Bell} color="red" index={3} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-1">
          <div className="card">
            <h2 className="text-lg font-semibold text-white mb-4">热点分布</h2>
            <RadarChart data={radarData} size={280} />
          </div>
        </div>
        <div className="lg:col-span-2">
          <div className="card">
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-lg font-semibold text-white">热门热点</h2>
              {trending.length > 0 && <span className="text-sm text-gray-500">Top {trending.length}</span>}
            </div>
            {trending.length === 0 ? (
              <div className="text-center py-12 text-gray-500">
                <TrendingUp className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>暂无热点数据</p>
                <p className="text-sm mt-2">点击"立即扫描"开始发现热点</p>
              </div>
            ) : (
              <div className="space-y-4">
                {trending.map((h, i) => (<HotspotCard key={h.id} hotspot={h} index={i} />))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
