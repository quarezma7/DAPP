import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import { NextIntlClientProvider } from 'next-intl';
import { getLocale } from 'next-intl/server';
import './globals.css';

const inter = Inter({ subsets: ['latin'], variable: '--font-inter' });

export const metadata: Metadata = {
  title: 'SilYaz — Mode & Lifestyle | توصيل لجميع ولايات تونس',
  description: 'SilYaz — Votre boutique en ligne en Tunisie. Mode, électronique, lifestyle. Paiement à la livraison. | متجرك الإلكتروني في تونس.',
  keywords: ['silyaz', 'tunisie', 'boutique', 'mode', 'توصيل', 'تونس'],
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getLocale();

  // Load messages directly to guarantee we get a plain object
  const flatMessages = (
    (await import(`../../messages/${locale}.json`)) as { default: Record<string, string> }
  ).default;

  // Convert flat keys (nav.home) to nested objects for next-intl v4
  const messages = Object.entries(flatMessages).reduce((acc, [key, value]) => {
    const parts = key.split('.');
    let current = acc;
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i]!;
      if (i === parts.length - 1) {
        current[part] = value;
      } else {
        current[part] = current[part] || {};
        current = current[part];
      }
    }
    return acc;
  }, {} as any);

  return (
    <html lang={locale} dir={locale === 'ar' ? 'rtl' : 'ltr'}>
      <body className={inter.variable}>
        <NextIntlClientProvider locale={locale} messages={messages}>
          {children}
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
