import Link from 'next/link';

const CATEGORIES = [
  { label: 'Mode', labelAr: 'أزياء', icon: '✦', gradient: 'linear-gradient(135deg, #1a1520 0%, #2a1530 100%)' },
  { label: 'Électronique', labelAr: 'إلكترونيات', icon: '◈', gradient: 'linear-gradient(135deg, #151a20 0%, #152030 100%)' },
  { label: 'Maison', labelAr: 'منزل', icon: '◇', gradient: 'linear-gradient(135deg, #151520 0%, #201530 100%)' },
  { label: 'Sport', labelAr: 'رياضة', icon: '△', gradient: 'linear-gradient(135deg, #1a1a15 0%, #2a2515 100%)' },
];

const FEATURES = [
  { icon: '🚚', title: 'Livraison Rapide', titleAr: 'توصيل سريع', desc: 'Partout en Tunisie en 24-48h', descAr: 'في جميع أنحاء تونس خلال 24-48 ساعة' },
  { icon: '💳', title: 'Paiement à la livraison', titleAr: 'الدفع عند الاستلام', desc: 'Cash on Delivery — aucune carte nécessaire', descAr: 'لا حاجة لبطاقة بنكية' },
  { icon: '📱', title: 'Suivi WhatsApp', titleAr: 'متابعة واتساب', desc: 'Notifications en temps réel sur WhatsApp', descAr: 'إشعارات فورية عبر واتساب' },
  { icon: '↩️', title: 'Retour Gratuit', titleAr: 'إرجاع مجاني', desc: 'Retour gratuit sous 7 jours', descAr: 'إرجاع مجاني خلال 7 أيام' },
];

const STATS = [
  { value: '2,400+', label: 'Clients satisfaits', labelAr: 'عميل راضٍ' },
  { value: '5,000+', label: 'Commandes livrées', labelAr: 'طلبية مسلّمة' },
  { value: '24', label: 'Gouvernorats couverts', labelAr: 'ولاية مغطاة' },
  { value: '4.9★', label: 'Note moyenne', labelAr: 'تقييم متوسط' },
];

export default function HomePage() {
  return (
    <main>
      {/* ==================== NAVBAR ==================== */}
      <nav
        className="glass"
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          zIndex: 100,
          padding: '16px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <Link href="/" style={{ textDecoration: 'none' }}>
          <span
            style={{
              fontSize: '1.5rem',
              fontWeight: 900,
              letterSpacing: '-0.02em',
              color: '#F5F5F5',
            }}
          >
            Sil<span className="text-gradient">Yaz</span>
          </span>
        </Link>
        <div style={{ display: 'flex', gap: '24px', alignItems: 'center' }}>
          <Link href="/products" style={{ color: '#888', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 500, transition: 'color 0.3s' }}>
            Produits
          </Link>
          <Link href="/track" style={{ color: '#888', textDecoration: 'none', fontSize: '0.9rem', fontWeight: 500 }}>
            Suivi
          </Link>
          <Link href="/products" className="btn-gold" style={{ padding: '10px 24px', fontSize: '0.85rem', borderRadius: '10px' }}>
            Explorer ↗
          </Link>
        </div>
      </nav>

      {/* ==================== HERO SECTION ==================== */}
      <section
        className="noise-overlay"
        style={{
          position: 'relative',
          minHeight: '100vh',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
          background: 'radial-gradient(ellipse 80% 60% at 50% 40%, rgba(200, 169, 78, 0.08) 0%, transparent 70%), linear-gradient(180deg, #0A0A0A 0%, #0D0D0D 50%, #0A0A0A 100%)',
        }}
      >
        {/* Floating orbs */}
        <div
          className="animate-float"
          style={{
            position: 'absolute',
            top: '15%',
            left: '10%',
            width: '300px',
            height: '300px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(200, 169, 78, 0.06) 0%, transparent 70%)',
            filter: 'blur(60px)',
          }}
        />
        <div
          className="animate-float delay-300"
          style={{
            position: 'absolute',
            bottom: '20%',
            right: '15%',
            width: '400px',
            height: '400px',
            borderRadius: '50%',
            background: 'radial-gradient(circle, rgba(200, 169, 78, 0.04) 0%, transparent 70%)',
            filter: 'blur(80px)',
          }}
        />

        {/* Grid pattern overlay */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            opacity: 0.03,
            backgroundImage: `linear-gradient(rgba(200,169,78,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(200,169,78,0.3) 1px, transparent 1px)`,
            backgroundSize: '60px 60px',
            zIndex: 1,
          }}
        />

        <div
          className="animate-fade-in-up"
          style={{
            position: 'relative',
            zIndex: 10,
            textAlign: 'center',
            padding: '0 24px',
            maxWidth: '900px',
          }}
        >
          {/* Badge */}
          <div
            className="animate-fade-in delay-100 glass-gold"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '8px 20px',
              borderRadius: '100px',
              fontSize: '0.85rem',
              fontWeight: 500,
              color: 'var(--gold)',
              marginBottom: '32px',
            }}
          >
            <span style={{ fontSize: '0.7rem' }}>●</span>
            توصيل لجميع ولايات تونس — Livraison dans toute la Tunisie
          </div>

          {/* Main heading */}
          <h1
            className="animate-fade-in-up delay-200"
            style={{
              fontSize: 'clamp(3rem, 8vw, 6rem)',
              fontWeight: 900,
              lineHeight: 1.05,
              letterSpacing: '-0.03em',
              marginBottom: '24px',
            }}
          >
            <span className="text-gradient-white">Votre style.</span>
            <br />
            <span className="text-gradient">Votre histoire.</span>
          </h1>

          {/* Subtitle */}
          <p
            className="animate-fade-in-up delay-300"
            style={{
              fontSize: 'clamp(1rem, 2vw, 1.2rem)',
              color: 'var(--text-secondary)',
              maxWidth: '600px',
              margin: '0 auto 40px',
              lineHeight: 1.7,
            }}
          >
            Mode, électronique et lifestyle — Paiement à la livraison
            <br />
            <span style={{ fontFamily: 'system-ui' }}>أزياء، إلكترونيات وأسلوب حياة — الدفع عند الاستلام</span>
          </p>

          {/* CTA buttons */}
          <div
            className="animate-fade-in-up delay-400"
            style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', justifyContent: 'center' }}
          >
            <Link href="/products" className="btn-gold" style={{ fontSize: '1rem' }}>
              Explorer les produits
              <span style={{ fontSize: '1.2rem' }}>→</span>
            </Link>
            <Link href="/track" className="btn-outline" style={{ fontSize: '1rem' }}>
              Suivre ma commande
            </Link>
          </div>

          {/* Trust indicators */}
          <div
            className="animate-fade-in delay-600"
            style={{
              display: 'flex',
              gap: '32px',
              justifyContent: 'center',
              marginTop: '60px',
              flexWrap: 'wrap',
            }}
          >
            {['COD accepté', 'Livraison 24-48h', '2,400+ clients'].map((item) => (
              <div key={item} style={{ display: 'flex', alignItems: 'center', gap: '8px', color: 'var(--text-muted)', fontSize: '0.85rem' }}>
                <span style={{ color: 'var(--gold)', fontSize: '0.6rem' }}>◆</span>
                {item}
              </div>
            ))}
          </div>
        </div>

        {/* Bottom gradient fade */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '200px',
            background: 'linear-gradient(transparent, var(--dark))',
            zIndex: 2,
          }}
        />
      </section>

      {/* ==================== CATEGORIES ==================== */}
      <section style={{ padding: '100px 24px', maxWidth: '1200px', margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: '60px' }}>
          <p style={{ color: 'var(--gold)', fontSize: '0.85rem', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '12px' }}>
            Collections
          </p>
          <h2
            style={{
              fontSize: 'clamp(2rem, 4vw, 3rem)',
              fontWeight: 800,
              letterSpacing: '-0.02em',
            }}
          >
            <span className="text-gradient-white">Nos Catégories</span>
          </h2>
          <p style={{ color: 'var(--text-muted)', marginTop: '12px', fontSize: '0.95rem' }}>تصنيفاتنا</p>
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
            gap: '20px',
          }}
        >
          {CATEGORIES.map((cat, i) => (
            <Link key={cat.label} href={`/products?category=${cat.label}`} style={{ textDecoration: 'none' }}>
              <div
                className={`card animate-fade-in-up delay-${(i + 1) * 100}`}
                style={{
                  padding: '40px 28px',
                  textAlign: 'center',
                  cursor: 'pointer',
                  background: cat.gradient,
                  position: 'relative',
                  overflow: 'hidden',
                }}
              >
                <div
                  style={{
                    position: 'absolute',
                    top: '-20px',
                    right: '-20px',
                    width: '100px',
                    height: '100px',
                    borderRadius: '50%',
                    background: 'rgba(200, 169, 78, 0.03)',
                    filter: 'blur(30px)',
                  }}
                />
                <div style={{ fontSize: '2rem', marginBottom: '16px', color: 'var(--gold)', opacity: 0.8 }}>{cat.icon}</div>
                <h3 style={{ fontSize: '1.15rem', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '6px' }}>{cat.label}</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontFamily: 'system-ui' }}>{cat.labelAr}</p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* ==================== FEATURES ==================== */}
      <section
        style={{
          padding: '100px 24px',
          background: 'linear-gradient(180deg, var(--dark) 0%, var(--dark-surface) 50%, var(--dark) 100%)',
        }}
      >
        <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: '60px' }}>
            <p style={{ color: 'var(--gold)', fontSize: '0.85rem', fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: '12px' }}>
              Pourquoi SilYaz
            </p>
            <h2
              style={{
                fontSize: 'clamp(2rem, 4vw, 3rem)',
                fontWeight: 800,
                letterSpacing: '-0.02em',
              }}
            >
              <span className="text-gradient-white">Tout ce dont vous avez besoin</span>
            </h2>
            <p style={{ color: 'var(--text-muted)', marginTop: '12px' }}>كل ما تحتاجه</p>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
              gap: '20px',
            }}
          >
            {FEATURES.map((f, i) => (
              <div
                key={f.title}
                className={`glass animate-fade-in-up delay-${(i + 1) * 100}`}
                style={{
                  padding: '36px 28px',
                  borderRadius: 'var(--radius)',
                  transition: 'all 0.3s ease',
                }}
              >
                <div style={{ fontSize: '2.5rem', marginBottom: '20px' }}>{f.icon}</div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, marginBottom: '8px', color: 'var(--text-primary)' }}>{f.title}</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', lineHeight: 1.6, marginBottom: '6px' }}>{f.desc}</p>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', fontFamily: 'system-ui' }}>{f.descAr}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== STATS ==================== */}
      <section style={{ padding: '80px 24px' }}>
        <div
          className="glass-gold animate-pulse-glow"
          style={{
            maxWidth: '1000px',
            margin: '0 auto',
            borderRadius: '24px',
            padding: '50px 40px',
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
            gap: '32px',
            textAlign: 'center',
          }}
        >
          {STATS.map((s) => (
            <div key={s.label}>
              <div className="text-gradient" style={{ fontSize: '2.2rem', fontWeight: 900, marginBottom: '8px' }}>
                {s.value}
              </div>
              <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>{s.label}</p>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontFamily: 'system-ui', marginTop: '2px' }}>{s.labelAr}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ==================== CTA BANNER ==================== */}
      <section
        style={{
          padding: '100px 24px',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
          background: 'radial-gradient(ellipse 60% 50% at 50% 50%, rgba(200, 169, 78, 0.06) 0%, transparent 70%)',
        }}
      >
        <h2
          style={{
            fontSize: 'clamp(2rem, 5vw, 3.5rem)',
            fontWeight: 900,
            letterSpacing: '-0.02em',
            marginBottom: '20px',
          }}
        >
          <span className="text-gradient">Prêt à commander?</span>
        </h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '1.1rem', marginBottom: '40px', maxWidth: '500px', margin: '0 auto 40px' }}>
          Découvrez notre collection et commandez — livraison partout en Tunisie.
        </p>
        <Link href="/products" className="btn-gold" style={{ fontSize: '1.05rem', padding: '16px 48px' }}>
          Voir les produits →
        </Link>
      </section>

      {/* ==================== FOOTER ==================== */}
      <footer
        style={{
          padding: '48px 24px',
          borderTop: '1px solid var(--dark-border)',
          textAlign: 'center',
        }}
      >
        <div style={{ marginBottom: '20px' }}>
          <span style={{ fontSize: '1.3rem', fontWeight: 900, letterSpacing: '-0.02em' }}>
            Sil<span className="text-gradient">Yaz</span>
          </span>
        </div>
        <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginBottom: '8px' }}>
          Mode, électronique et lifestyle — Tunisie 🇹🇳
        </p>
        <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
          © {new Date().getFullYear()} SilYaz. Tous droits réservés.
        </p>
      </footer>
    </main>
  );
}
