import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

interface RadarChartProps {
  data: { label: string; value: number }[];
  size?: number;
}

export default function RadarChart({ data, size = 300 }: RadarChartProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const cx = size / 2, cy = size / 2, radius = size / 2 - 40;
    const levels = 5, points = data.length;

    ctx.clearRect(0, 0, size, size);

    for (let i = 1; i <= levels; i++) {
      const r = (radius / levels) * i;
      ctx.beginPath();
      for (let j = 0; j <= points; j++) {
        const angle = (Math.PI * 2 * j) / points - Math.PI / 2;
        const x = cx + r * Math.cos(angle), y = cy + r * Math.sin(angle);
        j === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.strokeStyle = 'rgba(0, 212, 255, 0.1)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    for (let i = 0; i < points; i++) {
      const angle = (Math.PI * 2 * i) / points - Math.PI / 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + radius * Math.cos(angle), cy + radius * Math.sin(angle));
      ctx.strokeStyle = 'rgba(0, 212, 255, 0.2)';
      ctx.lineWidth = 1;
      ctx.stroke();
    }

    ctx.beginPath();
    data.forEach((item, i) => {
      const angle = (Math.PI * 2 * i) / points - Math.PI / 2;
      const v = item.value / 100;
      const x = cx + radius * v * Math.cos(angle), y = cy + radius * v * Math.sin(angle);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    });
    ctx.closePath();

    const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    gradient.addColorStop(0, 'rgba(0, 212, 255, 0.3)');
    gradient.addColorStop(1, 'rgba(123, 47, 247, 0.1)');
    ctx.fillStyle = gradient;
    ctx.fill();
    ctx.strokeStyle = '#00d4ff';
    ctx.lineWidth = 2;
    ctx.stroke();

    data.forEach((item, i) => {
      const angle = (Math.PI * 2 * i) / points - Math.PI / 2;
      const v = item.value / 100;
      const x = cx + radius * v * Math.cos(angle), y = cy + radius * v * Math.sin(angle);
      ctx.beginPath();
      ctx.arc(x, y, 4, 0, Math.PI * 2);
      ctx.fillStyle = '#00d4ff';
      ctx.fill();
      ctx.strokeStyle = '#0a0e1a';
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    ctx.fillStyle = '#e2e8f0';
    ctx.font = '12px Inter, sans-serif';
    ctx.textAlign = 'center';
    data.forEach((item, i) => {
      const angle = (Math.PI * 2 * i) / points - Math.PI / 2;
      ctx.fillText(item.label, cx + (radius + 20) * Math.cos(angle), cy + (radius + 20) * Math.sin(angle) + 4);
    });
  }, [data, size]);

  return (
    <motion.div initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }} className="relative">
      <canvas ref={canvasRef} width={size} height={size} className="w-full h-full" />
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="w-full h-full relative">
          <div className="absolute inset-0" style={{
            background: 'conic-gradient(from 0deg, transparent 0deg, rgba(0, 212, 255, 0.1) 30deg, transparent 60deg)',
            animation: 'radar-sweep 4s linear infinite',
            borderRadius: '50%',
          }} />
        </div>
      </div>
    </motion.div>
  );
}
