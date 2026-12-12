import type { Invitation } from '@/entities/event';
import type { CreateEventResult } from '@/features/create-event';

import mockInvitationPhoto from '../assets/mock-invitation-photo.png';

// 개발 환경의 명시적 미리보기에서만 사용하며, 실제 생성 결과가 없는 일반 진입을 대체하지 않습니다.
export const getMockShareInvitation = (hasPhoto: boolean): Invitation => ({
  eventType: 'BIRTHDAY',
  customEventType: null,
  title: '스위프의 생일파티',
  eventAt: '2027-01-01T18:00:00+09:00',
  place: '성수 파티룸',
  photoUrl: hasPhoto ? mockInvitationPhoto.src : null,
  fee: null,
  settlementInfo: null,
  edited: false,
});

export const getMockCreateShareResult = (isMember: boolean): CreateEventResult => ({
  eventId: 97,
  shareCode: 'preview0000000000097',
  hostCode: isMember ? null : 'ABCDEFGHJKLMNPQR',
});
