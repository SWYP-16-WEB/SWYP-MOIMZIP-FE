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
  onCreateItem,
  onUpdateItem,
  onDeleteItem,
  onToggle,
  onRetry,
  onBack,
  onComplete,
}: ChecklistScreenProps) => {
  // 종료(읽기 전용)와 접근 불가 모두 입력을 막습니다. 안내 문구는 종료일 때만 표시합니다.
  const isLocked = readOnly || unavailable;
  const editor = useChecklistItemEditor({
    items,
    readOnly: isLocked,
    entryPoint,
    onCreateItem,
    onUpdateItem,
    onDeleteItem,
  });
  const handleToggle = (key: string, isDone: boolean) => {
    if (isLocked || !items.some((item) => item.key === key && item.isDone !== isDone)) return;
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
      {/* 항목이 많아도 박스 안이 아니라 페이지 전체를 세로로 스크롤합니다(BUG-013). 하단 [완료]는 고정합니다. */}
      <main className='flex flex-1 flex-col'>
        <PageTitle className='shrink-0'>
          {showLoading
            ? '준비물을 추천하고 있어요'
            : `${items.length}개 항목 중 ${completedCount}개 완료`}
        </PageTitle>
        {/* 7-1 시안: 원형 진행률 142px, [항목 추가하기] 325px (진행률 원은 시안에서 141px 높이) */}
        <CircularProgress
          value={progress}
          aria-label='준비물 체크리스트 진행률'
          className='mt-[4.2rem] self-center'
        >
          <Image
            src={EVENT_TYPE_META[eventType].image}
            alt=''
            sizes='90px'
            className='object-contain'
          />
        </CircularProgress>
        <TextButton
          variant='lime'
          className='mt-[4.3rem] shrink-0 self-center'
          aria-disabled={isLocked || editor.isPending}
          disabled={editor.isPending || unavailable}
          onClick={editor.handleAdd}
        >
          항목 추가하기
        </TextButton>
        <p role='status' className='mt-[1.5rem] shrink-0 text-center caption-rg-12'>
          {readOnly ? CHECKLIST_ENDED_MESSAGE : '항목 클릭 시 세부사항 수정 가능해요'}
        </p>
        <section
          aria-label='준비물 체크리스트'
          aria-busy={showLoading}
          className='mt-[1.5rem] mb-[1.5rem] flex min-h-[12rem] flex-col rounded-[1rem] bg-brand-primary/10 px-[1.7rem] pt-[1.4rem]'
        >
          <div className='flex shrink-0 flex-wrap items-center justify-between gap-x-[0.8rem]'>
            <h2 className='title-sb-20'>준비물 체크리스트</h2>
            <span className='caption-rg-12 text-text-white/50'>AI 추천 항목 포함</span>
          </div>
          {showItems ? (
            <ChecklistList
              items={items}
              disabled={isLocked}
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
        <Footer fixed>
          <FooterButton onClick={onComplete}>완료</FooterButton>
        </Footer>
      </main>
      <ChecklistItemSheet editor={editor} readOnly={isLocked} entryPoint={entryPoint} />
    </ChecklistSurface>
  );
};
