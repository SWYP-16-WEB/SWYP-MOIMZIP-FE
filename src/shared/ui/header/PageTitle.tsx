import type { ComponentPropsWithRef } from 'react';

import { cn } from '@/shared/utils/cn';

// Header 바로 아래의 화면 제목
// 한 줄일 때 5rem 높이 가운데에 두고, 길거나 문자열에 줄바꿈(\n)이 있으면 아래로 늘어납니다.
type PageTitleProps = ComponentPropsWithRef<'h1'>;

export const PageTitle = ({ className, ...props }: PageTitleProps) => (
  <h1
    {...props}
    className={cn(
      'flex min-h-[5rem] items-center justify-center text-center head-b-28 break-keep whitespace-pre-line',
      className,
    )}
  />
);
