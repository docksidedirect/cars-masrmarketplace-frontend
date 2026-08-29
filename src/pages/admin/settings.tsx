import React, { useEffect, useState } from 'react';
import { useAuth } from '@/hooks/useAuth';
import { useRouter } from 'next/router';
import { useTenant } from '@/hooks/useTenant';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/toast';
import { Settings, Palette, Building2, Mail, Phone, MapPin } from 'lucide-react';

export default function AdminSettingsPage() {
  const { user } = useAuth();
  const router = useRouter();
  const { tenant } = useTenant();
  const { toast } = useToast();
  const [form, setForm] = useState<any>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => { if (!user || (user.role !== 'ADMIN' && user.role !== 'MANAGER')) { router.push('/'); return; } }, [user]);
  useEffect(() => { if (tenant) setForm(tenant); }, [tenant]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const token = localStorage.getItem('token');
    const res = await fetch('/api/admin/tenant', { method: 'PUT', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(form) });
    if (res.ok) { toast('Settings saved', 'success'); window.location.reload(); }
    else toast('Failed to save', 'error');
    setLoading(false);
  };

  if (!user || (user.role !== 'ADMIN' && user.role !== 'MANAGER')) return null;

  return (
    <div className="space-y-6 max-w-3xl mx-auto">
      <div><h1 className="text-3xl font-bold text-gray-900">Settings</h1><p className="text-gray-500 mt-1">Manage your business settings</p></div>
      <Card className="border-0 shadow-sm"><CardContent className="p-6 space-y-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="flex items-center gap-3 pb-4 border-b border-gray-100">
            <Building2 size={20} className="text-gray-400" />
            <h2 className="font-semibold text-gray-900">Business Info</h2>
          </div>
          <Input label="Business Name" value={form.name || ''} onChange={e => setForm({...form, name: e.target.value})} required />
          <Input label="Logo URL" value={form.logoUrl || ''} onChange={e => setForm({...form, logoUrl: e.target.value})} />
          <Textarea label="Description" value={form.description || ''} onChange={e => setForm({...form, description: e.target.value})} />

          <div className="flex items-center gap-3 pb-4 border-b border-gray-100 pt-4">
            <Mail size={20} className="text-gray-400" />
            <h2 className="font-semibold text-gray-900">Contact</h2>
          </div>
          <Input label="Contact Email" type="email" value={form.contactEmail || ''} onChange={e => setForm({...form, contactEmail: e.target.value})} />
          <Input label="Contact Phone" value={form.contactPhone || ''} onChange={e => setForm({...form, contactPhone: e.target.value})} />
          <Textarea label="Address" value={form.address || ''} onChange={e => setForm({...form, address: e.target.value})} />

          <div className="flex items-center gap-3 pb-4 border-b border-gray-100 pt-4">
            <Palette size={20} className="text-gray-400" />
            <h2 className="font-semibold text-gray-900">Branding</h2>
          </div>
          <Input label="Primary Color (hex)" value={form.primaryColor || ''} onChange={e => setForm({...form, primaryColor: e.target.value})} placeholder="#3b82f6" />
          <div className="flex items-center gap-3 pt-2">
            <Button type="submit" isLoading={loading}>Save Changes</Button>
          </div>
        </form>
      </CardContent></Card>
    </div>
  );
}
