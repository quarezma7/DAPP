'use client';
import { motion } from 'framer-motion';
import { LucideIcon } from 'lucide-react';

interface Stat {
  icon: LucideIcon;
  label: string;
  value: string;
  color: string;
}

interface QuickStatsGridProps {
  stats: Stat[];
}

const ci = { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0 } };

export function QuickStatsGrid({ stats }: QuickStatsGridProps) {
  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 mb-12">
      {stats.map((s, i) => (
        <motion.div 
          key={s.label} 
          variants={ci} 
          className="glass rounded-[2rem] p-7 flex items-center gap-6 hover:scale-[1.05] hover:-translate-y-2 transition-all duration-500 cursor-pointer group border border-white/5 shadow-xl hover:shadow-2xl active:scale-95"
        >
          <div 
            className="w-16 h-16 rounded-[1.25rem] flex items-center justify-center flex-shrink-0 group-hover:rotate-[15deg] transition-transform duration-500 shadow-lg"
            style={{ 
              background: `linear-gradient(135deg, ${s.color}20, ${s.color}05)`, 
              border: `1px solid ${s.color}30` 
            }}
          >
            <s.icon size={30} style={{ color: s.color }}/>
          </div>
          <div>
            <p className="text-[0.65rem] font-black uppercase tracking-[0.2em] text-white/30 mb-1 group-hover:text-accent transition-colors">{s.label}</p>
            <p className="text-2xl font-black tracking-tighter text-white">{s.value}</p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
