import type { ComponentPropsWithoutRef, ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

import { CircularProgressRing } from './CircularProgressRing';

// 진행률은 5% 단위로 끊어서 그립니다. (예: 37 → 35, 38 → 40)
const PROGRESS_STEP = 5;

// 0 ~ 100 밖의 값은 끝값으로 맞추고, 0/0처럼 숫자가 아닌 값은 0으로 봅니다.
const clampProgress = (value: number) =>
  Number.isFinite(value) ? Math.min(Math.max(value, 0), 100) : 0;

const toStepValue = (value: number) => Math.round(value / PROGRESS_STEP) * PROGRESS_STEP;

interface CircularProgressProps extends Omit<
  ComponentPropsWithoutRef<'div'>,
  'children' | 'aria-label'
> {
  // 0 ~ 100 사이 진행률입니다. 범위를 벗어나면 0·100으로 맞춥니다.
  value: number;
  'aria-label': string;
  // 원 안에 들어가는 아이콘입니다.
  children?: ReactNode;
}

export const CircularProgress = ({
  value,
  children,
  className,
  ...props
}: CircularProgressProps) => {
  const clampedValue = clampProgress(value);

  return (
    <div
      {...props}
      role='progressbar'
      aria-valuemin={0}
      aria-valuemax={100}
      // 화면은 5% 단위로 그리지만, 스크린리더에는 실제 진행률을 알립니다.
      aria-valuenow={Math.round(clampedValue)}
      className={cn('relative size-[14rem] shrink-0', className)}
    >
      <CircularProgressRing progress={toStepValue(clampedValue)} />
      {children ? (
        // 시안(140px) 기준 좌우 25px, 위 26px 여백을 비율로 옮겨 크기가 바뀌어도 함께 줄어듭니다.
        <div className='absolute inset-x-[18%] top-[18.5%] aspect-square *:size-full'>
          {children}
        </div>
      ) : null}
    </div>
  );
};
