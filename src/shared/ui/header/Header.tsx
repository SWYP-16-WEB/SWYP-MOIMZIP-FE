import type { ComponentPropsWithRef, ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

// 화면 제목은 Header 밖의 PageTitle로 두므로 title 속성은 받지 않습니다. (HTML title은 툴팁만 띄움)
interface HeaderProps extends Omit<ComponentPropsWithRef<'header'>, 'children' | 'title'> {
  // 각 칸에는 HeaderBackButton·HeaderLogo·HeaderMyPageButton 같은 헤더 부품을 넣습니다.
  left?: ReactNode;
  center?: ReactNode;
  right?: ReactNode;
}

/*
 * 화면 상단 헤더 (Figma Header_Logo)
 * - 배치만 담당합니다. 어떤 버튼을 넣고 어디로 이동할지는 사용하는 화면에서 정합니다.
 * - 화면 맨 위에서 시작하는 5rem 높이 한 줄이며, 스크롤해도 위에 고정됩니다.
 * - 앱 열 전체 너비를 쓰고(공통 레이아웃 좌우 여백 상쇄), 3등분한 칸의 왼쪽·가운데·오른쪽에 둡니다.
 */
export const Header = ({ left, center, right, className, ...props }: HeaderProps) => (
  <header
    {...props}
    className={cn(
      'sticky top-0 z-40 -mx-[2rem] grid h-[5rem] shrink-0 grid-cols-3 items-center px-[2rem] backdrop-blur-[1rem]',
      className,
    )}
  >
    <div className='flex justify-self-start'>{left}</div>
    <div className='flex justify-self-center'>{center}</div>
    <div className='flex justify-self-end'>{right}</div>
  </header>
);
