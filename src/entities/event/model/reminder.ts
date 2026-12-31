// API-14 GET 200·PUT 요청/응답 및 API-01 reminder·settlementReminder 필드입니다. 정산 리마인드 GET·PUT도 같은 모양입니다. GET 204는 null로 다룹니다.
export type EventReminder = {
  reminderAt: string;
  title: string;
  message: string;
};
