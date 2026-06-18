import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

interface StatsCardProps {
  title: string;
  value: number;
  icon: LucideIcon;
  color: 'blue' | 'purple' | 'green' | 'orange' | 'red';
  change?: string;
  index?: number;
}

const colorClasses: Record<string, { bg: string; border: string; text: string; icon: string }> = {
  blue: { bg: 'bg-cyber-blue/10', border: 'border-cyber-blue/30', text: 'text-cyber-blue', icon: 'text-cyber-blue' },
  purple: { bg: 'bg-cyber-purple/10', border: 'border-cyber-purple/30', text: 'text-cyber-purple', icon: 'text-cyber-purple' },
  green: { bg: 'bg-cyber-green/10', border: 'border-cyber-green/30', text: 'text-cyber-green', icon: 'text-cyber-green' },
  orange: { bg: 'bg-cyber-orange/10', border: 'border-cyber-orange/30', text: 'text-cyber-orange', icon: 'text-cyber-orange' },
  red: { bg: 'bg-cyber-red/10', border: 'border-cyber-red/30', text: 'text-cyber-red', icon: 'text-cyber-red' },
};

export default function StatsCard({ title, value, icon: Icon, color, change, index = 0 }: StatsCardProps) {
  const classes = colorClasses[color];
  return (
    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: index * 0.1 }}
      className={`${classes.bg} border ${classes.border} rounded-xl p-6 relative overflow-hidden`}>
      <div className="absolute top-0 right-0 w-24 h-24 opacity-10"><Icon className="w-full h-full" /></div>
      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div className={`${classes.bg} p-3 rounded-lg`}><Icon className={`w-6 h-6 ${classes.icon}`} /></div>
          {change && <span className={`text-xs font-medium ${classes.text}`}>{change}</span>}
        </div>
        <p className="text-3xl font-bold text-white mb-1">{value}</p>
        <p className="text-sm text-gray-400">{title}</p>
      </div>
    </motion.div>
  );
}
