import { Suspense } from "react";
import { Wizard } from "@/components/onboarding/wizard";

export const dynamic = "force-dynamic";

export default function OnboardingPage() {
  // Private App token mode means HubSpot is already connected for everyone —
  // the wizard shows it as done rather than offering a (broken) connect step.
  const hubspotManaged = Boolean(process.env.HUBSPOT_PRIVATE_APP_TOKEN);
  return (
    <Suspense fallback={null}>
      <Wizard hubspotManaged={hubspotManaged} />
    </Suspense>
  );
}
