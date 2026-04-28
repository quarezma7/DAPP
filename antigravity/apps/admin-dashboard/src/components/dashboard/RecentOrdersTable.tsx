'use client';
import { motion } from 'framer-motion';
import { ArrowUpRight } from 'lucide-react';
import { StatusBadge } from '@/components/StatusBadge';

interface RecentOrdersTableProps {
  orders: any[];
}

const ci = { hidden: { opacity: 0, y: 18 }, show: { opacity: 1, y: 0 } };

export function RecentOrdersTable({ orders }: RecentOrdersTableProps) {
  return (
    <motion.div variants={ci} className="glass rounded-[2.5rem] overflow-hidden shadow-2xl border border-white/5">
      <div className="flex justify-between items-center px-10 py-8 border-b border-white/5 bg-white/[0.02]">
        <div>
          <h3 className="text-xl font-black text-white tracking-tight">Flux des Commandes</h3>
          <p className="text-[0.75rem] font-bold text-white/30 mt-1 uppercase tracking-widest">Dernières transactions</p>
        </div>
        <a href="/orders" className="flex items-center gap-2 text-xs font-black text-accent px-5 py-2.5 rounded-2xl bg-accent/10 hover:bg-accent/20 transition-all border border-accent/10">
          Consulter tout <ArrowUpRight size={16}/>
        </a>
      </div>
      <div className="overflow-x-auto">
        <table className="data-table">
          <thead>
            <tr className="border-b border-white/5">
              <th className="px-10 py-6 text-white/30">Identifiant</th>
              <th className="px-10 py-6 text-white/30">Client</th>
              <th className="px-10 py-6 text-white/30">Gouvernorat</th>
              <th className="px-10 py-6 text-white/30">Total Net</th>
              <th className="px-10 py-6 text-center text-white/30">État</th>
              <th className="px-10 py-6 text-right text-white/30">Date</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o, i) => (
              <motion.tr 
                key={o.id} 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                transition={{ delay: 0.05 * i }}
                className="border-b border-white/5 hover:bg-white/[0.03] transition-colors group cursor-pointer" 
                onClick={() => window.location.href = '/orders'}
              >
                <td className="px-10 py-6">
                  <span className="font-mono text-[0.75rem] font-black text-white/40 px-3 py-1.5 bg-white/5 rounded-xl border border-white/5 group-hover:border-accent/20 group-hover:text-accent transition-all">
                    {o.id}
                  </span>
                </td>
                <td className="px-10 py-6 font-black text-white">{o.customer}</td>
                <td className="px-10 py-6 text-white/40 font-bold">{o.gov}</td>
                <td className="px-10 py-6">
                  <span className="font-black text-white text-lg">{o.total.toFixed(3)}</span> 
                  <span className="text-[0.7rem] font-bold text-white/20 ml-1.5 uppercase">dt</span>
                </td>
                <td className="px-10 py-6 text-center">
                  <StatusBadge status={o.status}/>
                </td>
                <td className="px-10 py-6 text-right text-white/20 font-black text-[0.75rem] uppercase tracking-tighter">
                  il y a {o.time}
                </td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>
    </motion.div>
  );
}
