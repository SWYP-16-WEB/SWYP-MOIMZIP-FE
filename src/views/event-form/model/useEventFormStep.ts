'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';

import { type EventFormStep, getEventFormStep } from './eventFormSteps';

// 1단계에서 넘어와 바로 앞 기록이 1단계인 2단계 기록을 표시합니다. (2단계 주소로 바로 들어온 기록과 구분)
const STEP_ENTRY_STATE = { fromFirstStep: true };
const hasFirstStepBehind = () => window.history.state?.fromFirstStep === true;

/*
 * 3-2 단계를 주소로 구분합니다. 생성은 /create/info → /create/fee, 수정은 같은 주소의 ?step=2입니다.
 * 같은 화면 안의 이동이라 서버 요청 없이 history만 바꾸고(입력값 유지), 휴대폰 뒤로가기로도 2단계에서 1단계로 돌아옵니다.
 */
export const useEventFormStep = (stepPaths: Record<EventFormStep, string>) => {
  const router = useRouter();
  const step = getEventFormStep(usePathname(), useSearchParams().get('step'), stepPaths[2]);

  const goToStep = (next: EventFormStep) => {
    if (next === step) return;
    if (next === 2) window.history.pushState({ ...STEP_ENTRY_STATE }, '', stepPaths[2]);
    else if (hasFirstStepBehind()) window.history.back();
    else window.history.replaceState(null, '', stepPaths[1]);
    document.querySelector('[data-app-scroll]')?.scrollTo(0, 0);
  };

  // 폼을 history에 남기지 않고 나갑니다. 2단계라면 1단계 기록으로 돌아간 뒤 그 기록을 바꿔, 뒤로가기로 폼이 다시 열리지 않게 합니다.
  const leaveForm = (path: string) => {
    if (!hasFirstStepBehind()) {
      router.replace(path);
      return;
    }
    window.addEventListener('popstate', () => router.replace(path), { once: true });
    window.history.back();
  };

  return { step, goToStep, leaveForm };
};
