import { apiFetch } from '@/lib/api';
import { useEffect, useState } from 'react';

interface Tenant {
  id: string;
  slug: string;
  name: string;
  logoUrl?: string;
  primaryColor: string;
  contactEmail?: string;
  contactPhone?: string;
  address?: string;
  description?: string;
}

export function useTenant() {
  const [tenant, setTenant] = useState<Tenant | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const hostname = window.location.hostname; // no port
    const tenantSlug =
      hostname === 'localhost' || hostname === '127.0.0.1' || hostname === 'www'
        ? 'demo'
        : hostname.split('.')[0];

    apiFetch(`/api/tenants/${tenantSlug}`)
      .then((r) => {
        if (!r.ok) throw new Error(`Tenant fetch failed: ${r.status}`);
        return r.json();
      })
      .then((data) => {
        setTenant(data);
        if (data?.primaryColor) {
          document.documentElement.style.setProperty('--tenant-color', data.primaryColor);
        }
      })
      .catch(() => setTenant(null))
      .finally(() => setLoading(false));
  }, []);

  return { tenant, loading };
}