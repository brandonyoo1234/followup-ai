import { Sidebar } from "@/components/dashboard/sidebar";
import { getAccountState } from "@/lib/queries";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { email, plan } = await getAccountState();
  return (
    <div className="min-h-screen">
      <Sidebar email={email} plan={plan} />
      <div className="pl-[240px]">{children}</div>
    </div>
  );
}
