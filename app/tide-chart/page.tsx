import type { Metadata } from "next";
import { SitePage } from "@/components/SitePage";
import s from "@/components/site.module.css";

export const metadata: Metadata = { title: "Tide Chart · Tidepool Forwarding Office" };

const TIDES = [
  { tide: "Low", time: "05:17", note: "Counter opens. Letters sorted." },
  { tide: "High", time: "11:29", note: "Office floods politely. Deliveries continue by tentacle." },
  { tide: "Low", time: "17:17", note: "Busiest hour. Most shells are found empty now." },
  { tide: "High", time: "23:41", note: "Counter closes. The lantern stays lit." },
];

export default function Page() {
  return (
    <SitePage eyebrow="Opening hours" title="Tide Chart" current="/tide-chart">
      <p className="copy">The office opens at low tide and never really closes. The water just comes in for a while.</p>
      <svg className={s.tide} viewBox="0 -24 600 160" role="img" aria-label="A pencilled tide line with two low tides and two high tides">
        <path d="M0 90 C 75 90, 75 20, 150 20 S 225 90, 300 90 S 375 20, 450 20 S 525 90, 600 90" fill="none" stroke="currentColor" strokeWidth="2.4" strokeDasharray="6 5" />
        <g fill="currentColor" style={{ fontFamily: "var(--font-mono), monospace" }} fontSize="13">
          <circle cx="6" cy="90" r="5" />
          <text x="0" y="116">LOW 05:17</text>
          <circle cx="150" cy="20" r="5" />
          <text x="112" y="4">HIGH 11:29</text>
          <circle cx="300" cy="90" r="5" />
          <text x="262" y="116">LOW 17:17</text>
          <circle cx="450" cy="20" r="5" />
          <text x="412" y="4">HIGH 23:41</text>
        </g>
      </svg>
      <table className={s.table}>
        <caption className="tag" style={{ textAlign: "left", paddingBottom: "0.5rem" }}>Today at the counter</caption>
        <thead>
          <tr>
            <th scope="col">Tide</th>
            <th scope="col">Time</th>
            <th scope="col">At the office</th>
          </tr>
        </thead>
        <tbody>
          {TIDES.map((t) => (
            <tr key={t.time}>
              <td>{t.tide}</td>
              <td>{t.time}</td>
              <td>{t.note}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </SitePage>
  );
}
