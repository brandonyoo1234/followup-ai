import { AuthedShell } from "@/components/authed-shell";

export default function InsightsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AuthedShell>{children}</AuthedShell>;
}
