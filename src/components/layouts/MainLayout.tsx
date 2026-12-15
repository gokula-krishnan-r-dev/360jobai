import React from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import BottomNav from './BottomNav';
import Breadcrumb from './Breadcrumb';

interface MainLayoutProps {
  children: React.ReactNode;
  hideFooter?: boolean;
}

export default function MainLayout({ children, hideFooter = false }: MainLayoutProps) {
  return (
    <div className="flex min-h-[100dvh] w-full flex-col pt-16">
      <Navbar />
      <Breadcrumb />
      <main className="flex-1 w-full max-w-[100vw] overflow-x-hidden min-w-0 pb-20 md:pb-0 landscape:pb-0">
        {children}
      </main>
      {!hideFooter && <Footer />}
      <BottomNav />
    </div>
  );
}
