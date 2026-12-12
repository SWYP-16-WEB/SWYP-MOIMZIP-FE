'use client';

import { useRouter } from 'next/navigation';

import type { EventType } from '@/entities/event';
import { type CreateEventDraft, useCreateEventDraft } from '@/features/create-event';
import { ROUTES } from '@/shared/config/routes';
import { Footer, FooterButton, Header, HeaderBackButton, PageTitle, TextButton } from '@/shared/ui';

import { getChecklistRequest } from '../model/checklistDraft';
import { useCreateChecklist } from '../model/useCreateChecklist';
import { ChecklistScreen } from './ChecklistScreen';
import { ChecklistSurface } from './ChecklistSurface';

interface CreateChecklistContentProps {
  draft: CreateEventDraft & { eventType: EventType };
}

const CreateChecklistContent = ({ draft }: CreateChecklistContentProps) => {
  const router = useRouter();
  const checklist = useCreateChecklist(draft);

  return (
    <ChecklistScreen
      errorMessage={checklist.errorMessage}
      canRetry={checklist.canRetry}
      storageAvailable={checklist.storageAvailable}
      items={checklist.items.map((item) => ({
        key: item.id,
        content: item.content,
        memo: item.memo,
        purchaseUrl: item.purchaseUrl,
        isDone: item.isDone,
      }))}
      eventType={draft.eventType}
      loading={checklist.isLoading}
      error={checklist.isError}
      onCreateItem={checklist.handleCreateItem}
      onUpdateItem={checklist.handleUpdateItem}
      onDeleteItem={checklist.handleDeleteItem}
      onToggle={checklist.handleToggle}
      onRetry={checklist.handleRetry}
      onBack={() => router.push(ROUTES.createOption)}
      onComplete={() => router.push(`${ROUTES.createPreview}?from=checklist`)}
    />
  );
};

export const CreateChecklistView = () => {
  const { draft, isRestored, storageAvailable, restoreDraft } = useCreateEventDraft();
  const router = useRouter();
  const request = getChecklistRequest(draft);
  if (isRestored && draft.eventType && request) {
    return (
      <CreateChecklistContent
        key={JSON.stringify(request)}
        draft={{ ...draft, eventType: draft.eventType }}
      />
    );
  }

  // 직접 진입·복원 전에는 임의의 모임 정보로 추천하지 않습니다.
  return (
    <ChecklistSurface>
      <Header left={<HeaderBackButton onClick={() => router.push(ROUTES.createOption)} />} />
      <main className='flex flex-1 flex-col'>
        <PageTitle>준비물 체크리스트</PageTitle>
        <p
          role='status'
          className='flex flex-1 items-center justify-center py-[3rem] text-center body-md-16'
        >
          {!isRestored
            ? '작성 중인 모임을 불러오고 있어요.'
            : !storageAvailable
              ? '임시 저장한 모임 정보를 확인할 수 없어요. 저장소 설정을 확인하거나 모임 정보를 다시 입력해 주세요.'
              : '모임 정보를 먼저 입력해 주세요.'}
        </p>
        {isRestored && !storageAvailable ? (
          <TextButton className='mb-[2rem] self-center' onClick={restoreDraft}>
            다시 불러오기
          </TextButton>
        ) : null}
        <Footer>
          <FooterButton
            disabled={!isRestored}
            onClick={() => router.push(draft.eventType ? ROUTES.createInfo : ROUTES.createType)}
          >
            모임 정보 입력하기
          </FooterButton>
        </Footer>
      </main>
    </ChecklistSurface>
  );
};
