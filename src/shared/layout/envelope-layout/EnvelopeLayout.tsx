import type { ReactNode } from 'react';

import { Envelope, PageTitle } from '@/shared/ui';
import { cn } from '@/shared/utils/cn';

interface EnvelopeLayoutProps {
  // 뒤로가기 등이 들어간 Header를 넘깁니다.
  header?: ReactNode;
  // Header 아래 화면 제목 (Figma Input_Line/Header_1). 문자열의 줄바꿈(\n)을 그대로 보여 줍니다.
  title?: ReactNode;
  icon?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  paperClassName?: string;
  className?: string;
}

/*
 * 큰 봉투가 화면을 차지하는 화면의 공통 레이아웃 (Figma 3-2·3-4·1-3)
 * - Header → 제목 → 봉투 순서이며, 봉투 아이콘은 제목 아래 1.3rem에서 시작합니다.
 * - 공통 레이아웃의 남는 높이를 꽉 채우고(flex-1), 봉투는 Figma처럼 화면 바닥까지 내린다.
 * - 화면이 시안보다 길면 내지가 위로 늘어나고, 짧으면 내지 높이가 줄어들어 내지 안 내용은 스크롤한다.
 * - 내지가 최소 높이까지 줄어도 부족하면 화면 전체가 스크롤된다. (봉투 앞면이 내지 끝 내용을 가리지 않도록)
 * - footer(하단 버튼·칩)는 봉투 앞면 위에 겹쳐 화면 바닥에서 3.5rem 위에 둔다. (공통 레이아웃에 하단 여백이 없음)
 */
export const EnvelopeLayout = ({
  header,
  title,
  icon,
  footer,
  children,
  paperClassName,
  className,
}: EnvelopeLayoutProps) => (
  <div className={cn('relative flex flex-1 flex-col', className)}>
    {header}
    {title ? <PageTitle>{title}</PageTitle> : null}
    <Envelope
      icon={icon}
      scrollable
      paperClassName={paperClassName}
      className='mt-[1.3rem] flex-1 basis-0'
    >
      {children}
    </Envelope>
    {footer ? (
      <div className='absolute inset-x-0 bottom-0 z-40 flex flex-col items-center gap-[1.7rem] pb-[3.5rem]'>
        {footer}
      </div>
    ) : null}
  </div>
);
