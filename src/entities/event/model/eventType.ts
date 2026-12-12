export const EVENT_TYPES = [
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
] as const;

export type EventType = (typeof EVENT_TYPES)[number];
