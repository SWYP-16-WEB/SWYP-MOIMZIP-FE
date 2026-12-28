// 여러 레이어에서 이동 목적지로 쓰는 화면 경로입니다.
// 화면 번호·route group은 docs/architecture/routes.md를 참고하고, 경로를 바꿀 때는 그 문서도 함께 고칩니다.
// 동적 경로는 값을 받아 주소를 만드는 함수로 둡니다. (예: ROUTES.event(eventId))
export const ROUTES = {
  // public
  landing: '/',
  login: '/login',
  loginCallback: '/login/callback',
  invitation: (shareCode: string) => `/invitations/${shareCode}`,
  invitationDone: (shareCode: string) => `/invitations/${shareCode}/done`,

  // 생성 플로우 (회원·비회원 공통)
  createType: '/create/type',
  createInfo: '/create/info',
  createInfoOptional: '/create/fee',
  createOption: '/create/option',
  createChecklist: '/create/checklist',
  createPreview: '/create/preview',
  createReminder: '/create/reminder',
  // from=create는 생성 화면(3-2B·3-4)에서 들어왔다는 표시입니다. 이 표시가 있을 때만 뒤로가기로 돌아갑니다.
  createSettlementReminder: '/create/settlement-reminder?from=create',
  createShare: '/create/share',

  // 라이트 호스트
  hostRsvps: '/host/rsvps',
  hostReminder: '/host/reminder',

  // 회원 전용 (app/(member))
  memberHome: '/home',
  myEvents: '/my-events',
  myPage: '/mypage',
  myPageEdit: '/mypage/edit',
  event: (eventId: string) => `/events/${eventId}`,
  eventEdit: (eventId: string) => `/events/${eventId}/edit`,
  eventEditOptional: (eventId: string) => `/events/${eventId}/edit?step=2`,
  eventRsvps: (eventId: string) => `/events/${eventId}/rsvps`,
  eventReminder: (eventId: string) => `/events/${eventId}/reminder`,
  eventSettlementReminder: (eventId: string) => `/events/${eventId}/settlement-reminder`,
  eventChecklist: (eventId: string) => `/events/${eventId}/checklist`,
} as const;
