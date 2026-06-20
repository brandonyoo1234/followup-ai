import { Sidebar } from "@/components/dashboard/sidebar";
import { AppChrome } from "@/components/app-chrome";
import { getAccountState } from "@/lib/queries";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { email, plan } = await getAccountState();
  return (
    <AppChrome>
      <div className="min-h-screen">
        <Sidebar email={email} plan={plan} />
        <div className="pl-[240px]">{children}</div>
      </div>
    </AppChrome>
  );
}
