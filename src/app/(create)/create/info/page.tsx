import { Suspense } from 'react';

import { CreateEventInfo } from '@/views/event-form';

export default function CreateInfoPage() {
  return (
    <Suspense>
      <CreateEventInfo />
    </Suspense>
  );
}
