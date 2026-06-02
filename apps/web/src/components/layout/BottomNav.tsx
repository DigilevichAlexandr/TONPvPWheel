'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const links = [
  { href: '/', label: 'Колесо' },
  { href: '/shop', label: 'Магазин' },
  { href: '/profile', label: 'Профиль' },
  { href: '/admin', label: 'Админ' },
];

export function BottomNav() {
  const path = usePathname();
  return (
    <nav className="bottom-nav">
      {links.map((l) => (
        <Link key={l.href} href={l.href} className={path === l.href ? 'active' : ''}>
          {l.label}
        </Link>
      ))}
    </nav>
  );
}
