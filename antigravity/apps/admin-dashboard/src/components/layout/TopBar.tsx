'use client';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Search, Command } from 'lucide-react';
import { useState } from 'react';

interface TopBarProps {
  title: string;
  subtitle?: string | undefined;
  actions?: React.ReactNode | undefined;
  badge?: { label: string; color?: string | undefined } | undefined;
}

const NOTIFS = [
  { id: 1, text: '3 nouvelles commandes en attente', time: 'il y a 2 min', dot: '#F59E0B' },
  { id: 2, text: 'Stock faible : Produit 4 (2 restants)', time: 'il y a 8 min', dot: '#EF4444' },
  { id: 3, text: 'Commande SY-L8X2Y livrée', time: 'il y a 15 min', dot: '#22C55E' },
];

export function TopBar({ title, subtitle, actions, badge }: TopBarProps) {
  const [notifOpen, setNotifOpen] = useState(false);

  return (
    <div className="admin-topbar">
      {/* Left — title */}
      <div style={{ flex: 1 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div>
            <h1 style={{ fontSize: '1.35rem', fontWeight: 700, color: 'var(--color-text)', lineHeight: 1.2 }}>
              {title}
            </h1>
            {subtitle && (
              <p style={{ fontSize: '0.8rem', color: 'var(--color-text-muted)', marginTop: '2px' }}>{subtitle}</p>
            )}
          </div>
          {badge && (
            <span className="badge badge-confirmed" style={{ background: `${badge.color ?? 'var(--color-accent)'}18`, color: badge.color ?? 'var(--color-accent)' }}>
              {badge.label}
            </span>
          )}
        </div>
      </div>

      {/* Center — search */}
      <button className="topbar-search" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
        <Search size={14} />
        <span>Rechercher...</span>
        <span style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: '3px', fontSize: '0.7rem', opacity: 0.5 }}>
          <Command size={11} /> K
        </span>
      </button>

      {/* Right — notifications + actions */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {actions}

        {/* Notifications */}
        <div style={{ position: 'relative' }}>
          <button
            onClick={() => setNotifOpen(!notifOpen)}
            style={{
              width: '38px', height: '38px', borderRadius: '10px', border: '1px solid var(--color-border)',
              background: 'var(--color-surface)', color: 'var(--color-text-muted)',
              display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer',
              position: 'relative', transition: 'border-color 0.2s',
            }}
          >
            <Bell size={16} />
            <span className="pulse" style={{
              position: 'absolute', top: '8px', right: '8px',
              width: '7px', height: '7px', borderRadius: '50%',
              background: '#EF4444', border: '1.5px solid var(--color-surface)',
            }} />
          </button>

          <AnimatePresence>
            {notifOpen && (
              <>
                <div style={{ position: 'fixed', inset: 0, zIndex: 40 }} onClick={() => setNotifOpen(false)} />
                <motion.div
                  initial={{ opacity: 0, y: -8, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -8, scale: 0.96 }}
                  style={{
                    position: 'absolute', top: '48px', right: 0, width: '320px', zIndex: 50,
                    background: 'var(--color-surface)', border: '1px solid var(--color-border)',
                    borderRadius: '14px', boxShadow: '0 20px 60px rgba(0,0,0,0.4)',
                    overflow: 'hidden',
                  }}
                >
                  <div style={{ padding: '14px 16px', borderBottom: '1px solid var(--color-border)', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--color-text)' }}>Notifications</span>
                    <span className="badge badge-delivery" style={{ fontSize: '0.68rem' }}>{NOTIFS.length} nouvelles</span>
                  </div>
                  {NOTIFS.map(n => (
                    <div key={n.id} style={{ padding: '12px 16px', borderBottom: '1px solid var(--color-border)', display: 'flex', gap: '10px', cursor: 'pointer', transition: 'background 0.15s' }}
                      onMouseEnter={e => (e.currentTarget.style.background = 'var(--color-surface-2)')}
                      onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
                    >
                      <div style={{ width: '8px', height: '8px', borderRadius: '50%', background: n.dot, marginTop: '5px', flexShrink: 0 }} />
                      <div>
                        <p style={{ fontSize: '0.82rem', color: 'var(--color-text)', lineHeight: 1.4 }}>{n.text}</p>
                        <p style={{ fontSize: '0.72rem', color: 'var(--color-text-muted)', marginTop: '2px' }}>{n.time}</p>
                      </div>
                    </div>
                  ))}
                  <div style={{ padding: '10px 16px', textAlign: 'center' }}>
                    <button style={{ fontSize: '0.8rem', color: 'var(--color-accent)', background: 'none', border: 'none', cursor: 'pointer', fontWeight: 500 }}>
                      Voir toutes les notifications
                    </button>
                  </div>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
}
