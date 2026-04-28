'use client';
import { PageShell } from '@/components/layout/PageShell';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useEffect } from 'react';
import { Play, Pause, Trash2, Copy, Check } from 'lucide-react';

const TOPICS = ['order.created','order.confirmed','order.updated','payment.processed','whatsapp.sent'] as const;
const TOPIC_COLOR: Record<string,string> = {
  'order.created':'#F59E0B','order.confirmed':'#3B82F6','order.updated':'#8B5CF6',
  'payment.processed':'#22C55E','whatsapp.sent':'#06B6D4',
};

const initEvents = Array.from({length:12},(_,i)=>({
  id:i,
  ts:new Date(Date.now()-i*47000).toLocaleTimeString('fr-FR'),
  topic:TOPICS[i%TOPICS.length]??'order.created',
  channel:`${TOPICS[i%TOPICS.length]??'order.created'}-events`,
  payload:JSON.stringify({orderId:`SY-L${i}X${i%3}Y`,status:['pending','confirmed','preparing'][i%3]??'pending',ts:Date.now()-i*47000}),
  size:`${Math.floor(128+i*23)} B`,
}));

export default function RedisPage() {
  const [events,setEvents] = useState(initEvents);
  const [paused,setPaused] = useState(false);
  const [copiedId,setCopiedId] = useState<number|null>(null);
  const [filter,setFilter] = useState<string>('all');

  useEffect(()=>{
    if(paused) return;
    const t = setInterval(()=>{
      const topic = TOPICS[Math.floor(Math.random()*TOPICS.length)]??'order.created';
      setEvents(prev=>[{
        id:Date.now(),
        ts:new Date().toLocaleTimeString('fr-FR'),
        topic,
        channel:`${topic}-events`,
        payload:JSON.stringify({orderId:`SY-NEW-${Math.floor(Math.random()*999)}`,ts:Date.now()}),
        size:`${Math.floor(100+Math.random()*200)} B`,
      },...prev.slice(0,49)]);
    },5000);
    return ()=>clearInterval(t);
  },[paused]);

  const copyPayload = (id:number,payload:string)=>{
    void navigator.clipboard.writeText(payload);
    setCopiedId(id);
    setTimeout(()=>setCopiedId(null),2000);
  };

  const filtered = filter==='all'?events:events.filter(e=>e.topic===filter);

  return (
    <PageShell
      title="Événements Redis"
      subtitle="Journal des messages en temps réel"
      badge={{ label:`${events.length} événements`, color:'var(--color-accent)' }}
      actions={
        <div style={{display:'flex',gap:'8px'}}>
          <button onClick={()=>setPaused(p=>!p)} className="btn-ghost" style={{padding:'8px 14px',fontSize:'0.8rem',color:paused?'#22C55E':'var(--color-warning)',borderColor:paused?'rgba(34,197,94,0.4)':'rgba(245,158,11,0.4)'}}>
            {paused?<><Play size={14}/>Reprendre</>:<><Pause size={14}/>Pause</>}
          </button>
          <button onClick={()=>setEvents([])} className="btn-ghost" style={{padding:'8px 14px',fontSize:'0.8rem',color:'#EF4444',borderColor:'rgba(239,68,68,0.3)'}}>
            <Trash2 size={14}/>Vider
          </button>
        </div>
      }
    >
      {/* Live indicator */}
      <div style={{display:'flex',alignItems:'center',gap:'8px',marginBottom:'16px'}}>
        <span style={{width:'8px',height:'8px',borderRadius:'50%',background:paused?'var(--color-text-muted)':'#22C55E',display:'inline-block'}} className={paused?'':'pulse'}/>
        <span style={{fontSize:'0.78rem',color:'var(--color-text-muted)'}}>{paused?'⏸ En pause':'● En direct — actualisation toutes les 5s'}</span>
      </div>

      {/* Topic filter */}
      <div style={{display:'flex',gap:'6px',marginBottom:'16px',flexWrap:'wrap'}}>
        <button onClick={()=>setFilter('all')} style={{padding:'5px 12px',borderRadius:'7px',fontSize:'0.75rem',fontWeight:500,cursor:'pointer',border:'1px solid',borderColor:filter==='all'?'var(--color-accent)':'var(--color-border)',background:filter==='all'?'rgba(212,175,55,0.1)':'transparent',color:filter==='all'?'var(--color-accent)':'var(--color-text-muted)'}}>
          Tous ({events.length})
        </button>
        {TOPICS.map(t=>(
          <button key={t} onClick={()=>setFilter(t)} style={{padding:'5px 12px',borderRadius:'7px',fontSize:'0.75rem',fontWeight:500,cursor:'pointer',border:'1px solid',transition:'all 0.15s',
            borderColor:filter===t?TOPIC_COLOR[t]??'var(--color-accent)':'var(--color-border)',
            background:filter===t?`${TOPIC_COLOR[t]??'#888'}14`:'transparent',
            color:filter===t?TOPIC_COLOR[t]??'var(--color-accent)':'var(--color-text-muted)',
          }}>
            {t} ({events.filter(e=>e.topic===t).length})
          </button>
        ))}
      </div>

      <div className="glass" style={{borderRadius:'16px',overflow:'hidden'}}>
        <table className="data-table">
          <thead><tr>{['Heure','Topic','Canal','Payload','Taille',''].map((h,i)=><th key={i}>{h}</th>)}</tr></thead>
          <tbody>
            <AnimatePresence initial={false}>
              {filtered.slice(0,30).map(e=>(
                <motion.tr key={e.id} initial={{opacity:0,y:-8}} animate={{opacity:1,y:0}} exit={{opacity:0}} transition={{duration:0.2}}>
                  <td style={{fontFamily:'monospace',fontSize:'0.8rem',color:'var(--color-text-muted)',whiteSpace:'nowrap'}}>{e.ts}</td>
                  <td>
                    <span style={{padding:'3px 10px',borderRadius:'6px',fontSize:'0.72rem',fontWeight:600,background:`${TOPIC_COLOR[e.topic]??'#888'}14`,color:TOPIC_COLOR[e.topic]??'#888'}}>
                      {e.topic}
                    </span>
                  </td>
                  <td style={{fontSize:'0.78rem',color:'var(--color-text-muted)',fontFamily:'monospace'}}>{e.channel}</td>
                  <td style={{maxWidth:'280px'}}>
                    <code style={{fontSize:'0.72rem',color:'var(--color-text-muted)',overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap',display:'block'}}>
                      {e.payload}
                    </code>
                  </td>
                  <td style={{fontSize:'0.78rem',color:'var(--color-text-muted)'}}>{e.size}</td>
                  <td>
                    <button onClick={()=>copyPayload(e.id,e.payload)} style={{padding:'4px 8px',borderRadius:'6px',border:'1px solid var(--color-border)',background:'transparent',color:'var(--color-text-muted)',cursor:'pointer',display:'flex',alignItems:'center',gap:'4px',fontSize:'0.72rem'}}>
                      {copiedId===e.id?<><Check size={12} color="#22C55E"/>Copié</>:<><Copy size={12}/>JSON</>}
                    </button>
                  </td>
                </motion.tr>
              ))}
            </AnimatePresence>
          </tbody>
        </table>
        {filtered.length===0&&(
          <div style={{padding:'48px',textAlign:'center',color:'var(--color-text-muted)',fontSize:'0.875rem'}}>Aucun événement pour ce filtre</div>
        )}
      </div>
    </PageShell>
  );
}
