import type { ComponentType } from 'react';

import {
  BirthdayIcon,
  BridalShowerIcon,
  ChristmasPartyIcon,
  ClubIcon,
  CustomIcon,
  FarewellWelcomeIcon,
  FirstBirthdayIcon,
  GraduationIcon,
  HomePartyIcon,
  type IconProps,
  PresentationIcon,
  StudySeminarIcon,
  YearEndPartyIcon,
} from '@/shared/assets';

import type { EventType } from './eventType';

interface EventTypeMeta {
  label: string;
  icon: ComponentType<IconProps>;
}

export const EVENT_TYPE_META = {
  BIRTHDAY: { label: '생일', icon: BirthdayIcon },
  HOUSE_PARTY: { label: '홈파티·집들이', icon: HomePartyIcon },
  GRADUATION: { label: '졸업전시회·졸업식', icon: GraduationIcon },
  BRIDAL_SHOWER: { label: '브라이덜 샤워', icon: BridalShowerIcon },
  CLUB: { label: '동호회', icon: ClubIcon },
  FAREWELL_WELCOME: { label: '송별회·환영회', icon: FarewellWelcomeIcon },
  FIRST_BIRTHDAY: { label: '돌잔치', icon: FirstBirthdayIcon },
  STUDY_SEMINAR: { label: '스터디·세미나', icon: StudySeminarIcon },
  RECITAL: { label: '발표회', icon: PresentationIcon },
  YEAR_END_PARTY: { label: '연말파티', icon: YearEndPartyIcon },
  CHRISTMAS_PARTY: { label: '크리스마스 파티', icon: ChristmasPartyIcon },
  CUSTOM: { label: '직접 입력', icon: CustomIcon },
} as const satisfies Record<EventType, EventTypeMeta>;
