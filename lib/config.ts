/**
 * Whether live Supabase credentials are present. When false, the app runs in
 * a self-contained DEMO MODE: auth middleware no-ops and pages render sample
 * data, so the UI is fully browsable before any backend is wired up.
 * In production (env set), real auth + data take over automatically.
 */
export const isSupabaseConfigured =
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL) &&
  Boolean(process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

export const PLANS = [
  {
    id: "starter",
    name: "STARTER",
    price: 99,
    blurb: "For solo reps closing their first deals.",
    features: [
      "100 calls / mo",
      "Zoom + Meet capture",
      "HubSpot sync",
      "AI extraction",
      "Email support",
    ],
    recommended: false,
  },
  {
    id: "pro",
    name: "PRO",
    price: 249,
    blurb: "For full-cycle AEs who live in the CRM.",
    features: [
      "500 calls / mo",
      "Everything in Starter",
      "Priority extraction queue",
      "Custom deal-stage mapping",
      "Priority support",
    ],
    recommended: true,
  },
  {
    id: "team",
    name: "TEAM",
    price: 499,
    blurb: "For sales teams that need shared pipeline truth.",
    features: [
      "Unlimited calls",
      "Everything in Pro",
      "Up to 10 seats",
      "Shared workspace",
      "Dedicated success manager",
    ],
    recommended: false,
  },
] as const;
