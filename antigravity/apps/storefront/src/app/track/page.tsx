'use client';
import { useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Search, Package, Truck, CheckCircle, XCircle, Clock, AlertCircle, ArrowLeft } from 'lucide-react';
import type { OrderStatus } from '@antigravity/types';

const STATUS_STEPS: OrderStatus[] = ['pending', 'confirmed', 'preparing', 'out_for_delivery', 'delivered'];

const STATUS_META: Record<OrderStatus, { icon: React.ReactNode; label: string; labelAr: string; color: string }> = {
  pending:          { icon: <Clock size={16} />,        label: 'En attente',       labelAr: 'قيد الانتظار',   color: '#F59E0B' },
  confirmed:        { icon: <CheckCircle size={16} />,  label: 'Confirmée',        labelAr: 'مؤكد',          color: '#3B82F6' },
  preparing:        { icon: <Package size={16} />,      label: 'En préparation',   labelAr: 'جارٍ التحضير',   color: '#8B5CF6' },
  out_for_delivery: { icon: <Truck size={16} />,        label: 'En livraison',     labelAr: 'في الطريق',      color: '#06B6D4' },
  delivered:        { icon: <CheckCircle size={16} />,  label: 'Livrée',           labelAr: 'تم التوصيل',    color: '#22C55E' },
  failed:           { icon: <XCircle size={16} />,      label: 'Échec',            labelAr: 'فشل التوصيل',   color: '#EF4444' },
  cancelled:        { icon: <AlertCircle size={16} />,  label: 'Annulée',          labelAr: 'ملغاة',         color: '#6B7280' },
};

interface TrackedOrder {
  orderNumber: string;
  status: OrderStatus;
  customerName: string;
  carrier?: string;
  trackingNumber?: string;
  statusHistory: Array<{ status: OrderStatus; timestamp: string; note?: string }>;
}

export default function TrackPage() {
  const [orderId, setOrderId] = useState('');
  const [phone, setPhone] = useState('');
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    try {
      await new Promise((r) => setTimeout(r, 1000));
      setOrder({
        orderNumber: orderId || 'SY-TEST-001',
        status: 'out_for_delivery',
        customerName: 'Ahmed Ben Ali',
        carrier: 'Aramex',
        trackingNumber: 'ARX123456789',
        statusHistory: [
          { status: 'pending', timestamp: new Date(Date.now() - 86400000 * 2).toISOString() },
          { status: 'confirmed', timestamp: new Date(Date.now() - 86400000).toISOString() },
          { status: 'preparing', timestamp: new Date(Date.now() - 43200000).toISOString() },
          { status: 'out_for_delivery', timestamp: new Date().toISOString() },
        ],
      });
    } catch {
      setError('Commande non trouvée | الطلب غير موجود');
    } finally {
      setLoading(false);
    }
  };

  const currentStepIndex = order ? STATUS_STEPS.indexOf(order.status) : -1;

  return (
    <main style={{ background: 'var(--dark)', minHeight: '100vh' }}>
      {/* Navbar */}
      <nav className="glass" style={{ position: 'sticky', top: 0, zIndex: 50, padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Link href="/" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          <ArrowLeft size={16} /> Accueil
        </Link>
        <span style={{ fontSize: '1.3rem', fontWeight: 900, color: '#F5F5F5' }}>Sil<span className="text-gradient">Yaz</span></span>
        <Link href="/products" style={{ color: 'var(--gold)', textDecoration: 'none', fontSize: '0.85rem', fontWeight: 500 }}>Produits</Link>
      </nav>

      <div style={{ maxWidth: '700px', margin: '0 auto', padding: '60px 24px' }}>
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} style={{ textAlign: 'center', marginBottom: '40px' }}>
          <p style={{ color: 'var(--gold)', fontSize: '0.85rem', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '8px' }}>Suivi</p>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>
            <span className="text-gradient-white">Suivre ma commande</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', marginTop: '8px' }}>تتبع طلبي</p>
        </motion.div>

        {/* Search Form */}
        <motion.form onSubmit={handleSearch} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
          className="glass" style={{ borderRadius: '20px', padding: '28px', marginBottom: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>Numéro de commande | رقم الطلب</label>
            <input value={orderId} onChange={(e) => setOrderId(e.target.value)} placeholder="SY-XXXXXX"
              style={{ width: '100%', padding: '14px 16px', borderRadius: '12px', background: 'rgba(255,255,255,0.04)', border: '1.5px solid var(--dark-border)', color: 'var(--text-primary)', outline: 'none', fontSize: '0.9rem' }} />
          </div>
          <div>
            <label style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>Téléphone | الهاتف</label>
            <input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="55XXXXXX" maxLength={8}
              style={{ width: '100%', padding: '14px 16px', borderRadius: '12px', background: 'rgba(255,255,255,0.04)', border: '1.5px solid var(--dark-border)', color: 'var(--text-primary)', outline: 'none', fontSize: '0.9rem' }} />
          </div>
          <motion.button type="submit" disabled={loading} whileTap={{ scale: 0.97 }}
            className="btn-gold" style={{ width: '100%', padding: '14px', justifyContent: 'center', fontSize: '0.95rem' }}>
            <Search size={16} />
            {loading ? 'Recherche...' : 'Suivre | بحث'}
          </motion.button>
          {error && <p style={{ color: '#EF4444', textAlign: 'center', fontSize: '0.85rem' }}>{error}</p>}
        </motion.form>

        {/* Results */}
        {order && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            className="glass" style={{ borderRadius: '20px', padding: '28px' }}>
            {/* Header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '28px' }}>
              <div>
                <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Commande</p>
                <p style={{ fontFamily: 'monospace', fontWeight: 700, fontSize: '1.1rem', color: 'var(--gold)' }}>{order.orderNumber}</p>
              </div>
              <span style={{
                padding: '6px 16px', borderRadius: '100px', fontSize: '0.8rem', fontWeight: 600,
                background: `${STATUS_META[order.status]?.color ?? '#888'}18`,
                color: STATUS_META[order.status]?.color ?? '#888',
              }}>
                {STATUS_META[order.status]?.label}
              </span>
            </div>

            {/* Progress Steps */}
            {['failed', 'cancelled'].includes(order.status) ? (
              <div style={{ textAlign: 'center', padding: '24px 0' }}>
                <XCircle size={40} style={{ color: STATUS_META[order.status]?.color, margin: '0 auto 12px' }} />
                <p style={{ fontWeight: 600, color: STATUS_META[order.status]?.color }}>
                  {STATUS_META[order.status]?.label} | {STATUS_META[order.status]?.labelAr}
                </p>
              </div>
            ) : (
              <div style={{ position: 'relative', marginBottom: '28px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', position: 'relative' }}>
                  {/* Track line bg */}
                  <div style={{ position: 'absolute', top: '18px', left: '20px', right: '20px', height: '2px', background: 'var(--dark-border)' }} />
                  {/* Track line active */}
                  <div style={{ position: 'absolute', top: '18px', left: '20px', height: '2px', background: 'var(--gold)', transition: 'width 0.5s', width: `${(currentStepIndex / (STATUS_STEPS.length - 1)) * (100 - 8)}%` }} />
                  {STATUS_STEPS.map((step, i) => {
                    const meta = STATUS_META[step];
                    const done = i <= currentStepIndex;
                    return (
                      <div key={step} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', zIndex: 10, position: 'relative' }}>
                        <div style={{
                          width: '36px', height: '36px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center',
                          border: `2px solid ${done ? 'var(--gold)' : 'var(--dark-border)'}`,
                          background: done ? 'var(--gold)' : 'var(--dark-card)',
                          color: done ? 'var(--dark)' : 'var(--text-muted)',
                          transition: 'all 0.3s',
                        }}>
                          {meta?.icon}
                        </div>
                        <p style={{ fontSize: '0.7rem', marginTop: '8px', textAlign: 'center', maxWidth: '70px', color: done ? 'var(--gold)' : 'var(--text-muted)' }}>
                          {meta?.label}
                        </p>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Carrier info */}
            {order.carrier && (
              <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(6,182,212,0.08)', border: '1px solid rgba(6,182,212,0.2)' }}>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>
                  <strong>Transporteur:</strong> {order.carrier}
                </p>
                {order.trackingNumber && (
                  <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                    <strong>N° Suivi:</strong> {order.trackingNumber}
                  </p>
                )}
              </div>
            )}
          </motion.div>
        )}
      </div>
    </main>
  );
}
