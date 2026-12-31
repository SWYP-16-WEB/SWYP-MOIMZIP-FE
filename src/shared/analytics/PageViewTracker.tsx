'use client';

import { usePathname } from 'next/navigation';
import { useEffect, useRef } from 'react';

import { trackPageView } from './gtag';

// 첫 진입 page_view는 Google 태그가 자동으로 보내므로, 이후 경로(pathname)가 바뀔 때만 1회 보냅니다.
// 쿼리만 바뀐 경우와 같은 경로에서 effect가 다시 실행된 경우에는 보내지 않습니다.
export const PageViewTracker = () => {
  const pathname = usePathname();
  const previousPageRef = useRef<{ pathname: string; url: string } | null>(null);

  useEffect(() => {
    const previousPage = previousPageRef.current;
    if (previousPage?.pathname === pathname) return;
    previousPageRef.current = { pathname, url: window.location.href };
    if (previousPage) trackPageView(previousPage.url);
  }, [pathname]);

  return null;
};
