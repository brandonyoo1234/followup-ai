import { Suspense } from "react";
import { redirect } from "next/navigation";
import { Wizard } from "@/components/onboarding/wizard";
import { getAccountState } from "@/lib/queries";

export const dynamic = "force-dynamic";

export default async function OnboardingPage() {
  // Already set up a call source? Onboarding is done — send them to the app
  // instead of re-showing the wizard (e.g. from a stale/cached link).
  const { connected } = await getAccountState();
  if (connected.zoom || connected.meet) redirect("/dashboard");

  // Private App token mode means HubSpot is already connected for everyone —
  // the wizard shows it as done rather than offering a (broken) connect step.
  const hubspotManaged = Boolean(process.env.HUBSPOT_PRIVATE_APP_TOKEN);
  return (
    <Suspense fallback={null}>
      <Wizard hubspotManaged={hubspotManaged} />
    </Suspense>
  );
}
