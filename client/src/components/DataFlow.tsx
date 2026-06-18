import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Hotspot } from '../stores/hotspotStore';

interface DataFlowProps {
  hotspots: Hotspot[];
}

export default function DataFlow({ hotspots }: DataFlowProps) {
  const [currentIndex, setCurrentIndex] = useState(0);

  useEffect(() => {
    if (hotspots.length === 0) return;
    const interval = setInterval(() => setCurrentIndex((prev) => (prev + 1) % hotspots.length), 3000);
    return () => clearInterval(interval);
  }, [hotspots]);

  if (hotspots.length === 0) {
    return <div className="h-12 flex items-center justify-center text-gray-500 text-sm">等待数据流入...</div>;
  }

  const current = hotspots[currentIndex];

  return (
    <div className="relative h-12 overflow-hidden">
      <div className="absolute inset-0 data-flow-line" />
      <AnimatePresence mode="wait">
        <motion.div key={currentIndex} initial={{ x: 100, opacity: 0 }} animate={{ x: 0, opacity: 1 }} exit={{ x: -100, opacity: 0 }} transition={{ duration: 0.5 }} className="absolute inset-0 flex items-center">
          <div className="flex items-center space-x-4 px-4">
            <span className="flex-shrink-0 w-2 h-2 bg-cyber-blue rounded-full animate-pulse" />
            <span className="text-sm text-gray-300 truncate">{current.title}</span>
            <span className="flex-shrink-0 text-xs text-cyber-blue font-medium">{current.score}/10</span>
          </div>
        </motion.div>
      </AnimatePresence>
      <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-cyber-border">
        <motion.div className="h-full bg-cyber-blue" initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 3, ease: 'linear' }} key={currentIndex} />
      </div>
    </div>
  );
}
