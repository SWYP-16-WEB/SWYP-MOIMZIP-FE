import { Suspense } from 'react';

import { MyEventsView } from '@/views/my-events';

export const instant = false;

// 목업 상태 전환 쿼리(?events=)를 읽으므로 Suspense로 감쌉니다.
export default function MyEventsPage() {
  return (
    <Suspense>
      <MyEventsView />
    </Suspense>
  );
}
