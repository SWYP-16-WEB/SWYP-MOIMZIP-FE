import { Suspense } from 'react';

import { CreateReminderView } from '@/views/reminder';

export default function CreateReminderPage() {
  return (
    <Suspense>
      <CreateReminderView />
    </Suspense>
  );
}
