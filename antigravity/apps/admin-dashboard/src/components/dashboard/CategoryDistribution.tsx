'use client';
import { motion } from 'framer-motion';
import { Package } from 'lucide-react';

interface CategoryDistributionProps {
  categories: any[];
}

const ci = { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0 } };

export function CategoryDistribution({ categories }: CategoryDistributionProps) {
  return (
    <motion.div variants={ci} className="glass rounded-[2.5rem] p-8 flex-1 border border-white/5 shadow-2xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-[0.65rem] font-black uppercase tracking-[0.15em] text-accent opacity-80 mb-2">Inventaire</p>
          <h3 className="text-xl font-black tracking-tight text-white">Ventes par Catégorie</h3>
        </div>
        <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-accent/40">
          <Package size={24}/>
        </div>
      </div>
      
      <div className="space-y-6">
        {categories.map(c => (
          <div key={c.name} className="space-y-2">
            <div className="flex justify-between text-[0.7rem] font-black uppercase tracking-widest">
              <span className="text-white/40">{c.name}</span>
              <span className="text-white">{(c.value/1000).toFixed(1)}k <span className="opacity-30 font-bold">DT</span></span>
            </div>
            <div className="h-2.5 w-full bg-white/5 rounded-full overflow-hidden border border-white/5">
              <motion.div 
                initial={{ width: 0 }}
                animate={{ width: `${(c.value / 4500) * 100}%` }}
                transition={{ duration: 1.5, ease: "easeOut", delay: 0.5 }}
                className="h-full rounded-full shadow-[0_0_15px_rgba(212,175,55,0.3)]"
                style={{ background: c.color }}
              />
            </div>
          </div>
        ))}
      </div>
    </motion.div>
  );
}
