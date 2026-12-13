import type { ReactNode } from 'react';

import { Header, HeaderBackButton, PageTitle } from '@/shared/ui';

interface ReminderLayoutProps {
  children?: ReactNode;
  onBack: () => void;
  busy?: boolean;
}
export const ReminderLayout = ({ children, onBack, busy = false }: ReminderLayoutProps) => (
  <main
    aria-busy={busy}
    className='relative isolate flex flex-1 flex-col before:fixed before:inset-0 before:-z-10 before:bg-bg-primary'
  >
    <Header left={<HeaderBackButton onClick={onBack} disabled={busy} />} />
    <PageTitle className='relative top-[0.4rem]'>{'게스트 리마인드 알림을\n설정할게요'}</PageTitle>
    {children}
  </main>
);
