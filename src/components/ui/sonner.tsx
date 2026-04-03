'use client';
import { Toaster as SonnerToaster } from 'sonner';

export function Toaster() {
  return (
    <SonnerToaster
      position="bottom-right"
      toastOptions={{
        classNames: {
          toast: 'bg-white border border-stone-200 shadow-lg',
          title: 'text-stone-900 font-medium',
          description: 'text-stone-500',
          actionButton: 'bg-[#cc7722] text-white',
          cancelButton: 'bg-stone-100 text-stone-900',
        },
      }}
    />
  );
}
