import type { ComponentPropsWithRef, ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

import { PageTitle } from '../header';

interface ResultScreenProps extends Omit<ComponentPropsWithRef<'section'>, 'title' | 'children'> {
  // 로고가 권한별 홈으로 이동하도록 화면에서 `<Header center={<HomeLogo />} />`를 넘깁니다. (HomeLogo는 features/auth)
  header: ReactNode;
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  action?: ReactNode;
}

export const ResultScreen = ({
  header,
  icon,
  title,
  description,
  action,
  className,
  ...props
}: ResultScreenProps) => (
  <section {...props} className={cn('flex flex-1 flex-col', className)}>
    {header}
    <div className='flex flex-1 flex-col items-center justify-center py-[2.4rem] text-center'>
      {icon ? (
        <span
          aria-hidden='true'
          className='mb-[2.4rem] inline-flex size-[10.2rem] shrink-0 items-center justify-center [&>svg]:size-full'
        >
          {icon}
        </span>
      ) : null}
      <PageTitle className='self-stretch'>{title}</PageTitle>
      {description ? (
        <p className='mt-[0.4rem] caption-rg-12 break-keep whitespace-pre-line text-text-white'>
          {description}
        </p>
      ) : null}
    </div>
    {action ? <div className='flex shrink-0 flex-col pb-[3.5rem]'>{action}</div> : null}
  </section>
);
