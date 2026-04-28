'use client';
import { useSearchParams } from 'next/navigation';
import { motion } from 'framer-motion';
import Link from 'next/link';
import { Suspense } from 'react';

function SuccessContent() {
  const params = useSearchParams();
  const orderNumber = params.get('orderNumber') ?? '';

  return (
    <main className="min-h-screen flex items-center justify-center px-4"
      style={{ background: 'linear-gradient(135deg, #f0fdf4 0%, #ffffff 100%)' }}>
      <div className="text-center max-w-md">
        {/* Animated checkmark */}
        <motion.div
          initial={{ scale: 0, rotate: -180 }}
          animate={{ scale: 1, rotate: 0 }}
          transition={{ type: 'spring', damping: 12, stiffness: 200 }}
          className="w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center text-5xl"
          style={{ backgroundColor: '#22C55E20' }}>
          ✅
        </motion.div>

        <motion.h1
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="text-2xl font-black mb-2">
          Commande confirmée! | تم تأكيد طلبك!
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
          className="text-gray-500 mb-2">
          Commande n° <strong style={{ color: '#D4AF37' }}>{orderNumber}</strong>
        </motion.p>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.7 }}
          className="flex items-center justify-center gap-2 text-sm text-green-600 mb-8 p-3 rounded-xl"
          style={{ backgroundColor: '#22C55E15' }}>
          📱 Vous recevrez une confirmation WhatsApp | ستتلقى رسالة واتساب
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.9 }}
          className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link href="/track">
            <span className="inline-block px-6 py-3 rounded-xl font-medium text-sm"
              style={{ backgroundColor: '#D4AF37', color: '#0D0D0D' }}>
              Suivre ma commande | تتبع طلبي
            </span>
          </Link>
          <Link href="/products">
            <span className="inline-block px-6 py-3 rounded-xl font-medium text-sm border border-gray-200 text-gray-600">
              Continuer les achats
            </span>
          </Link>
        </motion.div>
      </div>
    </main>
  );
}

export default function SuccessPage() {
  return (
    <Suspense>
      <SuccessContent />
    </Suspense>
  );
}
