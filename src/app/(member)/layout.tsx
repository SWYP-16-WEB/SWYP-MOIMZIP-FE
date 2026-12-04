import { MemberGuard } from '@/features/auth';

export default function MemberLayout({ children }: LayoutProps<'/'>) {
  return <MemberGuard>{children}</MemberGuard>;
}
