'use client';

import { useRouter } from 'next/navigation';
import { useEffect, useSyncExternalStore } from 'react';

import { getHostCode } from '@/entities/event';
import { ROUTES } from '@/shared/config/routes';

import { ExistingReminderView } from './ExistingReminderView';
import { ReminderLayout } from './ReminderLayout';

const subscribeNothing = () => () => {};
const getServerHostCode = () => undefined;
export const HostReminderView = () => {
  const router = useRouter();
  const hostCode = useSyncExternalStore(subscribeNothing, getHostCode, getServerHostCode);
  useEffect(() => {
    if (hostCode !== undefined && !hostCode) router.replace(ROUTES.landing);
  }, [hostCode, router]);
  if (!hostCode)
    return <ReminderLayout kind='guest' onBack={() => router.replace(ROUTES.hostRsvps)} busy />;
  return <ExistingReminderView key={hostCode} target={{ kind: 'host', hostCode }} />;
};
