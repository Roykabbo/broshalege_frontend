'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, MessageSquare, Users, Calendar, User, Settings, BookOpen } from 'lucide-react';
import { cn } from '@/lib/utils';
import { InstitutionSwitcher } from './institution-switcher';

const navItems = [
  { href: '/feed', label: 'Feed', icon: Home },
  { href: '/group', label: 'Group', icon: BookOpen },
  { href: '/people', label: 'People', icon: Users },
  { href: '/calendar', label: 'Calendar', icon: Calendar },
  { href: '/messages', label: 'Messages', icon: MessageSquare },
  { href: '/profile', label: 'Profile', icon: User },
  { href: '/settings', label: 'Settings', icon: Settings },
];

interface SidebarProps {
  onNavClick?: () => void;
}

export function Sidebar({ onNavClick }: SidebarProps) {
  const pathname = usePathname();

  return (
    <div className="flex flex-col h-full py-4">
      <div className="px-3 mb-4">
        <InstitutionSwitcher />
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
                ? 'bg-[#cc7722]/10 text-[#cc7722]'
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
