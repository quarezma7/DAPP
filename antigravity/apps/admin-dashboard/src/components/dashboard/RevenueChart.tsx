'use client';
import { motion } from 'framer-motion';
import { TrendingUp } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface RevenueChartProps {
  data: any[];
}

const ci = { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0 } };

export function RevenueChart({ data }: RevenueChartProps) {
  return (
    <motion.div variants={ci} className="lg:col-span-8 glass rounded-[2.5rem] p-10 relative overflow-hidden group border border-white/5 shadow-2xl">
      <div className="flex justify-between items-start mb-10">
        <div>
          <p className="text-[0.65rem] font-black uppercase tracking-[0.15em] text-accent opacity-80 mb-2">Analyse de Performance</p>
          <div className="flex items-baseline gap-4">
            <h2 className="text-4xl font-black tracking-tighter text-white">161 350 <span className="text-xl opacity-30">DT</span></h2>
            <span className="flex items-center gap-1.5 text-xs font-black text-emerald-500 bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
              <TrendingUp size={14}/> +18.2%
            </span>
          </div>
        </div>
        <div className="flex gap-2 p-1 bg-white/5 rounded-2xl border border-white/5">
          {['Jour', 'Semaine', 'Mois'].map(t => (
            <button key={t} className={`px-4 py-2 rounded-xl text-[0.7rem] font-black tracking-tight transition-all ${t === 'Mois' ? 'bg-accent text-accent-foreground shadow-lg shadow-accent/20' : 'text-white/40 hover:text-white/60'}`}>
              {t}
            </button>
          ))}
        </div>
      </div>

      <div className="h-[300px] w-full">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
            <defs>
              <linearGradient id="revenueGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="var(--color-accent)" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="var(--color-accent)" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false} opacity={0.2}/>
            <XAxis 
              dataKey="d" 
              tick={{fill:'var(--color-text-muted)', fontSize:10, fontWeight: 800}} 
              tickLine={false} 
              axisLine={false} 
              interval={4}
              dy={15}
            />
            <YAxis 
              tick={{fill:'var(--color-text-muted)', fontSize:10, fontWeight: 800}} 
              tickLine={false} 
              axisLine={false} 
            />
            <Tooltip 
              contentStyle={{
                background:'rgba(10, 10, 10, 0.95)',
                backdropFilter: 'blur(20px)',
                border:'1px solid rgba(255, 255, 255, 0.1)',
                borderRadius:'20px',
                fontSize:'12px',
                fontWeight: 800,
                boxShadow: '0 20px 40px rgba(0,0,0,0.5)',
                color: '#fff'
              }} 
              itemStyle={{ color: 'var(--color-accent)' }}
              formatter={(v:number)=>[`${v.toLocaleString('fr-TN')} DT`,'Revenue']} 
              labelFormatter={v=>`Jour ${v}`}
            />
            <Area 
              type="monotone" 
              dataKey="r" 
              stroke="var(--color-accent)" 
              strokeWidth={4} 
              fill="url(#revenueGradient)"
              animationDuration={2000}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </motion.div>
  );
}
