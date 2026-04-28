'use client';
import { PageShell } from '@/components/layout/PageShell';
import { motion } from 'framer-motion';
import { useState } from 'react';
import { Moon, Sun, Save, Bell, CheckCircle, XCircle, Bot, Database, MessageCircle, Mail, CreditCard, Package, Activity } from 'lucide-react';
import { ThemeSwitcher } from '@/components/ThemeSwitcher';

const SERVICES = [
  { name:'Auth Service',      port:3001, icon:Database,     status:true  },
  { name:'Product Service',   port:3002, icon:Package,      status:true  },
  { name:'Order Service',     port:3003, icon:CheckCircle,  status:true  },
  { name:'Payment Service',   port:3004, icon:CreditCard,   status:true  },
  { name:'Email Service',     port:3005, icon:Mail,         status:false },
  { name:'Invoice Service',   port:3006, icon:Database,     status:true  },
  { name:'WhatsApp Service',  port:3007, icon:MessageCircle,status:true  },
  { name:'AI Assistant',      port:3008, icon:Bot,          status:true  },
];

interface Notifs { emailOrders:boolean; whatsappAuto:boolean; lowStock:boolean; dailyReport:boolean }

export default function SettingsPage() {
  const [platform,setPlatform] = useState({ name:'SilYaz', phone:'55000000', whatsapp:'55000000', carrier:'Aramex' });
  const [notifs,setNotifs]   = useState<Notifs>({ emailOrders:true, whatsappAuto:true, lowStock:true, dailyReport:false });
  const [saved,setSaved]     = useState(false);

  const save = () => { setSaved(true); setTimeout(()=>setSaved(false),2500); };

  const Toggle = ({ val, onToggle }:{val:boolean;onToggle:()=>void}) => (
    <button onClick={onToggle} className={`toggle${val?' on':''}`}/>
  );

  return (
    <PageShell title="Paramètres" subtitle="Configuration de la plateforme">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

        {/* Theme Section */}
        <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="section-card group">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-[0.65rem] font-black uppercase tracking-[0.12em] text-muted-foreground opacity-60 mb-1">Apparence</p>
              <h3 className="text-lg font-black tracking-tight text-white">Thèmes & Design</h3>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center">
              <Sun size={24} className="text-accent" />
            </div>
          </div>
          <div className="p-1 rounded-2xl bg-white/5 border border-white/5 shadow-inner">
            <ThemeSwitcher />
          </div>
          <p className="text-[0.7rem] font-medium text-muted-foreground mt-4 leading-relaxed">
            Personnalisez l'expérience visuelle de votre tableau de bord. Les changements sont appliqués instantanément.
          </p>
        </motion.section>

        {/* Platform Section */}
        <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="section-card">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-[0.65rem] font-black uppercase tracking-[0.12em] text-muted-foreground opacity-60 mb-1">Informations</p>
              <h3 className="text-lg font-black tracking-tight text-white">Identité Plateforme</h3>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center">
              <Activity size={24} className="text-accent" />
            </div>
          </div>
          <div className="space-y-5">
            {([
              {key:'name',    label:'Nom de la boutique', placeholder:'SilYaz'},
              {key:'phone',   label:'Téléphone (Contact)', placeholder:'55000000'},
              {key:'whatsapp',label:'WhatsApp Business',    placeholder:'55000000'},
              {key:'carrier', label:'Logistique (Défaut)', placeholder:'Aramex'},
            ] as const).map(f=>(
              <div key={f.key} className="space-y-1.5">
                <label className="text-[0.65rem] font-black uppercase tracking-wider text-muted-foreground opacity-60">{f.label}</label>
                <input 
                  className="admin-input border-white/5 focus:border-accent/50 bg-white/5 transition-all" 
                  value={platform[f.key]} 
                  placeholder={f.placeholder}
                  onChange={e=>setPlatform(p=>({...p,[f.key]:e.target.value}))}
                />
              </div>
            ))}
            <button className="btn-primary w-full py-4 rounded-2xl shadow-xl shadow-accent/10 mt-2" onClick={save}>
              {saved ? <><CheckCircle size={18}/> Paramètres Enregistrés</> : <><Save size={18}/> Mettre à jour</>}
            </button>
          </div>
        </motion.section>

        {/* Notifications Section */}
        <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="section-card">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-[0.65rem] font-black uppercase tracking-[0.12em] text-muted-foreground opacity-60 mb-1">Automatisations</p>
              <h3 className="text-lg font-black tracking-tight text-white">Notifications</h3>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center">
              <Bell size={24} className="text-accent" />
            </div>
          </div>
          <div className="space-y-2">
            {([
              { key:'emailOrders',   label:'Commandes (Email)', sub:'Emails automatiques aux clients' },
              { key:'whatsappAuto',  label:'WhatsApp Automatique', sub:'Mises à jour via API WhatsApp' },
              { key:'lowStock',      label:'Alertes Stock',        sub:'Notification si stock < 5 unités' },
              { key:'dailyReport',   label:'Rapports quotidiens',  sub:'Récapitulatif de performance email' },
            ] as const).map(n=>(
              <div key={n.key} className="flex items-center justify-between p-4 rounded-2xl hover:bg-white/5 transition-colors group">
                <div className="min-w-0">
                  <p className="text-sm font-black text-white group-hover:text-accent transition-colors">{n.label}</p>
                  <p className="text-[0.7rem] font-bold text-muted-foreground opacity-60 mt-0.5">{n.sub}</p>
                </div>
                <Toggle val={notifs[n.key]} onToggle={()=>setNotifs(p=>({...p,[n.key]:!p[n.key]}))}/>
              </div>
            ))}
          </div>
        </motion.section>

        {/* Service Health Section */}
        <motion.section initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }} className="section-card">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-[0.65rem] font-black uppercase tracking-[0.12em] text-muted-foreground opacity-60 mb-1">Infrastructure</p>
              <h3 className="text-lg font-black tracking-tight text-white">Microservices</h3>
            </div>
            <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center">
              <Database size={24} className="text-accent" />
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {SERVICES.map(s=>(
              <div key={s.name} className="flex items-center gap-4 p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-white/10 transition-all">
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${s.status ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'}`}>
                  <s.icon size={18}/>
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-black text-white truncate">{s.name}</p>
                  <div className="flex items-center gap-1.5 mt-1">
                    <span className={`w-1.5 h-1.5 rounded-full ${s.status ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`}/>
                    <span className={`text-[0.65rem] font-black uppercase ${s.status ? 'text-emerald-500' : 'text-red-500'}`}>{s.status ? 'Actif' : 'Off'}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </motion.section>

      </div>
    </PageShell>
  );
}
