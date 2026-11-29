import type { Metadata } from "next";
import { SitePage } from "@/components/SitePage";
import s from "@/components/site.module.css";

export const metadata: Metadata = { title: "Letters · Tidepool Forwarding Office" };

const LETTERS = [
  {
    date: "Low tide, Monday",
    title: "On forwarding",
    body: "Most pages never say goodbye. They just grow, and one morning the shell is empty. So we write the forwarding notes they forgot to leave. It is the whole job, really.",
  },
  {
    date: "Low tide, Thursday",
    title: "Why the shells are all different",
    body: "Every address leaves a slightly different shell behind. Speckled, banded, dotted. We have never seen the same one twice, unless someone gets lost in exactly the same place twice. That happens more than you would think.",
  },
];

export default function Page() {
  return (
    <SitePage eyebrow="Counter notes" title="Letters" current="/letters">
      <p className="copy">Notes written at the counter, between deliveries.</p>
      <ul className={s.letters}>
        {LETTERS.map((l) => (
          <li key={l.title} className={s.letter}>
            <span className="tag">{l.date}</span>
            <h2>{l.title}</h2>
            <p className="copy">{l.body}</p>
          </li>
        ))}
      </ul>
    </SitePage>
  );
}
