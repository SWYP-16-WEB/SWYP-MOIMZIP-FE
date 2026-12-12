import type { StaticImageData } from 'next/image';

import birthdayImage from '@/shared/assets/images/event-types/birthday.png';
import bridalShowerImage from '@/shared/assets/images/event-types/bridal-shower.png';
import christmasPartyImage from '@/shared/assets/images/event-types/christmas-party.png';
import clubImage from '@/shared/assets/images/event-types/club.png';
import customImage from '@/shared/assets/images/event-types/custom.png';
import farewellWelcomeImage from '@/shared/assets/images/event-types/farewell-welcome.png';
import firstBirthdayImage from '@/shared/assets/images/event-types/first-birthday.png';
import graduationImage from '@/shared/assets/images/event-types/graduation.png';
import homePartyImage from '@/shared/assets/images/event-types/home-party.png';
import presentationImage from '@/shared/assets/images/event-types/presentation.png';
import studySeminarImage from '@/shared/assets/images/event-types/study-seminar.png';
import yearEndPartyImage from '@/shared/assets/images/event-types/year-end-party.png';

import type { EventType } from './eventType';

interface EventTypeMeta {
  label: string;
  image: StaticImageData;
}

export const EVENT_TYPE_META = {
  BIRTHDAY: { label: '생일', image: birthdayImage },
  HOUSE_PARTY: { label: '홈파티·집들이', image: homePartyImage },
  GRADUATION: { label: '졸업전시회·졸업식', image: graduationImage },
  BRIDAL_SHOWER: { label: '브라이덜 샤워', image: bridalShowerImage },
  CLUB: { label: '동호회', image: clubImage },
  FAREWELL_WELCOME: { label: '송별회·환영회', image: farewellWelcomeImage },
  FIRST_BIRTHDAY: { label: '돌잔치', image: firstBirthdayImage },
  STUDY_SEMINAR: { label: '스터디·세미나', image: studySeminarImage },
  RECITAL: { label: '발표회', image: presentationImage },
  YEAR_END_PARTY: { label: '연말파티', image: yearEndPartyImage },
  CHRISTMAS_PARTY: { label: '크리스마스 파티', image: christmasPartyImage },
  CUSTOM: { label: '직접 입력', image: customImage },
} as const satisfies Record<EventType, EventTypeMeta>;
