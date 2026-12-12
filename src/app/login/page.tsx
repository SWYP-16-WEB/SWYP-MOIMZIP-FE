import { Suspense } from 'react';

import { LoginView } from '@/views/login';

// 실패 쿼리(?error=)를 읽으므로 Suspense로 감쌉니다.
export default function LoginPage() {
  return (
    <Suspense>
      <LoginView />
    </Suspense>
  );
}
