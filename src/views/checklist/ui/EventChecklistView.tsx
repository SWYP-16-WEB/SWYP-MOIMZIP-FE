'use client';

import { useRouter } from 'next/navigation';

import { ROUTES } from '@/shared/config/routes';

import { useEventChecklist } from '../model/useEventChecklist';
import { ChecklistScreen } from './ChecklistScreen';

interface EventChecklistViewProps {
  eventId: string;
}

export const EventChecklistView = ({ eventId }: EventChecklistViewProps) => {
  const router = useRouter();
  const checklist = useEventChecklist(eventId);

  return (
    <ChecklistScreen
      entryPoint='detail_6_1'
      items={checklist.items.map((item) => ({
        key: String(item.itemId),
        content: item.content,
        memo: item.memo,
        purchaseUrl: item.purchaseUrl,
        isDone: item.isDone,
      }))}
      // 이벤트 상세(API-09) 연결 전까지 피그마의 생일 유형 목업을 표시합니다.
      eventType='BIRTHDAY'
      loading={checklist.isLoading}
      error={checklist.isError}
      errorMessage={checklist.errorMessage}
      canRetry={checklist.canRetry}
      readOnly={checklist.isReadOnly}
      unavailable={checklist.isUnavailable}
      completeLabel='완료'
      onCreateItem={checklist.handleCreateItem}
      onUpdateItem={checklist.handleUpdateItem}
      onDeleteItem={checklist.handleDeleteItem}
      onToggle={(key, isDone) => checklist.handleToggle(Number(key), isDone)}
      onRetry={checklist.handleRetry}
      onBack={() => router.push(ROUTES.event(eventId))}
      onComplete={() => router.push(ROUTES.event(eventId))}
    />
  );
};
