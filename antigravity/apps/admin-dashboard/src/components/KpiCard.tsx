'use client';
import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';

interface KpiCardProps {
  title: string;
  value: string | number;
  unit?: string;
  icon: LucideIcon;
  trend?: {
    value: number;
    label: string;
  };
  color?: 'accent' | 'success' | 'warning' | 'error' | 'info';
}

const COLOR_MAP = {
  accent: 'var(--color-accent)',
  success: 'var(--color-success)',
  warning: 'var(--color-warning)',
  error: 'var(--color-error)',
  info: 'var(--color-chart-3)',
};

function AnimatedNumber({ value }: { value: number }) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let start = 0;
    const end = value;
    const duration = 1000;
    const increment = end / (duration / 16);
    
    const timer = setInterval(() => {
      start += increment;
      if (start >= end) {
        setDisplayValue(end);
        clearInterval(timer);
      } else {
        setDisplayValue(Math.floor(start));
      }
    }, 16);

    return () => clearInterval(timer);
  }, [value]);

  return <span>{displayValue.toLocaleString('fr-TN')}</span>;
}

export function KpiCard({ title, value, unit, icon: Icon, trend, color = 'accent' }: KpiCardProps) {
  const accentColor = COLOR_MAP[color];

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ y: -6, transition: { duration: 0.2 } }}
      className="glass rounded-2xl p-6 relative overflow-hidden flex items-center gap-5 h-full group"
    >
      {/* Decorative glow */}
      <div 
        className="absolute -top-10 -left-10 w-32 h-32 rounded-full opacity-10 blur-3xl group-hover:opacity-20 transition-opacity duration-500"
        style={{ background: accentColor }}
      />

      <div
        className="w-14 h-14 rounded-2xl flex items-center justify-center flex-shrink-0 relative z-10"
        style={{ 
          background: `linear-gradient(135deg, ${accentColor}20, ${accentColor}05)`,
          border: `1px solid ${accentColor}30`,
          boxShadow: `0 8px 16px -4px ${accentColor}20`
        }}
      >
        <Icon size={26} style={{ color: accentColor }} />
      </div>

      <div className="flex-1 min-width-0 relative z-10">
        <p className="text-[0.65rem] font-black uppercase tracking-[0.1em] text-muted-foreground mb-1.5" style={{ opacity: 0.6 }}>
          {title}
        </p>
        <div className="flex items-baseline gap-1.5">
          <span className="text-3xl font-black tracking-tighter" style={{ color: 'var(--color-text)' }}>
            {typeof value === 'number' ? <AnimatedNumber value={value} /> : value}
          </span>
          {unit && <span className="text-sm font-bold opacity-40">{unit}</span>}
        </div>
        
        {trend && (
          <div className="flex items-center gap-2 mt-2">
            <span
              className="text-[0.7rem] font-black px-2 py-0.5 rounded-md flex items-center gap-0.5"
              style={{ 
                background: trend.value >= 0 ? 'rgba(16,185,129,0.1)' : 'rgba(239,68,68,0.1)',
                color: trend.value >= 0 ? '#10B981' : '#EF4444',
                border: `1px solid ${trend.value >= 0 ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)'}`
              }}
            >
              {trend.value >= 0 ? '↑' : '↓'} {Math.abs(trend.value)}%
            </span>
            <span className="text-[0.6rem] font-bold opacity-40 uppercase tracking-wider">{trend.label}</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
