import Link from "next/link";
import { notFound } from "next/navigation";
import BlogShell from "@/components/blog/BlogShell";
import BlogToc from "@/components/blog/BlogToc";
import { RESEARCH_LOGS, getLogBySlug } from "@/content/researchLogs";

export const dynamicParams = false;

export function generateStaticParams() {
  return RESEARCH_LOGS.map((log) => ({ slug: log.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const log = getLogBySlug(slug);
  return {
    title: log ? `d4rkc0de // ${log.id}` : "d4rkc0de // research logs",
    description: log ? log.excerpt : undefined,
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const log = getLogBySlug(slug);
  if (!log) notFound();

  const tocSections = [
    ...log.sections,
    { id: "poc", heading: "Proof-of-Concept", paragraphs: [] },
  ];

  return (
    <BlogShell>
      <div className="mx-auto flex w-full max-w-6xl gap-12 px-6 py-12 sm:px-10 sm:py-16">
        <article className="min-w-0 flex-grow">
          <p className="font-mono text-xs text-accent">
            {"> cat /var/log/d4rkc0de/" + log.id}
          </p>
          <div className="mt-4 flex flex-wrap gap-3 font-mono text-xs font-bold tracking-widest text-accent">
            {log.tags.map((tag) => (
              <span key={tag}>[ {tag} ]</span>
            ))}
          </div>
          <h1 className="mt-4 font-mono text-3xl font-bold uppercase leading-tight tracking-tight text-foreground sm:text-4xl">
            {log.title}
          </h1>
          <div className="mt-5 flex flex-wrap justify-between gap-2 border-b border-line pb-5 font-mono text-xs text-muted">
            <span>{`ARCHIVED: ${log.date}, 2026 // PERMS: ${log.perms}`}</span>
            <span>AUTHOR: d4rkc0de Security Research Team</span>
          </div>

          <div className="mt-10 space-y-12">
            {log.sections.map((section) => (
              <section key={section.id}>
                <h2
                  id={section.id}
                  className="scroll-mt-24 font-mono text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
                >
                  {section.heading}
                </h2>
                <div className="mt-4 space-y-4">
                  {section.paragraphs.map((paragraph) => (
                    <p
                      key={paragraph.slice(0, 40)}
                      className="max-w-2xl font-mono text-sm leading-relaxed text-muted"
                    >
                      {paragraph}
                    </p>
                  ))}
                </div>
                {section.subs?.map((sub) => (
                  <div key={sub.id} className="mt-8">
                    <h3
                      id={sub.id}
                      className="scroll-mt-24 font-mono text-lg font-bold text-foreground"
                    >
                      {sub.heading}
                    </h3>
                    <div className="mt-3 space-y-4">
                      {sub.paragraphs.map((paragraph) => (
                        <p
                          key={paragraph.slice(0, 40)}
                          className="max-w-2xl font-mono text-sm leading-relaxed text-muted"
                        >
                          {paragraph}
                        </p>
                      ))}
                    </div>
                  </div>
                ))}
              </section>
            ))}

            <section>
              <h2
                id="poc"
                className="scroll-mt-24 font-mono text-2xl font-bold tracking-tight text-foreground sm:text-3xl"
              >
                Proof-of-Concept
              </h2>
              <div className="mt-4 border border-line bg-panel p-4">
                <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-widest text-muted">
                  {"> Vulnerability Proof-of-Concept / Telemetry"}
                </p>
                <pre className="overflow-x-auto whitespace-pre font-mono text-xs leading-relaxed text-accent">
                  {log.poc}
                </pre>
              </div>
            </section>
          </div>

          <p className="mt-14 border-t border-line pt-6 font-mono text-xs text-muted">
            <Link href="/blog" className="text-foreground hover:text-accent">
              &lt;= all research logs
            </Link>
          </p>
        </article>

        <BlogToc sections={tocSections} />
      </div>
    </BlogShell>
  );
}
