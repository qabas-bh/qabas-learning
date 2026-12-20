import './qabas-profile-achievements.js';
import {avatarArt, avatarCategories, avatarDefaultGrade, avatarGrade, avatarGrades, avatarId, avatarOptions, installAvatarArt, setAvatar, updateAvatar} from './qabas-avatar-library.mjs';

const styles = document.createElement('link');
styles.rel = 'stylesheet';
styles.href = new URL('./qabas-local-profile.css', import.meta.url);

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

function chooseAvatar(page, grade, knownGrade, trigger) {
  const dialog = node('dialog', 'qdoc-dialog qprofile-avatar-picker');
  const heading = node('h2', '', 'اختر صورتك الرمزية');
  heading.id = 'qprofile-avatar-title';
  dialog.setAttribute('aria-labelledby', heading.id);
  const options = avatarOptions();
  const filters = node('div', 'qprofile-avatar-filters');
  function filter(name, values, current = '') {
    const label = node('label');
    const select = node('select');
    const caption = node('span', '', name);
    caption.id = 'qprofile-avatar-filter-' + (filters.children.length + 1);
    select.setAttribute('aria-labelledby', caption.id);
    for (const [value, caption] of values) {
      const option = node('option', '', caption);
      option.value = value;
      select.append(option);
    }
    select.value = current;
    label.append(caption, select);
    filters.append(label);
    return select;
  }
  const gradeFilter = filter('الصف', [['','الصفان'],...Object.entries(avatarGrades)], knownGrade ? grade.value : '');
  const groupFilter = filter('عرض الشخصيات', [['','الجميع'],['boy','أولاد'],['girl','بنات']]);
  const categories = Object.entries(avatarCategories);
  const clothingFilter = filter('فئة الصورة', [['','جميع الفئات'],...categories]);
  const initial = options.find(option => option.id === avatarId(grade.value));
  let selected = initial;
  const preview = node('div', 'qprofile-avatar-preview');
  const previewArt = avatarArt(selected.id);
  const previewLabel = node('p');
  const summary = node('strong', '', 'معاينة الصورة');
  const previewDetails = node('span');
  previewLabel.setAttribute('aria-live', 'polite');
  previewLabel.append(summary, previewDetails);
  preview.append(previewArt, previewLabel);
  const choices = node('div', 'qprofile-avatar-groups');
  const status = node('p');
  status.setAttribute('role', 'status');
  const controls = node('div', 'qprofile-avatar-actions');
  const save = node('button', 'btn', 'حفظ الصورة الرمزية');
  save.type = 'button';
  save.dataset.actionIcon = 'check';
  function updatePreview() {
    updateAvatar(previewArt, selected.id);
    previewDetails.textContent = selected.label + ' · ' + avatarGrades[selected.grade];
    save.disabled = selected.id === initial.id && selected.grade === grade.value;
    for (const button of choices.querySelectorAll('button')) {
      button.setAttribute('aria-pressed', String(button.dataset.choice === selected.id));
    }
  }
  function renderChoices() {
    choices.replaceChildren();
    const visible = options.filter(option => (!gradeFilter.value || option.grade === gradeFilter.value) &&
      (!groupFilter.value || option.group === groupFilter.value) &&
      (!clothingFilter.value || option.category === clothingFilter.value));
    if (!visible.length) choices.append(node('p', 'qprofile-avatar-empty', 'لا توجد صور توافق هذه التصفية.'));
    for (const [level, title] of Object.entries(avatarGrades)) {
      const group = visible.filter(option => option.grade === level);
      if (!group.length) continue;
      const section = node('section');
      section.dataset.grade = level;
      const titleNode = node('h3', '', title);
      titleNode.id = 'qprofile-avatar-grade-' + level;
      section.setAttribute('aria-labelledby', titleNode.id);
      section.append(titleNode);
      for (const [category, categoryLabel] of categories) {
        const matches = group.filter(option => option.category === category);
        if (!matches.length) continue;
        const grid = node('div', 'qprofile-avatar-options');
        for (const option of matches) {
          const button = node('button', 'qprofile-badge');
          button.type = 'button';
          button.dataset.choice = option.id;
          button.append(avatarArt(option.id), node('span', '', option.label));
          button.addEventListener('click', () => {
            selected = option;
            status.textContent = '';
            updatePreview();
          });
          grid.append(button);
        }
        if (!clothingFilter.value) section.append(node('h4', '', categoryLabel));
        section.append(grid);
      }
      choices.append(section);
    }
    updatePreview();
  }
  filters.addEventListener('change', renderChoices);
  save.addEventListener('click', () => {
    if (setAvatar(selected.grade, selected.id)) {
      grade.value = selected.grade;
      grade.dispatchEvent(new Event('change'));
      dialog.close();
    } else status.textContent = 'تعذّر حفظ الصورة الرمزية في هذا المتصفح.';
  });
  const close = node('button', 'btn secondary', 'إغلاق');
  close.type = 'button';
  close.dataset.actionIcon = 'close';
  close.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    dialog.remove();
    trigger.focus({preventScroll: true});
  }, {once:true});
  controls.append(save, close);
  dialog.append(heading, preview, filters, choices, status, controls);
  renderChoices();
  page.append(dialog);
  QabasActionDialog.present(dialog);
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

function nextBadge(model) {
  return model.badges.filter(row=>!row.earned&&row.id!=='flag')
    .sort((a,b)=>b.count/b.target-a.count/a.target)[0]||model.badges.find(row=>!row.earned);
}

function presentBadge(page, row, trigger, celebration = false) {
  const dialog = node('dialog', 'qdoc-dialog qprofile-dialog');
  const heading = node('h2', '', row.label);
  heading.id = 'qprofile-dialog-title';
  dialog.setAttribute('aria-labelledby', heading.id);
  const illustration = node('div', 'qprofile-dialog-art');
  illustration.append(badgeArt(row));
  if (celebration) illustration.append(avatarArt(avatarId(page.querySelector('.qprofile-grade select').value, {
    purpose: row.id === 'flag' ? 'national' : 'school',
  }), 'qprofile-pose'));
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
  const next=nextBadge(model);
  if(next)summary.append(node('p','','الإنجاز التالي: '+next.label+' · '+badgeProgress(next)));
  if (parent) summary.append(node('p', '', 'شجّع ابنك على مواصلة التدريب ومراجعة أخطائه السابقة.'));
  panel.replaceChildren(summary, grid);
}

function renderOverview(page, panel, model, parent, celebration, openTab, data, grade, statsPanel, scope) {
  const stats = node('dl', 'qprofile-stats');
  const labels = {sessions: 'الجلسات المكتملة', exams: 'الاختبارات المكتملة', days: 'أيام التدريب',
    answers: 'الإجابات الموثّقة', corrections: 'الأخطاء المصحّحة الموثّقة', badges: 'الشارات المكتسبة'};
  for (const [key, label] of Object.entries(labels)) {
    if (!model.counts[key] && (parent||key === 'corrections')) continue;
    const metric = node('div');
    const count = numerals.format(model.counts[key]);
    metric.append(node('dt', '', label), node('dd', '', key === 'badges' ? count + ' من ٩' : count));
    stats.append(metric);
  }
  const activeScope=scope?.startsWith('timss'+grade)?scope:'';
  const paths=QabasDiagnostics.subjects.filter(path=>activeScope?path===activeScope:path.startsWith('timss'+grade));
  const skills=paths.flatMap(path=>{
    const book=qbMasteryBook(path,data);
    if(!book.size)return [];
    return qbPathSkills(path).filter(row=>book.has(row.key)).map(row=>({...row,path,evidence:book.get(row.key)}));
  });
  const {strength,support}=QabasMastery.priorities(skills);
  const scopedFamily=parent&&activeScope?QabasFamily.build(data,activeScope,progressViewAdapter):null;
  const recorded=scopedFamily?Boolean(scopedFamily.activities.length||scopedFamily.gameSummary.length):
    Boolean(skills.some(row=>row.evidence.some(entry=>!entry.empty&&!entry.invalid))||model.latest.length);
  statsPanel.querySelector('.qprofile-stat-details')?.remove();
  if(!scope&&recorded&&stats.children.length){
    const details=node('details','learning-box qprofile-stat-details');
    details.append(node('summary','','إحصاءات النشاط'),stats);
    statsPanel.append(details);
  }
  const learning=node('section','learning-box qprofile-learning');
  learning.append(node('h3','',parent?'المهارات التي تابعها ابني':'أدلة تعلّمي'));
  for(const [label,row,fallback] of [
    [parent?'مهارة لها أدلة داعمة':'ماذا أتقنت؟',strength,'تحتاج الإجابات المستقلة إلى مزيد من الأدلة.'],
    [parent?'مهارة تحتاج إلى دعم':'ما الذي أحتاج إلى مراجعته؟',support,'لم تتضح مهارة محددة للمراجعة بعد.']]){
    const line=node('div','qprofile-learning-row');
    line.append(node('b','',label),node('p','',row?row.label+' · '+subjectTitle(row.path)+' · '+numerals.format(row.independent)+' إجابات مستقلة':fallback));
    learning.append(line);
  }
  if(!parent){
    const mapPaths=[...new Set([strength?.path,support?.path].filter(Boolean))];
    if(mapPaths.length){
      const links=node('nav','qb-toolbar');
      for(const path of mapPaths){
        const link=node('a','btn secondary',mapPaths.length===1?'خريطة أدائي':'خريطة أدائي · '+subjectTitle(path));
        link.href='#qb-map-'+path;links.append(link);
      }
      learning.append(links);
    }
  }
  if(parent&&!recorded){
    if((!scope||activeScope)&&page.querySelector('.family-empty'))panel.replaceChildren();
    else {
      const message=node('p','learning-box','لم يُسجَّل نشاط لهذا الصف على هذا الجهاز بعد.');
      const transfer=node('a','btn secondary','نقل تقدّم ابني');transfer.href='#progress-transfer';
      panel.replaceChildren(message,transfer);
    }
    return;
  }
  const recommendation=node('div','qprofile-recommendation');
  if(parent){
    const chosen=support||strength;
    if(chosen){
      const task=QabasDiagnostics.nextActivities(chosen.path,[chosen],{parent:true,skill:chosen.key})[0];
      if(task){
        recommendation.append(node('h3','','نشاط منزلي مقترح'),node('p','',task.label+' — '+QabasDiagnostics.trainingInstruction(task.kind,true,true)),node('p','', 'نحو '+numerals.format(task.minutes)+' دقائق'));
        const link=node('a','btn primary',task.button);link.href='#'+task.route;recommendation.append(link);
      }
    }
  }else if(activeScope){
    recommendation.innerHTML=QabasDiagnostics.nextCard(QabasDiagnostics.nextActivities(activeScope,qbMapData(activeScope)).slice(0,1),false,false,false);
  }else recommendation.innerHTML=QabasDiagnostics.homeNext(grade,true,false);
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
  }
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
  const next = nextBadge(model);
  if (next && model.counts.badges) awards.append(node('p', '', 'الإنجاز التالي: ' + next.label + ' · ' + badgeProgress(next)));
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
  if(model.latest.length)summary.append(activities);
  if(latest.length||celebration)summary.append(awards);
  panel.replaceChildren(recommendation, learning);
  if(summary.children.length)panel.append(summary);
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
  const knownGrade = scoped || avatarGrade(source) || /timss([48])/.exec(data.subject || data.attempts[0]?.id || '')?.[1];
  const currentGrade = knownGrade || avatarDefaultGrade(source);
  const heading = detail.querySelector('.detail-head h2');
  if (heading && !scoped) heading.textContent = parent ? 'رحلة ابني التعليمية' : 'ملفي الشخصي';

  const existing = [...page.children];
  const empty = parent ? existing.find(child => child.classList.contains('family-empty')) : null;
  const banner = node('section', 'qprofile-banner learning-box qb-no-print');
  const intro = node('div');
  const introTitle = parent ? (identity.name || 'متابعة التعلّم') : (identity.name || 'رحلتي التعليمية');
  intro.append(node('h3', '', introTitle));
  if (identity.section) intro.append(node('p', '', identity.section));
  if (!parent) intro.append(node('p', '', 'كل خطوة تقرّبك من التميّز'));
  const portrait = avatarArt(avatarId(currentGrade, {source}), 'qprofile-pose');
  if (!parent) {
    const picker = node('button', 'btn secondary qprofile-avatar-trigger', 'غيّر الصورة الرمزية');
    picker.type = 'button';
    picker.setAttribute('aria-haspopup', 'dialog');
    picker.addEventListener('click', () => chooseAvatar(page, grade, knownGrade, picker));
    intro.append(picker);
  }
  banner.append(intro, portrait);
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
    if(empty)empty.hidden=index===0&&Boolean(scoped)&&grade.value!==scoped;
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
    if (child === empty || child.matches('.family-record-help')) continue;
    const report = child.matches('.qprogress-history,[data-family-section="reports"],[data-family-section="log"]');
    panels[report ? 3 : 1].append(child);
  }
  if (!panels[3].children.length) panels[3].append(node('p', 'learning-box', 'تظهر التقارير بعد إكمال الأنشطة.'));
  if (!parent && !scoped) panels[1].prepend(routeLinks());
  const gradeLabel = node('label', 'qprofile-grade qb-no-print', 'عرض تقدّم الصف');
  const grade = node('select');
  for (const [value, label] of [['4', 'الرابع'], ['8', 'الثامن']]) {
    const option = node('option', '', label);
    option.value = value;
    grade.append(option);
  }
  grade.value = currentGrade;
  gradeLabel.append(grade);
  page.prepend(banner, list, gradeLabel, ...panels);
  if (empty) list.after(empty);
  page.classList.add('qprofile');
  function refresh() {
    updateAvatar(portrait, avatarId(grade.value, {source}));
    const model = QabasProfileAchievements.evaluate(data, grade.value);
    const celebration = !parent && !scoped ? nextCelebration(model, grade.value, identity) : null;
    renderOverview(page, panels[0], model, parent, celebration, select, data, grade.value, panels[1], /timss[48](?:math|science)/.exec(hash)?.[0]);
    renderBadges(page, panels[2], model, parent);
  }
  grade.addEventListener('change', () => {
    refresh();
    if(empty)empty.hidden=!panels[0].hidden&&Boolean(scoped)&&grade.value!==scoped;
    document.dispatchEvent(new Event('qabas-profile-grade-changed'));
  });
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

function connectProfile() {
  if (!detail) return;
  installAvatarArt();
  document.addEventListener('qabas-avatar-changed', () => {
    const page = detail.querySelector('.qprofile');
    const portrait = page?.querySelector('.qprofile-banner .qabas-avatar');
    const grade = page?.querySelector('.qprofile-grade select')?.value;
    if (portrait && grade) updateAvatar(portrait, avatarId(grade));
  });
  new MutationObserver(mount).observe(detail, {childList: true, subtree: true});
  mount();
}

styles.addEventListener('load', connectProfile, {once:true});
document.head.append(styles);
