import { appendFile, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { site } from './site.config.mjs';
import { readNewsSnapshot, refreshNews } from './src/news.mjs';

export async function prepareNews(base, revision, newsOnly) {
  const previous = await readNewsSnapshot(base);
  if (newsOnly && (!revision || revision !== previous.revision)) {
    console.log('News-only deploy skipped: this site revision has not passed full Pages deployment yet.');
    return null;
  }
  const result = await refreshNews(previous.feeds, { previousStatus: previous.status ?? {} });
  for (const { id, error, cached } of result.failures) console.warn(`News feed ${id}: ${error}; retaining ${cached.length} cached items`);
  const items = Object.values(result.feeds).reduce((count, feed) => count + feed.length, 0);
  // Publish status transitions immediately and periodically publish a fresh check
  // even when the article lists and feed health stay the same.
  const fresh = Date.parse(result.checkedAt) - Date.parse(previous.checkedAt) < 45 * 60_000;
  const skip = newsOnly && !result.changed && !result.statusChanged && fresh;
  const summary = `News: ${items} items, ${result.failures.length} feed failures, changed=${result.changed}, statusChanged=${result.statusChanged}`;
  console.log(summary);
  if (process.env.GITHUB_ACTIONS === 'true') console.log(`::notice::${summary}${skip ? ' | Recent unchanged snapshot; deployment skipped.' : ''}`);
  if (skip) return null;
  return { version: 1, revision, baseURL: new URL(base).href, feeds: result.feeds, checkedAt: result.checkedAt, status: result.status };
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const base = new URL(site.baseURL);
  if (!base.pathname.endsWith('/')) base.pathname += '/';
  const snapshot = await prepareNews(base, process.env.GITHUB_SHA, process.env.NEWS_ONLY === '1');
  if (snapshot) await writeFile('.news-prepared.json', JSON.stringify(snapshot));
  if (process.env.GITHUB_OUTPUT) await appendFile(process.env.GITHUB_OUTPUT, `publish=${Boolean(snapshot)}\n`);
}
