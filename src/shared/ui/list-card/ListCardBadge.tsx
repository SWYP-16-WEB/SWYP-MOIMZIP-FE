import type { ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

export type ListCardTone = 'lime' | 'secondary';

const BADGE_TONE_CLASS_NAME: Record<ListCardTone, string> = {
  lime: 'bg-brand-lime',
  secondary: 'bg-brand-secondary',
};

interface ListCardBadgeProps {
  tone?: ListCardTone;
  children: ReactNode;
  className?: string;
}

// 목록 카드 오른쪽 위의 상태 뱃지 (Figma Button_Small). 카드 색상 안내(범례)처럼 카드 밖에서도 같은 모양으로 씁니다.
export const ListCardBadge = ({ tone = 'lime', children, className }: ListCardBadgeProps) => (
  <span
    className={cn(
      'inline-flex shrink-0 items-center rounded-[4.7rem] px-[1rem] py-[0.4rem] caption-sb-12 text-bg-primary',
      BADGE_TONE_CLASS_NAME[tone],
      className,
    )}
  >
    {children}
  </span>
);
