import type { ChecklistItem } from '@/entities/event';

import { getChecklistErrorCode, getChecklistErrorMessage } from './checklistErrors';

type PendingToggle = { confirmed: ChecklistItem; desired: boolean; task?: Promise<void> };

interface ChecklistControllerOptions {
  getItems: () => ChecklistItem[];
  updateItems: (update: (items: ChecklistItem[]) => ChecklistItem[]) => void;
  saveItem: (itemId: number, isDone: boolean) => Promise<ChecklistItem>;
  loadItems: () => Promise<ChecklistItem[]>;
}

// 화면 인스턴스 대신 이벤트 목록 캐시에 속합니다. 이탈·재진입해도 같은 저장 순서를 유지합니다.
export const createChecklistController = ({
  getItems,
  updateItems,
  saveItem,
  loadItems,
}: ChecklistControllerOptions) => {
  const pending = new Map<number, PendingToggle>();
  const revisions = new Map<number, number>();
  const deleted = new Set<number>();
  const stateListeners = new Set<() => void>();
  const errorListeners = new Set<(message: string) => void>();
  let revision = 0;
  let refreshSequence = 0;
  let readOnly = false;

  const notifyError = (message: string) => errorListeners.forEach((listener) => listener(message));
  const replaceItem = (updated: ChecklistItem) => {
    revisions.set(updated.itemId, ++revision);
    updateItems((items) => items.map((item) => (item.itemId === updated.itemId ? updated : item)));
  };

  const refreshItems = async () => {
    const sequence = ++refreshSequence;
    const startedAt = revision;
    try {
      const items = await loadItems();
      if (sequence !== refreshSequence) return;
      // 조회 중 확정된 체크도 보존합니다. 이미 삭제 확인된 항목은 오래된 응답으로 복구하지 않습니다.
      updateItems((current) =>
        items
          .filter((item) => !deleted.has(item.itemId))
          .map((item) => {
            const latest = current.find((currentItem) => currentItem.itemId === item.itemId);
            const queued = pending.get(item.itemId);
            return queued
              ? { ...item, isDone: readOnly ? queued.confirmed.isDone : queued.desired }
              : latest && (revisions.get(item.itemId) ?? 0) > startedAt
                ? latest
                : item;
          }),
      );
    } catch {
      notifyError('준비물 목록을 불러오지 못했어요. 다시 시도해 주세요.');
    }
  };

  const saveNext = async (itemId: number, entry: PendingToggle): Promise<void> => {
    const requested = entry.desired;
    try {
      const updated = await saveItem(itemId, requested);
      entry.confirmed = updated;
      replaceItem({ ...updated, isDone: readOnly ? updated.isDone : entry.desired });
    } catch (error) {
      const code = getChecklistErrorCode(error);
      if (code === 'EVENT_ENDED' && !readOnly) {
        readOnly = true;
        pending.forEach((queued) => replaceItem(queued.confirmed));
        stateListeners.forEach((listener) => listener());
      }
      notifyError(getChecklistErrorMessage(error));
      if (code === 'CHECKLIST_ITEM_NOT_FOUND') {
        pending.delete(itemId);
        deleted.add(itemId);
        revisions.set(itemId, ++revision);
        updateItems((items) => items.filter((item) => item.itemId !== itemId));
        // 조회만 실행합니다. 빈 목록을 AI 재생성으로 연결하지 않습니다.
        await refreshItems();
        return;
      }
      if (entry.desired === requested || readOnly) {
        replaceItem(entry.confirmed);
        pending.delete(itemId);
        return;
      }
      // 네트워크 실패는 서버 반영 여부를 알 수 없으므로 새 선택은 절대 값으로 다시 저장합니다.
      await saveNext(itemId, entry);
      return;
    }
    if (!readOnly && entry.desired !== entry.confirmed.isDone) {
      await saveNext(itemId, entry);
      return;
    }
    pending.delete(itemId);
  };

  const toggle = (itemId: number, isDone: boolean): Promise<void> => {
    const item = getItems().find((item) => item.itemId === itemId);
    if (readOnly || !item || deleted.has(itemId)) return Promise.resolve();
    const queued = pending.get(itemId);
    replaceItem({ ...item, isDone });
    if (queued) {
      queued.desired = isDone;
      return queued.task ?? Promise.resolve();
    }
    const entry: PendingToggle = { confirmed: item, desired: isDone };
    pending.set(itemId, entry);
    entry.task = saveNext(itemId, entry);
    return entry.task;
  };

  const subscribe = (listener: () => void) => {
    stateListeners.add(listener);
    return () => {
      stateListeners.delete(listener);
    };
  };
  const subscribeErrors = (listener: (message: string) => void) => {
    errorListeners.add(listener);
    return () => {
      errorListeners.delete(listener);
    };
  };
  const getReadOnly = () => readOnly;

  return { toggle, subscribe, subscribeErrors, getReadOnly };
};
