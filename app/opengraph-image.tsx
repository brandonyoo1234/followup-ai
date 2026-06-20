import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Followup.ai — every call, logged automatically";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Dynamic Open Graph card, rendered at request time by next/og.
 * Terminal-native: near-black canvas, hairline frame, electric-green accent.
 * Uses the default sans (no remote font fetch) so it never fails to render.
 */
export default function OpengraphImage() {
  const mono =
    "ui-monospace, 'SFMono-Regular', 'Menlo', 'Consolas', monospace";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#080808",
          padding: "72px",
          fontFamily: mono,
        }}
      >
        {/* top bar */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <div style={{ display: "flex", fontSize: 34, fontWeight: 700, letterSpacing: -1 }}>
            <span style={{ color: "#f5f5f5" }}>followup</span>
            <span style={{ color: "#00ff88" }}>.ai</span>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              border: "1px solid #1a1a1a",
              borderRadius: 6,
              padding: "10px 18px",
              fontSize: 22,
              color: "#00ff88",
              letterSpacing: 1,
            }}
          >
            <div style={{ width: 12, height: 12, borderRadius: 12, background: "#00ff88", display: "flex" }} />
            LIVE
          </div>
        </div>

        {/* headline */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", color: "#444444", fontSize: 26, letterSpacing: 2, marginBottom: 24 }}>
            // MEETING-TO-CRM, ON AUTOPILOT
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontSize: 92,
              fontWeight: 700,
              letterSpacing: -3,
              lineHeight: 1.02,
            }}
          >
            <span style={{ color: "#f5f5f5" }}>Every call. Logged.</span>
            <span style={{ color: "#00ff88" }}>Automatically.</span>
          </div>
          <div style={{ display: "flex", color: "#888888", fontSize: 30, marginTop: 30, maxWidth: 900 }}>
            AI transcribes your sales calls and pushes structured data straight to HubSpot.
          </div>
        </div>

        {/* terminal status line */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            border: "1px solid #1a1a1a",
            background: "#0f0f0f",
            borderRadius: 8,
            padding: "22px 28px",
            fontSize: 26,
          }}
        >
          <span style={{ color: "#888888" }}>{">"} pushing to hubspot</span>
          <span style={{ color: "#444444" }}>...</span>
          <span style={{ color: "#00ff88" }}>[SYNCED]</span>
          <span style={{ color: "#888888" }}>2 contacts, 1 note</span>
        </div>
      </div>
    ),
    size,
  );
}
