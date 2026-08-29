import type { AppProps } from 'next/app';
import { AuthProvider } from '@/hooks/useAuth';
import { ToastProvider } from '@/components/ui/toast';
import { DesktopSidebar } from '@/components/layouts/desktop-sidebar';
import { MobileNav } from '@/components/layouts/mobile-nav';
import '@/styles/globals.css';

export default function App({ Component, pageProps }: AppProps) {
  return (
    <AuthProvider>
      <ToastProvider>
        <MobileNav />
        <DesktopSidebar />
        <main className="lg:ml-72 min-h-screen pt-14 lg:pt-0">
          <div className="p-4 lg:p-8 max-w-7xl mx-auto">
            <Component {...pageProps} />
          </div>
        </main>
      </ToastProvider>
    </AuthProvider>
  );
}
