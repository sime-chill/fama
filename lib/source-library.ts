import research from '@/data/research-updates.json';
import { chips, memoryTopics, type Source } from '@/lib/catalog';

type Kind = '官方' | '第三方';
type Reference = { label: string; href: string };
type Entry = {
  source: Source;
  kind: Kind;
  references: Map<string, Reference[]>;
};

function collectSources() {
  const byLink = new Map<string, Entry>();
  for (const item of [...chips, ...memoryTopics]) {
    const label = 'vendor' in item ? item.vendor + ' ' + item.name : item.name;
    const href = ('vendor' in item ? '/chips/' : '/memory/') + item.id + '/';
    for (const kind of ['官方', '第三方'] as const) {
      const citations =
        kind === '官方' ? item.officialSources : item.thirdPartySources;
      for (const source of citations) {
        // Keep page anchors and query strings, which can identify different evidence.
        const key = kind + source.url;
        let entry = byLink.get(key);
        if (!entry) {
          entry = { source, kind, references: new Map() };
          byLink.set(key, entry);
        } else if (
          source.date &&
          source.date.startsWith(entry.source.date ?? '') &&
          source.date.length > (entry.source.date?.length ?? 0)
        ) {
          entry.source = source;
        }
        const links = entry.references.get(source.note) ?? [];
        links.push({ label, href });
        entry.references.set(source.note, links);
      }
    }
  }
  return [...byLink.values()].sort((a, b) =>
    (b.source.date ?? '').localeCompare(a.source.date ?? ''),
  );
}

export const asOf = research.verifiedAt;
export const sources = collectSources();

// Use the same dated snapshot for every statically exported route.
export function recentSources(days: number) {
  const firstDay = new Date(Date.parse(asOf) - (days - 1) * 86400000)
    .toISOString()
    .slice(0, 10);
  return sources.filter(
    ({ source: { date } }) =>
      date && date.length === 10 && date >= firstDay && date <= asOf,
  );
}

export const periods = [
  { label: '近 7 天', path: '/sources/', rows: recentSources(7) },
  { label: '近 30 天', path: '/sources/month/', rows: recentSources(30) },
  { label: '全部来源', path: '/sources/all/', rows: sources },
];

export function groupSources(rows: Entry[], monthly: boolean) {
  const groups = new Map<string, Entry[]>();
  for (const entry of rows) {
    const date = entry.source.date;
    const key = date ? (monthly ? date.slice(0, 7) : date) : '';
    const group = groups.get(key);
    if (group) group.push(entry);
    else groups.set(key, [entry]);
  }
  return [...groups];
}
