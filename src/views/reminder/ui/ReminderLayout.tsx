import type { ReactNode } from 'react';

import { Header, HeaderBackButton, PageTitle } from '@/shared/ui';

import { REMINDER_KIND_META, type ReminderKind } from '../model/reminderKind';

interface ReminderLayoutProps {
  kind: ReminderKind;
  children?: ReactNode;
  onBack: () => void;
  busy?: boolean;
}

export const ReminderLayout = ({ kind, children, onBack, busy = false }: ReminderLayoutProps) => (
  // 2-3 시안은 단색 배경이므로 이 화면 안에서만 공통 그라디언트를 가립니다.
  <div className='relative isolate flex flex-1 flex-col before:fixed before:inset-0 before:-z-10 before:bg-bg-primary'>
    <Header left={<HeaderBackButton onClick={onBack} disabled={busy} />} />
    <main aria-busy={busy} className='flex flex-1 flex-col'>
      {/* 시안의 두 줄 제목 기준선에 맞춘 4px 보정입니다. */}
      <PageTitle className='relative top-[0.4rem]'>{REMINDER_KIND_META[kind].pageTitle}</PageTitle>
      {children}
    </main>
  </div>
);
