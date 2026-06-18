import { useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { Bell, Mail, Globe, RefreshCw, CheckCircle, XCircle, Clock } from 'lucide-react';
import { useHotspotStore } from '../stores/hotspotStore';

export default function Notifications() {
  const { notifications, fetchNotifications, testNotification, isLoading } = useHotspotStore();

  useEffect(() => { fetchNotifications(); }, [fetchNotifications]);

  const getStatusIcon = (s: string) => s === 'sent' ? <CheckCircle className="w-4 h-4 text-cyber-green" /> : s === 'failed' ? <XCircle className="w-4 h-4 text-cyber-red" /> : <Clock className="w-4 h-4 text-cyber-yellow" />;
  const getStatusText = (s: string) => s === 'sent' ? '已发送' : s === 'failed' ? '发送失败' : '待发送';
  const getChannelIcon = (c: string) => c === 'email' ? <Mail className="w-4 h-4" /> : c === 'browser' ? <Globe className="w-4 h-4" /> : <Bell className="w-4 h-4" />;
  const getChannelText = (c: string) => c === 'email' ? '邮件' : c === 'browser' ? '浏览器' : c;
  const formatTime = (d: string) => d ? new Date(d).toLocaleString('zh-CN') : '-';

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold neon-glow text-cyber-blue mb-2">通知中心</h1>
        <p className="text-gray-400">查看通知历史和测试通知功能</p>
      </div>

      <div className="card">
        <h2 className="text-lg font-semibold text-white mb-4 flex items-center space-x-2">
          <Bell className="w-5 h-5 text-cyber-blue" />
          <span>通知设置</span>
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[
            { channel: 'browser', icon: Globe, title: '浏览器通知', desc: '实时推送热点到浏览器', color: 'cyber-blue' },
            { channel: 'email', icon: Mail, title: '邮件通知', desc: '发送热点到邮箱', color: 'cyber-purple' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.channel} className="p-4 bg-cyber-bg rounded-lg border border-cyber-border">
                <div className="flex items-center space-x-3 mb-3">
                  <div className={`w-10 h-10 rounded-lg bg-${item.color}/10 flex items-center justify-center`}>
                    <Icon className={`w-5 h-5 text-${item.color}`} />
                  </div>
                  <div>
                    <h3 className="text-white font-medium">{item.title}</h3>
                    <p className="text-sm text-gray-500">{item.desc}</p>
                  </div>
                </div>
                <button onClick={() => testNotification(item.channel)} className="btn-secondary text-sm">测试通知</button>
              </div>
            );
          })}
        </div>
      </div>

      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-white flex items-center space-x-2">
            <Clock className="w-5 h-5 text-cyber-purple" />
            <span>通知历史</span>
          </h2>
          <button onClick={() => fetchNotifications()} className="btn-secondary flex items-center space-x-2">
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            <span>刷新</span>
          </button>
        </div>
        {notifications.length === 0 ? (
          <div className="text-center py-12 text-gray-500">
            <Bell className="w-12 h-12 mx-auto mb-4 opacity-50" />
            <p>暂无通知记录</p>
          </div>
        ) : (
          <div className="space-y-3">
            <AnimatePresence>
              {notifications.map((n) => (
                <div key={n.id} className="flex items-center justify-between p-4 bg-cyber-bg rounded-lg border border-cyber-border">
                  <div className="flex items-center space-x-4">
                    <div className="w-10 h-10 rounded-lg bg-cyber-surface flex items-center justify-center">{getChannelIcon(n.channel)}</div>
                    <div>
                      <p className="text-white font-medium">{n.title || n.message}</p>
                      <div className="flex items-center space-x-2 text-sm text-gray-500">
                        <span>{getChannelText(n.channel)}</span><span>•</span><span>{formatTime(n.created_at)}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {getStatusIcon(n.status)}
                    <span className="text-sm">{getStatusText(n.status)}</span>
                  </div>
                </div>
              ))}
            </AnimatePresence>
          </div>
        )}
      </div>

      <div className="card bg-cyber-purple/5 border-cyber-purple/20">
        <h3 className="text-sm font-semibold text-cyber-purple mb-2">📧 邮件配置说明</h3>
        <div className="text-sm text-gray-400 space-y-2">
          <p>在项目根目录的 .env 文件中配置：</p>
          <pre className="bg-cyber-bg p-3 rounded-lg overflow-x-auto">
{`SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
NOTIFICATION_EMAIL=receive@example.com`}
          </pre>
        </div>
      </div>
    </div>
  );
}
