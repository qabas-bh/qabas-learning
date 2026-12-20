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
      await page.goto(base + '#qabas-guide', {waitUntil: 'domcontentloaded'});
      const profileEntry = page.getByRole('link', {name:'ملفي الشخصي', exact:true});
      const headerAvatar = profileEntry.locator('.qabas-avatar');
      await headerAvatar.waitFor();
      assert.equal(await page.locator('#qabasGuideCards [data-qabas-destination="progress"]').count(), 0);
      assert.equal(await page.locator('#qv2-role-hero .qabas-avatar').count(), 0);
      assert.equal(await page.locator('#qabasRoleHomeTitle .qabas-avatar').count(), 0);
      assert.match(await page.locator('#qabasRoleHomeTitle .qabas-role-inline-art').getAttribute('src'), /welcome\.webp$/);
      const widthInPx = (await headerAvatar.boundingBox()).width;
      assert.equal(widthInPx, width <= 780 ? 44 : 52);
      const bar = page.locator('[data-qabas-role-switch]');
      const title = await bar.locator('#qabasRoleHomeTitle').boundingBox();
      const change = await bar.locator('[data-role-choose]').boundingBox();
      const entry = await profileEntry.boundingBox();
      assert.ok(entry.x >= 0 && entry.x + entry.width <= change.x && change.x + change.width <= title.x);
      assert.ok(entry.height >= 44 && Math.abs(entry.y + entry.height/2 - change.y - change.height/2) <= 1);
      assert.deepEqual(await page.locator('#qabasGuideCards [data-home-tier="learning"] > .home-card').evaluateAll(cards=>
        cards.map(card=>card.dataset.qabasDestination)),
      ['learning-hub~learn','games','learning-hub~test','learning-hub~labs','daily','mastery','timss']);
      await profileEntry.click();
      await page.waitForURL('**/#progress');
      const profile = page.locator('.qprofile');
      await profile.getByRole('heading', {name: 'رحلتي التعليمية'}).waitFor();
      const portrait = profile.locator('.qprofile-banner .qabas-avatar');
      assert.equal(await portrait.getAttribute('data-avatar'), 'grade4_boy_uniform_01');
      await profile.getByRole('button', {name: 'غيّر الصورة الرمزية'}).click();
      const picker = page.getByRole('dialog', {name: 'اختر صورتك الرمزية'});
      assert.equal(await picker.getByLabel('الصف', {exact:true}).inputValue(), '');
      for (const grade of ['4','8']) {
        assert.equal(await picker.locator('[data-grade="'+grade+'"] [data-choice]').count(), 20);
      }
      assert.ok(await picker.locator('.qprofile-avatar-options .qabas-avatar').evaluateAll(items =>
        items.length === 40 && items.every(item => item.offsetWidth >= 48 && item.offsetHeight === item.offsetWidth)));
      assert.doesNotMatch(await picker.innerText(),/محجب[ةه]/u);
      for (const id of ['grade4_girl_extra_calm','grade4_girl_extra_bright','grade8_girl_extra_poised','grade8_girl_extra_creative']) {
        assert.equal(await picker.locator('[data-choice="'+id+'"]').count(), 0);
      }
      assert.equal(await picker.getByLabel('فئة الصورة').locator('option[value="extra"]').count(), 0);
      assert.equal(await picker.getByRole('heading',{name:'خيارات إضافية'}).count(), 0);
      await picker.getByLabel('عرض الشخصيات').selectOption('girl');
      assert.equal(await picker.locator('[data-choice]').count(), 28);
      await picker.getByLabel('فئة الصورة').selectOption('traditional');
      assert.equal(await picker.locator('[data-choice]').count(), 4);
      await picker.getByLabel('الصف', {exact:true}).selectOption('4');
      assert.equal(await picker.locator('[data-choice]').count(), 2);
      if (process.env.QABAS_PROFILE_SHOTS) {
        await picker.screenshot({path: path.join(process.env.QABAS_PROFILE_SHOTS, 'avatars-' + width + '-' + theme + '.png')});
      }
      await picker.getByRole('button', {name: 'النشل العنابي'}).click();
      assert.equal(await picker.locator('.qprofile-avatar-preview .qabas-avatar').getAttribute('data-avatar'), 'grade4_girl_traditional_01');
      assert.equal(await portrait.getAttribute('data-avatar'), 'grade4_boy_uniform_01');
      await picker.getByRole('button', {name:'حفظ الصورة الرمزية'}).click();
      await picker.waitFor({state: 'hidden'});
      assert.equal(await portrait.getAttribute('data-avatar'), 'grade4_girl_traditional_01');
      assert.equal(await page.locator('[data-student-profile] .qabas-avatar').getAttribute('data-avatar'), 'grade4_girl_traditional_01');
      await profile.getByRole('tab', {name: 'إنجازاتي'}).click();
      assert.equal(await profile.locator('.qprofile-badges [data-earned="false"]').count(), 9);
      await profile.getByRole('tab', {name: 'إنجازاتي'}).press('ArrowLeft');
      assert.equal(await profile.getByRole('tab', {name: 'تقاريري'}).getAttribute('aria-selected'), 'true');
      const fallbacks = await page.evaluate(async () => {
        const {avatarId, avatarKey} = await import('./qabas-avatar-library.mjs');
        const store = QabasRoles.familyStores.learner;
        const saved = store.getItem(avatarKey);
        const results = [];
        for (const [grade,id] of [['4','grade4_girl_extra_calm'],['4','grade4_girl_extra_bright']]) {
          store.setItem(avatarKey, JSON.stringify({[grade]:id}));
          results.push(avatarId(grade));
        }
        store.setItem(avatarKey, saved);
        return results;
      });
      assert.deepEqual(fallbacks, ['grade4_girl_uniform_01','grade4_girl_uniform_01']);
      await page.evaluate(({stamp, removedAvatar}) => {
        const avatars = JSON.parse(QabasRoles.storage.getItem('qabas-student-avatars-v1'));
        QabasRoles.storage.setItem('qabas-student-avatars-v1', JSON.stringify({...avatars, 8:removedAvatar}));
        QabasRoles.storage.setItem('qabas-learning-attempts-v1', JSON.stringify([
          {id: 'timss4math', mode: 'practice', total: 1, score: 1, date: stamp, missed: []},
          {id: 'timss8science', mode: 'simulation', total: 2, score: 2, date: stamp, missed: []},
        ]));
      }, {stamp, removedAvatar:theme === 'light' ? 'grade8_girl_extra_poised' : 'grade8_girl_extra_creative'});
      await page.goto(base + '#training');
      assert.equal(await headerAvatar.getAttribute('data-avatar'), 'grade4_girl_traditional_01');
      await profileEntry.focus();
      await profileEntry.press('Enter');
      await page.waitForURL('**/#progress');
      const celebration = page.locator('.qprofile-dialog[open]');
      await celebration.getByRole('heading', {name: 'لؤلؤة المعرفة'}).waitFor();
      await celebration.getByRole('button', {name: 'واصل رحلتك'}).click();
      await page.reload();
      await profile.waitFor();
      assert.equal(await celebration.count(), 0);
      assert.equal(await headerAvatar.getAttribute('data-avatar'), 'grade4_girl_traditional_01');
      assert.equal(await portrait.getAttribute('data-avatar'), 'grade4_girl_traditional_01');
      await profile.getByRole('tab', {name: 'إنجازاتي'}).click();
      assert.deepEqual(await profile.locator('.qprofile-badges [data-earned="true"]').evaluateAll(items => items.map(item => item.dataset.badge)), ['pearl']);
      await profile.getByLabel('عرض إنجازات الصف').selectOption('8');
      assert.equal(await portrait.getAttribute('data-avatar'), 'grade8_girl_uniform_01');
      await profile.getByRole('button', {name: 'غيّر الصورة الرمزية'}).click();
      assert.equal(await picker.getByLabel('الصف', {exact:true}).inputValue(), '8');
      await picker.getByLabel('فئة الصورة').selectOption('interest');
      assert.equal(await picker.locator('[data-choice]').count(), 7);
      await picker.getByRole('button', {name:'المبتكرة'}).click();
      await picker.getByRole('button', {name:'إغلاق',exact:true}).click();
      assert.equal(await portrait.getAttribute('data-avatar'), 'grade8_girl_uniform_01');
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
      const learningAvatar = page.locator('.qv2-context-art[data-avatar="grade4_girl_uniform_01"]');
      await learningAvatar.waitFor({state:'attached'});
      assert.equal(await learningAvatar.isVisible(),false);
      await profileEntry.locator('.qabas-avatar').waitFor();
      assert.ok(await page.evaluate(async () => {
        const files = ['grade-4-hd-large', 'grade-8-hd-large'];
        return (await Promise.all(files.map(async file => {
          const image = new Image();
          image.src = './assets/visual-v2/avatars/' + file + '.webp';
          await image.decode();
          return image.naturalWidth === 1440 && image.naturalHeight === 1800;
        }))).every(Boolean);
      }));

      await page.evaluate(() => {
        const settings = JSON.parse(localStorage.getItem('qabas-roles-v1'));
        localStorage.setItem('qabas-roles-v1', JSON.stringify({...settings, role: 'parent'}));
      });
      await page.goto(base + '#qabas-guide');
      await page.reload();
      assert.equal(await profileEntry.isVisible(), false);
      const cards = page.locator('#qabasGuideCards[data-role=parent] [data-home-tier=primary] .home-card');
      assert.equal(await cards.count(), 2);
      assert.equal(await page.locator('#qv2-role-hero .qabas-avatar-welcome').getAttribute('data-avatar'), 'grade4_girl_traditional_01');
      const bounds = await cards.evaluateAll(items => items.map(item => ({
        top: item.offsetTop, bottom: item.offsetTop + item.offsetHeight, width: item.offsetWidth,
      })));
      assert.ok(width < 624 ? bounds[0].bottom <= bounds[1].top : bounds[0].top === bounds[1].top,
        JSON.stringify({width, bounds}));
      assert.ok(Math.abs(bounds[0].width - bounds[1].width) <= 1);
      await cards.first().click();
      assert.equal(await portrait.getAttribute('data-avatar'), 'grade4_girl_traditional_01');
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
