'use client';

import { usePathname, useSearchParams } from 'next/navigation';

import { type EventFormStep, getEventFormStep } from './eventFormSteps';

/*
 * 3-2 단계를 주소의 step 값으로 구분합니다.
 * 같은 화면 안의 이동이라 서버 요청 없이 history만 바꾸고(입력값 유지), 휴대폰 뒤로가기로도 2단계에서 1단계로 돌아옵니다.
 */
export const useEventFormStep = () => {
  const pathname = usePathname();
  const step = getEventFormStep(useSearchParams().get('step'));

  const goToStep = (next: EventFormStep) => {
    if (next === step) return;
    if (next === 2) window.history.pushState(null, '', `${pathname}?step=2`);
    else window.history.replaceState(null, '', pathname);
    document.querySelector('[data-app-scroll]')?.scrollTo(0, 0);
  };

  return { step, goToStep };
};
