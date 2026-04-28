'use client';
import { motion } from 'framer-motion';

interface LiveActivityProps {
  activities: any[];
}

const ci = { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0 } };

export function LiveActivity({ activities }: LiveActivityProps) {
  return (
    <motion.div variants={ci} className="glass rounded-[2.5rem] p-8 border border-white/5 shadow-2xl">
      <div className="flex justify-between items-center mb-6">
        <p className="text-[0.65rem] font-black uppercase tracking-[0.15em] text-accent opacity-80">Événements en temps réel</p>
        <div className="flex items-center gap-2 px-3 py-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full">
          <span className="text-[0.6rem] font-black uppercase tracking-widest text-emerald-500">Live Sync</span>
          <span className="pulse w-1.5 h-1.5 rounded-full bg-emerald-500"/>
        </div>
      </div>
      <div className="space-y-5">
        {activities.slice(0, 4).map((a, i) => (
          <div key={i} className="flex gap-5 items-start group relative">
            {i !== activities.length - 1 && (
              <div className="absolute left-[5px] top-4 w-[1px] h-full bg-white/5 group-hover:bg-accent/20 transition-colors" />
            )}
            <div className="w-2.5 h-2.5 rounded-full mt-2 flex-shrink-0 z-10 transition-transform group-hover:scale-125" style={{ background: a.dot, boxShadow: `0 0 10px ${a.dot}40` }} />
            <div className="min-w-0">
              <p className="text-[0.8rem] font-bold leading-snug text-white group-hover:text-accent transition-colors">{a.text}</p>
              <div className="flex items-center gap-2 mt-1">
                <p className="text-[0.65rem] text-white/30 font-medium">{a.sub}</p>
                <span className="text-[0.6rem] text-white/10">•</span>
                <p className="text-[0.65rem] text-white/20 font-black uppercase tracking-tighter">{a.time}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
