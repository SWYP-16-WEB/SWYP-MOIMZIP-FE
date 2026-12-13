import type { GuestInvitation } from '@/entities/event';
import birthdayImage from '@/shared/assets/images/event-types/birthday.png';

// API-06 연동 전 퍼블리싱용 목업입니다. 연동 시 이 파일을 지우고 초대장 조회 요청으로 바꿉니다.
// `?mock=` 값을 쉼표로 이어 상태를 바꿔 봅니다. (예: /invitations/abc?mock=photo,edited,closed)

// 오류는 없는 초대장(404)과 보관 기한이 지난 초대장(410)을 나눕니다. 화면은 같고 GA4 view_status만 다릅니다.
export type InvitationResult =
  | { status: 'ok'; invitation: GuestInvitation }
  | { status: 'error'; reason: 'not_found' | 'expired' };

const MOCK_INVITATION: GuestInvitation = {
  eventType: 'BIRTHDAY',
  customEventType: null,
  title: '스위프의 생일파티',
  eventAt: '2027-01-01T18:00:00+09:00',
  place: '성수 파티룸',
  photoUrl: null,
  fee: 15000,
  settlementInfo: '00은행 000-0000-0000 예금주',
  rsvpDeadline: '2026-12-31',
  rsvpOpen: true,
  edited: false,
};

export const getMockInvitation = (mock: string | undefined): InvitationResult => {
  const flags = new Set(mock?.split(',') ?? []);
  if (flags.has('expired')) return { status: 'error', reason: 'expired' };
  if (flags.has('notfound')) return { status: 'error', reason: 'not_found' };

  return {
    status: 'ok',
    invitation: {
      ...MOCK_INVITATION,
      photoUrl: flags.has('photo') ? birthdayImage.src : null,
      fee: flags.has('nofee') ? null : MOCK_INVITATION.fee,
      settlementInfo: flags.has('nosettlement') ? null : MOCK_INVITATION.settlementInfo,
      edited: flags.has('edited'),
      rsvpOpen: !flags.has('closed'),
    },
  };
};
