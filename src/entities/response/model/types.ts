// 참석현황 응답 (API-08 회원 호스트, API-10 라이트 호스트). 두 API의 응답 모양은 같습니다.

export type Attendance = 'ATTENDING' | 'DECLINED';

// NONE 설정 안 함 / PENDING 보내기 전 / SENT 발송 처리 끝남 (모두에게 보내졌다는 뜻은 아님)
export type ReminderStatus = 'NONE' | 'PENDING' | 'SENT';

export interface Rsvp {
  // 응답 ID. 명세에 추가 요청 중이라 타입은 회신 후 확정합니다. (2026-12-09 BE 문의)
  rsvpId: number;
  name: string;
  // 게스트가 넣지 않았으면 null
  email: string | null;
  attendance: Attendance;
  // ISO 8601 (+09:00)
  respondedAt: string;
}

export interface EventRsvps {
  title: string;
  // ISO 8601 (+09:00). 행사가 시작했는지 판단할 때 씁니다.
  eventAt: string;
  reminderStatus: ReminderStatus;
  attendingCount: number;
  declinedCount: number;
  // 서버가 응답 시각 최신순(같으면 ID 내림차순)으로 정렬해 전부 줍니다. 화면에서 다시 정렬하지 않습니다.
  rsvps: Rsvp[];
}
