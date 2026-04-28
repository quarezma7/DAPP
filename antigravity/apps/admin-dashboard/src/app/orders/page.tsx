'use client';
import { PageShell } from '@/components/layout/PageShell';
import { StatusBadge } from '@/components/StatusBadge';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';
import { Search, Filter, X, MessageCircle, FileText, ChevronLeft, ChevronRight, Download } from 'lucide-react';

const STATUSES = ['all','pending','confirmed','preparing','out_for_delivery','delivered','failed','cancelled'] as const;
const STATUS_FR: Record<string,string> = { all:'Tous', pending:'En attente', confirmed:'Confirmée', preparing:'Préparation', out_for_delivery:'En livraison', delivered:'Livrée', failed:'Échouée', cancelled:'Annulée' };

const ALL_ORDERS = Array.from({length:24},(_,i)=>({
  id:`SY-L${i}X${i%3}Y`,
  customer:['Ahmed Ben Ali','Fatma Trabelsi','Mohamed Chabbi','Sana Ksouri','Youssef Mansour','Karim Bouaziz'][i%6]??'Client',
  phone:`${[25,50,55,29,98][i%5]??55}${String(100000+i*3711).slice(0,6)}`,
  gov:['Tunis','Sousse','Sfax','Bizerte','Nabeul','Gabès','Sfax','Monastir'][i%8]??'Tunis',
  total:Math.round((50+i*23.7)*1000)/1000,
  status:['pending','confirmed','preparing','out_for_delivery','delivered','failed'][i%6]??'pending',
  date:new Date(Date.now()-i*86400000*0.5).toLocaleDateString('fr-TN'),
  address:`${i+1} Rue de la République`,
  deliveryPref:i%2===0?'morning':'afternoon',
  items:[{name:'Produit Exemple',qty:Math.ceil(i/4),price:Math.round((50+i*5)*100)/100}],
}));

const PER_PAGE = 10;

export default function OrdersPage() {
  const [search,setSearch]           = useState('');
  const [statusFilter,setStatusFilter] = useState<string>('all');
  const [selected,setSelected]       = useState<Set<string>>(new Set());
  const [drawer,setDrawer]           = useState<typeof ALL_ORDERS[0]|null>(null);
  const [page,setPage]               = useState(1);

  const filtered = ALL_ORDERS.filter(o=>{
    const ms = !search||[o.customer,o.phone,o.id].some(s=>s.toLowerCase().includes(search.toLowerCase()));
    const mst = statusFilter==='all'||o.status===statusFilter;
    return ms&&mst;
  });
  const totalPages = Math.ceil(filtered.length/PER_PAGE);
  const paged = filtered.slice((page-1)*PER_PAGE, page*PER_PAGE);

  const toggleSelect = (id:string) => setSelected(prev=>{const n=new Set(prev); n.has(id)?n.delete(id):n.add(id); return n;});
  const allSelected  = paged.length>0 && paged.every(o=>selected.has(o.id));

  return (
    <PageShell
      title="Commandes"
      subtitle={`${filtered.length} commande${filtered.length!==1?'s':''}`}
      badge={{ label: `${ALL_ORDERS.filter(o=>o.status==='pending').length} en attente`, color:'#F59E0B' }}
      actions={<button className="btn-ghost" style={{fontSize:'0.8rem',padding:'8px 14px'}}><Download size={14}/>Exporter</button>}
    >
      {/* Toolbar */}
      <div style={{display:'flex',gap:'12px',marginBottom:'20px',flexWrap:'wrap',alignItems:'center'}}>
        <div style={{position:'relative',flex:'1 1 280px'}}>
          <Search size={14} style={{position:'absolute',left:'12px',top:'50%',transform:'translateY(-50%)',color:'var(--color-text-muted)'}}/>
          <input className="admin-input" value={search} onChange={e=>{setSearch(e.target.value);setPage(1);}} placeholder="Rechercher par nom, téléphone, N° commande…" style={{paddingLeft:'36px'}}/>
        </div>
        <div style={{display:'flex',gap:'6px',flexWrap:'wrap'}}>
          {STATUSES.map(s=>(
            <button key={s} onClick={()=>{setStatusFilter(s);setPage(1);}} style={{padding:'8px 14px',borderRadius:'8px',fontSize:'0.78rem',fontWeight:500,cursor:'pointer',border:'1px solid',transition:'all 0.2s',
              borderColor:statusFilter===s?'var(--color-accent)':'var(--color-border)',
              background:statusFilter===s?'rgba(212,175,55,0.1)':'transparent',
              color:statusFilter===s?'var(--color-accent)':'var(--color-text-muted)',
            }}>{STATUS_FR[s]}</button>
          ))}
        </div>
      </div>

      {/* Bulk action bar */}
      <AnimatePresence>
        {selected.size>0&&(
          <motion.div initial={{opacity:0,y:-10}} animate={{opacity:1,y:0}} exit={{opacity:0,y:-10}}
            style={{display:'flex',alignItems:'center',gap:'12px',padding:'12px 16px',borderRadius:'12px',marginBottom:'16px',background:'rgba(212,175,55,0.08)',border:'1px solid rgba(212,175,55,0.3)'}}>
            <span style={{fontSize:'0.85rem',fontWeight:600,color:'var(--color-accent)'}}>{selected.size} sélectionnée{selected.size>1?'s':''}</span>
            <button className="btn-ghost" style={{padding:'6px 12px',fontSize:'0.78rem'}}>Confirmer</button>
            <button className="btn-ghost" style={{padding:'6px 12px',fontSize:'0.78rem'}}>En livraison</button>
            <button className="btn-danger" style={{padding:'6px 12px',fontSize:'0.78rem'}}>Annuler</button>
            <button onClick={()=>setSelected(new Set())} style={{marginLeft:'auto',background:'none',border:'none',color:'var(--color-text-muted)',cursor:'pointer'}}><X size={16}/></button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Table */}
      <div className="glass" style={{borderRadius:'16px',overflow:'hidden',marginBottom:'20px'}}>
        <table className="data-table">
          <thead>
            <tr>
              <th style={{width:'40px'}}>
                <input type="checkbox" checked={allSelected} onChange={()=>{ if(allSelected){paged.forEach(o=>setSelected(prev=>{const n=new Set(prev);n.delete(o.id);return n;}));}else{paged.forEach(o=>setSelected(prev=>new Set([...prev,o.id])));}}} style={{accentColor:'var(--color-accent)',cursor:'pointer'}}/>
              </th>
              {['N° Commande','Client','Téléphone','Gouvernorat','Total','Statut','Date','Actions'].map(h=><th key={h}>{h}</th>)}
            </tr>
          </thead>
          <tbody>
            {paged.map(o=>(
              <motion.tr key={o.id} initial={{opacity:0}} animate={{opacity:1}} style={{cursor:'pointer'}} onClick={()=>setDrawer(o)}>
                <td onClick={e=>e.stopPropagation()}><input type="checkbox" checked={selected.has(o.id)} onChange={()=>toggleSelect(o.id)} style={{accentColor:'var(--color-accent)',cursor:'pointer'}}/></td>
                <td><span style={{fontFamily:'monospace',fontSize:'0.78rem',color:'var(--color-text-muted)',padding:'2px 8px',background:'var(--color-surface-2)',borderRadius:'6px'}}>{o.id}</span></td>
                <td style={{fontWeight:500}}>{o.customer}</td>
                <td style={{color:'var(--color-text-muted)',fontSize:'0.82rem'}}>{o.phone}</td>
                <td style={{color:'var(--color-text-muted)'}}>{o.gov}</td>
                <td><span style={{fontWeight:600}}>{o.total.toFixed(3)}</span> <span style={{fontSize:'0.72rem',color:'var(--color-text-muted)'}}>DT</span></td>
                <td><StatusBadge status={o.status}/></td>
                <td style={{color:'var(--color-text-muted)',fontSize:'0.8rem'}}>{o.date}</td>
                <td onClick={e=>e.stopPropagation()}><button className="btn-ghost" style={{padding:'5px 12px',fontSize:'0.75rem'}} onClick={()=>setDrawer(o)}>Voir</button></td>
              </motion.tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div style={{display:'flex',alignItems:'center',justifyContent:'space-between'}}>
        <p style={{fontSize:'0.78rem',color:'var(--color-text-muted)'}}>Page {page} sur {totalPages} — {filtered.length} résultat{filtered.length!==1?'s':''}</p>
        <div style={{display:'flex',gap:'8px'}}>
          <button className="btn-ghost" disabled={page<=1} onClick={()=>setPage(p=>p-1)} style={{padding:'8px 14px',fontSize:'0.8rem',opacity:page<=1?0.4:1}}><ChevronLeft size={15}/>Précédent</button>
          <button className="btn-ghost" disabled={page>=totalPages} onClick={()=>setPage(p=>p+1)} style={{padding:'8px 14px',fontSize:'0.8rem',opacity:page>=totalPages?0.4:1}}>Suivant<ChevronRight size={15}/></button>
        </div>
      </div>

      {/* Drawer */}
      <AnimatePresence>
        {drawer&&(
          <>
            <motion.div className="panel-overlay" initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} onClick={()=>setDrawer(null)}/>
            <motion.div className="slide-panel" initial={{x:'100%'}} animate={{x:0}} exit={{x:'100%'}} transition={{type:'spring',damping:28,stiffness:220}}>
              <div style={{display:'flex',alignItems:'center',justifyContent:'space-between',marginBottom:'24px'}}>
                <div>
                  <p style={{fontSize:'0.72rem',color:'var(--color-text-muted)',textTransform:'uppercase',letterSpacing:'0.06em'}}>Détails de commande</p>
                  <p style={{fontFamily:'monospace',fontWeight:700,fontSize:'1rem',color:'var(--color-accent)',marginTop:'4px'}}>{drawer.id}</p>
                </div>
                <button onClick={()=>setDrawer(null)} style={{background:'none',border:'none',color:'var(--color-text-muted)',cursor:'pointer'}}><X size={20}/></button>
              </div>

              <div style={{display:'flex',flexDirection:'column',gap:'16px'}}>
                <div className="section-card">
                  <p style={{fontSize:'0.72rem',color:'var(--color-text-muted)',fontWeight:600,textTransform:'uppercase',letterSpacing:'0.06em',marginBottom:'12px'}}>Informations client</p>
                  <p style={{fontWeight:600,color:'var(--color-text)',marginBottom:'4px'}}>{drawer.customer}</p>
                  <p style={{fontSize:'0.85rem',color:'var(--color-text-muted)'}}>📞 {drawer.phone}</p>
                  <p style={{fontSize:'0.85rem',color:'var(--color-text-muted)',marginTop:'4px'}}>📍 {drawer.address}, {drawer.gov}</p>
                  <p style={{fontSize:'0.85rem',color:'var(--color-text-muted)',marginTop:'4px'}}>⏰ {drawer.deliveryPref==='morning'?'Matin (8h–13h)':'Après-midi (13h–18h)'}</p>
                </div>

                <div className="section-card">
                  <p style={{fontSize:'0.72rem',color:'var(--color-text-muted)',fontWeight:600,textTransform:'uppercase',letterSpacing:'0.06em',marginBottom:'12px'}}>Articles</p>
                  {drawer.items.map((item,i)=>(
                    <div key={i} style={{display:'flex',justifyContent:'space-between',fontSize:'0.85rem',color:'var(--color-text)'}}>
                      <span>{item.name} × {item.qty}</span>
                      <span style={{fontWeight:600,color:'var(--color-accent)'}}>{(item.price*item.qty).toFixed(3)} DT</span>
                    </div>
                  ))}
                  <div style={{borderTop:'1px solid var(--color-border)',marginTop:'12px',paddingTop:'12px',display:'flex',justifyContent:'space-between',fontWeight:700}}>
                    <span style={{color:'var(--color-text)'}}>Total</span>
                    <span className="accent-text" style={{fontSize:'1.1rem'}}>{drawer.total.toFixed(3)} DT</span>
                  </div>
                </div>

                <div className="section-card">
                  <p style={{fontSize:'0.72rem',color:'var(--color-text-muted)',fontWeight:600,textTransform:'uppercase',letterSpacing:'0.06em',marginBottom:'12px'}}>Mettre à jour</p>
                  <label className="admin-label">Statut</label>
                  <select className="admin-input" defaultValue={drawer.status} style={{marginBottom:'12px'}}>
                    {['pending','confirmed','preparing','out_for_delivery','delivered','failed','cancelled'].map(s=>(
                      <option key={s} value={s} style={{background:'var(--color-surface)'}}>{STATUS_FR[s]}</option>
                    ))}
                  </select>
                  <label className="admin-label">Transporteur</label>
                  <input className="admin-input" placeholder="ex: Aramex" style={{marginBottom:'12px'}}/>
                  <label className="admin-label">N° de suivi</label>
                  <input className="admin-input" placeholder="ARX123456" style={{marginBottom:'12px'}}/>
                  <label className="admin-label">Notes de livraison</label>
                  <textarea className="admin-input" rows={2} style={{resize:'none',marginBottom:'16px'}}/>
                  <button className="btn-primary" style={{width:'100%',justifyContent:'center'}}>Enregistrer les modifications</button>
                </div>

                <div style={{display:'grid',gridTemplateColumns:'1fr 1fr',gap:'10px'}}>
                  <button className="btn-ghost" style={{justifyContent:'center',gap:'8px'}}><MessageCircle size={15}/>WhatsApp</button>
                  <button className="btn-ghost" style={{justifyContent:'center',gap:'8px'}}><FileText size={15}/>Facture PDF</button>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </PageShell>
  );
}
