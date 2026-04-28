'use client';
import { PageShell } from '@/components/layout/PageShell';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { Download, TrendingUp, TrendingDown } from 'lucide-react';
import { AreaChart, Area, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

const PERIODS = ['Journalier','Hebdomadaire','Mensuel','Annuel'] as const;
type Period = typeof PERIODS[number];

const GOV_DATA = [
  { gov:'Tunis',    revenue:24800, orders:142 },
  { gov:'Sousse',   revenue:18200, orders:104 },
  { gov:'Sfax',     revenue:14600, orders:83  },
  { gov:'Bizerte',  revenue:9400,  orders:54  },
  { gov:'Nabeul',   revenue:7800,  orders:45  },
];

function makeData(n:number){ return Array.from({length:n},(_,i)=>({ label:`${i+1}`, revenue:Math.round((1200+i*280+Math.sin(i)*400)*100)/100, orders:Math.round(8+i*1.8+Math.cos(i)*3) })); }

const PERIOD_DATA: Record<Period,ReturnType<typeof makeData>> = {
  Journalier: makeData(30),
  Hebdomadaire: makeData(12),
  Mensuel: makeData(12),
  Annuel: makeData(5),
};

const PERIOD_LABELS: Record<Period,string> = { Journalier:'Jour','Hebdomadaire':'Semaine',Mensuel:'Mois',Annuel:'Année' };

export default function RevenuePage() {
  const [period,setPeriod] = useState<Period>('Journalier');
  const data = PERIOD_DATA[period];
  const total = data.reduce((s,d)=>s+d.revenue,0);
  const totalOrders = data.reduce((s,d)=>s+d.orders,0);
  const avg = totalOrders>0?total/totalOrders:0;
  const deliveryRate = 87.4;

  return (
    <PageShell
      title="Revenue"
      subtitle="Analyse des ventes et performances financières"
      actions={<button className="btn-ghost" style={{fontSize:'0.8rem',padding:'8px 14px'}}><Download size={14}/>Exporter CSV</button>}
    >
      {/* Period tabs */}
      <div style={{display:'flex',gap:'4px',padding:'4px',borderRadius:'12px',marginBottom:'24px',width:'fit-content',background:'var(--color-surface)',border:'1px solid var(--color-border)'}}>
        {PERIODS.map(p=>(
          <button key={p} onClick={()=>setPeriod(p)} style={{padding:'8px 20px',borderRadius:'9px',fontSize:'0.83rem',fontWeight:500,cursor:'pointer',border:'none',transition:'all 0.2s',
            background:period===p?'var(--color-accent)':'transparent',
            color:period===p?'var(--color-accent-foreground)':'var(--color-text-muted)',
          }}>{p}</button>
        ))}
      </div>

      {/* KPI row */}
      <div style={{display:'grid',gridTemplateColumns:'repeat(4,1fr)',gap:'16px',marginBottom:'24px'}}>
        {[
          { label:'Revenue Total',    value:`${total.toLocaleString('fr-TN',{maximumFractionDigits:0})} DT`, trend:+18.2, color:'var(--color-accent)' },
          { label:'Total Commandes',  value:totalOrders.toLocaleString('fr-TN'),                            trend:+12.4, color:'#3B82F6' },
          { label:'Panier Moyen',     value:`${avg.toFixed(3)} DT`,                                         trend:+5.1,  color:'#22C55E' },
          { label:'Taux de Livraison',value:`${deliveryRate}%`,                                             trend:-1.2,  color:'#A855F7' },
        ].map(s=>(
          <motion.div key={s.label} initial={{opacity:0,y:12}} animate={{opacity:1,y:0}} className="glass" style={{borderRadius:'14px',padding:'20px'}}>
            <p style={{fontSize:'0.75rem',color:'var(--color-text-muted)',marginBottom:'8px',textTransform:'uppercase',letterSpacing:'0.06em'}}>{s.label}</p>
            <p style={{fontSize:'1.4rem',fontWeight:700,color:s.color,marginBottom:'6px'}}>{s.value}</p>
            <div style={{display:'flex',alignItems:'center',gap:'4px',fontSize:'0.75rem',fontWeight:500,color:s.trend>=0?'#22C55E':'#EF4444'}}>
              {s.trend>=0?<TrendingUp size={13}/>:<TrendingDown size={13}/>}
              {Math.abs(s.trend)}% vs période précédente
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts */}
      <div style={{display:'grid',gridTemplateColumns:'2fr 1fr',gap:'20px',marginBottom:'24px'}}>
        <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} className="glass" style={{borderRadius:'16px',padding:'24px'}}>
          <p style={{fontSize:'0.8rem',fontWeight:600,color:'var(--color-text)',marginBottom:'4px'}}>Revenue — {period}</p>
          <p style={{fontSize:'0.72rem',color:'var(--color-text-muted)',marginBottom:'20px'}}>Évolution sur la période sélectionnée</p>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={data}>
              <defs>
                <linearGradient id="revG" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="var(--color-accent)" stopOpacity={0.3}/>
                  <stop offset="95%" stopColor="var(--color-accent)" stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false}/>
              <XAxis dataKey="label" tick={{fill:'var(--color-text-muted)',fontSize:10}} tickLine={false} axisLine={false} label={{value:PERIOD_LABELS[period],position:'insideBottomRight',fill:'var(--color-text-muted)',fontSize:9}}/>
              <YAxis tick={{fill:'var(--color-text-muted)',fontSize:10}} tickLine={false} axisLine={false} width={44}/>
              <Tooltip contentStyle={{background:'var(--color-surface)',border:'1px solid var(--color-border)',borderRadius:10,fontSize:12}} formatter={(v:number)=>[`${v.toLocaleString('fr-TN')} DT`,'Revenue']}/>
              <Area type="monotone" dataKey="revenue" stroke="var(--color-accent)" strokeWidth={2.5} fill="url(#revG)"/>
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:0.1}} className="glass" style={{borderRadius:'16px',padding:'24px'}}>
          <p style={{fontSize:'0.8rem',fontWeight:600,color:'var(--color-text)',marginBottom:'4px'}}>Commandes — {period}</p>
          <p style={{fontSize:'0.72rem',color:'var(--color-text-muted)',marginBottom:'20px'}}>Volume de commandes</p>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data}>
              <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" vertical={false}/>
              <XAxis dataKey="label" tick={{fill:'var(--color-text-muted)',fontSize:10}} tickLine={false} axisLine={false}/>
              <YAxis tick={{fill:'var(--color-text-muted)',fontSize:10}} tickLine={false} axisLine={false} width={28}/>
              <Tooltip contentStyle={{background:'var(--color-surface)',border:'1px solid var(--color-border)',borderRadius:10,fontSize:12}} formatter={(v:number)=>[v,'Commandes']}/>
              <Bar dataKey="orders" fill="var(--color-chart-4)" radius={[4,4,0,0]}/>
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Governorate table */}
      <motion.div initial={{opacity:0,y:16}} animate={{opacity:1,y:0}} transition={{delay:0.2}} className="glass" style={{borderRadius:'16px',overflow:'hidden'}}>
        <div style={{padding:'20px 24px',borderBottom:'1px solid var(--color-border)'}}>
          <p style={{fontWeight:600,color:'var(--color-text)'}}>Top Gouvernorats</p>
          <p style={{fontSize:'0.73rem',color:'var(--color-text-muted)',marginTop:'2px'}}>Revenue par région ce mois</p>
        </div>
        <table className="data-table">
          <thead><tr>{['Gouvernorat','Commandes','Revenue','Part'].map(h=><th key={h}>{h}</th>)}</tr></thead>
          <tbody>
            {GOV_DATA.map((g,i)=>{
              const pct = Math.round(g.revenue/GOV_DATA.reduce((s,x)=>s+x.revenue,0)*100);
              return (
                <tr key={g.gov}>
                  <td style={{fontWeight:500}}>
                    <div style={{display:'flex',alignItems:'center',gap:'10px'}}>
                      <span style={{fontSize:'0.72rem',fontWeight:700,color:'var(--color-text-muted)',width:'18px'}}>{i+1}</span>
                      {g.gov}
                    </div>
                  </td>
                  <td style={{color:'var(--color-text-muted)'}}>{g.orders}</td>
                  <td style={{fontWeight:600,color:'var(--color-accent)'}}>{g.revenue.toLocaleString('fr-TN')} DT</td>
                  <td>
                    <div style={{display:'flex',alignItems:'center',gap:'10px'}}>
                      <div style={{flex:1,height:'6px',borderRadius:'3px',background:'var(--color-border)',overflow:'hidden'}}>
                        <div style={{width:`${pct}%`,height:'100%',background:'var(--color-accent)',borderRadius:'3px'}}/>
                      </div>
                      <span style={{fontSize:'0.78rem',color:'var(--color-text-muted)',width:'32px',textAlign:'right'}}>{pct}%</span>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </motion.div>
    </PageShell>
  );
}
