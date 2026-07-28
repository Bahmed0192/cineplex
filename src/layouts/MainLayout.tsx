import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { MobileNav } from '@/components/layout/MobileNav';
import { MobileMenu } from '@/components/layout/MobileMenu';
import ScrollToTop from '@/components/layout/ScrollToTop';
import ToastContainer from '@/components/ui/Toast';

export const MainLayout: React.FC = () => {
  return (
    <div className="min-h-screen bg-background text-on-surface flex flex-col">
      <ScrollToTop />
      <Navbar />
      <main className="flex-grow w-full pt-16 md:pt-0 pb-24 md:pb-8">
        <Outlet />
      </main>
      <Footer />
      <MobileNav />
      <MobileMenu />
      <ToastContainer />
    </div>
  );
};
export default MainLayout;
