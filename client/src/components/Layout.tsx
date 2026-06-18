import { ReactNode } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Radar, KeyRound, Bell, TrendingUp, LayoutDashboard } from 'lucide-react';

interface LayoutProps {
  children: ReactNode;
}

const navItems = [
  { path: '/', label: '仪表盘', icon: LayoutDashboard },
  { path: '/keywords', label: '关键词', icon: KeyRound },
  { path: '/hotspots', label: '热点', icon: TrendingUp },
  { path: '/notifications', label: '通知', icon: Bell },
];

export default function Layout({ children }: LayoutProps) {
  const location = useLocation();

  return (
    <div className="min-h-screen bg-cyber-bg cyber-grid-bg">
      <header className="sticky top-0 z-50 glass-effect">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <Link to="/" className="flex items-center space-x-3">
              <div className="relative">
                <Radar className="w-8 h-8 text-cyber-blue animate-radar-sweep" />
                <div className="absolute inset-0 w-8 h-8 bg-cyber-blue rounded-full opacity-20 animate-pulse-glow" />
              </div>
              <div>
                <h1 className="text-xl font-bold neon-glow text-cyber-blue">AI 热点雷达</h1>
                <p className="text-xs text-gray-500">实时追踪 AI 领域最新动态</p>
              </div>
            </Link>

            <nav className="hidden md:flex items-center space-x-1">
              {navItems.map((item) => {
                const isActive = location.pathname === item.path;
                const Icon = item.icon;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`relative px-4 py-2 rounded-lg transition-all duration-300 ${
                      isActive ? 'text-cyber-blue' : 'text-gray-400 hover:text-white'
                    }`}
                  >
                    <div className="flex items-center space-x-2">
                      <Icon className="w-5 h-5" />
                      <span className="font-medium">{item.label}</span>
                    </div>
                    {isActive && (
                      <motion.div
                        layoutId="nav-indicator"
                        className="absolute bottom-0 left-0 right-0 h-0.5 bg-cyber-blue"
                        initial={false}
                        transition={{ type: 'spring', stiffness: 500, damping: 30 }}
                      />
                    )}
                  </Link>
                );
              })}
            </nav>

            <button className="md:hidden p-2 text-gray-400 hover:text-white">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </div>
        <div className="h-0.5 bg-gradient-to-r from-transparent via-cyber-blue to-transparent opacity-30" />
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          transition={{ duration: 0.3 }}
        >
          {children}
        </motion.div>
      </main>

      <footer className="fixed bottom-0 left-0 right-0 glass-effect">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-10 text-xs text-gray-500">
            <div className="flex items-center space-x-4">
              <span className="flex items-center space-x-1">
                <span className="w-2 h-2 bg-cyber-green rounded-full animate-pulse" />
                <span>系统运行中</span>
              </span>
              <span>|</span>
              <span>数据源: Hacker News</span>
            </div>
            <div>
              <span>AI 热点雷达 v1.0</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
