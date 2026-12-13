// API-14 GET 200·PUT 요청/응답 및 API-01 reminder 필드입니다. GET 204는 null로 다룹니다.
export type EventReminder = {
  reminderAt: string;
  title: string;
  message: string;
};
