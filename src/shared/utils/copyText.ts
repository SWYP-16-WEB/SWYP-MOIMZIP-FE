// 인앱 브라우저 등 Clipboard API를 지원하지 않는 환경에서는 선택 영역 복사를 시도합니다.
const copySelection = (text: string): boolean => {
  if (typeof document === 'undefined') return false;
  const previousFocus = document.activeElement;
  const selection = document.getSelection();
  const ranges = selection
    ? Array.from({ length: selection.rangeCount }, (_, index) =>
        selection.getRangeAt(index).cloneRange(),
      )
    : [];
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.readOnly = true;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  try {
    document.body.append(textarea);
    textarea.focus({ preventScroll: true });
    textarea.select();
    textarea.setSelectionRange(0, text.length);
    return document.execCommand('copy');
  } catch {
    return false;
  } finally {
    textarea.remove();
    // 포커스·선택 복원이 실패해도 이미 끝난 복사를 실패로 바꾸지 않습니다.
    try {
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected)
        previousFocus.focus({ preventScroll: true });
      if (selection && ranges.length) {
        selection.removeAllRanges();
        ranges.forEach((range) => selection.addRange(range));
      }
    } catch {
      // 제거된 노드 등 복원할 수 없는 선택 영역은 무시합니다.
    }
  }
};

export const copyText = async (text: string): Promise<boolean> => {
  if (!text) return false;
  try {
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    return copySelection(text);
  }
  return copySelection(text);
};
