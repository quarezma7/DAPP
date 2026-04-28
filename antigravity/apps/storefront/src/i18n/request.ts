import { getRequestConfig } from 'next-intl/server';
import { cookies } from 'next/headers';

export default getRequestConfig(async () => {
  const cookieStore = await cookies();
  const locale = cookieStore.get('locale')?.value ?? 'fr';

  const messagesModule = (await import(`../../messages/${locale}.json`)) as {
    default: Record<string, string>;
  };

  const messages = messagesModule.default;

  // Convert flat keys (nav.home) to nested objects for next-intl v4
  const nestedMessages = Object.entries(messages).reduce((acc, [key, value]) => {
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

  return {
    locale,
    messages: nestedMessages,
  };
});
