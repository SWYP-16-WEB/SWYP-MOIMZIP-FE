import Link, { type LinkProps } from 'next/link';
import type { ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

import { BUTTON_FOCUS_CLASS_NAME } from '../button/buttonStyles';
import { ListCardBadge, type ListCardTone } from './ListCardBadge';

interface ListCardProps {
  title: string;
  description: string;
  badge: string;
  tone?: ListCardTone;
  leading?: ReactNode;
  href?: LinkProps['href'];
  className?: string;
}

const CARD_TONE_CLASS_NAME: Record<ListCardTone, string> = {
  lime: 'bg-brand-lime/15',
  secondary: 'bg-brand-primary/15',
};

export const ListCard = ({
  title,
  description,
  badge,
  tone = 'lime',
  leading,
  href,
  className,
}: ListCardProps) => {
  const hasLeading = Boolean(leading);
  const cardClassName = cn(
    'flex h-[8.2rem] w-full rounded-[1rem] pr-[1.4rem]',
    hasLeading ? 'pl-[1.4rem]' : 'pl-[1.7rem]',
    CARD_TONE_CLASS_NAME[tone],
    className,
  );

  const content = (
    <>
      {hasLeading ? (
        <div className='mr-[1.6rem] flex size-[6rem] shrink-0 items-center justify-center self-center overflow-hidden rounded-full bg-bg-primary'>
          {leading}
        </div>
      ) : null}
      <div
        className={cn(
          'flex min-w-0 flex-1 flex-col justify-between pt-[1.5rem]',
          hasLeading ? 'pb-[1.6rem]' : 'pb-[1.3rem]',
        )}
      >
        <div className='flex items-center gap-[1rem]'>
          <p
            className={cn(
              'min-w-0 flex-1 truncate text-text-white',
              hasLeading ? 'body-md-14' : 'body-sb-16',
            )}
          >
            {title}
          </p>
          <ListCardBadge tone={tone}>{badge}</ListCardBadge>
        </div>
        <p
          className={cn(
            'truncate text-text-white/70',
            hasLeading ? 'caption-rg-10' : 'caption-rg-12',
          )}
        >
          {description}
        </p>
      </div>
    </>
  );

  return href ? (
    <Link href={href} className={cn(BUTTON_FOCUS_CLASS_NAME, cardClassName)}>
      {content}
    </Link>
  ) : (
    <div className={cardClassName}>{content}</div>
  );
};
