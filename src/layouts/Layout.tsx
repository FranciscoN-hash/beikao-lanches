import type { ReactNode } from 'react';
import { Header } from '@/components/Header';
import { MobileNav } from '@/components/MobileNav';
import { WhatsAppButton } from '@/components/WhatsAppButton';
import { CartBar } from '@/components/CartBar';

interface LayoutProps {
  children: ReactNode;
  hideCartBar?: boolean;
}

export function Layout({ children, hideCartBar }: LayoutProps) {
  return (
    <div className="min-h-screen flex flex-col bg-dark-50">
      <Header />
      <main className="flex-1 pb-20 md:pb-0">
        {children}
      </main>
      {!hideCartBar && <CartBar />}
      <WhatsAppButton />
      <MobileNav />
    </div>
  );
}
