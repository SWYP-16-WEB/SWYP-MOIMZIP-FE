import type { ReactNode } from 'react';

import { Envelope } from '@/shared/ui';
import { cn } from '@/shared/utils/cn';

interface EnvelopeLayoutProps {
  header?: ReactNode;
  title: ReactNode;
  icon?: ReactNode;
  footer?: ReactNode;
  children: ReactNode;
  paperClassName?: string;
  className?: string;
}

/*
 * 큰 봉투가 화면을 차지하는 화면의 공통 레이아웃 (Figma 3-2·3-4·1-3)
 * - 화면 높이(공통 레이아웃의 상하 여백 9rem 제외)를 꽉 채우고, 봉투는 화면 아래에 붙인다.
 * - 화면 높이가 부족하면 내지 높이가 줄어들고, 내지 안 내용은 스크롤한다.
 * - 내지가 최소 높이까지 줄어도 부족하면 화면 전체가 스크롤된다. (봉투 앞면이 내지 끝 내용을 가리지 않도록)
 * - footer(하단 버튼·칩)는 봉투 앞면 위에 겹쳐 화면 아래에 배치한다.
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
  <div className={cn('relative flex min-h-[calc(100dvh-9rem)] flex-col', className)}>
    {header}
    <h1 className='mt-[2.1rem] shrink-0 text-center head-b-28'>{title}</h1>
    <Envelope
      icon={icon}
      scrollable
      paperClassName={paperClassName}
      className='mt-[1.2rem] mb-[3.4rem] flex-1 basis-0'
    >
      {children}
    </Envelope>
    {footer ? (
      <div className='absolute inset-x-0 bottom-0 z-40 flex flex-col items-center gap-[1.7rem]'>
        {footer}
      </div>
    ) : null}
  </div>
);
