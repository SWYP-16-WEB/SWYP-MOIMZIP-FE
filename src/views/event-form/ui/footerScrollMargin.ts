/*
 * 하단 고정 버튼(Footer fixed) 높이만큼 스크롤 여백을 둔다. (버튼 5.2rem + 아래 여백 3.5rem 또는 안전 영역, 위로 1rem 더)
 * 입력칸에 포커스하거나 캘린더를 열 때 scrollIntoView가 고정 버튼 뒤가 아니라 버튼 위까지 올리게 한다.
 */
export const FIELD_FOOTER_SCROLL_MARGIN =
  '[&_input]:scroll-mb-[calc(6.2rem+max(3.5rem,env(safe-area-inset-bottom)))]';

export const CALENDAR_FOOTER_SCROLL_MARGIN =
  'scroll-mb-[calc(6.2rem+max(3.5rem,env(safe-area-inset-bottom)))]';
