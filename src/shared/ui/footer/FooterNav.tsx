'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ComponentPropsWithRef, ReactNode } from 'react';

import { cn } from '@/shared/utils/cn';

interface FooterNavItem {
  href: string;
  label: string;
  icon: ReactNode;
}

interface FooterNavProps extends Omit<ComponentPropsWithRef<'nav'>, 'children'> {
  items: readonly FooterNavItem[];
}

// 하단 탭 내비게이션 (Figma Segmented Control). 하단 영역 `Footer` 안에 넣어 화면 아래 가운데에 둡니다.
export const FooterNav = ({
  items,
  className,
  'aria-label': ariaLabel = '하단 메뉴',
  ...props
}: FooterNavProps) => {
  const pathname = usePathname();
  const activeIndex = items.findIndex(({ href }) => href === pathname);
  const gridStyle = { gridTemplateColumns: `repeat(${items.length}, minmax(0, 1fr))` };

  if (items.length === 0) return null;

  return (
    <nav
      {...props}
      aria-label={ariaLabel}
      className={cn(
        'relative isolate inline-grid shrink-0 self-center overflow-hidden rounded-[2.2rem] bg-text-white/15 px-[0.5rem] py-[0.5rem] glass backdrop-blur-[0.4rem]',
        className,
      )}
    >
      <div className='relative grid' style={gridStyle}>
        {items.map(({ href, label, icon }, index) => (
          <Link
            key={href}
            href={href}
            aria-label={label}
            aria-current={activeIndex === index ? 'page' : undefined}
            className='relative inline-flex shrink-0 items-center justify-center rounded-[1.8rem] footer-item text-text-white after:pointer-events-none after:absolute after:inset-[0.3rem] after:z-20 after:rounded-[1.5rem] focus-visible:outline-none focus-visible:after:outline-[0.2rem] focus-visible:after:outline-brand-secondary'
          >
            <span
              aria-hidden='true'
              className='inline-flex size-[2.2rem] shrink-0 items-center justify-center [&>svg]:size-full'
            >
              {icon}
            </span>
          </Link>
        ))}
        {activeIndex !== -1 ? (
          <span
            aria-hidden='true'
            className='pointer-events-none absolute inset-y-0 left-0 z-10 overflow-hidden rounded-[1.8rem] bg-text-white slide-transition'
            style={{
              width: `${100 / items.length}%`,
              transform: `translateX(${activeIndex * 100}%)`,
            }}
          >
            {/* 아이콘 위치를 유지하고, 선택 배경이 덮는 영역만 색을 바꾼다. */}
            <span
              className='absolute inset-y-0 left-0 grid text-bg-primary slide-transition'
              style={{
                ...gridStyle,
                width: `${items.length * 100}%`,
                transform: `translateX(${(-activeIndex * 100) / items.length}%)`,
              }}
            >
              {items.map(({ href, icon }) => (
                <span key={href} className='flex items-center justify-center footer-item'>
                  <span className='inline-flex size-[2.2rem] shrink-0 items-center justify-center [&>svg]:size-full'>
                    {icon}
                  </span>
                </span>
              ))}
            </span>
          </span>
        ) : null}
      </div>
    </nav>
  );
};
