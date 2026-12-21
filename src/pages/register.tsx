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
import { Car, Eye, EyeOff } from 'lucide-react';

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuth();
  const { t } = useLanguage();
  const [name, setName] = useState('');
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
      const res = await apiFetch('/api/auth/register', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, email, password }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || t('registrationFailed'));
      login(data.token, data.user);
      router.push('/');
    } catch (err: any) { setError(err.message); }
    finally { setLoading(false); }
  };

  return (
    <>
      <Head><title>{`${t('createAccount')} — CarMaster Pro`}</title></Head>
      <div className="flex min-h-[80vh] items-center justify-center px-4 py-8">
        <div className="w-full max-w-md space-y-6">
          <div className="space-y-3 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-petrol-800 shadow-card">
              <Car size={28} aria-hidden className="text-sand-50" />
            </div>
            <div>
              <h1 className="page-title">{t('createAccount')}</h1>
              <p className="page-subtitle">{t('registerSubtitle')}</p>
            </div>
          </div>
          <Card className="border-stone-200 shadow-card">
            <CardContent className="space-y-5 p-5 sm:p-6">
              <form onSubmit={handleSubmit} className="space-y-4">
                <Input label={t('fullName')} type="text" autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder={t('namePlaceholder')} required />
                <Input label={t('emailAddress')} type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
                <div className="relative">
                  <Input label={t('password')} type={showPass ? 'text' : 'password'} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder={t('passwordMinPlaceholder')} required className="pe-11" />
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
                <Button type="submit" className="w-full py-3 text-base" isLoading={loading}>{t('createAccount')}</Button>
              </form>
              <p className="text-center text-sm text-stone-600">{t('alreadyAccount')}{' '}
                <Link href="/login" className="font-bold text-petrol-700 underline-offset-4 hover:text-copper-600 hover:underline">{t('signIn')}</Link>
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
