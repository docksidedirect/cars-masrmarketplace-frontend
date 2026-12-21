import { LOCALE_STORAGE_KEY } from '@/i18n/LanguageContext';

/** fetch wrapper that tells the backend which language the user picked. */
export function apiFetch(input: string, init: RequestInit = {}): Promise<Response> {
  const headers = new Headers(init.headers || {});
  if (typeof window !== 'undefined') {
    const locale = window.localStorage.getItem(LOCALE_STORAGE_KEY) || document.documentElement.lang || 'en';
    headers.set('Accept-Language', locale);
  }
  return fetch(input, { ...init, headers });
}
