import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

export const alt = "Autogalerie Jülich – Gebrauchtwagen in Jülich";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OgImage() {
  const icon = await readFile(join(process.cwd(), "public/icons/aj-shield.png"));
  const iconSrc = `data:image/png;base64,${icon.toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "center", padding: 90, background: "#464B5E", color: "white", fontFamily: "sans-serif" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 28 }}>
          <div style={{ width: 140, height: 140, borderRadius: 24, background: "#FFFFFF", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <img src={iconSrc} width={112} height={112} alt="" />
          </div>
          <div style={{ display: "flex", flexDirection: "column" }}>
            <div style={{ fontSize: 76, fontWeight: 800, letterSpacing: -2 }}>Autogalerie</div>
            <div style={{ fontSize: 28, letterSpacing: 14, opacity: 0.7 }}>JÜLICH</div>
          </div>
        </div>
        <div style={{ marginTop: 60, fontSize: 40, opacity: 0.9 }}>Geprüfte Gebrauchtwagen, Finanzierung und Ankauf</div>
      </div>
    ),
    size,
  );
}
