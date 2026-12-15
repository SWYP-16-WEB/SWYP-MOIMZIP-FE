'use client';

import { type MouseEvent, type PointerEvent, useId } from 'react';

import { CHECKLIST_ITEM_LIMITS } from '@/entities/event';
import { type GaEventParams, trackEvent } from '@/shared/analytics';
import {
  BottomSheet,
  FilledInput,
  FooterButtonGroup,
  FooterGroupButton,
  LinkButton,
  TextButton,
  useToast,
} from '@/shared/ui';

import { getPurchaseUrl } from '../model/checklistItemForm';
import type { useChecklistItemEditor } from '../model/useChecklistItemEditor';

type ChecklistEditor = ReturnType<typeof useChecklistItemEditor>;
interface ChecklistItemSheetProps {
  editor: ChecklistEditor;
  readOnly: boolean;
  entryPoint: GaEventParams['interact_checklist']['entry_point'];
}
const INPUT_CLASS_NAME = 'h-[5.2rem] bg-bg-primary/15 body-sb-16';

export const ChecklistItemSheet = ({ editor, readOnly, entryPoint }: ChecklistItemSheetProps) => {
  const formId = useId();
  const memoId = useId();
  const urlId = useId();
  const { showToast } = useToast();
  const {
    formRef,
    target,
    values,
    invalidField,
    isPending,
    hasSubmitError,
    handleClose,
    handleChange,
    handleSubmit,
    handleDelete,
  } = editor;
  const isEdit = target?.mode === 'edit';
  const disabled = isPending || readOnly;
  const purchaseUrl = getPurchaseUrl(values.purchaseUrl);
  const handleShopping = () => {
    const keyword = values.content.trim();
    if (!keyword) {
      showToast('항목 이름을 먼저 입력해 주세요');
      return;
    }
    trackEvent('interact_checklist', { action_type: 'naver_shopping', entry_point: entryPoint });
    window.open(
      `https://search.shopping.naver.com/search/all?query=${encodeURIComponent(keyword)}`,
      '_blank',
      'noopener,noreferrer',
    );
  };
  const handleOpenLink = (event: MouseEvent<HTMLAnchorElement>) => {
    if (!purchaseUrl) {
      event.preventDefault();
      showToast('올바른 구매링크를 먼저 입력해 주세요.');
      return;
    }
    trackEvent('interact_checklist', { action_type: 'open_saved_link', entry_point: entryPoint });
  };
  const handleBlurEmptySpace = (event: PointerEvent<HTMLFormElement>) => {
    const clicked = event.target;
    if (
      clicked instanceof Element &&
      !clicked.closest('input, button, a, label') &&
      document.activeElement instanceof HTMLInputElement
    )
      document.activeElement.blur();
  };

  return (
    <BottomSheet
      open={target !== null}
      onClose={handleClose}
      dismissible={!isPending}
      title={isEdit ? '항목 상세 설정' : '항목 추가하기'}
      size='large'
      contentClassName='pb-0'
      footer={
        <FooterButtonGroup aria-label='준비물 편집'>
          <FooterGroupButton
            disabled={isPending || (isEdit && readOnly)}
            onClick={isEdit ? handleDelete : handleClose}
          >
            {isEdit ? '삭제' : '취소'}
          </FooterGroupButton>
          <FooterGroupButton
            type='submit'
            form={formId}
            disabled={disabled}
            aria-invalid={hasSubmitError}
          >
            저장
          </FooterGroupButton>
        </FooterButtonGroup>
      }
    >
      <form
        ref={formRef}
        id={formId}
        aria-busy={isPending}
        noValidate
        onSubmit={handleSubmit}
        onPointerDown={handleBlurEmptySpace}
        className='flex flex-col gap-[1.3rem]'
      >
        <FilledInput
          name='content'
          aria-label='항목명'
          required
          autoComplete='off'
          placeholder='새로운 항목을 입력하세요.'
          value={values.content}
          maxLength={CHECKLIST_ITEM_LIMITS.content}
          disabled={disabled}
          invalid={invalidField === 'content'}
          onChange={(event) => handleChange({ content: event.target.value })}
          className={INPUT_CLASS_NAME}
        />
        <div className='flex flex-col gap-[0.6rem]'>
          <label htmlFor={memoId} className='body-sb-16'>
            메모
          </label>
          <FilledInput
            name='memo'
            id={memoId}
            placeholder='수량, 색상 등'
            value={values.memo}
            maxLength={CHECKLIST_ITEM_LIMITS.memo}
            disabled={disabled}
            invalid={invalidField === 'memo'}
            onChange={(event) => handleChange({ memo: event.target.value })}
            className={INPUT_CLASS_NAME}
          />
        </div>
        <div className='flex flex-col gap-[0.9rem]'>
          <p className='body-sb-16'>구매 · 예약 바로가기</p>
          <div className='flex flex-wrap items-center gap-[1rem]'>
            <TextButton onClick={handleShopping} className='bg-text-white text-brand-secondary'>
              네이버쇼핑 검색 바로가기
            </TextButton>
            <LinkButton href={purchaseUrl ?? '#'} target='_blank' onClick={handleOpenLink}>
              저장링크 바로가기
            </LinkButton>
          </div>
        </div>
        <div className='flex flex-col gap-[0.6rem]'>
          <label htmlFor={urlId} className='body-sb-16'>
            구매링크
          </label>
          <FilledInput
            name='purchaseUrl'
            id={urlId}
            type='url'
            inputMode='url'
            autoCapitalize='none'
            autoComplete='off'
            spellCheck={false}
            placeholder='최종 구매 링크를 입력해주세요.'
            value={values.purchaseUrl}
            maxLength={CHECKLIST_ITEM_LIMITS.purchaseUrl}
            disabled={disabled}
            invalid={invalidField === 'purchaseUrl'}
            onChange={(event) => handleChange({ purchaseUrl: event.target.value })}
            className={INPUT_CLASS_NAME}
          />
        </div>
      </form>
    </BottomSheet>
  );
};
