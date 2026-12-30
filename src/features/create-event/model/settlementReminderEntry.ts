let hasPendingEntry = false;

// 생성 화면(3-2B·3-4)에서 정산 리마인드로 이동하기 직전에 표시합니다.
export const markSettlementReminderEntry = () => {
  hasPendingEntry = true;
};

// 정산 리마인드에 도착하면 표시를 현재 history 기록으로 옮깁니다. 새로고침해도 남고, 주소로 바로 연 기록에는 없습니다.
export const saveSettlementReminderEntry = () => {
  if (!hasPendingEntry) return;
  hasPendingEntry = false;
  window.history.replaceState({ ...window.history.state, fromCreateEvent: true }, '');
};

export const hasSettlementReminderEntry = () => window.history.state?.fromCreateEvent === true;
