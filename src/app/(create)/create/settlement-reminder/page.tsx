import { Suspense } from 'react';

import { CreateSettlementReminderView } from '@/views/reminder';

export default function CreateSettlementReminderPage() {
  return (
    <Suspense>
      <CreateSettlementReminderView />
    </Suspense>
  );
}
