import type { EventType } from '@/entities/event';

// 선택 화면의 표시 순서입니다. 라벨과 아이콘은 도메인 메타를 사용합니다.
export const EVENT_TYPE_OPTIONS = [
  'BIRTHDAY',
  'HOUSE_PARTY',
  'GRADUATION',
  'FAREWELL_WELCOME',
  'CHRISTMAS_PARTY',
  'FIRST_BIRTHDAY',
  'STUDY_SEMINAR',
  'YEAR_END_PARTY',
  'RECITAL',
  'CLUB',
  'BRIDAL_SHOWER',
  'CUSTOM',
] as const satisfies readonly EventType[];
