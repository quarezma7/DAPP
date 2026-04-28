/**
 * Bilingual (Arabic + French) WhatsApp message templates
 * All messages are sent as plain text — no WhatsApp Business API required
 */

export interface TemplateVariables {
  name: string;
  orderId: string;
  total?: string;
  carrier?: string;
  trackingNumber?: string;
  reviewLink?: string;
  reason?: string;
  contactLink?: string;
}

export const TEMPLATES = {
  ORDER_CONFIRMED: (v: TemplateVariables): string => `
✅ تم تأكيد طلبك | Commande confirmée

مرحباً ${v.name} 👋
تم تأكيد طلبك رقم #${v.orderId} بنجاح.
المبلغ الإجمالي: ${v.total} دينار 💰
الدفع: عند الاستلام (COD)
سنتواصل معك قريباً لتحديد موعد التوصيل 🚚

━━━━━━━━━━━━━━━━━
Bonjour ${v.name} 👋
Commande #${v.orderId} confirmée ✅
Montant: ${v.total} DT | Paiement à la livraison
Nous vous contacterons pour la livraison 🚚
Antigravity 🛍️
`.trim(),

  ORDER_OUT_FOR_DELIVERY: (v: TemplateVariables): string => `
🚚 طلبك في الطريق | En cours de livraison

${v.name}، طلبك #${v.orderId} خرج للتوصيل!
الشركة: ${v.carrier} | التتبع: ${v.trackingNumber}
يرجى التواجد لاستلام طلبك 📦

━━━━━━━━━━━━━━━━━
${v.name}, commande #${v.orderId} en route!
Transporteur: ${v.carrier} | Suivi: ${v.trackingNumber}
Antigravity 🛍️
`.trim(),

  ORDER_DELIVERED: (v: TemplateVariables): string => `
🎉 تم التوصيل! | Livraison effectuée!

شكراً ${v.name}! تم استلام طلبك #${v.orderId} ✅
قيّم تجربتك: ${v.reviewLink}

━━━━━━━━━━━━━━━━━
Merci ${v.name}! Commande #${v.orderId} livrée ✅
Évaluez: ${v.reviewLink}
Antigravity 🛍️
`.trim(),

  ORDER_FAILED: (v: TemplateVariables): string => `
❌ فشل التوصيل | Échec de livraison

${v.name}، لم نتمكن من توصيل #${v.orderId}
السبب: ${v.reason} | سنعيد الجدولة 📞

━━━━━━━━━━━━━━━━━
${v.name}, échec #${v.orderId} | Raison: ${v.reason}
Nous vous recontacterons 📞
Antigravity 🛍️
`.trim(),

  ORDER_CANCELLED: (v: TemplateVariables): string => `
🚫 إلغاء الطلب | Commande annulée

${v.name}، تم إلغاء طلبك #${v.orderId}
للتواصل: ${v.contactLink}

━━━━━━━━━━━━━━━━━
${v.name}, commande #${v.orderId} annulée
Contact: ${v.contactLink}
Antigravity 🛍️
`.trim(),
} as const;

export type TemplateName = keyof typeof TEMPLATES;
