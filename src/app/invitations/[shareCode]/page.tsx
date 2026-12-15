import { InvitationView } from '@/views/invitation';

export const instant = false;

export default async function InvitationPage({ params }: PageProps<'/invitations/[shareCode]'>) {
  const { shareCode } = await params;
  return <InvitationView shareCode={shareCode} />;
}
