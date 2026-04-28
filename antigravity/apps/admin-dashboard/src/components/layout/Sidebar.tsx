'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, ShoppingCart, Package, TrendingUp,
  Activity, MessageCircle, Bot, Settings, ChevronLeft, ChevronRight,
  LogOut, User,
} from 'lucide-react';
import { ThemeSwitcher } from '@/components/ThemeSwitcher';
import { useState } from 'react';

const NAV_ITEMS = [
  { href: '/',           label: 'Tableau de bord', icon: LayoutDashboard, badge: null },
  { href: '/orders',     label: 'Commandes',       icon: ShoppingCart,    badge: '3' },
  { href: '/products',   label: 'Produits',        icon: Package,         badge: null },
  { href: '/revenue',    label: 'Revenue',         icon: TrendingUp,      badge: null },
  { href: '/redis',      label: 'Événements',      icon: Activity,        badge: null },
  { href: '/whatsapp',   label: 'WhatsApp',        icon: MessageCircle,   badge: null },
  { href: '/ai-chat',    label: 'Assistant IA',    icon: Bot,             badge: null },
  { href: '/settings',   label: 'Paramètres',      icon: Settings,        badge: null },
];

export function Sidebar() {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <motion.aside
      animate={{ width: collapsed ? 80 : 260 }}
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
      className="relative h-screen flex flex-col shrink-0 overflow-hidden z-50 border-r border-white/5 shadow-2xl"
      style={{
        backgroundColor: 'var(--color-sidebar-bg)',
        backdropFilter: 'blur(32px)',
        WebkitBackdropFilter: 'blur(32px)',
      }}
    >
      {/* ── Logo ───────────────────────────────────────────── */}
      <div className="flex items-center gap-4 px-6 py-8 mb-4">
        <div className="w-10 h-10 rounded-2xl shrink-0 bg-gradient-to-br from-accent to-accent-hover flex items-center justify-center shadow-lg shadow-accent/20">
          <span className="text-[0.8rem] font-black text-accent-foreground tracking-tighter">SY</span>
        </div>
        <AnimatePresence>
          {!collapsed && (
            <motion.div 
              initial={{ opacity: 0, x: -10 }} 
              animate={{ opacity: 1, x: 0 }} 
              exit={{ opacity: 0, x: -10 }}
              className="min-w-0"
            >
              <p className="text-lg font-black tracking-tighter text-white leading-none">SilYaz</p>
              <p className="text-[0.65rem] font-bold text-white/40 tracking-widest uppercase mt-1">Admin Panel</p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* ── Nav ────────────────────────────────────────────── */}
      <nav className="flex-1 overflow-y-auto px-4 py-2 space-y-1">
        {NAV_ITEMS.map(({ href, label, icon: Icon, badge }) => {
          const isActive = pathname === href;
          return (
            <Link key={href} href={href} className="no-underline block group">
              <motion.div
                whileHover={{ x: collapsed ? 0 : 4 }}
                className={`
                  relative flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all duration-300 cursor-pointer
                  ${isActive ? 'bg-white/5 text-accent shadow-inner' : 'text-white/40 hover:text-white/80'}
                `}
              >
                {/* Active glow */}
                {isActive && (
                  <motion.div 
                    layoutId="sidebar-active-glow"
                    className="absolute inset-0 bg-accent/5 rounded-2xl blur-md" 
                  />
                )}
                
                <Icon size={20} className={`shrink-0 transition-transform duration-300 ${isActive ? 'scale-110' : 'group-hover:scale-110'}`} />
                
                <AnimatePresence>
                  {!collapsed && (
                    <motion.span
                      initial={{ opacity: 0, x: -10 }} 
                      animate={{ opacity: 1, x: 0 }} 
                      exit={{ opacity: 0, x: -10 }}
                      className={`text-sm tracking-tight whitespace-nowrap font-bold flex-1`}
                    >
                      {label}
                    </motion.span>
                  )}
                </AnimatePresence>

                {badge && !collapsed && (
                  <span className="text-[0.6rem] font-black px-2 py-0.5 rounded-lg bg-accent/10 text-accent border border-accent/20">
                    {badge}
                  </span>
                )}
              </motion.div>
            </Link>
          );
        })}
      </nav>

      {/* ── Footer Section ──────────────────────────────────── */}
      <div className="p-6 mt-auto space-y-4">
        {!collapsed && (
          <div className="p-1 rounded-2xl bg-white/5">
            <ThemeSwitcher />
          </div>
        )}

        <div className={`
          flex items-center gap-4 p-3 rounded-2xl bg-white/5 border border-white/5
          ${collapsed ? 'justify-center' : 'justify-start'}
        `}>
          <div className="w-10 h-10 rounded-xl shrink-0 bg-gradient-to-tr from-accent/20 to-accent flex items-center justify-center shadow-lg">
            <User size={18} className="text-accent-foreground" />
          </div>
          <AnimatePresence>
            {!collapsed && (
              <motion.div 
                initial={{ opacity: 0 }} 
                animate={{ opacity: 1 }} 
                exit={{ opacity: 0 }} 
                className="flex-1 min-w-0"
              >
                <p className="text-xs font-black text-white leading-tight truncate">Administrateur</p>
                <p className="text-[0.65rem] font-bold text-white/30 truncate">admin@silyaz.tn</p>
              </motion.div>
            )}
          </AnimatePresence>
          {!collapsed && (
            <button className="p-2 text-white/30 hover:text-white transition-colors">
              <LogOut size={16} />
            </button>
          )}
        </div>
      </div>

      {/* ── Collapse toggle ─────────────────────────────────── */}
      <button
        onClick={() => setCollapsed(!collapsed)}
        className="absolute -right-3 top-24 w-8 h-8 rounded-full border border-white/10 bg-surface flex items-center justify-center text-white/40 hover:text-accent hover:bg-surface-2 transition-all duration-300 shadow-xl group"
      >
        <div className="transition-transform duration-300 group-hover:scale-110">
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </div>
      </button>
    </motion.aside>
  );
}
