import type { ComponentPropsWithRef, ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

import { PageTitle } from '../header';

// title은 제목 slot으로 쓰므로 HTML title 속성은 받지 않습니다.
interface ResultMessageProps extends Omit<ComponentPropsWithRef<'div'>, 'title' | 'children'> {
  // 제목 위 이미지 아이콘 (Figma 2-2 icon_완료). 없으면 제목부터 보여 줍니다. (2-1-1)
  icon?: ReactNode;
  title: ReactNode;
  // 문자열의 줄바꿈(\n)을 그대로 보여 줍니다.
  description?: ReactNode;
}

/*
 * 안내 화면의 가운데 묶음: 아이콘 + 제목 + 설명 (Figma 2-1-1 오류·만료, 2-2 응답 완료, 404)
 * - 남는 높이를 채우고 그 가운데에 둡니다. Header·main·Footer는 화면(views)이 직접 둡니다.
 * - 아이콘은 10.2rem, 제목(PageTitle)과 2.4rem, 설명은 제목 아래 0.4rem
 */
export const ResultMessage = ({
  icon,
  title,
  description,
  className,
  ...props
}: ResultMessageProps) => (
  <div
    {...props}
    className={cn(
      'flex flex-1 flex-col items-center justify-center py-[2.4rem] text-center',
      className,
    )}
  >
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
);
