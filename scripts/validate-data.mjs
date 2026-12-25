import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = process.cwd();

async function readJson(relativePath) {
  return JSON.parse(await readFile(resolve(root, relativePath), 'utf8'));
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

function assertHttps(url, label) {
  const parsed = new URL(url);
  assert(parsed.protocol === 'https:', `${label} 必须使用 https: ${url}`);
}

const watch = await readJson('data/watch-sources.json');
const state = await readJson('data/source-state.json');
const inbox = await readJson('data/inbox/candidates.json');

assert(watch.schemaVersion === 1, 'watch-sources.json schemaVersion 必须为 1');
assert(
  watch.policy?.publishMode === 'review-required',
  '自动发布策略必须是 review-required',
);
assert(watch.policy?.officialSourceRequired === true, '必须启用官方来源硬门槛');
assert(
  Array.isArray(watch.sources) && watch.sources.length > 0,
  '监控来源不能为空',
);

const sourceIds = new Set();
for (const source of watch.sources) {
  assert(typeof source.id === 'string' && source.id.length > 0, '来源缺少 id');
  assert(!sourceIds.has(source.id), `来源 id 重复: ${source.id}`);
  sourceIds.add(source.id);
  assert(
    typeof source.publisher === 'string' && source.publisher.length > 0,
    `${source.id} 缺少 publisher`,
  );
  assertHttps(source.url, source.id);
  assert(
    Array.isArray(source.keywords) && source.keywords.length > 0,
    `${source.id} 缺少 keywords`,
  );
}

assert(
  state.schemaVersion === 1 && typeof state.sources === 'object',
  'source-state.json 结构无效',
);
assert(
  inbox.schemaVersion === 1 && Array.isArray(inbox.items),
  'candidates.json 结构无效',
);

const candidateUrls = new Set();
for (const item of inbox.items) {
  assert(sourceIds.has(item.sourceId), `候选项引用未知来源: ${item.sourceId}`);
  assertHttps(item.url, item.id ?? 'candidate');
  assert(!candidateUrls.has(item.url), `候选 URL 重复: ${item.url}`);
  candidateUrls.add(item.url);
  assert(
    ['pending', 'accepted', 'rejected'].includes(item.status),
    `候选状态无效: ${item.status}`,
  );
}

const research = await readJson('data/research-updates.json');
const briefs = await readJson('data/briefs.json');
const topics = new Set(['LLM 模型', 'AI 芯片', '硬件架构论文']);
const validDay = (value) =>
  /^\d{4}-\d{2}-\d{2}$/.test(value) &&
  Number.isFinite(Date.parse(value)) &&
  new Date(value).toISOString().slice(0, 10) === value;

assert(validDay(briefs.archiveThrough), '缺少历史归档截止日');
assert(briefs.issues.length, '至少需要一期半周报');
for (const row of research.items) {
  assert(validDay(row.verifiedAt), '资料缺少核验日期 ' + row.title);
  assertHttps(row.url, row.title);
}

const catalog = await Promise.all(
  ['lib/catalog.ts', 'data/latest-chips.ts'].map((file) =>
    readFile(resolve(root, file), 'utf8'),
  ),
);
const targets = new Set(['/vendors/']);
for (const content of catalog) {
  const [chips, memory = ''] = content.split('export const memoryTopics:');
  for (const [section, data] of [
    ['chips', chips],
    ['memory', memory],
  ]) {
    for (const [, id] of data.matchAll(/^    id: '([^']+)',/gm)) {
      targets.add('/' + section + '/' + id + '/');
    }
  }
}
for (const [i, issue] of briefs.issues.entries()) {
  const day = issue.date;
  assert(
    validDay(day) && day > briefs.archiveThrough && issue.title.trim(),
    '半周报日期或标题无效 ' + day,
  );
  assert(
    issue.cutoff.startsWith(day + 'T') &&
      issue.cutoff.endsWith('+08:00') &&
      Number.isFinite(Date.parse(issue.cutoff)),
    '半周报需要北京时间截止时刻 ' + day,
  );
  assert(
    i === 0 || day < briefs.issues[i - 1].date,
    '半周报日期须唯一且按新到旧排列 ' + day,
  );
  const seen = new Set();
  let previous = '';
  for (const entry of issue.entries) {
    assert(
      topics.has(entry.topic) && entry.body.trim(),
      '半周报分类或正文无效 ' + day,
    );
    if (entry.topic === '硬件架构论文') {
      assert(entry.paper?.trim(), '请填写论文原题 ' + day);
    }
    if (entry.date) {
      assert(
        validDay(entry.date) && entry.date >= previous && entry.date <= day,
        '事件时间无效或未按时间排序 ' + entry.date,
      );
      previous = entry.date;
    }
    const links = [
      ...(entry.body + '\n' + entry.note).matchAll(/\[[^\]]+\]\(([^)]+)\)/g),
    ];
    const sources = links.filter(([, url]) => url.startsWith('https://'));
    assert(sources.length > 0, '半周报缺少一手链接 ' + entry.body);
    assert(
      !seen.has(sources[0][1]),
      '同一期内请合并相同来源的新闻 ' + sources[0][1],
    );
    seen.add(sources[0][1]);
    for (const [, url] of links) {
      if (url.startsWith('/'))
        assert(targets.has(url), '半周报站内链接无对应资料 ' + url);
      else assertHttps(url, day);
    }
  }
}

console.log(
  `数据检查通过：${watch.sources.length} 个官方监控源，${inbox.items.length} 个候选项，${briefs.issues.length} 期半周报。`,
);
