import { MemberTabsLayout } from '@/views/member-tabs';

// 5-1 홈과 5-2 내 모임이 헤더·하단 탭바를 공유합니다.
export default function MemberTabsGroupLayout({ children }: LayoutProps<'/'>) {
  return <MemberTabsLayout>{children}</MemberTabsLayout>;
}
