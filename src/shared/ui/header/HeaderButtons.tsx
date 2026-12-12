import Link from 'next/link';
import type { ComponentProps, MouseEventHandler } from 'react';

import { BackIcon, LogoIcon, UserIcon } from '@/shared/assets';

import { ButtonBase, IconButton } from '../button';
import { BUTTON_FOCUS_CLASS_NAME } from '../button/buttonStyles';

// 헤더에 넣는 부품입니다. 모양과 접근 가능한 이름은 고정하고, 누를 때의 동작만 화면에서 넘깁니다.
type HeaderBackButtonProps = Omit<
  ComponentProps<typeof IconButton>,
  'aria-label' | 'icon' | 'variant'
>;

export const HeaderBackButton = (props: HeaderBackButtonProps) => (
  <IconButton
    {...props}
    variant='plain'
    aria-label='뒤로가기'
    icon={<BackIcon focusable='false' />}
  />
);

type HeaderMyPageButtonProps = Omit<
  ComponentProps<typeof IconButton>,
  'aria-label' | 'icon' | 'variant'
>;

export const HeaderMyPageButton = (props: HeaderMyPageButtonProps) => (
  <IconButton
    {...props}
    variant='plain'
    aria-label='마이페이지'
    icon={<UserIcon focusable='false' />}
  />
);

interface HeaderLogoProps {
  // 전달하면 그 주소로 가는 링크가 됩니다. (새 탭 열기·주소 복사 가능) 화면에서는 권한별 홈으로 보내는 `features/auth`의 `HomeLogo`를 씁니다.
  // 전달하지 않으면 누를 수 없는 로고 그림입니다.
  href?: string;
  // 프로필 수정 중처럼 이동을 막아야 할 때. 누를 수 없는 버튼으로 그려 스크린리더가 비활성 상태를 알 수 있게 합니다.
  disabled?: boolean;
  // 링크를 누를 때의 추가 동작. 이미 홈에 있을 때 맨 위로 올리는 처리 등에 씁니다.
  onClick?: MouseEventHandler<HTMLAnchorElement>;
}

export const HeaderLogo = ({ href, disabled = false, onClick }: HeaderLogoProps) => {
  const logo = (
    <LogoIcon
      role='img'
      aria-label='모임집'
      focusable='false'
      className='block h-[2rem] w-[6rem] text-brand-primary'
    />
  );

  if (disabled) {
    return (
      <ButtonBase aria-label='홈으로 이동' disabled className='disabled:opacity-100'>
        <span aria-hidden='true'>{logo}</span>
      </ButtonBase>
    );
  }

  if (!href) return logo;

  return (
    <Link
      href={href}
      aria-label='홈으로 이동'
      onClick={onClick}
      className={BUTTON_FOCUS_CLASS_NAME}
    >
      <span aria-hidden='true'>{logo}</span>
    </Link>
  );
};
