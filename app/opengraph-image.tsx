import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Followup.ai — every call, logged automatically";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/**
 * Dynamic Open Graph card, rendered at request time by next/og.
 * "Dispatch" theme: warm near-black canvas, bone ink, solar-gold signal.
 * Uses default system fonts (no remote fetch) so it never fails to render.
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
          background: "#0a0907",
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
            <span style={{ color: "#f3ecdd" }}>followup</span>
            <span style={{ color: "#f4b63e" }}>.ai</span>
          </div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 12,
              border: "1px solid #2a241b",
              borderRadius: 6,
              padding: "10px 18px",
              fontSize: 22,
              color: "#f4b63e",
              letterSpacing: 1,
            }}
          >
            <div style={{ width: 12, height: 12, borderRadius: 12, background: "#f4b63e", display: "flex" }} />
            LIVE
          </div>
        </div>

        {/* headline */}
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", color: "#6a6253", fontSize: 26, letterSpacing: 2, marginBottom: 24 }}>
            MEETING-TO-CRM, ON AUTOPILOT
          </div>
          <div
            style={{
              display: "flex",
              flexDirection: "column",
              fontFamily: "Georgia, 'Times New Roman', serif",
              fontSize: 96,
              fontWeight: 600,
              letterSpacing: -3,
              lineHeight: 1.0,
            }}
          >
            <span style={{ color: "#f3ecdd" }}>Every call. Logged.</span>
            <span style={{ color: "#f4b63e", fontStyle: "italic" }}>Automatically.</span>
          </div>
          <div style={{ display: "flex", color: "#a59c8b", fontSize: 30, marginTop: 30, maxWidth: 900 }}>
            AI transcribes your sales calls and pushes structured data straight to HubSpot.
          </div>
        </div>

        {/* terminal status line */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 16,
            border: "1px solid #2a241b",
            background: "#14110c",
            borderRadius: 8,
            padding: "22px 28px",
            fontSize: 26,
          }}
        >
          <span style={{ color: "#a59c8b" }}>{">"} pushing to hubspot</span>
          <span style={{ color: "#6a6253" }}>...</span>
          <span style={{ color: "#54d98c" }}>[SYNCED]</span>
          <span style={{ color: "#a59c8b" }}>2 contacts, 1 note</span>
        </div>
      </div>
    ),
    size,
  );
}
