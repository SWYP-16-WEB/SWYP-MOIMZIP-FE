import type { Metadata } from 'next';

import { getInvitationMetadata, InvitationView } from '@/views/invitation';

export const instant = false;

export async function generateMetadata({
  params,
}: PageProps<'/invitations/[shareCode]'>): Promise<Metadata> {
  const { shareCode } = await params;
  return getInvitationMetadata(shareCode);
}

export default async function InvitationPage({ params }: PageProps<'/invitations/[shareCode]'>) {
  const { shareCode } = await params;
  return <InvitationView shareCode={shareCode} />;
}
