'use client';

import Image from 'next/image';
import type { ComponentPropsWithRef, CSSProperties, FocusEvent, ReactNode } from 'react';

import envelopeBack from '@/shared/assets/envelop-back.svg';
import envelopeFront from '@/shared/assets/envelop-front.svg';
import { cn } from '@/shared/utils/cn';

type EnvelopeSize = 'large' | 'small';

/*
 * 크기별 배치 값 (large는 Figma 1-3·3-4, small은 4-1·6-1 기준)
 * 모든 폰에서 시안과 같은 비율로 보이도록, 시안 화면 폭(390px)에 대한 비율(cqw)로 적는다.
 * 예) 내지 너비 304px → 304 / 390 = 77.949cqw
 * 봉투는 내지 하단을 기준으로 배치해, 화면 높이가 부족해 내지가 줄어들어도 내지와 봉투의 관계가 유지된다.
 * - envelope: 봉투 뒷면 너비, 무대(stage) 하단 기준 봉투 위치, 기울기
 * - paper: 봉투에 꽂힌 내지 크기·둥글기·그림자 (large는 화면 높이가 부족하면 최소 높이까지 줄어든다)
 * - icon: 상단 아이콘 크기와 내지와 겹치는 높이
 *   large는 740px 시안 기준으로 아이콘을 약 110px로 두어 내지가 쓸 공간을 늘린다. (growable은 시안 크기 150px 유지)
 * - stage: 내지 하단부터 봉투 하단까지의 여백 (small은 기울어진 봉투의 가장 아래 지점까지)
 * - shrinkableStage: 높이가 정해진 부모 안에서 스크롤할 때 무대가 차지하는 범위 (내지 높이 + 하단 여백)
 *   최소 높이를 내지 최소 높이(60cqw) + 하단 여백으로 두어, 화면이 짧아도 내지 하단 여백이 줄지 않는다.
 *   무대는 내용 크기와 상관없이 남는 높이만 차지하도록(contain-size) 해, 부모가 최소 높이를 계산할 수 있게 한다.
 * - scrollablePaper: 스크롤할 때 내지가 무대 높이를 채우는 방식
 *   데스크톱처럼 화면이 시안보다 길면 내지가 위로 늘어나, 아이콘이 제목 아래에 붙고 봉투는 화면 아래에 남는다.
 * - coveredSpace: 내지 하단부터 봉투 앞면 상단까지의 높이. 스크롤할 때 마지막 내용이 앞면 위로 올라오도록 내지 끝에 둔다.
 * - coveredScrollPadding: coveredSpace와 같은 높이를 스크롤 여백(scroll-padding)으로 둔다.
 *   입력칸에 포커스하거나 scrollIntoView로 옮길 때 봉투 앞면 뒤가 아니라 앞면 위로 올라오게 한다.
 *   (카카오톡 인앱 브라우저처럼 상·하단 바 때문에 화면이 짧으면 내지가 줄어 아래 입력칸이 앞면에 가려진다)
 * - growable: 내지를 줄이지 않고 시안 비율 그대로 두는 방식 (large는 Figma 3-2 기준)
 *   내지는 시안 높이를 최소 높이로 두고 내용이 길어지면 아래로 늘어나며, 화면이 짧으면 페이지 전체가 세로로 스크롤된다.
 *   화면 높이와 상관없이 아이콘을 줄이지 않는다. 3-2 시안은 내지 하단부터 봉투 하단까지가 114px로 1-3·3-4(70.3px)보다 길다.
 */
const ENVELOPE_SIZE_STYLES: Record<
  EnvelopeSize,
  {
    envelope: string;
    paper: string;
    icon: string;
    stage: string;
    shrinkableStage: string;
    scrollablePaper: string;
    coveredSpace: string;
    coveredScrollPadding: string;
    growable: { icon: string; stage: string; paper: string };
  }
> = {
  large: {
    envelope: 'bottom-0 w-full',
    paper:
      'h-[112.821cqw] min-h-[60cqw] w-[77.949cqw] rounded-[5.128cqw] shadow-[1.282cqw_1.282cqw_1.282cqw_color-mix(in_srgb,var(--color-bg-primary)_20%,transparent)]',
    icon: '-mb-[7.28cqw] size-[28cqw]',
    stage: 'pb-[18.026cqw]',
    shrinkableStage: 'min-h-[78.026cqw] flex-1 basis-0 contain-size',
    scrollablePaper: 'grow',
    coveredSpace: 'h-[38.172cqw]',
    coveredScrollPadding: 'scroll-pb-[38.172cqw]',
    growable: {
      icon: '-mb-[10cqw] size-[38.462cqw]',
      stage: 'pb-[29.231cqw]',
      paper: 'h-auto min-h-[112.821cqw]',
    },
  },
  small: {
    envelope: 'bottom-[3.934cqw] w-[68.359cqw] -rotate-[7.21deg]',
    paper: 'h-[62.564cqw] w-[52.308cqw] shrink-0 rounded-[2.564cqw]',
    icon: '-mb-[5.462cqw] size-[28.205cqw]',
    stage: 'pb-[20.641cqw]',
    // small 내지는 줄어들지 않으므로 무대도 줄어들지 않는다.
    shrinkableStage: 'shrink-0',
    scrollablePaper: '',
    coveredSpace: 'h-[21.709cqw]',
    coveredScrollPadding: 'scroll-pb-[21.709cqw]',
    growable: {
      icon: '-mb-[5.462cqw] size-[28.205cqw]',
      stage: 'pb-[20.641cqw]',
      paper: 'h-auto min-h-[62.564cqw]',
    },
  },
};

// 봉투 뒷면·앞면이 같은 영역을 기준으로 함께 기울어지도록 공통 위치를 사용한다.
const ENVELOPE_LAYER_CLASS_NAME =
  'pointer-events-none absolute left-1/2 aspect-[390/350] -translate-x-1/2';

/*
 * 앞면 SVG는 그림자 여백(좌우 8px)을 포함하므로 뒷면보다 넓게 배치한다.
 * img 기본 max-width(100%)에 막혀 줄어들지 않도록 max-w-none을 함께 준다.
 */
const ENVELOPE_FRONT_CLASS_NAME =
  'absolute top-[37.38%] left-[-2.05%] aspect-[406/227] h-auto w-[104.1%] max-w-none';

/*
 * 봉투 앞면에 가려진 내지가 흐리게 보이도록 앞면 모양대로 backdrop blur를 씌운다.
 * - 앞면 SVG에는 어두운 그림자 영역이 있어, alpha 대신 밝기(luminance)로 마스크해 밝은 앞면 모양에만 흐림을 적용한다.
 * - 앞면 채우기가 반투명(40%)이라 한 겹이면 흐림이 약하므로 같은 마스크를 겹쳐 진하게 만든다.
 */
const FRONT_BLUR_MASK_LAYER_COUNT = 5;
const FRONT_BLUR_MASK_STYLE: CSSProperties = {
  maskImage: Array.from(
    { length: FRONT_BLUR_MASK_LAYER_COUNT },
    () => `url(${envelopeFront.src})`,
  ).join(', '),
  maskMode: 'luminance',
  maskSize: '100% 100%',
  maskRepeat: 'no-repeat',
  maskComposite: 'add',
};

/*
 * 브라우저는 포커스한 입력칸이 스크롤 영역 안에 보이기만 하면 스크롤하지 않아, 봉투 앞면 뒤에 있는 입력칸은 그대로 가려진다.
 * scroll-padding을 반영하는 scrollIntoView로 앞면 위까지 올린다. (이미 앞면 위에 있으면 움직이지 않는다)
 */
const revealFocusedField = (event: FocusEvent<HTMLDivElement>) => {
  if (event.target === event.currentTarget) return;
  event.target.scrollIntoView({ block: 'nearest' });
};

interface EnvelopeProps extends ComponentPropsWithRef<'div'> {
  size?: EnvelopeSize;
  icon?: ReactNode;
  // 내지 안 내용이 길 때 내지 안에서 스크롤한다. (봉투 앞면 위를 드래그해도 스크롤된다)
  scrollable?: boolean;
  // 내지를 시안 높이 이상으로 유지하고 내용만큼 늘린다. 화면이 짧으면 페이지 전체가 스크롤된다. (scrollable과 함께 쓰지 않는다)
  growable?: boolean;
  paperClassName?: string;
  // 아이콘 크기·겹침을 화면별로 바꿀 때 쓴다.
  iconClassName?: string;
  // 내지 하단부터 봉투 하단까지의 여백을 화면별 시안에 맞출 때 쓴다.
  stageClassName?: string;
  // scrollable에서 내지 끝에 두는 빈 공간(앞면에 가려지는 높이)을 stageClassName에 맞춰 바꿀 때 쓴다.
  coveredSpaceClassName?: string;
}

export const Envelope = ({
  size = 'large',
  icon,
  scrollable = false,
  growable = false,
  paperClassName,
  iconClassName,
  stageClassName,
  coveredSpaceClassName,
  className,
  children,
  ...props
}: EnvelopeProps) => {
  const sizeStyles = ENVELOPE_SIZE_STYLES[size];

  /*
   * 봉투가 화면 양끝까지 꽉 차도록 공통 레이아웃의 좌우 여백(2rem)만큼 넓히고,
   * 이 너비를 기준(@container)으로 내부 크기를 cqw로 계산한다.
   * 앞면 SVG의 그림자 여백이 화면 밖으로 나가 가로 스크롤이 생기지 않도록 가로만 잘라낸다.
   * 높이가 제한된 부모 안에서는 아래쪽에 붙고, 남는 공간은 아이콘 위로 간다.
   */
  return (
    <div
      {...props}
      className={cn(
        '@container relative -mx-[2rem] flex w-[calc(100%+4rem)] flex-col items-center justify-end overflow-x-clip',
        className,
      )}
    >
      {icon ? (
        <div
          className={cn(
            'relative z-30 flex shrink-0 items-center justify-center *:size-full',
            growable ? sizeStyles.growable.icon : sizeStyles.icon,
            iconClassName,
          )}
        >
          {icon}
        </div>
      ) : null}

      <div
        className={cn(
          'relative flex w-full flex-col items-center',
          growable ? sizeStyles.growable.stage : sizeStyles.stage,
          scrollable ? sizeStyles.shrinkableStage : 'shrink-0',
          stageClassName,
        )}
      >
        <div aria-hidden='true' className={cn(ENVELOPE_LAYER_CLASS_NAME, sizeStyles.envelope)}>
          <Image src={envelopeBack} alt='' unoptimized className='size-full' />
        </div>

        <div
          className={cn(
            'relative z-10 flex flex-col bg-brand-light text-bg-primary',
            scrollable ? 'overflow-y-auto overscroll-contain' : 'overflow-hidden',
            sizeStyles.paper,
            growable ? sizeStyles.growable.paper : null,
            scrollable ? cn(sizeStyles.scrollablePaper, sizeStyles.coveredScrollPadding) : null,
            paperClassName,
          )}
          onFocus={scrollable ? revealFocusedField : undefined}
        >
          {children}
          {scrollable ? (
            <div
              aria-hidden='true'
              className={cn('shrink-0', sizeStyles.coveredSpace, coveredSpaceClassName)}
            />
          ) : null}
        </div>

        <div
          aria-hidden='true'
          className={cn(ENVELOPE_LAYER_CLASS_NAME, 'z-20', sizeStyles.envelope)}
        >
          <div
            className={cn(ENVELOPE_FRONT_CLASS_NAME, 'backdrop-blur-[1.282cqw]')}
            style={FRONT_BLUR_MASK_STYLE}
          />
          <Image src={envelopeFront} alt='' unoptimized className={ENVELOPE_FRONT_CLASS_NAME} />
        </div>
      </div>
    </div>
  );
};
