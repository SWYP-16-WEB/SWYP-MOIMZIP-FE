import { atom } from 'jotai';

const DEFAULT_DURATION = 3000;
export const TOAST_FADE_DURATION = 300;

interface ToastMessage {
  id: symbol;
  message: string;
  duration: number;
  closing: boolean;
}

interface ToastOptions {
  duration?: number;
}

export const toastAtom = atom<ToastMessage | null>(null);

export const showToastAtom = atom(
  null,
  (
    _get,
    set,
    message: string,
    { duration = DEFAULT_DURATION }: ToastOptions = {},
  ): symbol | undefined => {
    if (!message.trim()) return undefined;
    const id = Symbol();
    set(toastAtom, {
      id,
      message,
      duration: Number.isFinite(duration) && duration > 0 ? duration : DEFAULT_DURATION,
      closing: false,
    });
    return id;
  },
);

// ID가 없는 요청이나 이전 토스트의 타이머는 현재 토스트에 영향을 주지 않습니다.
export const dismissToastByIdAtom = atom(null, (get, set, id: symbol | undefined) => {
  const toast = get(toastAtom);
  if (!toast || toast.id !== id || toast.closing) return;
  set(toastAtom, { ...toast, closing: true });
});

// 호출부의 이벤트 객체가 ID로 해석되지 않도록 인자를 받지 않습니다.
export const dismissToastAtom = atom(null, (get, set) => {
  set(dismissToastByIdAtom, get(toastAtom)?.id);
});

export const clearToastByIdAtom = atom(null, (get, set, id: symbol) => {
  const toast = get(toastAtom);
  if (toast?.id !== id || !toast.closing) return;
  set(toastAtom, null);
});
