'use client';

import type { ComponentPropsWithRef } from 'react';
import { useImperativeHandle, useLayoutEffect, useRef, useState } from 'react';

import { cn } from '@/shared/utils/cn';

type FixedFooterProps = ComponentPropsWithRef<'div'>;

export const FixedFooter = ({ ref, className, ...props }: FixedFooterProps) => {
  const footerRef = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number | null>(null);
  useImperativeHandle(ref, () => footerRef.current!, []);

  useLayoutEffect(() => {
    const footer = footerRef.current;
    if (!footer) return;

    // 안내 문구·줄바꿈·안전 영역이 달라져도 고정 영역만큼 본문 공간을 확보합니다.
    const observer = new ResizeObserver(() => setHeight(footer.getBoundingClientRect().height));
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div
        aria-hidden='true'
        className='mt-auto shrink-0'
        style={{ height: height ?? 'calc(5.2rem + max(3.5rem, env(safe-area-inset-bottom)))' }}
      />
      <div
        {...props}
        ref={footerRef}
        className={cn(
          'fixed-center bottom-0 z-40 flex flex-col items-center gap-[1.7rem] px-[2rem] pb-[max(3.5rem,env(safe-area-inset-bottom))]',
          className,
        )}
      />
    </>
  );
};
