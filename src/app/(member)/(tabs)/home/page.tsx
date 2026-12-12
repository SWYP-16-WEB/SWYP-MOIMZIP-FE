import { Suspense } from 'react';

import { MemberHomeView } from '@/views/member-home';

export const instant = false;

// 목업 상태 전환 쿼리(?events=)를 읽으므로 Suspense로 감쌉니다.
export default function HomePage() {
  return (
    <Suspense>
      <MemberHomeView />
    </Suspense>
  );
}
