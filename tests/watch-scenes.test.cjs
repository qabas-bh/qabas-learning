const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const {fileURLToPath} = require('node:url');
const root = path.resolve(__dirname, '..');

test('watch artwork stays local, precached and uniquely addressed across players', async () => {
  const {published} = await import('../visual-lessons/catalog.mjs');
  const worker = fs.readFileSync(path.join(root,'service-worker.js'),'utf8');
  assert.match(worker, /'scene-art\.mjs'/);
  const ids = new Set();
  for (const lesson of Object.values(published)) {
    lesson.steps.forEach((_,i) => {
      for (let instance=0; instance<2; instance++) {
        const svg = lesson.visual(i);
        for (const [,url] of svg.matchAll(/<image[^>]* href="([^"]+\/labs\/[^"]+)"/g)) {
          const file = fileURLToPath(url);
          const rel = path.relative(root,file).split(path.sep).join('/');
          assert.ok(rel.startsWith('labs/') && fs.existsSync(file),rel);
          assert.ok(worker.includes('./'+rel),rel);
        }
        for (const [,id] of svg.matchAll(/<pattern id="(qvl-art-\d+)"/g)) {
          assert.ok(!ids.has(id) && svg.includes('url(#'+id+')'));
          ids.add(id);
        }
      }
    });
  }
  assert.ok(ids.size > 0);
});

test('wetland sequence, model of breathing and division preserve their teaching targets', async () => {
  const {published:p} = await import('../visual-lessons/catalog.mjs');
  const wet=p['timss4science|7-2'];
  for (const [i,y] of [0,768,1536].entries()) {
    assert.ok(wet.visual(i).includes('viewBox="0 '+y+' 1536 768"'));
  }
  const lungs=p['timss8science|3-2'];
  assert.match(lungs.visual(0),/qvl-inhale.*qvl-sc-breathe-down/s);
  assert.match(lungs.visual(1),/qvl-exhale.*qvl-sc-breathe-up/s);
  const divide=p['timss4math|7-1'];
  assert.equal(divide.visual(1).match(/class="qvl-pencil"/g).length,64);
  assert.equal(divide.visual(2).match(/class="qvl-pencil"/g).length,65);
});
