import type { ComponentPropsWithRef, ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

// title은 제목 slot으로 쓰므로 HTML title 속성은 받지 않습니다.
interface PageIntroProps extends Omit<ComponentPropsWithRef<'div'>, 'title' | 'children'> {
  title: ReactNode;
  // 제목 아래 한 줄 설명. 없으면 제목만 그립니다. (4-2)
  description?: ReactNode;
}

/*
 * 홈·목록 화면에서 Header 아래 제목과 설명으로 화면을 소개하는 블록
 * - 작업 화면의 가운데 제목은 PageTitle을 씁니다.
 */
export const PageIntro = ({ title, description, className, ...props }: PageIntroProps) => (
  <div {...props} className={cn('mt-[2rem]', className)}>
    <h1 className='flex min-h-[5rem] items-center title-b-24 break-keep'>{title}</h1>
    {description ? (
      <p className='mt-[0.5rem] caption-rg-12 font-bold break-keep'>{description}</p>
    ) : null}
  </div>
);
