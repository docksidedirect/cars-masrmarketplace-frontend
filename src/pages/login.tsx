import React, { useState } from 'react';
import Head from 'next/head';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/hooks/useAuth';
import { useLanguage } from '@/i18n/LanguageContext';
import { apiFetch } from '@/lib/api';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Car, Eye, EyeOff, Shield } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const { t, enumLabel } = useLanguage();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await apiFetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || t('loginFailed'));
      login(data.token, data.user);
      router.push('/');
    } catch (err: any) { setError(err.message); }
    finally { setLoading(false); }
  };

  const testAccounts = [
    { role: 'ADMIN', email: 'admin@demo.com', password: 'admin123' },
    { role: 'MANAGER', email: 'manager@demo.com', password: 'admin123' },
    { role: 'USER', email: 'user@demo.com', password: 'admin123' },
  ];

  return (
    <>
      <Head><title>{`${t('signIn')} — CarMaster Pro`}</title></Head>
      <div className="flex min-h-[80vh] items-center justify-center px-4 py-8">
        <div className="w-full max-w-md space-y-6">
          <div className="space-y-3 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-petrol-800 shadow-card">
              <Car size={28} aria-hidden className="text-sand-50" />
            </div>
            <div>
              <h1 className="page-title">{t('welcomeBack')}</h1>
              <p className="page-subtitle">{t('signInSubtitle')}</p>
            </div>
          </div>
          <Card className="border-stone-200 shadow-card">
            <CardContent className="space-y-5 p-5 sm:p-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                <Input label={t('emailAddress')} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
                <div className="relative">
                  <Input label={t('password')} type={showPass ? 'text' : 'password'} autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t('passwordPlaceholder')} required className="pe-11" />
                  <button
                    type="button"
                    onClick={() => setShowPass(!showPass)}
                    aria-label={showPass ? t('hidePassword') : t('showPassword')}
                    title={showPass ? t('hidePassword') : t('showPassword')}
                    className="absolute end-3 top-[26px] flex min-h-[44px] min-w-[44px] items-center justify-center rounded-lg text-stone-500 transition hover:bg-sand-100 hover:text-petrol-800"
                  >
                    {showPass ? <EyeOff size={18} aria-hidden /> : <Eye size={18} aria-hidden />}
                  </button>
                </div>
                {error && <div role="alert" className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm font-medium text-red-700">{error}</div>}
                <Button type="submit" className="w-full py-3 text-base" isLoading={loading}>{t('signIn')}</Button>
              </form>
              <p className="text-center text-sm text-stone-600">{t('noAccount')}{' '}
                <Link href="/register" className="font-bold text-petrol-700 underline-offset-4 hover:text-copper-600 hover:underline">{t('createOne')}</Link>
              </p>
            </CardContent>
          </Card>
          <Card className="border-dashed border-sand-200 bg-sand-100/60 shadow-none">
            <CardContent className="space-y-3 p-4">
              <div className="flex items-center gap-2 text-sm font-bold text-petrol-900">
                <Shield size={16} aria-hidden className="shrink-0 text-copper-600" /> {t('testCredentials')}
              </div>
              <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-3">
                {testAccounts.map((account) => (
                  <div key={account.email} className="min-w-0 rounded-lg border border-stone-200 bg-white p-3">
                    <p className="font-bold text-ink">{enumLabel(account.role)}</p>
                    <p dir="ltr" className="mt-1 break-all text-start text-stone-600">{account.email}</p>
                    <p dir="ltr" className="break-all text-start text-stone-500">{account.password}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
