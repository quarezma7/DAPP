'use client';
import { PageShell } from '@/components/layout/PageShell';
import { KpiCard } from '@/components/KpiCard';
import { motion } from 'framer-motion';
import { ShoppingCart, DollarSign, AlertTriangle, Clock, TrendingUp, Package, Users, Truck, RefreshCw } from 'lucide-react';

// Components
import { RevenueChart } from '@/components/dashboard/RevenueChart';
import { CategoryDistribution } from '@/components/dashboard/CategoryDistribution';
import { LiveActivity } from '@/components/dashboard/LiveActivity';
import { QuickStatsGrid } from '@/components/dashboard/QuickStatsGrid';
import { RecentOrdersTable } from '@/components/dashboard/RecentOrdersTable';

const REVENUE_DATA = [
  { d:'1',r:2100 },{ d:'2',r:1850 },{ d:'3',r:3200 },{ d:'4',r:2750 },{ d:'5',r:4100 },
  { d:'6',r:3600 },{ d:'7',r:4800 },{ d:'8',r:3900 },{ d:'9',r:5200 },{ d:'10',r:4700 },
  { d:'11',r:3300 },{ d:'12',r:5800 },{ d:'13',r:5100 },{ d:'14',r:6200 },{ d:'15',r:4900 },
  { d:'16',r:5500 },{ d:'17',r:6800 },{ d:'18',r:6100 },{ d:'19',r:7200 },{ d:'20',r:6500 },
  { d:'21',r:5900 },{ d:'22',r:7800 },{ d:'23',r:7100 },{ d:'24',r:8300 },{ d:'25',r:7600 },
  { d:'26',r:8900 },{ d:'27',r:8200 },{ d:'28',r:9100 },{ d:'29',r:8600 },{ d:'30',r:9800 },
];

const CATEGORIES = [
  { name:'Boutique Mode',  value:4200, color:'#D4AF37' },
  { name:'Électronique',   value:3800, color:'#3B82F6' },
  { name:'Maison & Déco',  value:2100, color:'#22C55E' },
  { name:'Sport & Loisir', value:1600, color:'#A855F7' },
];

const ORDERS = [
  { id:'SY-L8X2Y', customer:'Ahmed Ben Ali',   gov:'Tunis',   total:149.500, status:'confirmed',        time:'5 min' },
  { id:'SY-L8X1Z', customer:'Fatma Trabelsi',  gov:'Sousse',  total:89.000,  status:'out_for_delivery', time:'12 min' },
  { id:'SY-L8X0W', customer:'Mohamed Chabbi',  gov:'Sfax',    total:220.000, status:'pending',          time:'20 min' },
  { id:'SY-L8X3V', customer:'Sana Ksouri',     gov:'Bizerte', total:65.000,  status:'delivered',        time:'35 min' },
  { id:'SY-L8X4U', customer:'Youssef Mansour', gov:'Nabeul',  total:310.500, status:'preparing',        time:'1h' },
];

const ACTIVITY = [
  { text:'Vente Premium — Ahmed Ben Ali',    sub:'149.500 DT · Tunis',          dot:'#F59E0B', time:'maintenant' },
  { text:'Livraison Terminée — Sana Ksouri',  sub:'65.000 DT · Bizerte',         dot:'#22C55E', time:'il y a 8 min' },
  { text:'Alerte Rupture — Produit Luxe #4',  sub:'Seulement 2 unités restantes', dot:'#EF4444', time:'il y a 14 min' },
  { text:'Confirmation — Youssef Mansour',    sub:'310.500 DT · Nabeul',         dot:'#3B82F6', time:'il y a 22 min' },
  { text:'Notification WhatsApp — Fatma',     sub:'Mise à jour expédition',      dot:'#22C55E', time:'il y a 30 min' },
];

const STATS = [
  { icon:Users,      label:'Audience Active', value:'2 847', color:'#3B82F6' },
  { icon:Truck,      label:'Colis en Route',  value:'23',    color:'#06B6D4' },
  { icon:Package,    label:'Stock Catalogue', value:'156',   color:'#D4AF37' },
  { icon:TrendingUp, label:'Taux de Succès',  value:'3.2%',  color:'#22C55E' },
];

const cv = { hidden:{opacity:0}, show:{opacity:1,transition:{staggerChildren:0.12}} };
const ci = { hidden:{opacity:0,y:18}, show:{opacity:1,y:0} };

export default function DashboardPage() {
  const now = new Date();
  const ds = now.toLocaleDateString('fr-TN',{weekday:'long',day:'numeric',month:'long'});
  
  return (
    <PageShell
      title="Panorama Stratégique"
      subtitle={ds.charAt(0).toUpperCase()+ds.slice(1)}
      badge={{ label:'OPÉRATIONNEL', color:'#10B981' }}
      actions={
        <button className="btn-primary flex items-center gap-2 px-6 py-3 rounded-2xl shadow-xl shadow-accent/10 border-none">
          <RefreshCw size={16}/> 
          <span className="text-[0.7rem] font-black uppercase tracking-widest">Synchroniser</span>
        </button>
      }
    >
      <motion.div variants={cv} initial="hidden" animate="show" className="space-y-12 py-6">

        {/* Top KPIs */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          <motion.div variants={ci}><KpiCard title="Ventes du Jour"   value={57}   icon={ShoppingCart} trend={{value:12,label:'vs hier'}} /></motion.div>
          <motion.div variants={ci}><KpiCard title="Chiffre Affaires" value={9800} icon={DollarSign}   trend={{value:18,label:'ce mois'}} color="success" unit="DT" /></motion.div>
          <motion.div variants={ci}><KpiCard title="Stocks Critiques"  value={7}    icon={AlertTriangle} color="warning" /></motion.div>
          <motion.div variants={ci}><KpiCard title="Flux en Attente"  value={14}   icon={Clock}        color="error" /></motion.div>
        </div>

        {/* Main Analytics Section */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          <RevenueChart data={REVENUE_DATA} />
          <div className="lg:col-span-4 flex flex-col gap-8">
            <CategoryDistribution categories={CATEGORIES} />
            <LiveActivity activities={ACTIVITY} />
          </div>
        </div>

        {/* Second Level Metrics */}
        <QuickStatsGrid stats={STATS} />

        {/* Transaction History */}
        <RecentOrdersTable orders={ORDERS} />

      </motion.div>
    </PageShell>
  );
}
