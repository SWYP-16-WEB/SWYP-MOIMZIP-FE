import { useId } from 'react';

// 시안(140×140) 기준 원 크기와 선 두께입니다. viewBox로 그려 컴포넌트 크기에 맞춰 함께 커집니다.
const SIZE = 140;
const STROKE_WIDTH = 7;
const RADIUS = (SIZE - STROKE_WIDTH) / 2;
const CENTER = SIZE / 2;

interface CircularProgressRingProps {
  // 0 ~ 100 사이로 정리된 진행률입니다.
  progress: number;
}

// CircularProgress 안에서만 쓰는 ring 그림입니다.
export const CircularProgressRing = ({ progress }: CircularProgressRingProps) => {
  const gradientId = useId();

  return (
    <svg
      aria-hidden='true'
      viewBox={`0 0 ${SIZE} ${SIZE}`}
      fill='none'
      className='absolute inset-0 size-full -rotate-90'
    >
      <defs>
        {/* SVG를 -90° 돌려 그리므로, 회전 전 x축 끝(SIZE)이 화면 위, 0이 화면 아래가 됩니다. */}
        <linearGradient
          id={gradientId}
          x1={SIZE}
          y1='0'
          x2='0'
          y2='0'
          gradientUnits='userSpaceOnUse'
        >
          <stop stopColor='var(--color-brand-lime)' />
          <stop offset='1' stopColor='var(--color-brand-primary)' />
        </linearGradient>
      </defs>
      <circle cx={CENTER} cy={CENTER} r={RADIUS} stroke='black' strokeWidth={STROKE_WIDTH} />
      {progress > 0 ? (
        <circle
          cx={CENTER}
          cy={CENTER}
          r={RADIUS}
          stroke={`url(#${gradientId})`}
          strokeWidth={STROKE_WIDTH}
          strokeLinecap='round'
          pathLength={100}
          strokeDasharray={`${progress} 100`}
          className='transition-[stroke-dasharray] duration-300 ease-out motion-reduce:transition-none'
        />
      ) : null}
    </svg>
  );
};
