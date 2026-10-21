import Link from "next/link";
import BlogShell from "@/components/blog/BlogShell";
import { RESEARCH_LOGS } from "@/content/researchLogs";

export const metadata = {
  title: "d4rkc0de // research logs",
  description:
    "Research logs, exploit write-ups, CTF solutions, and binary analyses from d4rkc0de IIIT-Delhi.",
};

export default function BlogIndexPage() {
  return (
    <BlogShell>
      <div className="mx-auto w-full max-w-6xl px-6 py-12 sm:px-10 sm:py-16">
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-2 border-b border-line pb-6">
          <span className="font-mono text-xs tracking-widest text-muted">
            [ 01 ]
          </span>
          <h1 className="font-mono text-3xl font-bold uppercase leading-none tracking-tight sm:text-5xl">
            research logs
          </h1>
          <span className="hidden font-mono text-xs tracking-widest text-muted md:inline">
            {"// WRITEUPS / CTF SOLUTIONS / RESEARCH"}
          </span>
        </div>

        <ul className="mt-2">
          {RESEARCH_LOGS.map((log, index) => (
            <li key={log.slug} className="border-b border-line">
              <Link
                href={`/blog/${log.slug}`}
                className="group grid grid-cols-1 gap-2 py-6 transition-colors hover:bg-panel sm:grid-cols-[7rem_1fr] sm:gap-6 sm:px-3"
              >
                <div className="font-mono text-xs text-muted">
                  <span className="text-accent">
                    {String(index + 1).padStart(2, "0")}
                  </span>{" "}
                  {log.date}
                </div>
                <div>
                  <h2 className="font-mono text-lg text-foreground transition-colors group-hover:text-accent sm:text-xl">
                    {log.title}
                  </h2>
                  <p className="mt-2 max-w-2xl font-mono text-sm leading-relaxed text-muted">
                    {log.excerpt}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-3 font-mono text-xs text-accent">
                    {log.tags.map((tag) => (
                      <span key={tag}>[ {tag} ]</span>
                    ))}
                  </div>
                </div>
              </Link>
            </li>
          ))}
        </ul>

        <p className="mt-10 font-mono text-xs text-muted">
          <Link href="/" className="text-foreground hover:text-accent">
            &lt;= return home
          </Link>
        </p>
      </div>
    </BlogShell>
  );
}
