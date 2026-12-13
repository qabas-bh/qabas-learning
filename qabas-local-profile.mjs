import './qabas-profile-achievements.js';

const styles = document.createElement('link');
styles.rel = 'stylesheet';
styles.href = new URL('./qabas-local-profile.css', import.meta.url);
document.head.append(styles);

const art = new URL('./assets/visual-v2/', import.meta.url);
const receiptsKey = 'qabas-profile-celebrations-v1';
const numerals = new Intl.NumberFormat('ar-BH-u-nu-arab');
const dates = new Intl.DateTimeFormat('ar-BH-u-nu-arab', {dateStyle: 'medium', timeZone: 'Asia/Bahrain'});
const mounted = new WeakSet();
const detail = document.getElementById('detailView');

function node(tag, className, content) {
  const result = document.createElement(tag);
  if (className) result.className = className;
  if (content !== undefined) result.textContent = content;
  return result;
}

function pose(name) {
  const image = node('img', 'qprofile-pose');
  image.alt = '';
  image.src = new URL('mascot/' + name + '.webp', art);
  return image;
}

function badgeArt(row) {
  const figure = node('span', 'qprofile-badge-art');
  figure.dataset.badge = row.id;
  figure.dataset.earned = row.earned;
  figure.setAttribute('aria-hidden', 'true');
  return figure;
}

function badgeProgress(row) {
  return numerals.format(row.count) + ' من ' + numerals.format(row.target);
}

function presentBadge(page, row, trigger, celebration = false) {
  const dialog = node('dialog', 'qdoc-dialog qprofile-dialog');
  const heading = node('h2', '', row.label);
  heading.id = 'qprofile-dialog-title';
  dialog.setAttribute('aria-labelledby', heading.id);
  const illustration = node('div', 'qprofile-dialog-art');
  illustration.append(badgeArt(row));
  if (celebration) illustration.append(pose('celebrate'));
  const action = node('button', 'btn', celebration ? 'واصل رحلتك' : 'إغلاق');
  action.type = 'button';
  action.dataset.actionIcon = celebration ? 'next' : 'close';
  action.autofocus = true;
  dialog.append(heading, illustration, node('p', '', celebration ? 'أحسنت! أضفت إنجازًا جديدًا إلى رحلتك.' : row.condition),
    node('p', '', (row.earned ? 'مكتسبة' : badgeProgress(row)) + (row.date ? ' · ' + dates.format(row.date) : '')), action);
  action.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    dialog.remove();
    trigger?.focus({preventScroll: true});
  }, {once: true});
  page.append(dialog);
  QabasActionDialog.present(dialog);
}

function playCelebration() {
  try {
    if (QabasRoles.storage.getItem('bahrain-drive-v1:audio') !== 'on') return;
    const Audio = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Audio) return;
    const context = new Audio();
    const melody = context.createOscillator();
    const gain = context.createGain();
    const start = context.currentTime;
    melody.frequency.setValueAtTime(523, start);
    melody.frequency.setValueAtTime(659, start + .12);
    gain.gain.setValueAtTime(.035, start);
    gain.gain.exponentialRampToValueAtTime(.001, start + .33);
    melody.connect(gain).connect(context.destination);
    melody.onended = () => context.close();
    melody.start(start);
    melody.stop(start + .34);
  } catch { /* The visual celebration is available without audio. */ }
}

function nextCelebration(model, grade, identity) {
  try {
    const saved = JSON.parse(QabasRoles.storage.getItem(receiptsKey) || '{}');
    const key = grade + ':' + QabasMastery.promptKey({prompt: identity.name + '|' + identity.section});
    const seen = Array.isArray(saved[key]) ? saved[key] : [];
    const row = model.badges.find(badge => badge.earned && !seen.includes(badge.id));
    if (!row || !QabasPrivacyData.canWrite(receiptsKey)) return null;
    return {row, acknowledge() {
      const current = JSON.parse(QabasRoles.storage.getItem(receiptsKey) || '{}');
      const receipts = Array.isArray(current[key]) ? current[key] : [];
      if (receipts.includes(row.id) || !QabasPrivacyData.canWrite(receiptsKey)) return false;
      QabasRoles.storage.setItem(receiptsKey, JSON.stringify({...current, [key]: [...receipts, row.id]}));
      return true;
    }};
  } catch { return null; }
}

function renderBadges(page, panel, model, parent) {
  const grid = node('div', 'qprofile-badges');
  for (const row of model.badges) {
    const button = node('button', 'qprofile-badge');
    button.type = 'button';
    button.dataset.actionIcon = 'none';
    button.append(badgeArt(row), node('strong', '', row.label), node('small', '', row.condition),
      node('bdi', '', row.earned ? 'مكتسبة' : badgeProgress(row)));
    if (row.date) button.append(node('small', '', dates.format(row.date)));
    button.addEventListener('click', () => presentBadge(page, row, button));
    grid.append(button);
  }
  const summary = node('section', 'learning-box');
  summary.append(node('h3', '', parent ? 'إنجازات ابني' : 'شاراتي'),
    node('p', '', numerals.format(model.counts.badges) + ' من ٩ شارات مكتسبة'));
  if (parent) summary.append(node('p', '', 'شجّع ابنك على مواصلة التدريب ومراجعة أخطائه السابقة.'));
  panel.replaceChildren(summary, grid);
}

function renderOverview(page, panel, model, parent, celebration, openTab) {
  const stats = node('dl', 'qprofile-stats');
  const labels = {sessions: 'الجلسات المكتملة', exams: 'الاختبارات المكتملة', days: 'أيام التدريب',
    answers: 'الإجابات الموثّقة', corrections: 'الأخطاء المصحّحة الموثّقة', badges: 'الشارات المكتسبة'};
  for (const [key, label] of Object.entries(labels)) {
    if (key === 'corrections' && !model.counts[key]) continue;
    const metric = node('div');
    const count = numerals.format(model.counts[key]);
    metric.append(node('dt', '', label), node('dd', '', key === 'badges' ? count + ' من ٩' : count));
    stats.append(metric);
  }
  const summary = node('div', 'qprofile-overview-cards');
  const activities = node('section', 'learning-box');
  activities.append(node('h3', '', 'آخر الأنشطة'));
  if (model.latest.length) {
    const list = node('ul', 'qprofile-latest');
    for (const event of model.latest) {
      const row = node('li');
      const subject = event.id && QabasRoles.entry(event.id);
      row.append(node('span', '', event.label + (subject ? ' · ' + QabasRoles.title(subject) : '')),
        node('span', '', dates.format(event.date)));
      list.append(row);
    }
    activities.append(list);
  } else activities.append(node('p', '', 'تظهر الأنشطة هنا بعد إكمالها.'));
  const awards = node('section', 'learning-box');
  awards.append(node('h3', '', 'الإنجازات'));
  const latest = model.badges.filter(row => row.earned).sort((a, b) => (b.date || 0) - (a.date || 0)).slice(0, 3);
  if (latest.length) {
    const strip = node('div', 'qprofile-earned');
    for (const row of latest) {
      const button = node('button', 'qprofile-badge');
      button.type = 'button';
      button.append(badgeArt(row), node('span', '', row.label));
      button.addEventListener('click', () => presentBadge(page, row, button));
      strip.append(button);
    }
    awards.append(strip);
  }
  const next = model.badges.filter(row => !row.earned && row.id !== 'flag')
    .sort((a, b) => b.count / b.target - a.count / a.target)[0] || model.badges.find(row => !row.earned);
  if (next) awards.append(node('p', '', 'الإنجاز التالي: ' + next.label + ' · ' + badgeProgress(next)));
  if (!parent && celebration) {
    const button = node('button', 'btn', 'احتفل بإنجازك');
    button.type = 'button';
    button.dataset.qprofileCelebrate = '';
    button.addEventListener('click', event => {
      let first = false;
      try { first = celebration.acknowledge(); } catch { /* Storage may be unavailable. */ }
      if (!first) return;
      presentBadge(page, celebration.row, panel, true);
      if (event.isTrusted || navigator.userActivation?.isActive) playCelebration();
      button.remove();
    });
    awards.append(button);
  }
  summary.append(activities, awards);
  panel.replaceChildren(stats, summary);
  if (parent) {
    const toolbar = node('div', 'qb-toolbar');
    for (const [index, label] of [[1, 'تفاصيل الأداء'], [3, 'عرض التقارير']]) {
      const button = node('button', 'btn secondary', label);
      button.type = 'button';
      button.addEventListener('click', () => openTab(index, {focus: true, save: true}));
      toolbar.append(button);
    }
    panel.append(toolbar);
  }
}

function routeLinks() {
  const nav = node('nav', 'qb-toolbar qprofile-subjects');
  nav.setAttribute('aria-label', 'التقدّم بحسب المادة');
  for (const [path, label] of Object.entries({
    timss4math: 'رياضيات الرابع', timss4science: 'علوم الرابع', timss8math: 'رياضيات الثامن', timss8science: 'علوم الثامن',
  })) {
    const link = node('a', 'btn secondary', label);
    link.href = '#progress~subject-' + path;
    nav.append(link);
  }
  return nav;
}

function mount() {
  const page = detail.querySelector('[data-student-progress],.family-progress.family-layout');
  const hash = location.hash;
  if (!page || mounted.has(page) || !/^#(?:progress(?:$|~)|stars$)/.test(hash)) return;
  mounted.add(page);
  const parent = page.classList.contains('family-progress');
  const scoped = /timss([48])/.exec(hash)?.[1];
  const source = parent ? QabasRoles.familySource() : undefined;
  const identity = QabasPdfName.profile(source);
  let data;
  try { data = (parent ? QabasProgress.family(source) : QabasProgress).collect({gameProfile: identity}).data; }
  catch { return; }
  const currentGrade = scoped || (/^ثامن/.test(identity.section) ? '8' : /^رابع/.test(identity.section) ? '4' : '') ||
    /timss([48])/.exec(data.subject || data.attempts[0]?.id || '')?.[1] || '4';
  const heading = detail.querySelector('.detail-head h2');
  if (heading && !scoped) heading.textContent = parent ? 'رحلة ابني التعليمية' : 'ملفي الشخصي';

  const existing = [...page.children];
  const banner = node('section', 'qprofile-banner learning-box qb-no-print');
  const intro = node('div');
  const introTitle = parent ? (identity.name || 'رحلة ابني التعليمية') : (identity.name || 'رحلتي التعليمية');
  intro.append(node('h3', '', introTitle));
  if (identity.section) intro.append(node('p', '', identity.section));
  if (!parent) intro.append(node('p', '', 'كل خطوة تقرّبك من التميّز'));
  banner.append(intro, pose(parent ? 'family' : 'encourage'));
  const list = node('div', 'qprofile-tablist qb-no-print');
  list.setAttribute('role', 'tablist');
  list.setAttribute('aria-label', parent ? 'رحلة ابني التعليمية' : 'ملفي الشخصي');
  const labels = parent ? ['نظرة عامة', 'الأداء', 'الإنجازات', 'التقارير'] : ['نظرة عامة', 'رحلة تقدّمي', 'إنجازاتي', 'تقاريري'];
  const panels = labels.map((label, index) => {
    const panel = node('section', 'qprofile-panel');
    panel.id = 'qprofile-panel-' + index;
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', 'qprofile-tab-' + index);
    panel.tabIndex = 0;
    const tab = node('button', '', label);
    tab.type = 'button';
    tab.id = 'qprofile-tab-' + index;
    tab.setAttribute('role', 'tab');
    tab.setAttribute('aria-controls', panel.id);
    tab.addEventListener('click', () => select(index, {save: true}));
    list.append(tab);
    return panel;
  });
  function select(index, {focus = false, save = false} = {}) {
    for (const [i, tab] of [...list.children].entries()) {
      const active = i === index;
      tab.tabIndex = active ? 0 : -1;
      tab.setAttribute('aria-selected', String(active));
      panels[i].hidden = !active;
    }
    gradeLabel.hidden = index === 1 || index === 3;
    if (focus) list.children[index].focus();
    if (save) try {
      history.replaceState({...history.state, qabasLocalProfile: {hash, source, index}}, '');
    } catch { /* Tabs still work in restricted contexts. */ }
  }
  list.addEventListener('keydown', event => {
    const index = [...list.children].indexOf(event.target);
    const step = {ArrowLeft: 1, ArrowRight: -1}[event.key];
    const next = event.key === 'Home' ? 0 : event.key === 'End' ? 3 : step ? (index + step + 4) % 4 : null;
    if (index < 0 || next === null) return;
    event.preventDefault();
    select(next, {focus: true, save: true});
  });
  for (const child of existing) {
    if (child.matches('.family-record-help')) continue;
    const report = child.matches('.qprogress-history,[data-family-section="reports"],[data-family-section="log"]');
    panels[report ? 3 : 1].append(child);
  }
  if (!panels[3].children.length) panels[3].append(node('p', 'learning-box', 'تظهر التقارير بعد إكمال الأنشطة.'));
  if (!parent && !scoped) panels[1].prepend(routeLinks());
  const gradeLabel = node('label', 'qprofile-grade qb-no-print', 'عرض إنجازات الصف');
  const grade = node('select');
  for (const [value, label] of [['4', 'الرابع'], ['8', 'الثامن']]) {
    const option = node('option', '', label);
    option.value = value;
    grade.append(option);
  }
  grade.value = currentGrade;
  gradeLabel.append(grade);
  page.prepend(banner, list, gradeLabel, ...panels);
  page.classList.add('qprofile');
  function refresh() {
    const model = QabasProfileAchievements.evaluate(data, grade.value);
    const celebration = !parent && !scoped ? nextCelebration(model, grade.value, identity) : null;
    renderOverview(page, panels[0], model, parent, celebration, select);
    renderBadges(page, panels[2], model, parent);
  }
  grade.addEventListener('change', refresh);
  refresh();
  const storedTab = history.state?.qabasLocalProfile;
  const savedIndex = storedTab?.hash === hash && storedTab.source === source && [0, 1, 2, 3].includes(storedTab.index) ?
    storedTab.index : null;
  select(savedIndex ?? (/~(?:reports|diagnostic-)/.test(hash) ? 3 : scoped ? 1 : 0));
  if (!parent && !scoped && !panels[0].hidden) setTimeout(() => {
    if (!page.isConnected || location.hash !== hash || panels[0].hidden || document.querySelector('dialog[open]')) return;
    panels[0].querySelector('[data-qprofile-celebrate]')?.click();
  }, 0);
}

if (detail) {
  new MutationObserver(mount).observe(detail, {childList: true, subtree: true});
  mount();
}
