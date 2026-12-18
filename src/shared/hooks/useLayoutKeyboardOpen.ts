'use client';

import { useEffect, useState } from 'react';

// 키보드가 아닌 주소창·툴바 변화는 이보다 작게 줄어듭니다.
const KEYBOARD_MIN_HEIGHT = 150;

const isEditing = (element: Element | null) =>
  element instanceof HTMLTextAreaElement ||
  (element instanceof HTMLInputElement &&
    !['button', 'checkbox', 'file', 'radio', 'reset', 'submit'].includes(element.type)) ||
  (element instanceof HTMLElement && element.isContentEditable);

/*
 * 키보드가 레이아웃 뷰포트를 줄였는지 알려 줍니다.
 * Android 카카오톡 인앱 WebView는 키보드가 열리면 레이아웃 높이를 줄여 position: fixed 요소가 키보드 위로 올라옵니다.
 * Android Chrome·iOS Safari는 레이아웃 높이를 유지하므로 false로 남습니다.
 * 입력 중이면서 같은 너비의 기준 높이보다 크게 줄었을 때만 true이며, 포커스가 남아 있어도 키보드를 닫으면 false로 돌아갑니다.
 */
export const useLayoutKeyboardOpen = () => {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    let width = window.innerWidth;
    let baseline = window.innerHeight;
    let frame = 0;
    const update = () => {
      const height = window.innerHeight;
      // 회전 등으로 너비가 바뀌면 기준 높이를 새로 잡습니다. 키보드는 너비를 바꾸지 않습니다.
      if (window.innerWidth !== width) {
        width = window.innerWidth;
        baseline = height;
      }
      if (!isEditing(document.activeElement)) baseline = Math.max(baseline, height);
      setOpen(isEditing(document.activeElement) && baseline - height >= KEYBOARD_MIN_HEIGHT);
    };
    // focusout 시점에는 다음 포커스 대상이 정해지지 않았으므로 한 프레임 뒤에 확인합니다.
    const scheduleUpdate = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(update);
    };
    window.addEventListener('resize', scheduleUpdate);
    document.addEventListener('focusin', scheduleUpdate);
    document.addEventListener('focusout', scheduleUpdate);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', scheduleUpdate);
      document.removeEventListener('focusin', scheduleUpdate);
      document.removeEventListener('focusout', scheduleUpdate);
    };
  }, []);

  return open;
};
