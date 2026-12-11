import { Suspense } from 'react';

import { CreateShareView } from '@/views/create-share';

export default function CreateSharePage() {
  return (
    <Suspense>
      <CreateShareView />
    </Suspense>
  );
}
