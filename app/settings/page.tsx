import { IntegrationCard } from "@/components/settings/integration-card";
import { getAccountState } from "@/lib/queries";
import { PLANS } from "@/lib/config";
import { FadeUp } from "@/components/motion";

export const dynamic = "force-dynamic";

const PROVIDERS = [
  {
    provider: "zoom" as const,
    name: "Zoom",
    description: "Auto-capture cloud recordings when a meeting ends.",
  },
  {
    provider: "meet" as const,
    name: "Google Meet",
    description: "Pull recordings from Google Workspace.",
  },
  {
    provider: "hubspot" as const,
    name: "HubSpot",
    description: "Push contacts, notes, and deal updates to your CRM.",
  },
];

export default async function SettingsPage() {
  const { plan, connected } = await getAccountState();
  const planMeta = PLANS.find((p) => p.id === plan);
  // HubSpot via a shared Private App token is managed for the whole workspace —
  // it can't be connected or disconnected per-user.
  const hubspotManaged = Boolean(process.env.HUBSPOT_PRIVATE_APP_TOKEN);

  return (
    <div>
      <header className="flex h-14 items-center justify-between border-b border-line px-8">
        <h1 className="mono text-sm font-semibold tracking-tight">Integrations</h1>
        <span className="badge text-ink-muted">// connections</span>
      </header>

      <FadeUp className="mx-auto max-w-3xl px-8 py-10">
        <section>
          <h2 className="badge text-ink-muted">// meeting + crm sources</h2>
          <div className="mt-4 space-y-3">
            {PROVIDERS.map((p) => (
              <IntegrationCard
                key={p.provider}
                provider={p.provider}
                name={p.name}
                description={p.description}
                connected={connected[p.provider]}
                managed={p.provider === "hubspot" && hubspotManaged}
              />
            ))}
          </div>
        </section>

        <hr className="hr my-10" />

        <section>
          <h2 className="badge text-ink-muted">// plan</h2>
          <div className="mt-4 flex items-center justify-between rounded-md border border-line bg-surface/40 p-5">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium text-ink">
                  {planMeta?.name ?? plan.toUpperCase()}
                </span>
                <span className="badge text-accent">[{plan.toUpperCase()}]</span>
              </div>
              <p className="mt-0.5 text-xs text-ink-secondary">
                {planMeta ? `$${planMeta.price}/mo` : "Free tier"}
              </p>
            </div>
            <a
              href="/#pricing"
              className="mono text-xs text-accent transition-opacity hover:opacity-80"
            >
              Manage plan →
            </a>
          </div>
        </section>
      </FadeUp>
    </div>
  );
}
