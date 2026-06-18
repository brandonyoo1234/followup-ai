import { Suspense } from "react";
import { Wizard } from "@/components/onboarding/wizard";

export const dynamic = "force-dynamic";

export default function OnboardingPage() {
  return (
    <Suspense fallback={null}>
      <Wizard />
    </Suspense>
  );
}
