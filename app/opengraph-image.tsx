import { ImageResponse } from "next/og";
import { growShell } from "@/lib/shell";
import { Shell } from "@/components/Shell";

// Open Graph card: the hero 404 stamp with a shell grown from /blgo/old-post.
export const alt = "A scalloped 404 postage stamp with a speckled shell: Return to Shell, the Tidepool Forwarding Office";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  const spec = growShell("/blgo/old-post");
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#f5c3b2", color: "#542430", padding: 70, alignItems: "center", gap: 70 }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: 400,
            height: 490,
            background: "#ffe1cf",
            border: "3px dashed #ad6960",
            boxShadow: "10px 10px 0 #e5ab9e",
            transform: "rotate(-5deg)",
            padding: 26,
          }}
        >
          <div style={{ fontSize: 72, fontWeight: 700, lineHeight: 1 }}>404</div>
          <div style={{ display: "flex", width: 340, height: 300, alignItems: "center", justifyContent: "center" }}>
            <Shell spec={spec} size={300} />
          </div>
          <div style={{ fontSize: 18, letterSpacing: 3, textAlign: "center", justifyContent: "center", display: "flex" }}>TIDEPOOL FORWARDING OFFICE</div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: 22 }}>
          <div style={{ fontSize: 22, letterSpacing: 4 }}>RETURN TO SHELL</div>
          <div style={{ fontSize: 64, fontWeight: 700, lineHeight: 1.05 }}>This page moved shells.</div>
          <div style={{ fontSize: 28, lineHeight: 1.4 }}>Every broken link grows its own shell. Inkwell the octopus helps you deliver the letter home.</div>
        </div>
      </div>
    ),
    size,
  );
}
