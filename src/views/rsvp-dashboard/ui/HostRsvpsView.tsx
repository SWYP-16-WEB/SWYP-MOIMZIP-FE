'use client';

import { useQuery } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';
import { useEffect, useSyncExternalStore } from 'react';

import { clearHostCode, getHostCode } from '@/entities/event';
import { hostRsvpsQueryOptions } from '@/entities/response';
import { ROUTES } from '@/shared/config/routes';

import { RsvpDashboardLoading } from './RsvpDashboard';
import { RsvpDashboardScreen } from './RsvpDashboardScreen';

const subscribeNothing = () => () => {};
const getServerHostCode = () => undefined;

interface HostRsvpsContentProps {
  hostCode: string;
}

const HostRsvpsContent = ({ hostCode }: HostRsvpsContentProps) => {
  const query = useQuery(hostRsvpsQueryOptions(hostCode));
  // 서버가 찾지 못하거나 열람 기간이 끝난 코드는 다시 쓸 수 없으므로 지우고 1-1로 보냅니다.
  return (
    <RsvpDashboardScreen
      query={query}
      viewer='host'
      reminderHref={ROUTES.hostReminder}
      backHref={ROUTES.landing}
      onRedirect={clearHostCode}
    />
  );
};

// 관리 코드는 주소에 넣지 않으므로, 코드 없이 이 주소로 바로 들어오면 1-1로 보냅니다.
export const HostRsvpsView = () => {
  const router = useRouter();
  const hostCode = useSyncExternalStore(subscribeNothing, getHostCode, getServerHostCode);

  useEffect(() => {
    if (hostCode !== undefined && !hostCode) router.replace(ROUTES.landing);
  }, [hostCode, router]);

  if (!hostCode) return <RsvpDashboardLoading backHref={ROUTES.landing} />;

  return <HostRsvpsContent key={hostCode} hostCode={hostCode} />;
};
