import { MemberGuard } from '@/features/auth';

// 회원 전용 화면(5-1, 5-2, 5-3, 6-1, 1-3, 7-x, 초대장 수정)은 이 route group 안에 둡니다.
// 로그인 여부는 브라우저에서 확인하므로 서버 렌더링 시점에는 회원 화면을 그리지 않습니다.
// 그래서 이 안의 page.tsx에는 `export const instant = false;`를 꼭 추가합니다. (docs/architecture/server-integration.md)
export default function MemberLayout({ children }: LayoutProps<'/'>) {
  return <MemberGuard>{children}</MemberGuard>;
}
