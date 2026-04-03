'use client';
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { X } from 'lucide-react';
import { Sidebar } from './sidebar';

interface MobileSidebarProps {
  open: boolean;
  onClose: () => void;
}

export function MobileSidebar({ open, onClose }: MobileSidebarProps) {
  const pathname = usePathname();

  // Close on navigation
  useEffect(() => {
    onClose();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  if (!open) return null;

  return (
    <>
      <div
        className="fixed inset-0 z-40 bg-black/50 lg:hidden"
        onClick={onClose}
      />
      <div className="fixed left-0 top-0 bottom-0 z-50 w-64 bg-white border-r border-stone-200 lg:hidden">
        <div className="flex items-center justify-between px-4 h-14 border-b border-stone-200">
          <span className="font-bold text-[#cc7722]">BroShaLege</span>
          <button onClick={onClose} className="p-1 rounded hover:bg-stone-100">
            <X className="h-5 w-5" />
          </button>
        </div>
        <Sidebar onNavClick={onClose} />
      </div>
    </>
  );
}
