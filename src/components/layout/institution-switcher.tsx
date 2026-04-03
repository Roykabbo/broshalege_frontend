'use client';
import { useEffect, useState } from 'react';
import { ChevronDown, Building2 } from 'lucide-react';
import { useMyMemberships } from '@/hooks/use-memberships';
import { useInstitutionStore } from '@/stores/institution-store';
import { cn } from '@/lib/utils';

export function InstitutionSwitcher() {
  const { data: memberships } = useMyMemberships();
  const { activeInstitutionId, activeInstitutionName, setActiveInstitution } =
    useInstitutionStore();
  const [open, setOpen] = useState(false);

  const verified = memberships?.filter((m) => m.status === 'VERIFIED') ?? [];

  // Auto-select first institution if none active
  useEffect(() => {
    if (!activeInstitutionId && verified.length > 0) {
      const first = verified[0];
      setActiveInstitution(first.institution.id, first.institution.name);
    }
    // Validate that active institution still exists
    if (activeInstitutionId && verified.length > 0) {
      const exists = verified.some((m) => m.institution.id === activeInstitutionId);
      if (!exists) {
        const first = verified[0];
        setActiveInstitution(first.institution.id, first.institution.name);
      }
    }
  }, [verified, activeInstitutionId, setActiveInstitution]);

  if (verified.length === 0) {
    return (
      <div className="flex items-center gap-2 px-2 py-1.5 text-xs text-stone-400 rounded-lg bg-stone-50">
        <Building2 className="h-3.5 w-3.5" />
        <span>No institutions</span>
      </div>
    );
  }

  if (verified.length === 1) {
    return (
      <div className="flex items-center gap-2 px-2 py-1.5 text-xs text-stone-700 rounded-lg bg-stone-50">
        <Building2 className="h-3.5 w-3.5 text-[#cc7722]" />
        <span className="truncate font-medium">{activeInstitutionName}</span>
      </div>
    );
  }

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 w-full px-2 py-1.5 text-xs text-stone-700 rounded-lg bg-stone-50 hover:bg-stone-100"
      >
        <Building2 className="h-3.5 w-3.5 text-[#cc7722] shrink-0" />
        <span className="truncate font-medium flex-1 text-left">{activeInstitutionName}</span>
        <ChevronDown className="h-3 w-3 shrink-0" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-10" onClick={() => setOpen(false)} />
          <div className="absolute left-0 right-0 top-8 z-20 rounded-lg border border-stone-200 bg-white shadow-lg py-1">
            {verified.map((m) => (
              <button
                key={m.institution.id}
                onClick={() => {
                  setActiveInstitution(m.institution.id, m.institution.name);
                  setOpen(false);
                }}
                className={cn(
                  'flex items-center gap-2 w-full px-3 py-2 text-xs hover:bg-stone-50 text-left',
                  m.institution.id === activeInstitutionId && 'text-[#cc7722] bg-[#cc7722]/5'
                )}
              >
                <Building2 className="h-3.5 w-3.5 shrink-0" />
                <span className="truncate">{m.institution.name}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
