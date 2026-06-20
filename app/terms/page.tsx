import type { Metadata } from "next";
import { LegalShell, Clause } from "@/components/legal/legal-shell";

export const metadata: Metadata = {
  title: "Terms of Service — Followup.ai",
};

export default function TermsPage() {
  return (
    <LegalShell title="Terms of Service" updated="June 18, 2026">
      <p>
        These Terms of Service (&ldquo;Terms&rdquo;) govern your access to and
        use of Followup.ai (the &ldquo;Service&rdquo;), operated by Followup.ai
        (&ldquo;we&rdquo;, &ldquo;us&rdquo;, or the &ldquo;Company&rdquo;). By
        creating an account or using the Service, you agree to these Terms. If
        you do not agree, do not use the Service.
      </p>

      <Clause n="01" title="The service">
        <p>
          Followup.ai connects to your meeting platforms (such as Zoom and
          Google Meet) and your CRM (such as HubSpot) to automatically
          transcribe sales calls, extract structured information using
          artificial intelligence, and sync that information to your CRM.
        </p>
      </Clause>

      <Clause n="02" title="Accounts & eligibility">
        <p>
          You must be at least 18 years old and able to form a binding contract.
          You are responsible for safeguarding your account credentials and for
          all activity under your account. Notify us promptly of any
          unauthorized use.
        </p>
      </Clause>

      <Clause n="03" title="Your responsibilities — call recording & consent">
        <p>
          <span className="text-ink">This is important.</span> Recording and
          transcribing conversations is regulated by law, and consent
          requirements vary by jurisdiction (for example, &ldquo;all-party
          consent&rdquo; laws). You are solely responsible for:
        </p>
        <ul className="ml-4 list-disc space-y-1">
          <li>
            obtaining all legally required consents from every participant
            before recording or transcribing any call;
          </li>
          <li>
            complying with all applicable wiretapping, privacy, data-protection,
            and recording laws in every relevant jurisdiction;
          </li>
          <li>
            ensuring you have the right to send any data you submit to the
            Service and to push it to your connected CRM.
          </li>
        </ul>
        <p>
          You agree not to misuse the Service, attempt to access it in
          unauthorized ways, or use it for any unlawful purpose.
        </p>
      </Clause>

      <Clause n="04" title="Third-party services">
        <p>
          The Service relies on third-party providers (including Zoom, Google,
          HubSpot, Anthropic, AssemblyAI, Supabase, and Lemon Squeezy). Your use
          of those services is governed by their own terms. We are not
          responsible for third-party services, and we are not liable for any
          loss arising from their acts, omissions, or downtime.
        </p>
      </Clause>

      <Clause n="05" title="Fees & billing">
        <p>
          Paid plans are billed in advance on a recurring basis through our
          payment processor, Lemon Squeezy. Unless required by law, fees are
          non-refundable. We may change pricing on prospective notice. Failure
          to pay may result in suspension or termination.
        </p>
      </Clause>

      <Clause n="06" title="AI output — accuracy disclaimer">
        <p>
          The Service uses automated AI models to generate transcriptions and
          extract data. AI output can be inaccurate, incomplete, or misleading.
          You are responsible for reviewing all output before relying on it or
          acting on it. We do not warrant the accuracy of any AI-generated
          content.
        </p>
      </Clause>

      <Clause n="07" title="Disclaimer of warranties">
        <p className="uppercase">
          The service is provided &ldquo;as is&rdquo; and &ldquo;as
          available&rdquo;, without warranties of any kind, whether express,
          implied, or statutory, including any implied warranties of
          merchantability, fitness for a particular purpose, and
          non-infringement. We do not warrant that the service will be
          uninterrupted, secure, or error-free.
        </p>
      </Clause>

      <Clause n="08" title="Limitation of liability">
        <p className="uppercase">
          To the maximum extent permitted by law, the Company will not be liable
          for any indirect, incidental, special, consequential, or punitive
          damages, or any loss of profits, revenue, data, or goodwill. Our total
          aggregate liability for any claim arising out of or relating to the
          service will not exceed the amounts you paid to us in the twelve (12)
          months preceding the event giving rise to the claim.
        </p>
      </Clause>

      <Clause n="09" title="Indemnification">
        <p>
          You agree to indemnify and hold the Company harmless from any claims,
          damages, liabilities, and expenses (including reasonable legal fees)
          arising out of your use of the Service, your violation of these Terms,
          or your violation of any law or third-party right — including any
          claim arising from recording or transcribing a call without required
          consent.
        </p>
      </Clause>

      <Clause n="10" title="Termination">
        <p>
          You may stop using the Service at any time. We may suspend or
          terminate access if you breach these Terms or use the Service in a way
          that risks harm to us, other users, or third parties. Upon
          termination, your right to use the Service ends.
        </p>
      </Clause>

      <Clause n="11" title="Governing law">
        <p>
          These Terms are governed by the laws applicable at the Company&rsquo;s
          principal place of business, without regard to conflict-of-law rules.
          Disputes will be resolved in the courts of that jurisdiction.
        </p>
      </Clause>

      <Clause n="12" title="Changes & contact">
        <p>
          We may update these Terms from time to time; material changes will be
          posted here with an updated date. Continued use after changes means
          you accept them. Questions? Contact{" "}
          <a href="mailto:brandonyoo3147@gmail.com" className="text-accent">
            brandonyoo3147@gmail.com
          </a>
          .
        </p>
      </Clause>
    </LegalShell>
  );
}
