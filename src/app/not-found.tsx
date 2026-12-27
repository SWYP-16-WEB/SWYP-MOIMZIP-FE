import { InvitationErrorView } from '@/views/invitation';

// 없는 주소와 notFound() 호출 시 보여 주는 공통 404 화면입니다. 2-1 초대장 오류 화면을 그대로 씁니다. (BUG-025)
export default function NotFound() {
  return <InvitationErrorView />;
}
