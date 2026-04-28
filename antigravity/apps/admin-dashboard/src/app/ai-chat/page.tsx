'use client';
import { Sidebar } from '@/components/layout/Sidebar';
import { TopBar } from '@/components/layout/TopBar';
import { motion, AnimatePresence } from 'framer-motion';
import { useState, useRef } from 'react';
import { Send, Bot, User, Trash2, Sparkles, Database, BarChart2, Package, Copy, Check } from 'lucide-react';

interface Message {
  role: 'user' | 'assistant';
  content: string;
  toolsUsed?: string[];
}

const SUGGESTIONS = [
  { icon: BarChart2, text: "Combien de commandes aujourd'hui ?" },
  { icon: Package,   text: 'Produits avec stock critique ?' },
  { icon: Database,  text: "Revenue de cette semaine ?" },
  { icon: Bot,       text: 'Derniers événements Redis ?' },
];

const TOOLS_FR: Record<string,string> = {
  query_orders:   '🔍 Requête commandes',
  analyze_revenue:'📊 Analyse revenue',
  check_stock:    '📦 Vérification stock',
  fetch_events:   '⚡ Événements Redis',
};

export default function AiChatPage() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput]       = useState('');
  const [loading, setLoading]   = useState(false);
  const [copied, setCopied]     = useState<number|null>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  const send = async (text: string) => {
    if (!text.trim() || loading) return;
    setMessages(prev => [...prev, { role:'user', content:text }]);
    setInput('');
    setLoading(true);
    await new Promise(r => setTimeout(r, 1400));
    setMessages(prev => [...prev, {
      role: 'assistant',
      content: `Réponse de test pour : "${text}"\n\nL'assistant IA peut interroger la base de données via les outils MCP pour répondre à vos questions sur les commandes, ventes et inventaire.`,
      toolsUsed: ['query_orders', 'analyze_revenue'],
    }]);
    setLoading(false);
    setTimeout(() => bottomRef.current?.scrollIntoView({ behavior:'smooth' }), 100);
  };

  const copyMsg = (idx:number, content:string) => {
    void navigator.clipboard.writeText(content);
    setCopied(idx);
    setTimeout(()=>setCopied(null),2000);
  };

  return (
    <div style={{ display:'flex', height:'100vh', overflow:'hidden', background:'var(--color-bg)' }}>
      <Sidebar />
      <div style={{ flex:1, display:'flex', flexDirection:'column', overflow:'hidden' }}>
        <TopBar
          title="Assistant IA"
          subtitle="Gemini Pro + MCP Tools"
          actions={
            messages.length > 0
              ? <button onClick={()=>setMessages([])} className="btn-ghost" style={{padding:'8px 14px',fontSize:'0.8rem',color:'#EF4444',borderColor:'rgba(239,68,68,0.3)'}}><Trash2 size={14}/>Vider</button>
              : undefined
          }
        />

        {/* Chat area */}
        <div style={{ flex:1, overflowY:'auto', padding:'0 24px 16px' }}>
          {messages.length === 0 ? (
            <div style={{ maxWidth:'600px', margin:'40px auto', textAlign:'center' }}>
              <div style={{ width:'64px', height:'64px', borderRadius:'20px', background:'rgba(212,175,55,0.1)', border:'1px solid rgba(212,175,55,0.2)', display:'flex', alignItems:'center', justifyContent:'center', margin:'0 auto 20px' }}>
                <Sparkles size={28} style={{ color:'var(--color-accent)' }}/>
              </div>
              <h2 style={{ fontSize:'1.2rem', fontWeight:700, color:'var(--color-text)', marginBottom:'8px' }}>Assistant IA SilYaz</h2>
              <p style={{ fontSize:'0.875rem', color:'var(--color-text-muted)', marginBottom:'32px', lineHeight:1.6 }}>
                Posez des questions sur vos commandes, ventes, stocks et événements. L'assistant utilise Gemini Pro avec accès direct à vos données.
              </p>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:'10px' }}>
                {SUGGESTIONS.map(s => (
                  <button key={s.text} onClick={()=>void send(s.text)} style={{ padding:'14px 16px', borderRadius:'12px', background:'var(--color-surface)', border:'1px solid var(--color-border)', color:'var(--color-text)', textAlign:'left', cursor:'pointer', display:'flex', alignItems:'center', gap:'10px', fontSize:'0.82rem', transition:'border-color 0.2s' }}
                    onMouseEnter={e=>(e.currentTarget.style.borderColor='var(--color-accent)')}
                    onMouseLeave={e=>(e.currentTarget.style.borderColor='var(--color-border)')}>
                    <s.icon size={16} style={{ color:'var(--color-accent)', flexShrink:0 }}/>
                    {s.text}
                  </button>
                ))}
              </div>
              {/* System context */}
              <div style={{ marginTop:'28px', padding:'12px 16px', borderRadius:'10px', background:'var(--color-surface)', border:'1px solid var(--color-border)', display:'flex', gap:'12px', alignItems:'flex-start', textAlign:'left' }}>
                <Database size={14} style={{ color:'var(--color-text-muted)', flexShrink:0, marginTop:'1px' }}/>
                <div>
                  <p style={{ fontSize:'0.75rem', fontWeight:600, color:'var(--color-text)', marginBottom:'4px' }}>Outils disponibles</p>
                  <div style={{ display:'flex', flexWrap:'wrap', gap:'6px' }}>
                    {Object.values(TOOLS_FR).map(t=>(
                      <span key={t} style={{ fontSize:'0.7rem', padding:'2px 8px', borderRadius:'6px', background:'var(--color-surface-2)', color:'var(--color-text-muted)' }}>{t}</span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div style={{ maxWidth:'780px', margin:'0 auto', paddingTop:'16px' }}>
              <AnimatePresence>
                {messages.map((m, i) => (
                  <motion.div key={i} initial={{ opacity:0, y:12 }} animate={{ opacity:1, y:0 }} style={{ display:'flex', gap:'12px', marginBottom:'20px', flexDirection:m.role==='user'?'row-reverse':'row' }}>
                    <div style={{ width:'32px', height:'32px', borderRadius:'10px', flexShrink:0, display:'flex', alignItems:'center', justifyContent:'center', background: m.role==='user' ? 'linear-gradient(135deg,var(--color-accent),var(--color-chart-4))' : 'rgba(212,175,55,0.1)', border: m.role==='assistant'?'1px solid rgba(212,175,55,0.2)':'none' }}>
                      {m.role==='user' ? <User size={15} style={{color:'#0D0D0D'}}/> : <Bot size={15} style={{color:'var(--color-accent)'}}/>}
                    </div>
                    <div style={{ maxWidth:'76%', position:'relative' }}>
                      <div style={{ padding:'14px 16px', borderRadius:m.role==='user'?'16px 4px 16px 16px':'4px 16px 16px 16px', background:m.role==='user'?'var(--color-accent)':'var(--color-surface)', color:m.role==='user'?'var(--color-accent-foreground)':'var(--color-text)', border:m.role==='assistant'?'1px solid var(--color-border)':'none', fontSize:'0.875rem', lineHeight:1.6, whiteSpace:'pre-wrap' }}>
                        {m.content}
                      </div>
                      {m.toolsUsed && m.toolsUsed.length > 0 && (
                        <div style={{ display:'flex', flexWrap:'wrap', gap:'6px', marginTop:'6px' }}>
                          {m.toolsUsed.map(t=><span key={t} style={{ fontSize:'0.68rem', padding:'2px 8px', borderRadius:'6px', background:'var(--color-surface-2)', color:'var(--color-text-muted)', border:'1px solid var(--color-border)' }}>{TOOLS_FR[t]??t}</span>)}
                        </div>
                      )}
                      <button onClick={()=>copyMsg(i,m.content)} style={{ position:'absolute', top:'8px', right:m.role==='user'?undefined:'8px', left:m.role==='user'?'8px':undefined, opacity:0, background:'var(--color-surface-2)', border:'1px solid var(--color-border)', borderRadius:'6px', padding:'3px 6px', color:'var(--color-text-muted)', cursor:'pointer', fontSize:'0.7rem', display:'flex', gap:'4px', alignItems:'center', transition:'opacity 0.2s' }}
                        onMouseEnter={e=>(e.currentTarget.style.opacity='1')}
                        onMouseLeave={e=>{ if(copied!==i) e.currentTarget.style.opacity='0'; }}>
                        {copied===i?<><Check size={11} color="#22C55E"/>Copié</>:<><Copy size={11}/>Copier</>}
                      </button>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
              {loading && (
                <motion.div initial={{opacity:0}} animate={{opacity:1}} style={{ display:'flex', gap:'12px', marginBottom:'16px' }}>
                  <div style={{ width:'32px', height:'32px', borderRadius:'10px', display:'flex', alignItems:'center', justifyContent:'center', background:'rgba(212,175,55,0.1)', border:'1px solid rgba(212,175,55,0.2)', flexShrink:0 }}><Bot size={15} style={{color:'var(--color-accent)'}}/></div>
                  <div style={{ padding:'14px 18px', borderRadius:'4px 16px 16px 16px', background:'var(--color-surface)', border:'1px solid var(--color-border)', display:'flex', alignItems:'center', gap:'6px' }}>
                    {[0,1,2].map(j=><motion.div key={j} style={{width:'6px',height:'6px',borderRadius:'50%',background:'var(--color-accent)'}} animate={{y:[0,-6,0]}} transition={{repeat:Infinity,duration:0.8,delay:j*0.15}}/>)}
                  </div>
                </motion.div>
              )}
              <div ref={bottomRef}/>
            </div>
          )}
        </div>

        {/* Input */}
        <div style={{ padding:'16px 24px 24px', borderTop:'1px solid var(--color-border)' }}>
          <div style={{ maxWidth:'780px', margin:'0 auto', display:'flex', gap:'10px' }}>
            <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&!e.shiftKey&&void send(input)} placeholder="Posez une question sur les commandes, ventes, stock..." dir="auto" className="admin-input" style={{ flex:1, padding:'13px 16px' }}/>
            <button onClick={()=>void send(input)} disabled={loading||!input.trim()} className="btn-primary" style={{ padding:'12px 20px', flexShrink:0, opacity:loading||!input.trim()?0.5:1 }}>
              <Send size={16}/>
            </button>
          </div>
          <p style={{ textAlign:'center', fontSize:'0.68rem', color:'var(--color-text-muted)', marginTop:'10px', maxWidth:'780px', margin:'10px auto 0' }}>
            Gemini Pro · Réponses générées par IA — vérifiez les informations critiques
          </p>
        </div>
      </div>
    </div>
  );
}
