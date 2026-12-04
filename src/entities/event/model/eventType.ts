export const EVENT_TYPES = [
  'BIRTHDAY',
  'HOUSE_PARTY',
  'GRADUATION',
  'BRIDAL_SHOWER',
  'CLUB',
  'FAREWELL_WELCOME',
  'FIRST_BIRTHDAY',
  'STUDY_SEMINAR',
  'RECITAL',
  'YEAR_END_PARTY',
  'CHRISTMAS_PARTY',
  'CUSTOM',
] as const;

export type EventType = (typeof EVENT_TYPES)[number];
