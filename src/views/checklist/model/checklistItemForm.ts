import { CHECKLIST_ITEM_LIMITS, type ChecklistItemRequest } from '@/entities/event';

import { CHECKLIST_LIMIT_MESSAGE, getChecklistErrorCode } from './checklistErrors';

export interface ChecklistItemFormValues {
  content: string;
  memo: string;
  purchaseUrl: string;
}
export type ChecklistItemFormField = keyof ChecklistItemFormValues;

export const getPurchaseUrl = (value: string): string | null => {
  const trimmed = value.trim();
  if (trimmed.length > CHECKLIST_ITEM_LIMITS.purchaseUrl || !/^https?:\/\//i.test(trimmed))
    return null;
  try {
    const url = new URL(trimmed);
    return url.hostname ? url.href : null;
  } catch {
    return null;
  }
};

export const getChecklistItemError = (
  values: ChecklistItemFormValues,
): { field: ChecklistItemFormField; message: string } | null => {
  if (!values.content.trim() || values.content.trim().length > CHECKLIST_ITEM_LIMITS.content)
    return { field: 'content', message: '항목 이름을 1~22자로 입력해 주세요.' };
  if (values.memo.length > CHECKLIST_ITEM_LIMITS.memo)
    return { field: 'memo', message: '메모는 22자 이하로 입력해 주세요.' };
  if (values.purchaseUrl.trim() && !getPurchaseUrl(values.purchaseUrl))
    return { field: 'purchaseUrl', message: '올바른 URL 형식이 아닙니다' };
  return null;
};

export const getChecklistItemRequest = (values: ChecklistItemFormValues): ChecklistItemRequest => ({
  content: values.content.trim(),
  memo: values.memo.trim() || null,
  purchaseUrl: values.purchaseUrl.trim() || null,
});

export const createChecklistItemForm = (item?: ChecklistItemRequest): ChecklistItemFormValues => ({
  content: item?.content ?? '',
  memo: item?.memo ?? '',
  purchaseUrl: item?.purchaseUrl ?? '',
});

// API 오류의 필드 이름을 폼에 연결합니다. 확인되지 않은 필드는 임의로 특정 입력칸에 매핑하지 않습니다.
export const getChecklistItemSubmitError = (
  error: unknown,
  mode?: 'create' | 'edit',
): { field: ChecklistItemFormField | null; message: string } | null => {
  if (getChecklistErrorCode(error) !== 'VALIDATION_FAILED') return null;
  const errors =
    typeof error === 'object' && error !== null && 'errors' in error ? error.errors : null;
  if (Array.isArray(errors)) {
    // 기능명세 7-3-1: 항목 추가의 상한 초과는 VALIDATION_FAILED + 빈 errors입니다.
    if (mode === 'create' && errors.length === 0)
      return { field: null, message: CHECKLIST_LIMIT_MESSAGE };
    const entry = errors.find(
      (entry: unknown): entry is { field: ChecklistItemFormField; message: string } => {
        if (typeof entry !== 'object' || entry === null) return false;
        return (
          'field' in entry &&
          'message' in entry &&
          (entry.field === 'content' || entry.field === 'memo' || entry.field === 'purchaseUrl') &&
          typeof entry.message === 'string' &&
          entry.message.trim().length > 0
        );
      },
    );
    if (entry) return { field: entry.field, message: entry.message };
  }
  return { field: null, message: '입력값을 확인하고 다시 저장해 주세요.' };
};
