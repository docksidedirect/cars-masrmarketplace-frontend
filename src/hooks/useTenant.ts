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
    const host = window.location.host;
    const slug = host.split('.')[0];
    const tenantSlug = slug === 'localhost' || slug === 'www' ? 'demo' : slug;

    fetch(`/api/tenants/${tenantSlug}`)
      .then((r) => r.json())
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
