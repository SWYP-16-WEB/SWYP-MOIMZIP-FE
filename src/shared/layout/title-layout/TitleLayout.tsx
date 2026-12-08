import type { ComponentPropsWithRef, ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

interface TitleLayoutProps extends Omit<ComponentPropsWithRef<'main'>, 'title'> {
  header?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  children: ReactNode;
  // 화면 맨 아래 하단 버튼 영역 (Figma 하단 87px 영역, 버튼 아래 3.5rem)
  action?: ReactNode;
}

export const TitleLayout = ({
  header,
  title,
  description,
  children,
  action,
  className,
  ...props
}: TitleLayoutProps) => (
  // Header는 main 밖에 둬서 스크린리더가 본문이 아닌 배너로 읽게 합니다.
  // 제목(Figma Header_2)은 Header 아래 2rem에 5rem 높이 줄로 두고, 설명은 그 아래 0.5rem에 둡니다. (Figma y 70·125)
  <>
    {header}
    <main {...props} className={cn('flex flex-1 flex-col', className)}>
      <h1 className='mt-[2rem] flex min-h-[5rem] items-center title-b-24 break-keep'>{title}</h1>
      {description ? (
        <p className='mt-[0.5rem] caption-rg-12 font-bold break-keep'>{description}</p>
      ) : null}
      <div className='flex flex-1 flex-col'>{children}</div>
      {action ? <div className='flex shrink-0 flex-col pb-[3.5rem]'>{action}</div> : null}
    </main>
  </>
);
