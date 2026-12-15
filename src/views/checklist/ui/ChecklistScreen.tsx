'use client';

import Image from 'next/image';

import { EVENT_TYPE_META, type EventType } from '@/entities/event';
import { type GaEventParams, trackEvent } from '@/shared/analytics';
import {
  CircularProgress,
  Footer,
  FooterButton,
  Header,
  HeaderBackButton,
  PageTitle,
  TextButton,
} from '@/shared/ui';

import { CHECKLIST_ENDED_MESSAGE } from '../model/checklistErrors';
import { type ChecklistItemActions, useChecklistItemEditor } from '../model/useChecklistItemEditor';
import { ChecklistItemSheet } from './ChecklistItemSheet';
import { ChecklistList, type ChecklistRow } from './ChecklistList';
import { ChecklistStatus } from './ChecklistStatus';
import { ChecklistSurface } from './ChecklistSurface';

interface ChecklistScreenProps extends ChecklistItemActions {
  items: ChecklistRow[];
  entryPoint: GaEventParams['interact_checklist']['entry_point'];
  eventType: EventType;
  loading: boolean;
  error: boolean;
  errorMessage: string;
  canRetry: boolean;
  readOnly?: boolean;
  unavailable?: boolean;
  completeLabel?: string;
  onToggle: (key: string, isDone: boolean) => void;
  onRetry: () => void;
  onBack: () => void;
  onComplete: () => void;
}

export const ChecklistScreen = ({
  items,
  entryPoint,
  eventType,
  loading,
  error,
  errorMessage,
  canRetry,
  readOnly = false,
  unavailable = false,
  completeLabel = '전체 완료하기',
  onCreateItem,
  onUpdateItem,
  onDeleteItem,
  onToggle,
  onRetry,
  onBack,
  onComplete,
}: ChecklistScreenProps) => {
  const editor = useChecklistItemEditor({
    items,
    readOnly: readOnly || unavailable,
    entryPoint,
    onCreateItem,
    onUpdateItem,
    onDeleteItem,
  });
  const handleToggle = (key: string, isDone: boolean) => {
    if (
      readOnly ||
      unavailable ||
      !items.some((item) => item.key === key && item.isDone !== isDone)
    )
      return;
    onToggle(key, isDone);
    trackEvent('interact_checklist', { action_type: 'check_toggle', entry_point: entryPoint });
  };
  const completedCount = items.filter((item) => item.isDone).length;
  const showItems = items.length > 0;
  const showLoading = loading && !showItems;
  const progress = items.length > 0 ? (completedCount / items.length) * 100 : 0;

  return (
    <ChecklistSurface>
      <Header left={<HeaderBackButton onClick={onBack} />} />
      <main className='flex h-[calc(100dvh-5rem)] min-h-[59rem] flex-col'>
        <PageTitle className='shrink-0'>
          {showLoading
            ? '준비물을 추천하고 있어요'
            : `${items.length}개 항목 중 ${completedCount}개 완료`}
        </PageTitle>
        <CircularProgress
          value={progress}
          aria-label='준비물 체크리스트 진행률'
          className='mt-[3.2rem] self-center'
        >
          <Image
            src={EVENT_TYPE_META[eventType].image}
            alt=''
            sizes='90px'
            className='object-contain'
          />
        </CircularProgress>
        <p role='status' className='mt-[2.8rem] shrink-0 text-center caption-rg-12'>
          {readOnly ? CHECKLIST_ENDED_MESSAGE : '항목 클릭 시 세부사항 수정 가능해요'}
        </p>
        <section
          aria-label='준비물 체크리스트'
          aria-busy={showLoading}
          className='mt-[1.7rem] flex max-h-[35.8rem] min-h-[12rem] flex-1 flex-col rounded-[1rem] bg-brand-primary/10 px-[1.7rem] pt-[1.4rem]'
        >
          <div className='flex shrink-0 flex-wrap items-center justify-between gap-x-[0.8rem]'>
            <h2 className='title-sb-20'>준비물 체크리스트</h2>
            <span className='caption-rg-12 text-text-white/50'>Ai 추천 항목 포함</span>
          </div>
          {showItems ? (
            <ChecklistList
              items={items}
              disabled={readOnly || unavailable}
              onToggle={handleToggle}
              onEdit={editor.handleEdit}
            />
          ) : (
            <ChecklistStatus
              loading={showLoading}
              error={error}
              errorMessage={errorMessage}
              canRetry={canRetry}
              onRetry={onRetry}
            />
          )}
          {showItems && error ? (
            <ChecklistStatus
              loading={false}
              error
              errorMessage={errorMessage}
              canRetry={canRetry}
              onRetry={onRetry}
            />
          ) : null}
        </section>
        <TextButton
          variant='lime'
          className='mt-[1.9rem] mb-[1.9rem] shrink-0 self-center'
          aria-disabled={readOnly || editor.isPending || unavailable}
          disabled={editor.isPending || unavailable}
          onClick={editor.handleAdd}
        >
          항목 추가하기
        </TextButton>
        <Footer>
          <FooterButton onClick={onComplete}>{completeLabel}</FooterButton>
        </Footer>
      </main>
      <ChecklistItemSheet
        editor={editor}
        readOnly={readOnly || unavailable}
        entryPoint={entryPoint}
      />
    </ChecklistSurface>
  );
};
