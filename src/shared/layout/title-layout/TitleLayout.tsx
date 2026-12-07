import type { ComponentPropsWithRef, ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

interface TitleLayoutProps extends Omit<ComponentPropsWithRef<'main'>, 'title'> {
  header?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
}

export const TitleLayout = ({
  header,
  title,
  description,
  children,
  className,
  ...props
}: TitleLayoutProps) => (
  <main {...props} className={cn('flex flex-1 flex-col', className)}>
    {header}
    <h1 className='mt-[1.2rem] title-b-24 break-keep'>{title}</h1>
    {description ? (
      <p className='mt-[1rem] caption-rg-12 font-bold break-keep'>{description}</p>
    ) : null}
    <div className='flex flex-1 flex-col'>{children}</div>
  </main>
);
