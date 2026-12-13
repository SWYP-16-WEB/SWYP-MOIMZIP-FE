import type { ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

interface ReminderSectionProps {
  title: string;
  className?: string;
  children: ReactNode;
}

export const ReminderSection = ({ title, className, children }: ReminderSectionProps) => (
  <section
    className={cn(
      'rounded-[1rem] bg-brand-primary/10 px-[1.7rem] pt-[1.8rem] pb-[1.9rem]',
      className,
    )}
  >
    <h2 className='title-sb-20'>{title}</h2>
    {children}
  </section>
);
