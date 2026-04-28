'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { useCartStore } from '@/stores/cartStore';
import { TUNISIAN_GOVERNORATES, type TunisianGovernorate } from '@antigravity/types';
import { ShoppingCart, Truck, Clock, ArrowLeft, X, Plus, Minus } from 'lucide-react';

const DELIVERY_FEES: Partial<Record<TunisianGovernorate, number>> = {
  Tunis: 7.0, Ariana: 7.0, 'Ben Arous': 7.0, Manouba: 7.0,
  Sousse: 8.0, Monastir: 8.0, Mahdia: 8.0, Nabeul: 8.0,
  Sfax: 9.0, Bizerte: 8.0, Béja: 9.0, Jendouba: 9.0,
  Kef: 9.0, Siliana: 9.0, Kairouan: 9.0, Kasserine: 10.0,
  'Sidi Bouzid': 10.0, Zaghouan: 8.0, Gabès: 10.0,
  Medenine: 11.0, Tataouine: 12.0, Gafsa: 10.0,
  Tozeur: 11.0, Kebili: 11.0,
};

export default function CheckoutPage() {
  const router = useRouter();
  const { items, subtotal, clearCart, updateQty, removeItem } = useCartStore();
  const [form, setForm] = useState({
    customerName: '', customerPhone: '',
    governorate: '' as TunisianGovernorate | '',
    address: '', deliveryTimePreference: 'morning' as 'morning' | 'afternoon',
    deliveryNotes: '',
  });
  const [errors, setErrors] = useState<Partial<typeof form>>({});
  const [submitting, setSubmitting] = useState(false);

  const deliveryFee = form.governorate ? (DELIVERY_FEES[form.governorate] ?? 10) : 0;
  const total = subtotal() + deliveryFee;

  const validate = (): boolean => {
    const errs: Partial<typeof form> = {};
    if (!form.customerName.trim()) errs.customerName = 'Nom requis';
    if (!/^[2459]\d{7}$/.test(form.customerPhone)) errs.customerPhone = 'Numéro invalide (8 chiffres)';
    if (!form.governorate) errs.governorate = 'Gouvernorat requis';
    if (!form.address.trim()) errs.address = 'Adresse requise';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    try {
      const url = process.env['NEXT_PUBLIC_API_URL'] ?? 'http://localhost:3003';
      const res = await fetch(`${url}/orders`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...form,
          items: items.map((i) => ({ productId: i.productId, name: i.name, price: i.price, quantity: i.quantity })),
          subtotal: subtotal(), deliveryFee, total,
        }),
      });
      if (!res.ok) throw new Error('Order failed');
      const order = await res.json() as { orderNumber: string; _id: string };
      clearCart();
      router.push(`/checkout/success?orderId=${order._id}&orderNumber=${order.orderNumber}`);
    } catch {
      alert('Erreur lors de la commande. Réessayez.');
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <main style={{ background: 'var(--dark)', minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} style={{ textAlign: 'center', padding: '40px' }}>
          <ShoppingCart size={56} style={{ color: 'var(--text-muted)', marginBottom: '20px' }} />
          <h1 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '8px', color: 'var(--text-primary)' }}>Panier vide</h1>
          <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>السلة فارغة</p>
          <Link href="/products" className="btn-gold" style={{ fontSize: '0.95rem' }}>
            Voir les produits →
          </Link>
        </motion.div>
      </main>
    );
  }

  const inputStyle = (hasError: boolean) => ({
    width: '100%', padding: '14px 16px', borderRadius: '12px', fontSize: '0.9rem',
    background: 'rgba(255,255,255,0.04)', border: `1.5px solid ${hasError ? '#EF4444' : 'var(--dark-border)'}`,
    color: 'var(--text-primary)', outline: 'none', transition: 'border-color 0.3s',
  });

  return (
    <main style={{ background: 'var(--dark)', minHeight: '100vh' }}>
      {/* Navbar */}
      <nav className="glass" style={{ position: 'sticky', top: 0, zIndex: 50, padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Link href="/products" style={{ textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-secondary)', fontSize: '0.9rem' }}>
          <ArrowLeft size={16} /> Retour
        </Link>
        <span style={{ fontSize: '1.3rem', fontWeight: 900, color: '#F5F5F5' }}>Sil<span className="text-gradient">Yaz</span></span>
        <div style={{ width: '80px' }} />
      </nav>

      <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '40px 24px' }}>
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: '40px' }}>
          <p style={{ color: 'var(--gold)', fontSize: '0.85rem', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '8px' }}>Checkout</p>
          <h1 style={{ fontSize: '2rem', fontWeight: 800 }}>
            <span className="text-gradient-white">Finaliser la commande</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', marginTop: '4px' }}>إتمام الطلب</p>
        </motion.div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '32px', alignItems: 'start' }}>
          {/* Form */}
          <motion.form onSubmit={handleSubmit} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>Nom complet | الاسم الكامل</label>
              <input value={form.customerName} onChange={(e) => setForm({ ...form, customerName: e.target.value })} style={inputStyle(!!errors.customerName)} />
              {errors.customerName && <p style={{ color: '#EF4444', fontSize: '0.75rem', marginTop: '4px' }}>{errors.customerName}</p>}
            </div>
            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>Téléphone | الهاتف</label>
              <input value={form.customerPhone} onChange={(e) => setForm({ ...form, customerPhone: e.target.value })} placeholder="55XXXXXX" maxLength={8} style={inputStyle(!!errors.customerPhone)} />
              {errors.customerPhone && <p style={{ color: '#EF4444', fontSize: '0.75rem', marginTop: '4px' }}>{errors.customerPhone}</p>}
            </div>
            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>Gouvernorat | الولاية</label>
              <select value={form.governorate} onChange={(e) => setForm({ ...form, governorate: e.target.value as TunisianGovernorate })} style={{ ...inputStyle(!!errors.governorate), cursor: 'pointer' }}>
                <option value="" style={{ background: '#111' }}>Sélectionner...</option>
                {TUNISIAN_GOVERNORATES.map((g) => <option key={g} value={g} style={{ background: '#111' }}>{g}</option>)}
              </select>
              {errors.governorate && <p style={{ color: '#EF4444', fontSize: '0.75rem', marginTop: '4px' }}>{errors.governorate}</p>}
            </div>
            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>Adresse | العنوان</label>
              <input value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} style={inputStyle(!!errors.address)} />
              {errors.address && <p style={{ color: '#EF4444', fontSize: '0.75rem', marginTop: '4px' }}>{errors.address}</p>}
            </div>
            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)', display: 'block', marginBottom: '10px' }}>Créneau de livraison | وقت التوصيل</label>
              <div style={{ display: 'flex', gap: '12px' }}>
                {(['morning', 'afternoon'] as const).map((t) => (
                  <button key={t} type="button" onClick={() => setForm({ ...form, deliveryTimePreference: t })}
                    style={{
                      flex: 1, padding: '12px', borderRadius: '12px', fontSize: '0.85rem', fontWeight: 500, cursor: 'pointer',
                      border: `1.5px solid ${form.deliveryTimePreference === t ? 'var(--gold)' : 'var(--dark-border)'}`,
                      background: form.deliveryTimePreference === t ? 'rgba(200,169,78,0.1)' : 'transparent',
                      color: form.deliveryTimePreference === t ? 'var(--gold)' : 'var(--text-muted)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px', transition: 'all 0.3s',
                    }}>
                    <Clock size={15} />
                    {t === 'morning' ? '🌅 Matin (8h–13h)' : '🌆 Après-midi (13h–18h)'}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-secondary)', display: 'block', marginBottom: '8px' }}>Notes (optionnel)</label>
              <textarea value={form.deliveryNotes} onChange={(e) => setForm({ ...form, deliveryNotes: e.target.value })} rows={2}
                style={{ ...inputStyle(false), resize: 'none' }} />
            </div>
            <div className="glass-gold" style={{ display: 'flex', alignItems: 'center', gap: '10px', padding: '14px 16px', borderRadius: '12px' }}>
              <Truck size={18} style={{ color: '#22C55E' }} />
              <span style={{ fontSize: '0.85rem', fontWeight: 500, color: '#22C55E' }}>
                Paiement à la livraison uniquement (COD) | الدفع عند الاستلام
              </span>
            </div>
            <motion.button type="submit" disabled={submitting} whileTap={{ scale: 0.97 }}
              className="btn-gold" style={{ width: '100%', padding: '16px', fontSize: '1rem', justifyContent: 'center', opacity: submitting ? 0.6 : 1 }}>
              {submitting ? 'Traitement...' : 'Commander → | أكد الطلب ←'}
            </motion.button>
          </motion.form>

          {/* Order Summary */}
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }}
            className="glass" style={{ borderRadius: '20px', padding: '28px', position: 'sticky', top: '80px' }}>
            <h2 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '20px', color: 'var(--text-primary)' }}>Récapitulatif</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '20px' }}>
              {items.map((item) => (
                <div key={item.productId} style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <div style={{ width: '48px', height: '48px', borderRadius: '10px', background: 'var(--dark-surface)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.2rem', flexShrink: 0 }}>✦</div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <p style={{ fontSize: '0.85rem', fontWeight: 500, color: 'var(--text-primary)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</p>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginTop: '4px' }}>
                      <button onClick={() => updateQty(item.productId, item.quantity - 1)} style={{ width: '24px', height: '24px', borderRadius: '6px', border: '1px solid var(--dark-border)', background: 'transparent', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Minus size={12} /></button>
                      <span style={{ fontSize: '0.85rem', color: 'var(--text-primary)', minWidth: '20px', textAlign: 'center' }}>{item.quantity}</span>
                      <button onClick={() => updateQty(item.productId, item.quantity + 1)} style={{ width: '24px', height: '24px', borderRadius: '6px', border: '1px solid var(--dark-border)', background: 'transparent', color: 'var(--text-muted)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Plus size={12} /></button>
                    </div>
                  </div>
                  <div style={{ textAlign: 'right' }}>
                    <p style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--gold)' }}>{(item.price * item.quantity).toFixed(3)} DT</p>
                    <button onClick={() => removeItem(item.productId)} style={{ background: 'none', border: 'none', color: '#EF4444', cursor: 'pointer', fontSize: '0.7rem', marginTop: '2px' }}>Retirer</button>
                  </div>
                </div>
              ))}
            </div>
            <div style={{ borderTop: '1px solid var(--dark-border)', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Sous-total</span>
                <span style={{ color: 'var(--text-primary)' }}>{subtotal().toFixed(3)} DT</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--text-muted)' }}>Livraison</span>
                <span style={{ color: 'var(--text-primary)' }}>{form.governorate ? `${deliveryFee.toFixed(3)} DT` : '—'}</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '1.1rem', fontWeight: 700, paddingTop: '12px', borderTop: '1px solid var(--dark-border)' }}>
                <span style={{ color: 'var(--text-primary)' }}>Total</span>
                <span className="text-gradient">{total.toFixed(3)} DT</span>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </main>
  );
}
