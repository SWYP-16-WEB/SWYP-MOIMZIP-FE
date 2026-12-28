import { Suspense } from 'react';

import { CreateEventInfo } from '@/views/event-form';

// 3-2B입니다. 3-2A(/create/info)와 같은 화면이 주소로 단계를 구분합니다.
export default function CreateFeePage() {
  return (
    <Suspense>
      <CreateEventInfo />
    </Suspense>
  );
}
