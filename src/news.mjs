import { newsFeeds, newsItemsPerFeed } from './news-config.mjs';

const knownEntities = { amp: '&', apos: "'", quot: '"', lt: '<', gt: '>', nbsp: ' ' };
const decode = (value) => value.replace(/&(#x[\da-f]+|#\d+|amp|apos|quot|lt|gt|nbsp);/gi, (entity, name) => {
  if (name[0] !== '#') return knownEntities[name.toLowerCase()];
  const point = name[1].toLowerCase() === 'x' ? Number.parseInt(name.slice(2), 16) : Number(name.slice(1));
  return point > 0 && point <= 0x10ffff && !(point >= 0xd800 && point <= 0xdfff) ? String.fromCodePoint(point) : entity;
});
const unwrap = (value) => value.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1');
const plain = (value) => decode(unwrap(value)).replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const excerpt = (value) => {
  const characters = Array.from(value);
  return characters.length > 150 ? `${characters.slice(0, 150).join('').trimEnd()}…` : value;
};
const field = (entry, name) => entry.match(new RegExp(`<${name}\\b[^>]*>([\\s\\S]*?)<\\/${name}>`, 'i'))?.[1] ?? '';

function normalize(item) {
  if (!item || typeof item !== 'object') return null;
  const { title, url, date, summary = '' } = item;
  if (typeof title !== 'string' || typeof url !== 'string' || typeof date !== 'string') return null;
  try {
    const href = new URL(url);
    if (!title || href.protocol !== 'https:' || href.username || href.password) return null;
    for (const key of [...href.searchParams.keys()]) {
      if (/^(?:utm_.+|fbclid|gclid|mc_cid|mc_eid)$/i.test(key)) href.searchParams.delete(key);
    }
    return { title, url: href.href, date: new Date(date).toISOString(), summary: typeof summary === 'string' ? summary : '' };
  } catch {
    return null;
  }
}

export function parseFeed(xml, { dateOnly = false, limit = newsItemsPerFeed, includeSummary = true } = {}) {
  if (!/<(?:rss|feed)\b/i.test(xml)) throw new Error('지원하는 RSS/Atom 문서가 아닙니다.');
  const items = [...xml.matchAll(/<(item|entry)\b[^>]*>([\s\S]*?)<\/\1>/gi)].slice(0, 30);
  const results = items.map(([, type, entry]) => {
    const atom = type.toLowerCase() === 'entry';
    const anchor = atom ? [...entry.matchAll(/<link\b[^>]*>/gi)].find(([tag]) => !/\brel\s*=/.test(tag) || /\brel\s*=\s*["']alternate["']/i.test(tag))?.[0] : null;
    const href = atom ? anchor?.match(/\bhref\s*=\s*["']([^"']+)["']/i)?.[1] ?? '' : field(entry, 'link');
    const pubDate = plain(atom ? field(entry, 'published') || field(entry, 'updated') : field(entry, 'pubDate') || field(entry, 'dc:date'));
    const calendarDate = dateOnly && pubDate.match(/^(\d{4})\.(\d{2})\.(\d{2})$/);
    return normalize({
      title: plain(field(entry, 'title')),
      url: decode(unwrap(href)).trim(),
      date: dateOnly ? (calendarDate ? `${calendarDate.slice(1).join('-')}T00:00:00+09:00` : '') : pubDate,
      summary: dateOnly || !includeSummary ? '' : excerpt(plain(field(entry, atom ? 'summary' : 'description'))),
    });
  }).filter(Boolean);
  if (!results.length) throw new Error('사용 가능한 게시물이 없습니다.');
  return [...new Map(results.map((item) => [item.url, item])).values()].slice(0, limit);
}

async function request(url, fetcher, headers = {}) {
  const attempt = () => fetcher(url, { signal: AbortSignal.timeout(15_000), headers: { 'User-Agent': 'Everyhub-Public-Feed-Reader/1.0', ...headers } });
  let response;
  try {
    response = await attempt();
  } catch (error) {
    if (!(error instanceof TypeError) && error.name !== 'TimeoutError') throw error;
    return attempt();
  }
  if (response.status === 429 || response.status >= 500) {
    const retryAfter = response.headers.get('Retry-After');
    const seconds = retryAfter ? (Number(retryAfter) || (Date.parse(retryAfter) - Date.now()) / 1000) : 0;
    if (seconds > 5) return response;
    await response.body?.cancel();
    if (seconds > 0) await new Promise(resolve => setTimeout(resolve, seconds * 1000));
    return attempt();
  }
  return response;
}

async function msitPressReleases(body, fetcher) {
  const candidates = parseFeed(body, { dateOnly: true, limit: 18 });
  const checked = await Promise.all(candidates.map(async (item) => {
    const url = new URL(item.url);
    if (url.origin !== 'https://www.msit.go.kr' || url.pathname !== '/bbs/view.do' ||
        url.searchParams.get('bbsSeqNo') !== '94' || !/^\d+$/.test(url.searchParams.get('nttSeqNo') ?? '')) return null;
    const response = await request(url, fetcher);
    if (!response.ok) throw new Error(`공공누리 원문 확인 HTTP ${response.status}`);
    if (response.url && new URL(response.url).origin !== url.origin) return null;
    const html = await response.text();
    return /<div class=["']open_mark["']>\s*<img\b[^>]*\bsrc=["']\/images\/user\/nuri-img01\.jpg["']/i.test(html) ? item : null;
  }));
  const items = checked.filter(Boolean).slice(0, newsItemsPerFeed);
  if (!items.length) throw new Error('공공누리 제1유형 게시물이 확인되지 않았습니다.');
  return items;
}

async function fetchFeed(feed, fetcher, cached, previousStatus) {
  // Re-check licence markings and HN story details even when their indexes have not changed.
  const headers = {};
  if (!feed.format && cached.length) {
    if (previousStatus.etag) headers['If-None-Match'] = previousStatus.etag;
    if (previousStatus.modified) headers['If-Modified-Since'] = previousStatus.modified;
  }
  const response = await request(feed.url, fetcher, headers);
  const validators = {
    etag: response.headers.get('etag') || (response.status === 304 ? previousStatus.etag : undefined),
    modified: response.headers.get('last-modified') || (response.status === 304 ? previousStatus.modified : undefined),
  };
  if (response.status === 304 && cached.length) return { items: cached, validators };
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  if (feed.format !== 'hn') {
    const body = await response.text();
    if (body.length > 2_000_000) throw new Error('RSS 응답이 너무 큽니다.');
    const items = feed.format === 'msit' ? await msitPressReleases(body, fetcher) : parseFeed(body, { includeSummary: false });
    return { items, validators };
  }
  const ids = (await response.json()).filter(Number.isSafeInteger).slice(0, 18);
  const results = await Promise.all(ids.map(async (id) => {
    const result = await request(`https://hacker-news.firebaseio.com/v0/item/${id}.json`, fetcher);
    if (!result.ok) throw new Error(`HTTP ${result.status}`);
    const item = await result.json();
    if (!item || item.type !== 'story' || item.dead || item.deleted || !Number.isFinite(item.time)) return null;
    return normalize({
      title: plain(item.title ?? ''),
      url: `https://news.ycombinator.com/item?id=${id}`,
      date: new Date(item.time * 1_000).toISOString(),
    });
  }));
  const items = results.filter(Boolean).slice(0, newsItemsPerFeed);
  if (!items.length) throw new Error('사용 가능한 게시물이 없습니다.');
  return { items, validators };
}

export async function readNewsSnapshot(base, fetcher = fetch) {
  const response = await request(new URL('news-data.json', base), fetcher);
  if (response.status === 404) return { feeds: {} };
  if (!response.ok) throw new Error(`이전 소식 스냅샷을 읽을 수 없습니다: HTTP ${response.status}`);
  const data = await response.json();
  if (!data || data.version !== 1 || !data.feeds || Array.isArray(data.feeds) || typeof data.feeds !== 'object') {
    throw new Error('이전 소식 스냅샷 형식이 올바르지 않습니다.');
  }
  return data;
}

export async function refreshNews(previous, { feeds = newsFeeds, fetcher = fetch, previousStatus = {}, now = new Date() } = {}) {
  const checkedAt = now.toISOString();
  const results = await Promise.all(feeds.map(async (feed) => {
    const old = (Array.isArray(previous[feed.id]) ? previous[feed.id] : []).map(normalize).filter(Boolean);
    const cached = old.map(item => ({ ...item, summary: '' }));
    const prior = previousStatus[feed.id] ?? {};
    try {
      const { items, validators } = await fetchFeed(feed, fetcher, cached, prior);
      return { id: feed.id, items, cached, old, status: { state: 'ok', lastSuccessAt: checkedAt, ...validators } };
    } catch (error) {
      return { id: feed.id, items: cached, cached, old, status: { ...prior, state: cached.length ? 'cached' : 'unavailable' }, error: error.message };
    }
  }));
  return {
    feeds: Object.fromEntries(results.map(({ id, items }) => [id, items])),
    checkedAt,
    status: Object.fromEntries(results.map(({ id, status }) => [id, status])),
    changed: results.some(({ items, old }) => JSON.stringify(items) !== JSON.stringify(old)),
    statusChanged: results.some(({ id, status }) => status.state !== previousStatus[id]?.state),
    failures: results.filter(({ error }) => error),
  };
}
