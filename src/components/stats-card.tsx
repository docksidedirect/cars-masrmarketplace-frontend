import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface StatsCardProps {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  color: string;
  change?: string;
  positive?: boolean;
}

export function StatsCard({ label, value, icon, color, change, positive }: StatsCardProps) {
  return (
    <Card className="min-w-0 border-stone-200 shadow-card transition-shadow hover:shadow-lift">
      <CardContent className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-lg ${color}`} aria-hidden>
            {icon}
          </div>
          {change && (
            <span
              className={`inline-flex shrink-0 items-center gap-0.5 rounded-full px-2 py-1 text-xs font-bold ${
                positive ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
              }`}
            >
              {positive ? (
                <ArrowUpRight size={14} aria-hidden className="rtl:-scale-x-100" />
              ) : (
                <ArrowDownRight size={14} aria-hidden className="rtl:-scale-x-100" />
              )}
              <span dir="ltr">{change}</span>
            </span>
          )}
        </div>
        <p className="mt-4 text-xl font-extrabold tracking-tight text-ink [overflow-wrap:anywhere] sm:text-2xl">{value}</p>
        <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-stone-500">{label}</p>
      </CardContent>
    </Card>
  );
}
