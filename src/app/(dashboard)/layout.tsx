'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Header } from '@/components/layout/header';
import { Sidebar } from '@/components/layout/sidebar';
import { MobileSidebar } from '@/components/layout/mobile-sidebar';
import { useAuthStore } from '@/stores/auth-store';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const router = useRouter();
  const user = useAuthStore((s) => s.user);

  useEffect(() => {
    if (user?.account_type === 'INSTITUTION') {
      router.replace('/institution/dashboard');
    }
  }, [user, router]);

  if (user?.account_type === 'INSTITUTION') {
    return null;
  }

  return (
    <div className="min-h-screen bg-stone-50">
      <Header onMenuClick={() => setMobileOpen(true)} />
      <div className="flex">
        {/* Desktop sidebar */}
        <aside className="hidden lg:block w-60 shrink-0 border-r border-stone-200 bg-white h-[calc(100vh-3.5rem)] sticky top-14 overflow-y-auto">
          <Sidebar />
        </aside>

        {/* Mobile sidebar */}
        <MobileSidebar open={mobileOpen} onClose={() => setMobileOpen(false)} />

        {/* Main content */}
        <main className="flex-1 min-w-0 p-4 lg:p-6">
          {children}
        </main>
      </div>
    </div>
  );
}
