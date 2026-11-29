import type { ComponentPropsWithRef, MouseEventHandler } from 'react';

import { BackIcon, LogoIcon, UserIcon } from '@/shared/assets';
import { cn } from '@/shared/utils/cn';

import { ButtonBase, IconButton } from '../button';

type HeaderElementProps = Omit<ComponentPropsWithRef<'header'>, 'children'>;

interface LogoHeaderProps extends HeaderElementProps {
  // 로그인 여부와 목적지는 상위 화면에서 판단해 연결합니다.
  onLogoClick?: MouseEventHandler<HTMLButtonElement>;
  logoDisabled?: boolean;
}

interface BackLogoHeaderProps extends LogoHeaderProps {
  variant: 'back-logo';
  onBack: MouseEventHandler<HTMLButtonElement>;
  onMyPage?: never;
}

interface BackHeaderProps extends HeaderElementProps {
  variant: 'back';
  onBack: MouseEventHandler<HTMLButtonElement>;
  onMyPage?: never;
  onLogoClick?: never;
  logoDisabled?: never;
}

interface UserHeaderProps extends LogoHeaderProps {
  variant: 'logo-user';
  onMyPage?: MouseEventHandler<HTMLButtonElement>;
  onBack?: never;
}

type HeaderProps = BackLogoHeaderProps | BackHeaderProps | UserHeaderProps;

export const Header = ({
  variant,
  onBack,
  onMyPage,
  onLogoClick,
  logoDisabled = false,
  className,
  ...props
}: HeaderProps) => {
  const logo = (
    <LogoIcon
      role='img'
      aria-label='모임집'
      focusable='false'
      className='block h-[2rem] w-[6rem] text-brand-primary'
    />
  );

  return (
    <header
      {...props}
      className={cn(
        'grid h-[2.4rem] w-full grid-cols-[2.4rem_minmax(0,1fr)_2.4rem] items-center',
        className,
      )}
    >
      {variant === 'logo-user' ? (
        <span aria-hidden='true' />
      ) : (
        <IconButton
          variant='plain'
          aria-label='뒤로가기'
          onClick={onBack}
          icon={<BackIcon focusable='false' />}
        />
      )}
      {variant === 'back' ? (
        <span aria-hidden='true' />
      ) : onLogoClick || logoDisabled ? (
        <ButtonBase
          aria-label='홈으로 이동'
          onClick={onLogoClick}
          disabled={logoDisabled}
          className='justify-self-center disabled:opacity-100'
        >
          <span aria-hidden='true'>{logo}</span>
        </ButtonBase>
      ) : (
        <span className='justify-self-center'>{logo}</span>
      )}
      {variant === 'logo-user' ? (
        <IconButton
          variant='plain'
          aria-label='마이페이지'
          onClick={onMyPage}
          icon={<UserIcon focusable='false' />}
        />
      ) : (
        <span aria-hidden='true' />
      )}
    </header>
  );
};
