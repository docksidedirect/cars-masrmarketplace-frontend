import { BarChart3, Calendar, Car, Home, MessageSquare, Settings, User } from 'lucide-react';
import type { TranslationKey } from '@/i18n/translations';
export interface NavItem { href: string; labelKey: TranslationKey; icon: any; }
export function buildNavItems(user: { role: string } | null): NavItem[] {
  const items: NavItem[] = [
    { href: '/', labelKey: 'home', icon: Home },
    { href: '/cars', labelKey: 'browse', icon: Car },
  ];
  if (user) items.push({ href: '/dashboard', labelKey: 'myActivity', icon: Calendar });
  if (user?.role === 'ADMIN' || user?.role === 'MANAGER') {
    items.push(
      { href: '/admin', labelKey: 'dashboard', icon: BarChart3 },
      { href: '/admin/cars', labelKey: 'car', icon: Car },
      { href: '/admin/bookings', labelKey: 'bookings', icon: Calendar },
      { href: '/admin/inquiries', labelKey: 'inquiriesTitle', icon: MessageSquare },
      { href: '/admin/users', labelKey: 'users', icon: User },
      { href: '/admin/settings', labelKey: 'settings', icon: Settings },
    );
  }
  return items;
}
export function isNavActive(pathname: string, href: string) {
  return href === '/' ? pathname === '/' : pathname === href || pathname.startsWith(href + '/');
}
