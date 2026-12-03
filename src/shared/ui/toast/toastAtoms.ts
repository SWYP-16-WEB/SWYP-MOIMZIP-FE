import { atom } from 'jotai';

const DEFAULT_DURATION = 3000;

interface ToastMessage {
  id: symbol;
  message: string;
  duration: number;
}

interface ToastOptions {
  duration?: number;
}

export const toastAtom = atom<ToastMessage | null>(null);

export const showToastAtom = atom(
  null,
  (_get, set, message: string, { duration = DEFAULT_DURATION }: ToastOptions = {}) => {
    if (!message.trim()) return;
    const id = Symbol();
    set(toastAtom, {
      id,
      message,
      duration: Number.isFinite(duration) && duration > 0 ? duration : DEFAULT_DURATION,
    });
    return id;
  },
);

export const dismissToastAtom = atom(null, (get, set, id?: symbol) => {
  // 이전 토스트의 타이머가 새 토스트를 닫지 않도록 합니다.
  if (id !== undefined && get(toastAtom)?.id !== id) return;
  set(toastAtom, null);
});
