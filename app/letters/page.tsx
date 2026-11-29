import type { Metadata } from "next";
import { SitePage } from "@/components/SitePage";
import { GHOSTS } from "@/lib/ghosts";
import s from "@/components/site.module.css";

export const metadata: Metadata = { title: "Letters · Ghost Post Office" };

// Each letter is "written" by a different ghost.
const LETTERS = [
  { ghost: 2, title: "Why pages leave ghosts", body: "Pages move all the time. Most forget to say where they went. The ghost is what stays behind." },
  { ghost: 1, title: "How we find the way", body: "We look at the broken link and guess the closest real page. We're usually right." },
];

export default function Page() {
  return (
    <SitePage title="Letters" current="/letters">
      <ul className={s.posts}>
        {LETTERS.map((l) => {
          const g = GHOSTS[l.ghost];
          return (
            <li key={l.title} className={s.post}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={g.small} width={200} height={200} alt={g.alt} />
              <div>
                <h2>{l.title}</h2>
                <p className="copy">{l.body}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </SitePage>
  );
}
