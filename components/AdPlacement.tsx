'use client';

import { usePathname } from 'next/navigation';

const INFORMATIONAL =
  /^\/(about|contact|privacy|privacy-policy|terms|newsletter|sobre|privacidade|termos|contato|divulgacao-afiliados)(\/|$)/i;

export default function AdPlacement({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (INFORMATIONAL.test(pathname)) return null;
  return <>{children}</>;
}
