/* oxlint-disable next/no-html-link-for-pages -- Every edition is exported as static HTML. */
import { Archive, ArrowUpRight, Link2 } from 'lucide-react';
import briefs from '@/data/briefs.json';
import { famaPath } from '@/lib/paths';

type Issue = (typeof briefs.issues)[number];
const topics = ['LLM 模型', 'AI 芯片', '硬件架构论文'];

// The editorial format only supports plain text and links. React escapes the text.
function WithLinks({ text }: { text: string }) {
  const parts = text.split(/(\[[^\]]+\]\([^)]+\))/g);
  return parts.map((part, index) => {
    const match =
      /^\[([^\]]+)\]\((https:\/\/[^)]+|\/(?:chips|memory)\/[a-z0-9-]+\/|\/vendors\/)\)$/.exec(
        part,
      );
    if (!match) return part;
    const [, label, href] = match;
    const external = href.startsWith('https://');
    return (
      <a
        key={index}
        href={famaPath(href)}
        target={external ? '_blank' : undefined}
        rel={external ? 'noreferrer' : undefined}
        className={
          external
            ? 'underline decoration-primary/50 underline-offset-4 hover:text-primary'
            : 'font-medium text-primary hover:underline hover:underline-offset-4'
        }
      >
        {label}
      </a>
    );
  });
}

function eventDate(date: string, issue: string) {
  if (!date) return '本次核对';
  const [year, month, day] = date.split('-').map(Number);
  const retrospective =
    year !== Number(issue.slice(0, 4)) ||
    Date.parse(issue) - Date.parse(date) > 7 * 86400000;
  return `${retrospective ? year + ' 年 ' : ''}${month} 月 ${day} 日`;
}

export function BriefReader({ issue }: { issue: Issue }) {
  const permalink = famaPath('/briefs/' + issue.date + '/');
  const latest = issue.date === briefs.issues[0].date;
  const categories = ['全部', ...topics];

  return (
    <main className="mx-auto max-w-6xl px-5 pt-8 sm:px-8 sm:pt-12">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/12 pb-5">
        <a
          href={famaPath('/briefs/')}
          className="flex items-center gap-3 text-sm font-semibold text-primary"
        >
          <span className="h-3.5 w-1 bg-primary" /> FAMA 半周报
        </a>
        <span className="text-xs text-muted-foreground">
          每周一、周四 · 北京时间 20 点
        </span>
      </div>
      <div className="grid gap-10 pt-7 lg:grid-cols-[minmax(0,1fr)_15rem] lg:gap-16">
        <article className="min-w-0">
          <header>
            <div className="flex flex-wrap items-center gap-3 text-xs text-muted-foreground">
              <time className="font-mono" dateTime={issue.date}>
                {issue.date}
              </time>
              <span>
                {latest ? '最新一期' : '往期'} · {issue.entries.length} 条
              </span>
              <a
                href={permalink}
                className="inline-flex items-center gap-1 hover:text-primary"
              >
                <Link2 className="size-3.5" /> 本期链接
              </a>
              <a
                href={famaPath('/briefs/archive/')}
                className="ml-auto text-primary lg:hidden"
              >
                往期归档 →
              </a>
            </div>
            <h1 className="mt-4 text-3xl font-bold tracking-tight sm:text-4xl">
              科技 &amp; 产品
            </h1>
          </header>
          <div className="brief-reader">
            <fieldset className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 border-b border-white/10 sm:gap-x-8">
              <legend className="sr-only">筛选本期内容</legend>
              {categories.map((topic, index) => (
                <label key={topic} className="cursor-pointer">
                  <input
                    type="radio"
                    name="topic"
                    value={topic}
                    defaultChecked={index === 0}
                    className="peer sr-only"
                  />
                  <span className="inline-block border-b-2 border-transparent py-3 text-[13px] text-muted-foreground peer-checked:border-primary peer-checked:text-primary peer-focus-visible:outline sm:text-sm">
                    {topic}
                  </span>
                </label>
              ))}
            </fieldset>
            <ol className="list-decimal space-y-6 pl-6 pt-6 text-[15px] leading-[1.95] marker:font-mono marker:text-sm marker:text-primary sm:pl-7 sm:text-[16px]">
              {issue.entries.map((entry, index) => (
                <li
                  id={'item-' + (index + 1)}
                  key={index}
                  data-topic={entry.topic}
                  className="scroll-mt-24 pl-1.5 [overflow-wrap:anywhere]"
                >
                  <p>
                    {eventDate(entry.date, issue.date)}，
                    <WithLinks text={entry.body} />
                  </p>
                  {'paper' in entry && entry.paper && (
                    <p
                      lang="en"
                      className="mt-1.5 text-sm italic leading-6 text-muted-foreground"
                    >
                      {entry.paper}
                    </p>
                  )}
                  {entry.note && (
                    <blockquote className="mt-3 border-l-2 border-primary/45 pl-4 text-[14px] leading-[1.9] text-foreground/75 sm:text-[15px]">
                      <WithLinks text={entry.note} />
                    </blockquote>
                  )}
                </li>
              ))}
            </ol>
            {topics
              .filter(
                (topic) =>
                  !issue.entries.some((entry) => entry.topic === topic),
              )
              .map((topic) => (
                <p
                  key={topic}
                  data-topic={topic}
                  className="mt-4 text-sm leading-6 text-muted-foreground"
                >
                  {topic}本期暂无可核实的新进展。
                </p>
              ))}
          </div>
          <div className="mt-9 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-5 text-xs text-muted-foreground">
            <span>
              资料截至 {issue.cutoff.slice(0, 16).replace('T', ' ')}（北京时间）
            </span>
            <a className="text-primary" href={famaPath('/briefs/archive/')}>
              查看全部归档 →
            </a>
          </div>
        </article>
        <aside className="min-w-0">
          <div className="lg:sticky lg:top-24 lg:max-h-[calc(100dvh-7rem)] lg:overflow-y-auto">
            <h2 className="flex items-center gap-2 text-sm font-semibold">
              <Archive className="size-4 text-primary" /> 分期阅读
            </h2>
            <nav
              aria-label="近六期半周报"
              className="mt-2 divide-y divide-white/10"
            >
              {briefs.issues.slice(0, 6).map(({ date, title }) => (
                <a
                  key={date}
                  aria-current={date === issue.date ? 'page' : undefined}
                  href={famaPath('/briefs/' + date + '/')}
                  className="group block py-4"
                >
                  <span className="flex items-center justify-between font-mono text-xs text-muted-foreground group-aria-[current=page]:text-primary">
                    <time dateTime={date}>{date}</time>
                    {date === issue.date ? (
                      <span>本期</span>
                    ) : (
                      <ArrowUpRight className="size-3.5" />
                    )}
                  </span>
                  <span className="mt-2 block text-sm leading-6 group-hover:text-primary">
                    {title}
                  </span>
                </a>
              ))}
            </nav>
            <a
              href={famaPath('/briefs/archive/')}
              className="block border-t border-white/10 pt-4 text-xs text-primary"
            >
              全部期次与历史资料 →
            </a>
          </div>
        </aside>
      </div>
    </main>
  );
}
