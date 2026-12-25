/* oxlint-disable next/no-html-link-for-pages -- All three views are static Pages exports. */
import { Fragment } from 'react';
import { ArrowUpRight, ChevronDown, FileCheck2 } from 'lucide-react';
import { asOf, groupSources, periods, sources } from '@/lib/source-library';
import { famaPath } from '@/lib/paths';

export function SourceLibrary({ range }: { range: 'week' | 'month' | 'all' }) {
  const all = range === 'all';
  const current = periods[all ? 2 : range === 'month' ? 1 : 0];
  const groups = groupSources(current.rows, all);
  const primary = current.rows.filter((row) => row.kind === '官方').length;

  return (
    <main className="mx-auto w-full max-w-5xl px-5 pt-8 sm:px-8 sm:pt-12">
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
        <span className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-primary">
          <FileCheck2 className="size-3.5" /> Evidence library
        </span>
      </div>
      <h1 className="mt-4 text-4xl font-semibold tracking-tight">来源库</h1>
      <p className="mt-3 text-sm leading-6 text-muted-foreground">
        按原文发布日期排列，统计截至 <time dateTime={asOf}>{asOf}</time>。
        {all
          ? '仅标注年份或月份的资料按原有日期归档，未标日期的资料单独列出。'
          : '日期不完整的资料可在「全部来源」中查看。'}
      </p>
      <nav
        aria-label="来源时间范围"
        className="mt-6 flex items-center gap-5 border-b border-white/12 sm:gap-9"
      >
        {periods.map((period) => (
          <a
            key={period.path}
            href={famaPath(period.path)}
            aria-current={current === period ? 'page' : undefined}
            className="inline-flex items-baseline gap-1.5 whitespace-nowrap border-b-2 border-transparent py-3 text-[13px] text-muted-foreground hover:text-foreground aria-[current=page]:border-primary aria-[current=page]:text-primary sm:text-sm"
          >
            {period.label}
            <span className="font-mono text-[11px]">{period.rows.length}</span>
          </a>
        ))}
      </nav>
      <div className="flex flex-wrap items-center justify-between gap-2 py-5 text-xs text-muted-foreground">
        <span>
          官方资料 {primary} · 第三方深度阅读 {current.rows.length - primary}
        </span>
        <a
          href={famaPath('/updates/')}
          className="text-primary hover:underline"
        >
          每日监控 →
        </a>
      </div>
      {!groups.length && (
        <p className="py-10 text-center text-sm text-muted-foreground">
          这段时间暂无标明发布日期的来源。
          <a className="text-primary" href={famaPath('/sources/all/')}>
            查看全部 {sources.length} 个来源 →
          </a>
        </p>
      )}
      <div className="space-y-3">
        {groups.map(([date, entries], index) => (
          <details
            key={date}
            open={!all && index < 2}
            className="group rounded-2xl border border-white/10 bg-card/40"
          >
            <summary className="flex min-h-12 cursor-pointer list-none items-center gap-3 px-4 py-3 sm:px-5 [&::-webkit-details-marker]:hidden">
              <ChevronDown className="size-4 -rotate-90 text-primary transition group-open:rotate-0" />
              {date ? (
                <time
                  className="font-mono text-sm font-semibold"
                  dateTime={date}
                >
                  {date}
                </time>
              ) : (
                <span className="text-sm font-semibold">未标日期</span>
              )}
              <span className="ml-auto text-xs text-muted-foreground">
                {entries.length} 个来源
              </span>
            </summary>
            <ul className="border-t border-white/10 px-4 sm:px-5">
              {entries.map(({ source, kind, references }) => (
                <li
                  key={kind + source.url}
                  className="border-b border-white/8 py-4 last:border-0 [overflow-wrap:anywhere]"
                >
                  <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
                    <span
                      className={
                        kind === '官方' ? 'text-primary' : 'text-amber-300'
                      }
                    >
                      {kind}
                    </span>
                    <span>{source.publisher}</span>
                    {all && source.date && source.date !== date && (
                      <time dateTime={source.date} className="font-mono">
                        {source.date}
                      </time>
                    )}
                  </div>
                  <a
                    href={source.url}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-1.5 inline-block text-[15px] font-semibold leading-6 hover:text-primary"
                  >
                    {source.title}{' '}
                    <ArrowUpRight
                      aria-hidden
                      className="inline size-3.5 text-primary"
                    />
                  </a>
                  {Array.from(references, ([note, links]) => (
                    <p
                      key={note}
                      className="mt-1.5 text-xs leading-5 text-muted-foreground"
                    >
                      {links.map(({ label, href }, index) => (
                        <Fragment key={href}>
                          {index > 0 && '、'}
                          <a
                            href={famaPath(href)}
                            className="text-foreground/85 underline decoration-primary/35 underline-offset-4 hover:text-primary"
                          >
                            {label}
                          </a>
                        </Fragment>
                      ))}
                      {' · '}
                      {note}
                    </p>
                  ))}
                </li>
              ))}
            </ul>
          </details>
        ))}
      </div>
      <details className="mt-8 border-t border-white/10 pt-4 text-sm">
        <summary className="cursor-pointer font-medium">
          来源筛选与编辑方法
        </summary>
        <p className="mt-3 max-w-3xl text-xs leading-6 text-muted-foreground">
          每款芯片至少引用一份厂商产品页、规格书、工程博客或正式会议资料。尚未公开的参数标注为“未披露”。第三方文章用于解释设计或对照实测，优先选择有明确作者、测试条件和可追溯引用的文章。
        </p>
        <p className="mt-2 max-w-3xl text-xs leading-6 text-muted-foreground">
          同一链接在同一来源类别下只列一次，下面保留各档案的核验说明。近期范围含最近一次核验当天，仅统计发布日期明确到日的原文。
        </p>
      </details>
    </main>
  );
}
