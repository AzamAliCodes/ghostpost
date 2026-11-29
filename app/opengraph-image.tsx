import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";

// Open Graph card: the ghost with its lantern on a scalloped 404 stamp.
export const alt = "A little ghost with a lantern on a 404 postage stamp: Return to Sender, the Ghost Post Office";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OpengraphImage() {
  const ghost = `data:image/png;base64,${(await readFile(join(process.cwd(), "public/art/ghost.png"))).toString("base64")}`;
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", background: "#f5c3b2", color: "#542430", padding: 70, alignItems: "center", gap: 70 }}>
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: 400,
            height: 470,
            background: "#ffe1cf",
            border: "3px dashed #ad6960",
            boxShadow: "10px 10px 0 #e5ab9e",
            transform: "rotate(-5deg)",
            padding: 26,
          }}
        >
          <div style={{ fontSize: 72, fontWeight: 700, lineHeight: 1 }}>404</div>
          <div style={{ display: "flex", flex: 1, alignItems: "center", justifyContent: "center" }}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ghost} width={320} height={320} alt="" />
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", flex: 1, gap: 22 }}>
          <div style={{ fontSize: 22, letterSpacing: 4 }}>RETURN TO SENDER</div>
          <div style={{ fontSize: 60, fontWeight: 700, lineHeight: 1.05 }}>This page left a ghost behind.</div>
          <div style={{ fontSize: 28, lineHeight: 1.4 }}>Every broken link leaves a ghost. Help it get home.</div>
        </div>
      </div>
    ),
    size,
  );
}
