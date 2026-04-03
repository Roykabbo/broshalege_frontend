'use client';
import { useState } from 'react';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';
import { InstitutionSidebar } from '@/components/layout/institution-sidebar';
import { Header } from '@/components/layout/header';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';

export default function InstitutionLayout({ children }: { children: React.ReactNode }) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const pathname = usePathname();

  return (
    <div className="min-h-screen bg-stone-50">
      <Header onMenuClick={() => setMobileOpen(true)} />
      <div className="flex">
        {/* Desktop sidebar */}
        <aside className="hidden lg:block w-60 shrink-0 border-r border-stone-200 bg-white h-[calc(100vh-3.5rem)] sticky top-14 overflow-y-auto">
          <InstitutionSidebar />
        </aside>

        {/* Mobile sidebar */}
        {mobileOpen && (
          <>
            <div
              className="fixed inset-0 z-40 bg-black/50 lg:hidden"
              onClick={() => setMobileOpen(false)}
            />
            <div className="fixed left-0 top-0 bottom-0 z-50 w-64 bg-white border-r border-stone-200 lg:hidden">
              <div className="flex items-center justify-between px-4 h-14 border-b border-stone-200">
                <span className="font-bold text-[#cc7722]">BroShaLege</span>
                <button onClick={() => setMobileOpen(false)} className="p-1 rounded hover:bg-stone-100">
                  <X className="h-5 w-5" />
                </button>
              </div>
              <InstitutionSidebar onNavClick={() => setMobileOpen(false)} />
            </div>
          </>
        )}

        {/* Main content */}
        <main className="flex-1 min-w-0 p-4 lg:p-6">{children}</main>
      </div>
    </div>
  );
}
