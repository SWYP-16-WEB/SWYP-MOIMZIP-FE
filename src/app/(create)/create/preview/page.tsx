import { Suspense } from 'react';

import { CreatePreviewView } from '@/views/create-preview';

export default function CreatePreviewPage() {
  return (
    <Suspense>
      <CreatePreviewView />
    </Suspense>
  );
}
