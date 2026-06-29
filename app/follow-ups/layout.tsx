import { AuthedShell } from "@/components/authed-shell";

export default function FollowUpsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AuthedShell>{children}</AuthedShell>;
}
