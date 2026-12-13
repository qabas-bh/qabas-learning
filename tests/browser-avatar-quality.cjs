const assert = require('node:assert/strict');
const path = require('node:path');
const {chromium} = require(process.env.QABAS_PLAYWRIGHT || 'playwright');

const base = process.env.QABAS_RELEASE_URL || 'http://127.0.0.1:8764/qabas-learning/';
const out = process.env.QABAS_PROFILE_SHOTS;
const cells = {small:96,medium:240,large:360};

async function verifyAssets(page) {
  const results = await page.evaluate(async cells => {
    const results = [];
    for (const [sheet, columns, rows] of [['grade-4',4,3],['grade-8',4,3],['heritage',2,1]]) {
      for (const [tier, size] of Object.entries(cells)) {
        const image = new Image();
        image.src = './assets/visual-v2/avatars/' + sheet + '-hd-' + tier + '.webp';
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(image,0,0);
        const alpha = (x,y) => ctx.getImageData(x,y,1,1).data[3];
        const separated = Array.from({length:columns*rows},(_, index) => {
          const x = (index%columns)*size;
          const y = Math.floor(index/columns)*size;
          return alpha(x+Math.floor(size/2),y+Math.floor(size/2)) >= 250 &&
            alpha(x+2,y+2) <= 8 && alpha(x+size-3,y+2) <= 8;
        }).every(Boolean);
        results.push({sheet,tier,width:canvas.width,height:canvas.height,
          expectedWidth:columns*size,expectedHeight:rows*size,separated});
      }
    }
    return results;
  }, cells);
  for (const {sheet,tier,width,height,expectedWidth,expectedHeight,separated} of results) {
    assert.deepEqual([width,height,separated],[expectedWidth,expectedHeight,true],sheet+' '+tier);
  }
}

async function verifyProfileSurfaces(page, dpr) {
  await page.getByRole('button',{name:'غيّر الصورة الرمزية'}).click();
  const chooser = page.getByRole('dialog',{name:'اختر صورتك الرمزية'});
  const failures = await chooser.evaluate(async (dialog, dpr) => {
    const {avatarOptions,setAvatar} = await import('./qabas-avatar-library.mjs');
    const issues = [];
    const matches = (avatar, id, tier) => avatar?.dataset.avatar === id &&
      getComputedStyle(avatar).backgroundImage.includes('-hd-'+tier+'.webp') &&
      Math.abs(avatar.offsetWidth-avatar.offsetHeight) <= 1;
    const profile = document.querySelector('.qprofile');
    const preview = dialog.querySelector('.qprofile-avatar-preview .qabas-avatar');
    if (preview.offsetWidth < 76 || preview.offsetWidth*dpr > 360) issues.push('preview dimensions');
    for (const option of avatarOptions()) {
      const tile = dialog.querySelector('[data-choice="'+option.id+'"]');
      if (!matches(tile?.querySelector('.qabas-avatar'),option.id,'medium')) issues.push(option.id+' picker');
      tile?.click();
      if (!matches(preview,option.id,'large')) issues.push(option.id+' preview');
      const grade = profile.querySelector('.qprofile-grade select');
      grade.value = option.grade;
      grade.dispatchEvent(new Event('change'));
      if (!setAvatar(option.grade,option.id)) issues.push(option.id+' storage');
      if (!matches(profile.querySelector('.qprofile-banner .qabas-avatar'),option.id,'large')) issues.push(option.id+' profile');
      if (!matches(document.querySelector('#qabasRoleHomeTitle .qabas-avatar'),option.id,dpr<=2?'small':'medium'))
        issues.push(option.id+' header');
    }
    return issues;
  }, dpr);
  assert.deepEqual(failures,[]);
  await chooser.getByRole('button',{name:'إغلاق',exact:true}).click();

  await page.evaluate(()=>{
    const setting = JSON.parse(localStorage.getItem('qabas-roles-v1'));
    localStorage.setItem('qabas-roles-v1',JSON.stringify({...setting,role:'parent'}));
  });
  await page.goto(base+'#progress');
  await page.reload();
  await page.locator('.family-progress .qprofile-banner .qabas-avatar').waitFor();
  const parent = await page.evaluate(async () => {
    const {avatarOptions,avatarKey} = await import('./qabas-avatar-library.mjs');
    const issues = [];
    for (const option of avatarOptions()) {
      QabasRoles.familyStores.learner.setItem(avatarKey,JSON.stringify({[option.grade]:option.id,lastGrade:option.grade}));
      renderFamilyProgress('timss'+option.grade+'math');
      await new Promise(requestAnimationFrame);
      const avatar = document.querySelector('.family-progress .qprofile-banner .qabas-avatar');
      if (avatar?.dataset.avatar !== option.id ||
          !getComputedStyle(avatar).backgroundImage.includes('-hd-large.webp')) issues.push(option.id);
    }
    return issues;
  });
  assert.deepEqual(parent,[]);
}

async function main() {
  const browser = await chromium.launch({executablePath:process.env.QABAS_CHROME});
  try {
    for (const [width,dpr,theme] of [[360,3,'light'],[1366,1,'light'],[360,2,'dark'],[1366,1,'dark']]) {
      const context = await browser.newContext({viewport:{width,height:900},colorScheme:theme,deviceScaleFactor:dpr,serviceWorkers:'block'});
      try {
        await context.addInitScript(theme => {
          if (!localStorage.getItem('qabas-roles-v1')) localStorage.setItem('qabas-roles-v1',JSON.stringify({role:'student'}));
          localStorage.setItem('qabas-appearance',theme);
        }, theme);
        const page = await context.newPage();
        await page.goto(base+'#progress');
        await page.locator('.qprofile .qabas-avatar').waitFor();
        if (width===1366 && theme==='light') await verifyAssets(page);
        await verifyProfileSurfaces(page,dpr);
        const rendered = await page.evaluate(async () => {
          const {avatarOptions,avatarArt} = await import('./qabas-avatar-library.mjs');
          const gallery = document.createElement('main');
          gallery.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,340px),1fr));gap:1rem;padding:.5rem';
          const art = avatarOptions().concat([{id:'national-boy',grade:'national',label:'احتفاء'},
            {id:'national-girl',grade:'national',label:'احتفاء'}]);
          for (const grade of ['4','8','national']) {
            const group = document.createElement('section');
            const title = document.createElement('h2');
            title.textContent = {'4':'الصف الرابع','8':'الصف الثامن',national:'احتفاء'}[grade];
            group.append(title);
            for (const option of art.filter(option=>option.grade===grade)) {
              const row = document.createElement('div');
              row.style.cssText = 'display:flex;align-items:center;justify-content:space-evenly;gap:.25rem;min-height:124px;border-block-end:1px solid var(--interior-line)';
              for (const [kind,size] of [['qabas-role-inline-art',36],['qabas-avatar-card',68],['qprofile-pose',120]]) {
                const portrait = avatarArt(option.id,kind);
                portrait.style.inlineSize = size+'px';
                row.append(portrait);
              }
              group.append(row);
            }
            gallery.append(group);
          }
          document.body.replaceChildren(gallery);
          return [...gallery.querySelectorAll('.qabas-avatar')].map(avatar=>{
            const style = getComputedStyle(avatar);
            return {size:avatar.offsetWidth,height:avatar.offsetHeight,round:style.borderRadius,image:style.backgroundImage};
          });
        });
        assert.equal(rendered.length, 78);
        for (const {size,height,round,image} of rendered) {
          assert.equal(height,size);
          assert.equal(round,'50%');
          const tier = size===120 ? 'large' : size===36 && dpr<=2 ? 'small' : 'medium';
          assert.ok(image.includes('-'+tier+'.webp'), image);
        }
        const urls = [...new Set(rendered.map(row=>row.image.slice(5,-2)))];
        await page.evaluate(async urls => {
          await Promise.all(urls.map(async url=>{
            const image = new Image();
            image.src = url;
            await image.decode();
          }));
        }, urls);
        if (out) await page.screenshot({path:path.join(out,`avatar-quality-${width}-${dpr}x-${theme}.png`),fullPage:true,scale:'css'});
        console.log(`26 portraits, three circle sizes, ${width}px, DPR ${dpr}, ${theme}`);
      } finally { await context.close(); }
    }
  } finally { await browser.close(); }
}

main().catch(error=>{console.error(error);process.exitCode=1;});
