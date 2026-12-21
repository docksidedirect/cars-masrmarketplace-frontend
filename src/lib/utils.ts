import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';
export function cn(...inputs: ClassValue[]) { return twMerge(clsx(inputs)); }
// Legacy helpers kept for compatibility; new code should use useLanguage() formatters (locale-aware).
export function formatCurrency(amount: number, locale = 'en-EG') {
  return new Intl.NumberFormat(locale, { style:'currency', currency:'EGP', minimumFractionDigits:0, maximumFractionDigits:0 }).format(amount);
}
export function formatDate(date: string | Date, locale = 'en-EG') {
  return new Intl.DateTimeFormat(locale, { month:'short', day:'numeric', year:'numeric' }).format(new Date(date));
}
export function formatDateTime(date: string | Date, locale = 'en-EG') {
  return new Intl.DateTimeFormat(locale, { month:'short', day:'numeric', year:'numeric', hour:'2-digit', minute:'2-digit' }).format(new Date(date));
}
export function formatNumber(num: number, locale = 'en-EG') {
  return new Intl.NumberFormat(locale, { notation: Math.abs(num) >= 10000 ? 'compact' : 'standard', maximumFractionDigits:1 }).format(num);
}
export function getInitials(name: string) { return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2); }
