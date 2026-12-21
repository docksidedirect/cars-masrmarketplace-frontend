import type { AppProps } from 'next/app';
import Head from 'next/head';
import { LanguageProvider, useLanguage } from '@/i18n/LanguageContext';
import { AuthProvider } from '@/hooks/useAuth';
import { ToastProvider } from '@/components/ui/toast';
import { DesktopSidebar } from '@/components/layouts/desktop-sidebar';
import { MobileNav } from '@/components/layouts/mobile-nav';
import { Footer } from '@/components/layouts/footer';
import '@/styles/globals.css';

function Shell({ Component, pageProps }: AppProps) {
  const { t } = useLanguage();
  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <meta name="description" content={t('metaDescription')} />
        <title>CarMaster Pro</title>
      </Head>
      <MobileNav />
      <DesktopSidebar />
      <div className="flex min-h-screen flex-col pt-16 lg:ms-72 lg:pt-0">
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 sm:px-6 sm:py-8 lg:px-8">
          <Component {...pageProps} />
        </main>
        <Footer />
      </div>
    </>
  );
}

export default function App(props: AppProps) {
  return (
    <LanguageProvider>
      <AuthProvider>
        <ToastProvider>
          <Shell {...props} />
        </ToastProvider>
      </AuthProvider>
    </LanguageProvider>
  );
}
