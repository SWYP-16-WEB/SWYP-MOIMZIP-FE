import type { ComponentPropsWithRef } from 'react';

import { cn } from '@/shared/utils/cn';

import { FixedFooter } from './FixedFooter';

interface FooterProps extends ComponentPropsWithRef<'div'> {
  fixed?: boolean;
}

/*
 * 화면 하단 영역 (CTA 버튼·탭바 아래 2rem을 비움)
 * - 틀만 담당합니다. 안에는 FooterButton(버튼 1개)·FooterButtonGroup(버튼 2개)·FooterNav(탭 내비게이션)를 넣습니다.
 * - 세로 flex 부모 안에서 맨 아래로 내려가고(mt-auto), 아래 여백 2rem을 둡니다. (공통 레이아웃에는 하단 여백이 없음)
 * - 버튼 위에 안내 칩처럼 다른 요소를 함께 넣으면 위에서부터 1.7rem 간격으로 가운데에 쌓입니다. (버튼 부품은 전체 너비를 스스로 채움)
 * - `<footer>`로 그리면 화면에 따라 사이트 전체 푸터(contentinfo)로 읽혀 `div`로 그립니다.
 */
export const Footer = ({ fixed = false, className, ...props }: FooterProps) =>
  fixed ? (
    <FixedFooter {...props} className={className} />
  ) : (
    <div
      {...props}
      className={cn(
        'mt-auto flex shrink-0 flex-col items-center gap-[1.7rem] pb-[2rem]',
        className,
      )}
    />
  );
