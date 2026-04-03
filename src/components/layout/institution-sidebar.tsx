'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Users,
  UserCheck,
  FileText,
  Group,
  Calendar,
  Settings,
} from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/institution/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/institution/requests', label: 'Requests', icon: UserCheck },
  { href: '/institution/members', label: 'Members', icon: Users },
  { href: '/institution/posts', label: 'Posts', icon: FileText },
  { href: '/institution/groups', label: 'Groups', icon: Group },
  { href: '/institution/calendar', label: 'Calendar', icon: Calendar },
  { href: '/institution/settings', label: 'Settings', icon: Settings },
];

interface InstitutionSidebarProps {
  onNavClick?: () => void;
}

export function InstitutionSidebar({ onNavClick }: InstitutionSidebarProps) {
  const pathname = usePathname();

  return (
    <div className="flex flex-col h-full py-4">
      <div className="px-4 mb-4">
        <span className="text-xs font-semibold text-stone-400 uppercase tracking-wider">
          Institution Admin
        </span>
      </div>
      <nav className="flex-1 px-2 space-y-1">
        {navItems.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            onClick={onNavClick}
            className={cn(
              'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
              pathname.startsWith(href)
                ? 'bg-purple-50 text-purple-700'
                : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900'
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}
