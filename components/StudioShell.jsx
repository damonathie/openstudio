'use client';

import { usePathname, useRouter } from 'next/navigation';
import Studio from './Studio';

// Placé dans le layout : l'état (plans, sons, montage) survit au changement de page.
export default function StudioShell() {
  const path = usePathname();
  const router = useRouter();
  return <Studio path={path} navigate={(to, replace) => (replace ? router.replace(to) : router.push(to))} />;
}
