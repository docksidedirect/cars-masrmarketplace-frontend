import React, { useEffect, useState } from 'react';
import Head from 'next/head';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/router';
import { useTenant } from '@/hooks/useTenant';
import { useLanguage } from '@/i18n/LanguageContext';
import { apiFetch } from '@/lib/api';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/toast';
import { Palette, Building2, Mail } from 'lucide-react';

export default function AdminSettingsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { tenant } = useTenant();
  const { toast } = useToast();
  const { t } = useLanguage();
  const [form, setForm] = useState<any>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => { if (!user || (user.role !== 'ADMIN' && user.role !== 'MANAGER')) { router.push('/'); return; } }, [user]);
  useEffect(() => { if (tenant) setForm(tenant); }, [tenant]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const token = localStorage.getItem('token');
    const res = await apiFetch('/api/admin/tenant', { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(form) });
    if (res.ok) { toast(t('settingsSaved'), 'success'); window.location.reload(); }
    else toast(t('failedSave'), 'error');
    setLoading(false);
  };

  if (!user || (user.role !== 'ADMIN' && user.role !== 'MANAGER')) return null;

  const sectionHead = (icon: React.ReactNode, title: string, tint: string) => (
    <div className="flex items-center gap-3 border-b border-stone-200 pb-4">
      <span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${tint}`}>{icon}</span>
      <h2 className="text-base font-bold text-ink sm:text-lg">{title}</h2>
    </div>
  );

  return (
    <>
      <Head><title>{`${t('settingsTitle')} — CarMaster Pro`}</title></Head>
      <div className="mx-auto max-w-3xl space-y-6">
        <div>
          <h1 className="page-title">{t('settingsTitle')}</h1>
          <p className="page-subtitle">{t('settingsSubtitle')}</p>
        </div>
        <Card className="border-stone-200 shadow-card">
          <CardContent className="p-5 sm:p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              <section className="space-y-4">
                {sectionHead(<Building2 size={19} aria-hidden />, t('businessInfo'), 'bg-petrol-50 text-petrol-700')}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input label={t('businessName')} autoComplete="organization" value={form.name || ''} onChange={e => setForm({ ...form, name: e.target.value })} required />
                  <Input label={t('logoUrl')} type="url" dir="ltr" value={form.logoUrl || ''} onChange={e => setForm({ ...form, logoUrl: e.target.value })} />
                </div>
                <Textarea label={t('description')} value={form.description || ''} onChange={e => setForm({ ...form, description: e.target.value })} />
              </section>

              <section className="space-y-4">
                {sectionHead(<Mail size={19} aria-hidden />, t('contact'), 'bg-copper-50 text-copper-600')}
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <Input label={t('contactEmail')} type="email" autoComplete="email" value={form.contactEmail || ''} onChange={e => setForm({ ...form, contactEmail: e.target.value })} />
                  <Input label={t('contactPhone')} type="tel" autoComplete="tel" value={form.contactPhone || ''} onChange={e => setForm({ ...form, contactPhone: e.target.value })} />
                </div>
                <Textarea label={t('address')} autoComplete="street-address" value={form.address || ''} onChange={e => setForm({ ...form, address: e.target.value })} />
              </section>

              <section className="space-y-4">
                {sectionHead(<Palette size={19} aria-hidden />, t('branding'), 'bg-sand-100 text-petrol-800')}
                <div className="flex items-end gap-3">
                  <div className="min-w-0 flex-1">
                    <Input label={t('primaryColor')} dir="ltr" value={form.primaryColor || ''} onChange={e => setForm({ ...form, primaryColor: e.target.value })} placeholder="#0e4f40" />
                  </div>
                  <span
                    aria-hidden
                    className="h-11 w-11 shrink-0 rounded-lg border border-stone-300 shadow-card"
                    style={{ backgroundColor: form.primaryColor || '#0e4f40' }}
                  />
                </div>
              </section>

              <div className="border-t border-stone-200 pt-5">
                <Button type="submit" isLoading={loading} className="w-full sm:w-auto">{t('saveChanges')}</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
