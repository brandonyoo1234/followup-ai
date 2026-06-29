import { AuthedShell } from "@/components/authed-shell";

export default function ContactsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <AuthedShell>{children}</AuthedShell>;
}
