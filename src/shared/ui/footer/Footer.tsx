'use client';

import type { ComponentPropsWithRef } from 'react';

import { CalendarIcon, HomeIcon } from '@/shared/assets';
import { cn } from '@/shared/utils/cn';

import { ButtonBase } from '../button';

type FooterItem = 'home' | 'archive';

const FOOTER_ITEMS = [
  { id: 'home', label: '홈' },
  { id: 'archive', label: '이벤트 보관함' },
] as const;

interface FooterIconProps {
  item: FooterItem;
  activeItem: FooterItem;
}

const FooterIcon = ({ item, activeItem }: FooterIconProps) =>
  item === 'home' ? (
    <HomeIcon
      aria-hidden='true'
      focusable='false'
      className={cn(
        'size-[2.2rem] shrink-0 slide-transition',
        activeItem === 'home'
          ? 'translate-x-[0.15rem]'
          : 'translate-x-[-0.095rem] translate-y-[-0.0091rem]',
      )}
    />
  ) : (
    <CalendarIcon
      aria-hidden='true'
      focusable='false'
      className='m-[-0.22rem] size-[2.64rem] shrink-0 translate-x-[0.0531rem] translate-y-[0.0031rem]'
    />
  );

interface FooterIconsProps {
  activeItem: FooterItem;
  className?: string;
}

const FooterIcons = ({ activeItem, className }: FooterIconsProps) => (
  <span
    aria-hidden='true'
    className={cn(
      'pointer-events-none absolute inset-y-0 left-0 grid w-[200%] grid-cols-2 slide-transition',
      className,
    )}
  >
    {FOOTER_ITEMS.map(({ id }) => (
      <span key={id} className='flex items-center justify-center footer-item'>
        <FooterIcon item={id} activeItem={activeItem} />
      </span>
    ))}
  </span>
);

interface FooterProps extends Omit<ComponentPropsWithRef<'nav'>, 'children'> {
  activeItem: FooterItem;
  onNavigate: (item: FooterItem) => void;
}

export const Footer = ({
  activeItem,
  onNavigate,
  className,
  'aria-label': ariaLabel = '하단 메뉴',
  ...props
}: FooterProps) => (
  <nav
    {...props}
    aria-label={ariaLabel}
    className={cn(
      'relative isolate inline-grid shrink-0 overflow-hidden rounded-[2.2rem] bg-text-white/15 px-[0.5rem] py-[0.5rem] glass backdrop-blur-[0.4rem]',
      className,
    )}
  >
    <div className='relative grid grid-cols-2'>
      {FOOTER_ITEMS.map(({ id, label }) => (
        <ButtonBase
          key={id}
          aria-label={label}
          aria-current={activeItem === id ? 'page' : undefined}
          onClick={() => onNavigate(id)}
          className='rounded-[1.8rem] footer-item text-text-white after:pointer-events-none after:absolute after:inset-[0.3rem] after:z-20 after:rounded-[1.5rem] focus-visible:outline-none focus-visible:after:outline-[0.2rem] focus-visible:after:outline-brand-secondary'
        >
          <FooterIcon item={id} activeItem={activeItem} />
        </ButtonBase>
      ))}
      <span
        aria-hidden='true'
        className={cn(
          'pointer-events-none absolute inset-y-0 left-0 z-10 w-1/2 overflow-hidden rounded-[1.8rem] bg-text-white slide-transition',
          activeItem === 'archive' ? 'translate-x-full' : 'translate-x-[0.1rem]',
        )}
      >
        {/* 아이콘 위치를 유지하고, 선택 배경이 덮는 영역만 색을 바꾼다. */}
        <FooterIcons
          activeItem={activeItem}
          className={cn(
            'text-bg-primary',
            activeItem === 'archive' ? '-translate-x-1/2' : 'translate-x-[-0.1rem]',
          )}
        />
      </span>
    </div>
  </nav>
);
