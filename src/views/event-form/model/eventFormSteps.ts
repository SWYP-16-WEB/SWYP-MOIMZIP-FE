import type { EventFormValues } from './eventForm';

// 3-2는 필수 정보(3-2A)와 선택 정보(3-2B) 두 단계로 나눠 입력합니다.
export type EventFormStep = 1 | 2;

const STEP_FIELDS: Record<EventFormStep, readonly (keyof EventFormValues)[]> = {
  1: ['title', 'date', 'time', 'place'],
  2: ['rsvpDeadline', 'fee', 'settlementInfo'],
};

// 지금 주소가 2단계 주소와 같으면 2단계입니다. 2단계 주소는 별도 경로(/create/fee)이거나 ?step=2를 붙인 주소입니다.
export const getEventFormStep = (
  pathname: string,
  stepParam: string | null,
  secondStepPath: string,
): EventFormStep =>
  pathname === secondStepPath || (stepParam === '2' && `${pathname}?step=2` === secondStepPath)
    ? 2
    : 1;

export const hasStepField = (step: EventFormStep, fields: readonly (keyof EventFormValues)[]) =>
  fields.some((field) => STEP_FIELDS[step].includes(field));

// 오류가 있는 가장 앞 단계입니다. 오류가 없으면 null입니다.
export const getErrorStep = (errors: Record<keyof EventFormValues, string>): EventFormStep | null =>
  ([1, 2] as const).find((step) => STEP_FIELDS[step].some((field) => errors[field])) ?? null;
