import { getMockInvitation, InvitationView } from '@/views/invitation';

export const instant = false;

export default async function InvitationPage({
  params,
  searchParams,
}: PageProps<'/invitations/[shareCode]'>) {
  const { shareCode } = await params;
  const { mock } = await searchParams;
  // API-06 연동 전에는 `?mock=`으로 상태를 바꿔 봅니다. (views/invitation/model/mockInvitation.ts)
  const result = getMockInvitation(typeof mock === 'string' ? mock : undefined);
  return <InvitationView shareCode={shareCode} result={result} />;
}
