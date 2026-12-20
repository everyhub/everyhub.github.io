import assert from 'node:assert/strict';
import test from 'node:test';
import { studioApps, studioPath, studioWebglEditors } from '../src/studio-config.mjs';
import { studioPages } from '../src/studio-pages.mjs';
import { navigationGroups } from '../src/navigation.mjs';

test('스튜디오는 독립된 최상위 메뉴로 7개 편집기에 연결된다', () => {
  const group = navigationGroups.find(({ path }) => path === studioPath);
  assert.equal(group?.name, '크리에이티브 스튜디오');
  assert.equal(group.items.length, 7);
  assert.equal(new Set(group.items.map(app => app.path)).size, 7);
  const notices = Object.fromEntries(studioApps.map(app => [app.id, { license: 'MIT test & copyright', notice: 'Third party <notice>' }]));
  const pages = studioPages({ baseURL: 'https://example.com/', adsenseAccount: 'ca-pub-test' }, notices);
  assert.equal(pages.length, 15);
  for (const app of studioApps) {
    assert.match(app.sha256, /^[a-f0-9]{64}$/);
    const editor = pages.find(page => page.path === app.path)?.html;
    assert.ok(editor.includes(`data-editor="../../studio-runtime/${app.id}/${app.version}/editor.html"`));
    assert.match(editor, /data-studio-cancel hidden/);
    assert.equal(editor.includes('data-studio-renderer="webgl"'), studioWebglEditors.has(app.id));
    assert.match(editor, /새 탭으로 열기/);
    assert.match(editor, /data-window-group="default"/);
    assert.equal((editor.match(/class="studio-window-link"/g) ?? []).length, 2 * (1 + Number(studioWebglEditors.has(app.id)) + Number(['photocraft','pdfcraft','vectorcraft','filmcraft'].includes(app.id)) + Number(studioWebglEditors.has(app.id) && ['photocraft','pdfcraft','vectorcraft','filmcraft'].includes(app.id))));
    assert.doesNotMatch(editor.split('</header>')[0], /play-head-link/);
    assert.match(editor, /href="\.\/window\/\?open=1" target="_blank" rel="noopener noreferrer" data-studio-window/);
    assert.equal(editor.includes('href="./window/?open=1&amp;lang=ko"'), ['photocraft', 'pdfcraft', 'vectorcraft', 'filmcraft'].includes(app.id));
    const detached = pages.find(page => page.path === app.path + 'window/');
    assert.ok(detached.noindex);
    assert.match(detached.html, /data-ad-free="true"/);
    assert.match(detached.html, /name="robots" content="noindex,nofollow"/);
    assert.doesNotMatch(detached.html, /google-adsense-account|adsbygoogle|data-studio-window/);
    assert.ok(detached.html.includes(`data-editor="../../../studio-runtime/${app.id}/${app.version}/editor.html"`));
    assert.match(detached.html, /sandbox="allow-scripts allow-downloads"/);
    assert.match(editor, /google-adsense-account/);
    assert.match(editor, /data-studio-prepared-bytes="0"/);
    assert.match(editor, /sandbox="allow-scripts allow-downloads"/);
    assert.doesNotMatch(editor, /<iframe[^>]*\ssrc=/);
    assert.match(editor, /clipboard-read 'none'; clipboard-write 'none'/);
    assert.match(editor, /<details class="studio-legal">/);
    assert.match(editor, /MIT test &amp; copyright/);
    assert.match(editor, /Third party &lt;notice&gt;/);
    assert.equal(editor.includes('data-studio-language="ko"'), ['photocraft', 'pdfcraft', 'vectorcraft', 'filmcraft'].includes(app.id));
  }
});
