import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/router';
import { useAuth } from '@/hooks/useAuth';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Car, Eye, EyeOff, Shield } from 'lucide-react';

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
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
      const res = await fetch('/api/auth/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email, password }) });
      const data = await res.json();
      if (!res.ok) throw new Error(data.message || 'Login failed');
      login(data.token, data.user);
      router.push('/');
    } catch (err: any) { setError(err.message); }
    finally { setLoading(false); }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="w-full max-w-md space-y-8">
        <div className="text-center space-y-2">
          <div className="w-14 h-14 rounded-2xl bg-[var(--tenant-color)]/10 flex items-center justify-center mx-auto">
            <Car size={28} style={{ color: 'var(--tenant-color)' }} />
          </div>
          <h1 className="text-2xl font-bold text-gray-900">Welcome Back</h1>
          <p className="text-gray-500">Sign in to your account</p>
        </div>
        <Card className="border-0 shadow-lg">
          <CardContent className="p-6 space-y-5">
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input label="Email Address" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
              <div className="relative">
                <Input label="Password" type={showPass ? 'text' : 'password'} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" required />
                <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-[34px] text-gray-400 hover:text-gray-600">
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              {error && <div className="p-3 rounded-lg bg-red-50 text-red-600 text-sm">{error}</div>}
              <Button type="submit" className="w-full py-3 text-base" isLoading={loading}>Sign In</Button>
            </form>
            <p className="text-center text-sm text-gray-600">Don&apos;t have an account?{' '}
              <Link href="/register" className="font-semibold hover:underline" style={{ color: 'var(--tenant-color)' }}>Create one</Link>
            </p>
          </CardContent>
        </Card>
        <Card className="border border-dashed border-gray-200 bg-gray-50/50">
          <CardContent className="p-4 space-y-3">
            <div className="flex items-center gap-2 text-sm font-medium text-gray-700"><Shield size={16} /> Test Credentials</div>
            <div className="grid grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-lg bg-white border border-gray-100"><p className="font-semibold text-gray-900">Admin</p><p className="text-gray-500">admin@demo.com</p><p className="text-gray-500">admin123</p></div>
              <div className="p-3 rounded-lg bg-white border border-gray-100"><p className="font-semibold text-gray-900">Manager</p><p className="text-gray-500">manager@demo.com</p><p className="text-gray-500">admin123</p></div>
              <div className="p-3 rounded-lg bg-white border border-gray-100"><p className="font-semibold text-gray-900">User</p><p className="text-gray-500">user@demo.com</p><p className="text-gray-500">admin123</p></div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
