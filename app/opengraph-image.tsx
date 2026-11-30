import { ImageResponse } from "next/og";
import { site } from "@/content/site";

export const alt = `${site.name}, portfolio of ${site.author}, ${site.role}`;
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/* Satori (the renderer behind ImageResponse) has no CSS variables, so these
   mirror the dark-theme tokens in app/globals.css: --bg, --text, --text-muted. */
const BG = "#000000";
const TEXT = "#ffffff";
const MUTED = "#7a7a7a";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 80,
          background: BG,
          color: TEXT,
        }}
      >
        <div style={{ display: "flex", fontSize: 28, letterSpacing: 6, color: MUTED }}>
          PORTFOLIO
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 168, fontWeight: 700, letterSpacing: -4, lineHeight: 1 }}>
            {site.name}
          </div>
          <div style={{ display: "flex", fontSize: 40, marginTop: 28 }}>
            {site.author}, {site.role}
          </div>
        </div>
        <div style={{ display: "flex", fontSize: 28, color: MUTED }}>cjnickode.com</div>
      </div>
    ),
    size,
  );
}
