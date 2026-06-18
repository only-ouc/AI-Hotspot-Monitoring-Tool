import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Trash2, Search, Tag, RefreshCw } from 'lucide-react';
import { useHotspotStore } from '../stores/hotspotStore';

export default function Keywords() {
  const { keywords, fetchKeywords, addKeyword, deleteKeyword, isLoading } = useHotspotStore();
  const [newKeyword, setNewKeyword] = useState('');
  const [category, setCategory] = useState('general');

  useEffect(() => { fetchKeywords(); }, [fetchKeywords]);

  const handleAddKeyword = async () => {
    if (!newKeyword.trim()) return;
    await addKeyword(newKeyword.trim(), category);
    setNewKeyword('');
  };

  const handleDeleteKeyword = async (id: number) => {
    if (confirm('确定要删除这个关键词吗？')) await deleteKeyword(id);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') handleAddKeyword();
  };

  const categories = [
    { value: 'general', label: '通用' },
    { value: 'model', label: '大模型' },
    { value: 'tool', label: '工具' },
    { value: 'company', label: '公司' },
    { value: 'technology', label: '技术' },
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold neon-glow text-cyber-blue mb-2">关键词管理</h1>
        <p className="text-gray-400">添加或删除要监控的关键词</p>
      </div>

      <div className="card">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center space-x-2">
          <Plus className="w-5 h-5 text-cyber-blue" />
          <span>添加关键词</span>
        </h2>
        <div className="flex flex-col md:flex-row gap-4">
          <input type="text" value={newKeyword} onChange={(e) => setNewKeyword(e.target.value)} onKeyPress={handleKeyPress} placeholder="输入关键词，如 GPT-5、Claude、Gemini..." className="flex-1" />
          <select value={category} onChange={(e) => setCategory(e.target.value)} className="md:w-40">
            {categories.map((cat) => (<option key={cat.value} value={cat.value}>{cat.label}</option>))}
          </select>
          <button onClick={handleAddKeyword} disabled={!newKeyword.trim() || isLoading} className="btn-primary flex items-center justify-center space-x-2">
            <Plus className="w-5 h-5" />
            <span>添加</span>
          </button>
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-white flex items-center space-x-2">
            <Tag className="w-5 h-5 text-cyber-purple" />
            <span>已添加的关键词</span>
          </h2>
          <button onClick={fetchKeywords} className="btn-secondary flex items-center space-x-2">
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            <span>刷新</span>
          </button>
        </div>

        {keywords.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <Search className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>暂未添加关键词</p>
            <p className="text-sm mt-2">添加关键词后，系统会自动监控相关内容</p>
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {keywords.map((keyword, index) => (
                <motion.div key={keyword.id} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 20 }} transition={{ duration: 0.3, delay: index * 0.05 }}
                  className="flex items-center justify-between p-4 bg-cyber-bg rounded-lg border border-cyber-border hover:border-cyber-blue/30 transition-colors">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 rounded-lg bg-cyber-blue/10 flex items-center justify-center">
                      <Search className="w-5 h-5 text-cyber-blue" />
                    </div>
                    <div>
                      <p className="text-white font-medium">{keyword.keyword}</p>
                      <p className="text-sm text-gray-500">{categories.find((c) => c.value === keyword.category)?.label || keyword.category}</p>
                    </div>
                  </div>
                  <div className="flex items-center space-x-4">
                    <span className={`text-xs px-2 py-1 rounded-full ${keyword.is_active ? 'bg-cyber-green/10 text-cyber-green' : 'bg-gray-500/10 text-gray-500'}`}>
                      {keyword.is_active ? '监控中' : '已暂停'}
                    </span>
                    <button onClick={() => handleDeleteKeyword(keyword.id)} className="p-2 text-gray-500 hover:text-cyber-red transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      <div className="card bg-cyber-blue/5 border-cyber-blue/20">
        <h3 className="text-sm font-semibold text-cyber-blue mb-2">💡 使用说明</h3>
        <ul className="text-sm text-gray-400 space-y-1">
          <li>• AI 会严格按照你设置的关键词进行检索</li>
          <li>• 建议使用具体的产品名、公司名或技术术语</li>
          <li>• 每 30 分钟自动扫描一次，也可手动触发</li>
        </ul>
      </div>
    </div>
  );
}
