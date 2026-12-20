import test from 'node:test';
import assert from 'node:assert/strict';
import { studioApps } from '../src/studio-config.mjs';
import { studioGuides } from '../src/studio-guides.mjs';
import { studioPages } from '../src/studio-pages.mjs';
const config = { baseURL:'https://example.com/' };
test('every studio editor has a unique practical example with result verification and limitations', () => {
  assert.deepEqual(Object.keys(studioGuides).sort(),studioApps.map(a=>a.id).sort());
  const pages=studioPages(config);
  assert.equal(new Set(Object.values(studioGuides).map(g=>g.title)).size,studioApps.length);
  for (const app of studioApps) {
    const guide=studioGuides[app.id];
    const {html}=pages.find(p=>p.path===app.path);
    assert.ok(html.includes(guide.title));
    assert.ok(html.includes(guide.verify));
    assert.ok(html.includes(guide.limit));
    assert.ok(html.includes('href="../../'+guide.related+'"'));
    assert.equal(guide.steps.length,3);
    assert.ok(!pages.find(p=>p.path===app.path+'window/').html.includes('class="panel studio-example"'));
    assert.ok(html.includes('data-studio-window'));
    assert.ok(html.includes('studio-window-groups'));
  }
});
