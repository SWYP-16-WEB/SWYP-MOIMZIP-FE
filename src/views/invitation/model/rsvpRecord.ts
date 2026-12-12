const RSVP_RECORD_KEY_PREFIX = 'moimzip:rsvp:';

const getRecordKey = (shareCode: string) => `${RSVP_RECORD_KEY_PREFIX}${shareCode}`;

export const hasRsvpRecord = (shareCode: string) => {
  try {
    return window.localStorage.getItem(getRecordKey(shareCode)) !== null;
  } catch {
    return false;
  }
};

export const saveRsvpRecord = (shareCode: string) => {
  try {
    window.localStorage.setItem(getRecordKey(shareCode), new Date().toISOString());
  } catch {
    // 저장 공간을 쓸 수 없는 환경(사파리 비공개 모드 등)에서는 기록 없이 진행합니다.
  }
};

// 다른 탭에서 응답해도 바로 반영되도록 storage 이벤트를 구독합니다.
export const subscribeRsvpRecord = (onChange: () => void) => {
  window.addEventListener('storage', onChange);
  return () => window.removeEventListener('storage', onChange);
};
