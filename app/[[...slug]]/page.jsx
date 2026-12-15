"use client";

import { usePathname } from 'next/navigation';
import Storefront from '../../src/main.jsx';

export default function Page() {
  const pathname = usePathname();
  return <Storefront initialRoute={pathname || '/'} />;
}
