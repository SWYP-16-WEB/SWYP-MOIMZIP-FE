'use client';

import { useRouter } from 'next/navigation';
import { useEffect } from 'react';

import { type EventReminder, hasSettlementDetail } from '@/entities/event';
import { useAuth } from '@/entities/user';
import {
  hasSettlementReminderEntry,
  saveSettlementReminderEntry,
  useCreateEventDraft,
} from '@/features/create-event';
import { ROUTES } from '@/shared/config/routes';

import type { ReminderSaveCallbacks } from '../model/useReminderForm';
import { CreateReminderEditor } from './CreateReminderEditor';
import { ReminderLayout } from './ReminderLayout';

// 2-3 정산 리마인드 (생성 중 3-2B에서 진입). [확인]은 draft만 갱신하고 3-4의 API-01로 함께 저장합니다.
export const CreateSettlementReminderView = () => {
  const { draft, isRestored, updateDraft } = useCreateEventDraft();
  const { status } = useAuth();
  const router = useRouter();
  const { eventAt } = draft;
  const hasEventAt = eventAt !== null && Number.isFinite(Date.parse(eventAt));
  // 주소로 바로 들어와도 비회원이거나 정산할 내용이 없으면 3-2로 돌려보냅니다.
  // 로그인 확인 실패(error)는 작성 중인 입력을 잃지 않도록 화면을 유지합니다. 초안만 바꾸고, API-01은 회원으로 확인된 뒤에만 보냅니다.
  const available =
    Boolean(draft.eventType) && hasEventAt && hasSettlementDetail(draft) && status !== 'guest';
  const fallbackHref = hasEventAt ? ROUTES.createInfoOptional : ROUTES.createInfo;
  useEffect(() => {
    if (!isRestored || available) return;
    router.replace(draft.eventType ? fallbackHref : ROUTES.createType);
  }, [isRestored, available, draft.eventType, fallbackHref, router]);
  useEffect(() => {
    saveSettlementReminderEntry();
  }, []);
  // 들어온 기록(3-2B, 서버가 값을 거부했으면 3-4)으로 되돌아가, 같은 화면이 history에 겹쳐 쌓이지 않게 합니다.
  // 주소로 바로 열었으면 앞 기록이 생성 화면이 아니므로 3-2B로 바꿉니다.
  const handleBack = () =>
    hasSettlementReminderEntry() ? router.back() : router.replace(ROUTES.createInfoOptional);
  const handleSave = (settlementReminder: EventReminder, { onSuccess }: ReminderSaveCallbacks) => {
    updateDraft({ settlementReminder });
    onSuccess();
    handleBack();
  };
  if (!isRestored || !available || !hasEventAt || status === 'loading')
    return <ReminderLayout kind='settlement' onBack={handleBack} busy />;
  return (
    <CreateReminderEditor
      kind='settlement'
      entryPoint='3-2B'
      eventAt={eventAt}
      initialReminder={draft.settlementReminder ?? null}
      onSave={handleSave}
      onBack={handleBack}
    />
  );
};
