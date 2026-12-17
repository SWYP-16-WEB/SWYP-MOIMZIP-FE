'use client';

import { type FormEvent, useEffect, useRef, useState } from 'react';

import { type ChecklistItemRequest, MAX_CHECKLIST_ITEMS } from '@/entities/event';
import { type GaEventParams, trackEvent } from '@/shared/analytics';
import { useToast } from '@/shared/ui';

import {
  CHECKLIST_ENDED_MESSAGE,
  CHECKLIST_LIMIT_MESSAGE,
  isChecklistLimitError,
} from './checklistErrors';
import {
  type ChecklistItemFormField,
  type ChecklistItemFormValues,
  createChecklistItemForm,
  getChecklistItemError,
  getChecklistItemRequest,
  getChecklistItemSubmitError,
} from './checklistItemForm';

export type ChecklistEditorItem = ChecklistItemRequest & { key: string; isDone: boolean };
export interface ChecklistItemActions {
  onCreateItem: (fields: ChecklistItemRequest) => boolean | Promise<boolean>;
  onUpdateItem: (key: string, fields: ChecklistItemRequest) => boolean | Promise<boolean>;
  onDeleteItem: (key: string) => boolean | Promise<boolean>;
}
interface UseChecklistItemEditorOptions extends ChecklistItemActions {
  items: ChecklistEditorItem[];
  readOnly: boolean;
  entryPoint: GaEventParams['interact_checklist']['entry_point'];
}
type EditingTarget = { mode: 'create' } | { mode: 'edit'; key: string };

export const useChecklistItemEditor = ({
  items,
  readOnly,
  entryPoint,
  onCreateItem,
  onUpdateItem,
  onDeleteItem,
}: UseChecklistItemEditorOptions) => {
  const [target, setTarget] = useState<EditingTarget | null>(null);
  const [values, setValues] = useState(createChecklistItemForm);
  const [invalidField, setInvalidField] = useState<ChecklistItemFormField | null>(null);
  const [isPending, setIsPending] = useState(false);
  const [hasSubmitError, setHasSubmitError] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const pending = useRef(false);
  const active = useRef(false);
  const { showToast } = useToast();
  useEffect(() => {
    active.current = true;
    return () => {
      active.current = false;
    };
  }, []);

  // 저장 실패 후 disabled가 풀린 다음 오류 입력칸으로 포커스를 옮깁니다.
  useEffect(() => {
    if (!invalidField || isPending) return;
    const input = formRef.current?.elements.namedItem(invalidField);
    if (input instanceof HTMLInputElement) input.focus();
  }, [invalidField, isPending]);

  const handleAdd = () => {
    if (pending.current) return;
    if (readOnly) {
      showToast(CHECKLIST_ENDED_MESSAGE);
      return;
    }
    if (items.length >= MAX_CHECKLIST_ITEMS) {
      showToast(CHECKLIST_LIMIT_MESSAGE);
      return;
    }
    setValues(createChecklistItemForm());
    setInvalidField(null);
    setHasSubmitError(false);
    setTarget({ mode: 'create' });
  };
  const handleEdit = (key: string) => {
    if (pending.current) return;
    if (readOnly) {
      showToast(CHECKLIST_ENDED_MESSAGE);
      return;
    }
    const item = items.find((item) => item.key === key);
    if (!item) {
      showToast('이미 삭제된 항목이에요.');
      return;
    }
    setValues(createChecklistItemForm(item));
    setInvalidField(null);
    setHasSubmitError(false);
    setTarget({ mode: 'edit', key });
  };
  const handleClose = () => {
    if (!pending.current) setTarget(null);
  };
  const handleChange = (patch: Partial<ChecklistItemFormValues>) => {
    if (pending.current || readOnly) return;
    setValues((previous) => ({ ...previous, ...patch }));
    setInvalidField(null);
    setHasSubmitError(false);
  };
  const showInputError = (error: {
    field: ChecklistItemFormField | null;
    message: string | null;
  }) => {
    setInvalidField(error.field);
    if (error.message) showToast(error.message);
  };
  const runAction = async (
    action: () => boolean | Promise<boolean>,
    actionType: 'add_item' | 'edit_item' | 'delete_item',
  ) => {
    if (pending.current || readOnly) return;
    pending.current = true;
    setIsPending(true);
    setHasSubmitError(false);
    try {
      const saved = await action();
      // 생성 중에는 draft, 생성 후에는 저장 요청이 성공한 경우만 집계합니다.
      if (saved)
        trackEvent('interact_checklist', { action_type: actionType, entry_point: entryPoint });
      if (active.current) {
        setHasSubmitError(!saved);
        if (saved) setTarget(null);
      }
    } catch (error) {
      // 다른 기기에서 늘어나 서버가 상한으로 막은 경우입니다. 입력값 오류가 아니므로 시트를 닫고 안내합니다.
      if (actionType === 'add_item' && isChecklistLimitError(error)) {
        showToast(CHECKLIST_LIMIT_MESSAGE);
        if (active.current) setTarget(null);
        return;
      }
      if (active.current) {
        setHasSubmitError(true);
        const inputError = getChecklistItemSubmitError(error);
        if (inputError) showInputError(inputError);
      }
    } finally {
      pending.current = false;
      if (active.current) setIsPending(false);
    }
  };
  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!target || pending.current || readOnly) return;
    const error = getChecklistItemError(values);
    if (error) {
      showInputError(error);
      return;
    }
    const fields = getChecklistItemRequest(values);
    void runAction(
      () => (target.mode === 'create' ? onCreateItem(fields) : onUpdateItem(target.key, fields)),
      target.mode === 'create' ? 'add_item' : 'edit_item',
    );
  };
  const handleDelete = () => {
    if (target?.mode === 'edit') void runAction(() => onDeleteItem(target.key), 'delete_item');
  };

  return {
    formRef,
    target:
      target?.mode === 'edit' && !isPending && !items.some((item) => item.key === target.key)
        ? null
        : target,
    values,
    invalidField,
    isPending,
    hasSubmitError,
    handleAdd,
    handleEdit,
    handleClose,
    handleChange,
    handleSubmit,
    handleDelete,
  };
};
