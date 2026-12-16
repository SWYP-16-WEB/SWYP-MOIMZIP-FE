import type { ComponentPropsWithRef } from 'react';

import { cn } from '@/shared/utils/cn';

import { FixedFooter } from './FixedFooter';

interface FooterProps extends ComponentPropsWithRef<'div'> {
  fixed?: boolean;
}

/*
 * 화면 하단 영역 (CTA 버튼·탭바 아래 2rem을 비움)
 * - 틀만 담당합니다. 안에는 FooterButton(버튼 1개)·FooterButtonGroup(버튼 2개)·FooterNav(탭 내비게이션)를 넣습니다.
 * - 세로 flex 부모 안에서 맨 아래로 내려가고(mt-auto), 아래 여백 2rem(안전 영역이 더 크면 안전 영역)을 둡니다. (공통 레이아웃에는 하단 여백이 없음)
 * - 내용이 길어 화면이 스크롤되면 하단에 붙어 있습니다(sticky). 내용이 짧으면 맨 아래 제자리에 있습니다.
 *   본문 위에 겹쳐도 버튼이 보이도록 봉투 앞면(z-20)·아이콘(z-30)보다 위(z-40)에 그립니다. 고정하지 않을 하단 영역은 className='static'을 넘깁니다.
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
        'sticky bottom-0 z-40 mt-auto flex shrink-0 flex-col items-center gap-[1.7rem] pb-[max(2rem,env(safe-area-inset-bottom))]',
        className,
      )}
    />
  );
