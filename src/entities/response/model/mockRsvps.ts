import type { EventRsvps, Rsvp } from './types';

// 서버 API 연동 전(퍼블리싱 단계)에만 쓰는 목데이터입니다. 응답 모양은 API 명세(API-08·10)와 같습니다.
// 연동 시 요청 함수·query 훅을 entities/response/api에 만들고 이 파일을 지웁니다.
// 다른 화면 상태는 아래 값을 바꿔 확인합니다. (reminderStatus: PENDING·SENT, eventAt: 지난 시각, rsvps: [])

const DAY = 24 * 60 * 60 * 1000;
const KST_OFFSET = 9 * 60 * 60 * 1000;

// 명세처럼 KST 오프셋(+09:00)을 붙인 ISO 8601로 만듭니다. (예: 2027-01-16T18:30:00+09:00)
const toKstIso = (time: number) =>
  `${new Date(time + KST_OFFSET).toISOString().slice(0, 19)}+09:00`;

const MOCK_RSVPS: Rsvp[] = [
  {
    rsvpId: 9,
    name: '박은지',
    email: 'kim234@naver.com',
    attendance: 'ATTENDING',
    respondedAt: '2027-01-09T21:40:00+09:00',
  },
  {
    rsvpId: 8,
    name: '최성훈',
    email: null,
    attendance: 'DECLINED',
    respondedAt: '2027-01-09T18:02:00+09:00',
  },
  {
    rsvpId: 7,
    name: '신예은',
    email: 'park012@kakao.com',
    attendance: 'ATTENDING',
    respondedAt: '2027-01-08T12:15:00+09:00',
  },
  {
    rsvpId: 6,
    name: '신하린',
    email: 'baek789@naver.com',
    attendance: 'ATTENDING',
    respondedAt: '2027-01-07T09:30:00+09:00',
  },
  {
    rsvpId: 5,
    name: '박소희',
    email: null,
    attendance: 'DECLINED',
    respondedAt: '2027-01-06T22:11:00+09:00',
  },
  {
    rsvpId: 4,
    name: '이수아',
    email: 'jung890@kakao.com',
    attendance: 'ATTENDING',
    respondedAt: '2027-01-05T17:45:00+09:00',
  },
  {
    rsvpId: 3,
    name: '김도윤',
    email: 'doyun@example.com',
    attendance: 'ATTENDING',
    respondedAt: '2027-01-04T10:20:00+09:00',
  },
  {
    rsvpId: 2,
    name: '정하은',
    email: null,
    attendance: 'ATTENDING',
    respondedAt: '2027-01-03T14:05:00+09:00',
  },
  {
    rsvpId: 1,
    name: '한지민',
    email: 'jimin@example.com',
    attendance: 'DECLINED',
    respondedAt: '2027-01-03T08:50:00+09:00',
  },
];

export const MOCK_EVENT_RSVPS: EventRsvps = {
  title: '스위프의 생일파티',
  // 리마인드 버튼이 보이도록 행사 시작 전(7일 뒤)으로 둡니다.
  eventAt: toKstIso(Date.now() + 7 * DAY),
  reminderStatus: 'NONE',
  attendingCount: MOCK_RSVPS.filter(({ attendance }) => attendance === 'ATTENDING').length,
  declinedCount: MOCK_RSVPS.filter(({ attendance }) => attendance === 'DECLINED').length,
  rsvps: MOCK_RSVPS,
};
