import type { Metadata } from "next";
import { LegalShell, Clause } from "@/components/legal/legal-shell";

export const metadata: Metadata = {
  title: "Privacy Policy — Followup.ai",
};

export default function PrivacyPage() {
  return (
    <LegalShell title="Privacy Policy" updated="June 18, 2026">
      <p>
        This Privacy Policy explains how Followup.ai (&ldquo;we&rdquo;,
        &ldquo;us&rdquo;) collects, uses, and protects information when you use
        our meeting-to-CRM service (the &ldquo;Service&rdquo;). We aim to collect
        only what we need to run the Service.
      </p>

      <Clause n="01" title="Information we collect">
        <ul className="ml-4 list-disc space-y-1">
          <li>
            <span className="text-ink">Account data:</span> your email address
            and authentication identifiers.
          </li>
          <li>
            <span className="text-ink">Meeting data:</span> call recordings (only
            transiently — see retention below), transcripts, and the structured
            data we extract (contacts, action items, deal notes, summaries).
          </li>
          <li>
            <span className="text-ink">Integration tokens:</span> access tokens
            for the platforms you connect (Zoom, Google, HubSpot), used solely to
            provide the Service.
          </li>
          <li>
            <span className="text-ink">Billing data:</span> handled by our
            payment processor; we store only a plan and a customer reference, not
            your card details.
          </li>
        </ul>
      </Clause>

      <Clause n="02" title="How we use it">
        <p>
          We use your information to transcribe and analyze your calls, sync
          extracted data to your CRM, operate and secure the Service, provide
          support, and process billing. We do not sell your personal
          information, and we do not use your call content to train our own
          models.
        </p>
      </Clause>

      <Clause n="03" title="Sub-processors">
        <p>
          We share data with trusted providers only as needed to deliver the
          Service:
        </p>
        <ul className="ml-4 list-disc space-y-1">
          <li>
            <span className="text-ink">Supabase</span> — database, auth, and
            encrypted storage.
          </li>
          <li>
            <span className="text-ink">AssemblyAI</span> — audio transcription.
          </li>
          <li>
            <span className="text-ink">Anthropic</span> — AI extraction of
            structured data from transcripts.
          </li>
          <li>
            <span className="text-ink">HubSpot, Zoom, Google</span> — the
            integrations you explicitly connect.
          </li>
          <li>
            <span className="text-ink">Lemon Squeezy</span> — payment processing.
          </li>
          <li>
            <span className="text-ink">Vercel</span> — application hosting.
          </li>
        </ul>
      </Clause>

      <Clause n="04" title="Call recording & consent">
        <p>
          You are responsible for obtaining all legally required consents from
          call participants before recording or transcribing a call. We process
          call content on your behalf and at your direction.
        </p>
      </Clause>

      <Clause n="05" title="Data retention">
        <p>
          Audio recordings are deleted from our storage immediately after
          transcription completes. Transcripts and extracted data are retained
          for as long as your account is active, or until you delete them or
          close your account. We may retain limited records as required by law.
        </p>
      </Clause>

      <Clause n="06" title="Security">
        <p>
          We enforce row-level security so each customer can access only their
          own data, restrict secret keys to server-side use, keep recording
          storage private, and transmit data over encrypted connections. No
          system is perfectly secure, but we work to protect your information.
        </p>
      </Clause>

      <Clause n="07" title="Your rights">
        <p>
          Depending on your location, you may have the right to access, correct,
          export, or delete your personal data, and to object to or restrict
          certain processing. You can disconnect integrations at any time in
          Settings. To make a request, contact us at the address below.
        </p>
      </Clause>

      <Clause n="08" title="Cookies & sessions">
        <p>
          We use strictly necessary cookies to keep you signed in and to operate
          the Service. We do not use third-party advertising cookies.
        </p>
      </Clause>

      <Clause n="09" title="Children">
        <p>
          The Service is not directed to anyone under 18, and we do not knowingly
          collect data from children.
        </p>
      </Clause>

      <Clause n="10" title="Changes & contact">
        <p>
          We may update this policy; material changes will be posted here with a
          new date. For privacy questions or to exercise your rights, contact{" "}
          <a href="mailto:brandonyoo3147@gmail.com" className="text-accent">
            brandonyoo3147@gmail.com
          </a>
          .
        </p>
      </Clause>
    </LegalShell>
  );
}
