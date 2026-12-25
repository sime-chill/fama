/* oxlint-disable next/no-html-link-for-pages -- Links use the project base path. */
import { ArrowLeft, ArrowUpRight, ChevronDown } from 'lucide-react';
import briefs from '@/data/briefs.json';
import records from '@/data/research-updates.json';
import { famaPath } from '@/lib/paths';

export const metadata = { title: '半周报归档｜FAMA' };

export default function ArchivePage() {
  const history = records.items.filter(
    (item) => item.verifiedAt <= briefs.archiveThrough,
  );
  const dates = Array.from(new Set(history.map((row) => row.verifiedAt)))
    .sort()
    .reverse();
  return (
    <main className="mx-auto max-w-4xl px-5 pt-8 sm:px-8 sm:pt-12">
      <a
        className="inline-flex items-center gap-2 text-sm text-primary"
        href={famaPath('/briefs/')}
      >
        <ArrowLeft className="size-4" /> 最新半周报
      </a>
      <h1 className="mt-6 text-3xl font-semibold tracking-tight">半周报归档</h1>
      <nav
        aria-label="全部半周报"
        className="mt-6 divide-y divide-white/10 border-y border-white/10"
      >
        {briefs.issues.map(({ date, title, entries }) => (
          <a
            key={date}
            href={famaPath('/briefs/' + date + '/')}
            className="group flex items-center gap-5 py-5"
          >
            <div className="flex grow flex-col gap-2 sm:flex-row sm:items-baseline sm:gap-6">
              <time
                dateTime={date}
                className="shrink-0 font-mono text-xs text-primary"
              >
                {date}
              </time>
              <span className="text-base leading-7 group-hover:text-primary">
                {title}
              </span>
            </div>
            <span className="shrink-0 text-xs text-muted-foreground">
              {entries.length} 条 ↗
            </span>
          </a>
        ))}
      </nav>
      <h2 className="mt-12 text-xl font-semibold">历史核验资料</h2>
      <p className="mt-2 text-sm leading-6 text-muted-foreground">
        专栏开设前的 {history.length}{' '}
        条记录按首次核验日归档。展开查看原文与摘要。
      </p>
      <div className="mt-4 divide-y divide-white/10">
        {dates.map((date) => {
          const rows = history.filter((item) => item.verifiedAt === date);
          return (
            <details key={date} className="group">
              <summary className="flex cursor-pointer list-none items-center gap-3 py-4 text-sm hover:text-primary">
                <time className="font-mono">{date}</time>
                <span className="grow truncate text-xs text-muted-foreground">
                  {rows[0].title}
                </span>
                <span className="shrink-0 text-xs">{rows.length} 条</span>
                <ChevronDown className="size-4 shrink-0 text-primary group-open:rotate-180" />
              </summary>
              <ul className="space-y-6 pb-8 pt-2 [overflow-wrap:anywhere]">
                {rows.map((row) => (
                  <li key={row.url}>
                    <a
                      href={row.url}
                      target="_blank"
                      rel="noreferrer"
                      className="text-sm font-semibold leading-6 text-primary"
                    >
                      {row.title} <ArrowUpRight className="inline size-3.5" />
                    </a>
                    <p className="mt-1.5 text-sm leading-7">{row.summary}</p>
                    <p className="mt-1.5 text-xs text-muted-foreground">
                      {row.publisher}
                      {row.publishedAt && ' · ' + row.publishedAt}
                    </p>
                  </li>
                ))}
              </ul>
            </details>
          );
        })}
      </div>
    </main>
  );
}
