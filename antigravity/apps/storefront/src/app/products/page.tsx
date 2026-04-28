'use client';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { Search, Heart, ShoppingCart, Star, SlidersHorizontal } from 'lucide-react';
import { useCartStore } from '@/stores/cartStore';
import { useWishlistStore } from '@/stores/wishlistStore';

interface Product {
  _id: string;
  name: { ar: string; fr: string };
  slug: string;
  price: number;
  images: string[];
  currentStock: number;
  reservedStock: number;
  soldCount: number;
  category: string;
}

const CATEGORIES = ['Tous', 'Mode', 'Électronique', 'Maison', 'Sport'];

const MOCK_PRODUCTS: Product[] = Array.from({ length: 12 }, (_, i) => ({
  _id: `p${i}`,
  name: { ar: `منتج ${i + 1}`, fr: `Produit Premium ${i + 1}` },
  slug: `produit-${i + 1}`,
  price: Math.round((Math.random() * 300 + 30) * 1000) / 1000,
  images: [`https://res.cloudinary.com/demo/image/upload/sample.jpg`],
  currentStock: Math.floor(Math.random() * 40 + 5),
  reservedStock: Math.floor(Math.random() * 5),
  soldCount: Math.floor(Math.random() * 200),
  category: ['Mode', 'Électronique', 'Maison', 'Sport'][i % 4] ?? 'Autre',
}));

export default function ProductsPage() {
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [sort, setSort] = useState('newest');
  const [category, setCategory] = useState('Tous');
  const [inStockOnly, setInStockOnly] = useState(false);
  const { addItem } = useCartStore();
  const { toggle, has } = useWishlistStore();

  useEffect(() => {
    const t = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(t);
  }, [search]);

  const filtered = MOCK_PRODUCTS.filter((p) => {
    const matchSearch = !debouncedSearch ||
      p.name.fr.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
      p.name.ar.includes(debouncedSearch);
    const matchStock = !inStockOnly || p.currentStock - p.reservedStock > 0;
    const matchCat = category === 'Tous' || p.category === category;
    return matchSearch && matchStock && matchCat;
  }).sort((a, b) => {
    if (sort === 'price-asc') return a.price - b.price;
    if (sort === 'price-desc') return b.price - a.price;
    if (sort === 'popular') return b.soldCount - a.soldCount;
    return 0;
  });

  return (
    <main style={{ background: 'var(--dark)', minHeight: '100vh' }}>
      {/* Navbar */}
      <nav className="glass" style={{ position: 'sticky', top: 0, zIndex: 50, padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <Link href="/" style={{ textDecoration: 'none' }}>
          <span style={{ fontSize: '1.5rem', fontWeight: 900, color: '#F5F5F5' }}>
            Sil<span className="text-gradient">Yaz</span>
          </span>
        </Link>
        <div style={{ display: 'flex', gap: '20px', alignItems: 'center' }}>
          <Link href="/" style={{ color: '#888', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 500 }}>Accueil</Link>
          <Link href="/track" style={{ color: '#888', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 500 }}>Suivi</Link>
          <Link href="/checkout" style={{ color: '#888', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 500 }}>
            <ShoppingCart size={18} />
          </Link>
        </div>
      </nav>

      <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '40px 24px' }}>
        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} style={{ marginBottom: '32px' }}>
          <p style={{ color: 'var(--gold)', fontSize: '0.85rem', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '8px' }}>
            Collection
          </p>
          <h1 style={{ fontSize: '2.2rem', fontWeight: 800, letterSpacing: '-0.02em' }}>
            <span className="text-gradient-white">Nos Produits</span>
          </h1>
          <p style={{ color: 'var(--text-muted)', marginTop: '8px' }}>المنتجات</p>
        </motion.div>

        {/* Search + Filters */}
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px', marginBottom: '32px', alignItems: 'center' }}>
          <div className="glass" style={{ flex: '1 1 300px', position: 'relative', borderRadius: '12px' }}>
            <Search size={16} style={{ position: 'absolute', left: '14px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher... | بحث..."
              style={{
                width: '100%', padding: '12px 16px 12px 40px', background: 'transparent',
                border: 'none', outline: 'none', color: 'var(--text-primary)', fontSize: '0.9rem',
              }}
            />
          </div>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            className="glass"
            style={{ padding: '12px 16px', borderRadius: '12px', color: 'var(--text-primary)', background: 'transparent', border: 'none', outline: 'none', fontSize: '0.85rem', cursor: 'pointer' }}
          >
            <option value="newest" style={{ background: '#111' }}>Plus récents</option>
            <option value="price-asc" style={{ background: '#111' }}>Prix ↑</option>
            <option value="price-desc" style={{ background: '#111' }}>Prix ↓</option>
            <option value="popular" style={{ background: '#111' }}>Populaires</option>
          </select>
          <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.85rem', color: 'var(--text-secondary)', cursor: 'pointer' }}>
            <input type="checkbox" checked={inStockOnly} onChange={(e) => setInStockOnly(e.target.checked)}
              style={{ accentColor: 'var(--gold)' }} />
            En stock
          </label>
        </div>

        {/* Category Chips */}
        <div style={{ display: 'flex', gap: '8px', marginBottom: '32px', flexWrap: 'wrap' }}>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              style={{
                padding: '8px 20px', borderRadius: '100px', fontSize: '0.85rem', fontWeight: 600,
                border: `1.5px solid ${category === cat ? 'var(--gold)' : 'var(--dark-border)'}`,
                background: category === cat ? 'rgba(200,169,78,0.1)' : 'transparent',
                color: category === cat ? 'var(--gold)' : 'var(--text-muted)',
                cursor: 'pointer', transition: 'all 0.3s',
              }}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Product Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: '20px' }}>
          {filtered.map((product, i) => {
            const available = product.currentStock - product.reservedStock;
            const inStock = available > 0;
            const wishlisted = has(product._id);

            return (
              <motion.div
                key={product._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.04 * (i % 8) }}
                whileHover={{ y: -4 }}
                className="card"
                style={{ cursor: 'pointer' }}
              >
                {/* Image area */}
                <Link href={`/products/${product.slug}`} style={{ textDecoration: 'none' }}>
                  <div style={{ position: 'relative', height: '200px', background: 'linear-gradient(135deg, var(--dark-surface) 0%, var(--dark-card) 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
                    <span style={{ fontSize: '3rem', opacity: 0.4 }}>✦</span>
                    {!inStock && (
                      <div style={{ position: 'absolute', inset: 0, background: 'rgba(0,0,0,0.6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <span style={{ color: '#EF4444', fontSize: '0.75rem', fontWeight: 600, padding: '4px 12px', background: 'rgba(239,68,68,0.15)', borderRadius: '100px' }}>Rupture de stock</span>
                      </div>
                    )}
                    <button
                      onClick={(e) => { e.preventDefault(); toggle(product._id); }}
                      style={{
                        position: 'absolute', top: '10px', right: '10px', width: '34px', height: '34px',
                        borderRadius: '50%', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        background: 'rgba(255,255,255,0.08)', backdropFilter: 'blur(10px)', transition: 'all 0.3s',
                      }}
                    >
                      <Heart size={15} fill={wishlisted ? '#EF4444' : 'none'} color={wishlisted ? '#EF4444' : '#666'} />
                    </button>
                  </div>
                </Link>

                <div style={{ padding: '16px' }}>
                  <Link href={`/products/${product.slug}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                    <h2 style={{ fontSize: '0.95rem', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px' }}>{product.name.fr}</h2>
                    <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{product.name.ar}</p>
                  </Link>

                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px', marginTop: '10px', marginBottom: '12px' }}>
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star key={s} size={12} fill={s <= 4 ? 'var(--gold)' : 'none'} color="var(--gold)" />
                    ))}
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginLeft: '6px' }}>{product.soldCount} vendus</span>
                  </div>

                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: '1.1rem', fontWeight: 700, color: 'var(--gold)' }}>
                      {product.price.toFixed(3)} DT
                    </span>
                    <button
                      onClick={() => addItem({ productId: product._id, name: product.name.fr, price: product.price, quantity: 1, image: product.images[0] ?? '', slug: product.slug })}
                      disabled={!inStock}
                      className="btn-gold"
                      style={{ padding: '8px 16px', fontSize: '0.8rem', borderRadius: '10px', opacity: inStock ? 1 : 0.4 }}
                    >
                      <ShoppingCart size={13} /> Ajouter
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {filtered.length === 0 && (
          <div style={{ textAlign: 'center', padding: '60px 0', color: 'var(--text-muted)' }}>
            <p style={{ fontSize: '2rem', marginBottom: '12px' }}>🔍</p>
            <p>Aucun produit trouvé | لا توجد منتجات</p>
          </div>
        )}
      </div>
    </main>
  );
}
