const assert = require('node:assert/strict');
const {chromium} = require(process.env.QABAS_PLAYWRIGHT || 'playwright');
const path = require('node:path');
const base = process.env.QABAS_RELEASE_URL || 'http://127.0.0.1:8764/qabas-learning/';
const stamp = Date.UTC(2026, 11, 5, 22);

async function main() {
  const browser = await chromium.launch({executablePath: process.env.QABAS_CHROME});
  try {
    for (const [width, height, theme] of [[320, 720, 'light'], [390, 844, 'dark'], [820, 1180, 'light'], [1366, 900, 'dark']]) {
      const context = await browser.newContext({viewport: {width, height}, colorScheme: theme, serviceWorkers: 'block'});
      await context.addInitScript(theme => {
        if (!localStorage.getItem('qabas-roles-v1')) localStorage.setItem('qabas-roles-v1', JSON.stringify({role: 'student'}));
        localStorage.setItem('qabas-appearance', theme);
      }, theme);
      const page = await context.newPage();
      const errors = [];
      page.on('pageerror', error => errors.push(error.message));
      await page.goto(base + '#progress', {waitUntil: 'domcontentloaded'});
      const profile = page.locator('.qprofile');
      await profile.getByRole('heading', {name: 'رحلتي التعليمية'}).waitFor();
      const portrait = profile.locator('.qprofile-banner .qabas-avatar');
      assert.equal(await portrait.getAttribute('data-avatar'), 'school-4-boy');
      await profile.getByRole('button', {name: 'غيّر الصورة الرمزية'}).click();
      const picker = page.getByRole('dialog', {name: 'اختر صورتك الرمزية'});
      assert.ok(await picker.locator('.qabas-avatar').evaluateAll(items =>
        items.length === 4 && items.every(item => item.offsetWidth >= 48 && item.offsetHeight === item.offsetWidth)));
      if (process.env.QABAS_PROFILE_SHOTS) {
        await picker.screenshot({path: path.join(process.env.QABAS_PROFILE_SHOTS, 'avatars-' + width + '-' + theme + '.png')});
      }
      await picker.getByRole('button', {name: 'طالبة بالزي البحريني الشعبي'}).click();
      await picker.waitFor({state: 'hidden'});
      assert.equal(await portrait.getAttribute('data-avatar'), 'heritage-girl');
      await profile.getByRole('tab', {name: 'إنجازاتي'}).click();
      assert.equal(await profile.locator('.qprofile-badges [data-earned="false"]').count(), 9);
      await profile.getByRole('tab', {name: 'إنجازاتي'}).press('ArrowLeft');
      assert.equal(await profile.getByRole('tab', {name: 'تقاريري'}).getAttribute('aria-selected'), 'true');
      await page.evaluate(stamp => {
        QabasRoles.storage.setItem('qabas-learning-attempts-v1', JSON.stringify([
          {id: 'timss4math', mode: 'practice', total: 1, score: 1, date: stamp, missed: []},
          {id: 'timss8science', mode: 'simulation', total: 2, score: 2, date: stamp, missed: []},
        ]));
      }, stamp);
      await page.goto(base + '#training');
      await page.goto(base + '#progress');
      const celebration = page.locator('.qprofile-dialog[open]');
      await celebration.getByRole('heading', {name: 'لؤلؤة المعرفة'}).waitFor();
      await celebration.getByRole('button', {name: 'واصل رحلتك'}).click();
      await page.reload();
      await profile.waitFor();
      assert.equal(await celebration.count(), 0);
      assert.equal(await portrait.getAttribute('data-avatar'), 'heritage-girl');
      await profile.getByRole('tab', {name: 'إنجازاتي'}).click();
      assert.deepEqual(await profile.locator('.qprofile-badges [data-earned="true"]').evaluateAll(items => items.map(item => item.dataset.badge)), ['pearl']);
      await profile.getByLabel('عرض إنجازات الصف').selectOption('8');
      assert.equal(await portrait.getAttribute('data-avatar'), 'school-8-boy');
      assert.deepEqual(await profile.locator('.qprofile-badges [data-earned="true"]').evaluateAll(items => items.map(item => item.dataset.badge)), ['summit']);
      await profile.getByLabel('عرض إنجازات الصف').selectOption('4');
      const backup = await page.evaluate(async () => {
        const packet = await QabasProgress.createBackup();
        const restored = await QabasProgress.openBackup(new File([packet.text], packet.name, {type: 'application/json'}));
        return {awards: JSON.parse(packet.text).achievements, restored: restored.data.attempts.length};
      });
      assert.equal(backup.restored, 2);
      assert.equal(backup.awards[4][0].id, 'pearl');
      assert.equal(backup.awards[8][0].id, 'summit');
      await profile.locator('.qprofile-badges button').first().click();
      await celebration.getByRole('button', {name: 'إغلاق', exact: true}).press('Escape');
      await celebration.waitFor({state: 'hidden'});
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1));
      if (process.env.QABAS_PROFILE_SHOTS) {
        await profile.screenshot({path: path.join(process.env.QABAS_PROFILE_SHOTS, 'student-' + width + '-' + theme + '.png')});
      }
      await page.goto(base + '#qb-lessons-timss4math');
      const learningAvatar = page.locator('.qv2-context-art[data-avatar="school-4-girl"]');
      await learningAvatar.waitFor();
      assert.ok(await learningAvatar.evaluate(el => Math.abs(el.offsetWidth - el.offsetHeight) <= 1));
      assert.ok(await page.evaluate(async () => {
        const files = ['school', 'heritage'];
        return (await Promise.all(files.map(async file => {
          const image = new Image();
          image.src = './assets/visual-v2/avatars/' + file + '.webp';
          await image.decode();
          return image.naturalWidth === 640 && image.naturalHeight === 640;
        }))).every(Boolean);
      }));

      await page.evaluate(() => {
        const settings = JSON.parse(localStorage.getItem('qabas-roles-v1'));
        localStorage.setItem('qabas-roles-v1', JSON.stringify({...settings, role: 'parent'}));
      });
      await page.goto(base + '#qabas-guide');
      await page.reload();
      const cards = page.locator('#qabasGuideCards[data-role=parent] [data-home-tier=primary] .home-card');
      assert.equal(await cards.count(), 2);
      const bounds = await cards.evaluateAll(items => items.map(item => ({
        top: item.offsetTop, bottom: item.offsetTop + item.offsetHeight, width: item.offsetWidth,
      })));
      assert.ok(width < 624 ? bounds[0].bottom <= bounds[1].top : bounds[0].top === bounds[1].top,
        JSON.stringify({width, bounds}));
      assert.ok(Math.abs(bounds[0].width - bounds[1].width) <= 1);
      await cards.first().click();
      assert.equal(await portrait.getAttribute('data-avatar'), 'heritage-girl');
      await profile.getByRole('tab', {name: 'الإنجازات'}).click();
      assert.equal(await profile.locator('.qprofile-badges [data-badge="pearl"]').getAttribute('data-earned'), 'true');
      assert.equal(await celebration.count(), 0);
      if (process.env.QABAS_PROFILE_SHOTS) {
        await profile.screenshot({path: path.join(process.env.QABAS_PROFILE_SHOTS, 'parent-' + width + '-' + theme + '.png')});
      }
      await page.goto(base + '#progress~reports');
      await profile.getByRole('tab', {name: 'التقارير'}).waitFor();
      assert.equal(await profile.getByRole('tab', {name: 'التقارير'}).getAttribute('aria-selected'), 'true');
      assert.deepEqual(errors, []);
      await context.close();
      console.log('Pass', width, height, theme);
    }
  } finally { await browser.close(); }
}

main().catch(error => { console.error(error); process.exitCode = 1; });
