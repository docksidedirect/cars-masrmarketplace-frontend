import React from 'react';
import { PayPalButtons, usePayPalScriptReducer } from '@paypal/react-paypal-js';
import { useLanguage } from '@/i18n/LanguageContext';
import { apiFetch } from '@/lib/api';

interface PaypalButtonProps {
  amount: string;
  onSuccess: (details: any) => void;
  onError?: (error: any) => void;
}

export function PaypalButton({ amount, onSuccess, onError }: PaypalButtonProps) {
  const { t } = useLanguage();
  const [{ isPending }] = usePayPalScriptReducer();

  if (isPending) {
    return (
      <div
        role="status"
        aria-label={t('loadingPaypal')}
        className="flex h-12 min-h-[44px] w-full animate-pulse items-center justify-center rounded-lg bg-sand-100"
      >
        <span className="text-sm text-stone-500">{t('loadingPaypal')}</span>
      </div>
    );
  }

  return (
    <PayPalButtons
      style={{ layout: 'vertical', shape: 'rect' }}
      createOrder={async () => {
        const res = await apiFetch('/api/paypal/create-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ amount }),
        });
        const data = await res.json();
        return data.id;
      }}
      onApprove={async (data) => {
        const res = await apiFetch('/api/paypal/capture-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId: data.orderID }),
        });
        const details = await res.json();
        onSuccess(details);
      }}
      onError={(err) => onError?.(err)}
    />
  );
}
