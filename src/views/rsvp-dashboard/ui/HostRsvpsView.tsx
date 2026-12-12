'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useSyncExternalStore } from 'react';

import { getHostCode } from '@/entities/event';
import { MOCK_EVENT_RSVPS } from '@/entities/response';
import { ROUTES } from '@/shared/config/routes';

import { RsvpDashboard, RsvpDashboardLoading } from './RsvpDashboard';

const subscribeNothing = () => () => {};
const getServerHostCode = () => undefined;

// 관리 코드는 주소에 넣지 않으므로, 코드 없이 이 주소로 바로 들어오면 1-1로 보냅니다.
export const HostRsvpsView = () => {
  const router = useRouter();
  const hostCode = useSyncExternalStore(subscribeNothing, getHostCode, getServerHostCode);

  useEffect(() => {
    if (hostCode !== undefined && !hostCode) router.replace(ROUTES.landing);
  }, [hostCode, router]);

  if (!hostCode) return <RsvpDashboardLoading />;

  return <RsvpDashboard data={MOCK_EVENT_RSVPS} reminderHref={ROUTES.hostReminder} />;
};
