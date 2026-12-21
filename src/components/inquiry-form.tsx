import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/toast';
import { useLanguage } from '@/i18n/LanguageContext';
import { apiFetch } from '@/lib/api';

interface InquiryFormProps {
  carId?: string;
  onSuccess?: () => void;
}

export function InquiryForm({ carId, onSuccess }: InquiryFormProps) {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await apiFetch('/api/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, carId }),
      });
      if (!res.ok) throw new Error(t('inquiryFailed'));
      toast(t('inquirySent'), 'success');
      setForm({ name: '', email: '', phone: '', message: '' });
      onSuccess?.();
    } catch {
      toast(t('inquiryFailed'), 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Input
          label={t('name')}
          autoComplete="name"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          required
        />
        <Input
          label={t('email')}
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={(e) => setForm({ ...form, email: e.target.value })}
          required
        />
      </div>
      <Input
        label={t('phoneOptional')}
        type="tel"
        autoComplete="tel"
        value={form.phone}
        onChange={(e) => setForm({ ...form, phone: e.target.value })}
      />
      <Textarea
        label={t('message')}
        value={form.message}
        onChange={(e) => setForm({ ...form, message: e.target.value })}
        required
      />
      <Button type="submit" isLoading={loading} className="min-h-[44px] w-full sm:w-auto">
        {t('sendInquiry')}
      </Button>
    </form>
  );
}
