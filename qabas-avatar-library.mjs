export const avatarKey = 'qabas-student-avatars-v1';
export const avatarGrades = Object.freeze({'4':'الصف الرابع','8':'الصف الثامن'});
export const avatarCategories = Object.freeze({
  uniform:'الزي المدرسي', traditional:'الزي البحريني الشعبي',
  interest:'اهتمامات تعليمية',
});

const familyStore = () => QabasRoles.familyStores.learner;
const local = source => QabasRoles.familyStores[source || 'learner'];
const gradeOptions = Object.fromEntries(Object.keys(avatarGrades).map(grade => {
  const titles = grade === '4' ?
    ['المبتسم','النشيط','الهادئ','القارئ الصغير','المبتسمة','المجتهدة','الواثقة','العالمة الصغيرة'] :
    ['الواثق','المتأمّل','المتّزن','محبّ التقنية','الواثقة','الطموحة','المجتهدة','المبتكرة'];
  const additions=grade === '4' ? [
    ['interest','reader','القارئة'],['interest','explorer','المستكشفة'],
    ['uniform','04','الطموحة'],['uniform','05','النشيطة'],['uniform','06','المتأنّية'],
    ['interest','04','المتأمّلة'],['interest','05','الباحثة'],['interest','06','المغامِرة'],
  ] : [
    ['interest','researcher','الباحثة'],['interest','achiever','المتفوقة'],
    ['uniform','04','المبادرة'],['uniform','05','المثابرة'],['uniform','06','المبتسمة'],
    ['interest','04','الملاحِظة'],['interest','05','محبّة التقنية'],['interest','06','القارئة'],
  ];
  const descriptors = [
    ['boy','uniform','01'],['boy','uniform','02'],['boy','uniform','03'],['boy','interest',grade==='4'?'reader':'tech'],
    ['girl','uniform','01'],['girl','uniform','02'],['girl','uniform','03'],['girl','interest',grade==='4'?'scientist':'innovator'],
    ['boy','traditional','01'],['boy','traditional','02'],['girl','traditional','01'],['girl','traditional','02'],
    ...additions.map(([category,variant])=>['girl',category,variant]),
  ];
  const labels = [...titles,'الثوب والغترة','البشت البحريني','النشل العنابي','النشل البترولي',
    ...additions.map(([, ,label])=>label)];
  return [grade, Object.freeze(descriptors.map(([group,category,variant], cell) => Object.freeze({
    id: `grade${grade}_${group}_${category}_${variant}`, grade, group, category, label: labels[cell], cell,
  })))];
}));
const library = new Map(Object.values(gradeOptions).flat().map(avatar => [avatar.id, avatar]));

// Interleave the additions with existing choices within the same curriculum and clothing categories.
const newOptionsAfter = [4,5,6,7,12,13];
const pickerOptions = Object.fromEntries(Object.entries(gradeOptions).map(([grade, options]) => [grade,
  Object.freeze(options.slice(0,14).flatMap(option => {
    const addition = newOptionsAfter.indexOf(option.cell);
    if (addition === -1) return [option];
    const added = options[14+addition];
    return addition % 2 === 0 ? [option,added] : [added,option];
  })),
]));

export function avatarOptions(grade) {
  return Object.hasOwn(pickerOptions, grade) ? pickerOptions[grade] : Object.values(pickerOptions).flat();
}

function canonicalId(grade, id) {
  const existing = library.get(id);
  if (existing?.grade === grade) return id;
  const legacy = {
    ['school-'+grade+'-boy']:0, ['school-'+grade+'-girl']:4, 'heritage-boy':8, 'heritage-girl':10,
    ...(grade === '4' ? {grade4_girl_extra_calm:4, grade4_girl_extra_bright:4} :
      {grade8_girl_extra_poised:4, grade8_girl_extra_creative:4}),
  };
  return gradeOptions[grade][Object.hasOwn(legacy, id) ? legacy[id] : 0].id;
}

export function avatarGrade(source, route = location.hash) {
  const explicit = /timss([48])|^#grade([48])-/.exec(route);
  if (explicit) return explicit[1] || explicit[2];
  const {section} = QabasPdfName.profile(source || 'learner');
  if (section.startsWith('ثامن')) return '8';
  if (section.startsWith('رابع')) return '4';
  try { return /timss([48])/.exec(local(source).getItem('qabas-next-v1-last-subject') || '')?.[1] || ''; }
  catch { return ''; }
}

function preferences() {
  try {
    const saved = JSON.parse(familyStore().getItem(avatarKey) || '{}');
    return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
  } catch { return {}; }
}

export function avatarDefaultGrade(source = 'learner') {
  return source === 'learner' && preferences().lastGrade === '8' ? '8' : '4';
}

export function avatarId(grade, {source = 'learner', purpose = 'profile'} = {}) {
  const scope = grade === '4' || grade === '8' ? grade : avatarDefaultGrade(source);
  const id = canonicalId(scope, source === 'learner' ? preferences()[scope] : undefined);
  const selected = library.get(id);
  if (purpose === 'national') return selected.group === 'girl' ? 'national-girl' : 'national-boy';
  if (purpose === 'school' && selected.category === 'traditional')
    return gradeOptions[scope][selected.group === 'girl' ? 4 : 0].id;
  return id;
}

export function setAvatar(grade, id) {
  if (!['4','8'].includes(grade) || QabasRoles.role !== 'student' || library.get(id)?.grade !== grade) return false;
  try {
    if (!QabasPrivacyData.canWrite(avatarKey)) return false;
    familyStore().setItem(avatarKey, JSON.stringify({...preferences(), [grade]: id, lastGrade:grade}));
    document.dispatchEvent(new Event('qabas-avatar-changed'));
    return true;
  } catch { return false; }
}

export function updateAvatar(portrait, id) {
  const item = library.get(id);
  portrait.dataset.avatar = id;
  if (item) {
    portrait.dataset.avatarGrade = item.grade;
    portrait.style.setProperty('--avatar-x', (item.cell % 4) * 100 / 3 + '%');
    portrait.style.setProperty('--avatar-y', Math.floor(item.cell / 4) * 25 + '%');
  } else {
    delete portrait.dataset.avatarGrade;
    portrait.style.removeProperty('--avatar-x');
    portrait.style.removeProperty('--avatar-y');
  }
}

export function avatarArt(id, className = '') {
  const portrait = document.createElement('span');
  portrait.className = 'qabas-avatar' + (className ? ' ' + className : '');
  portrait.setAttribute('aria-hidden', 'true');
  updateAvatar(portrait, id);
  return portrait;
}

function placeArt(slot, id, className = 'qabas-avatar-card') {
  const existing = slot.querySelector(':scope > .qabas-avatar');
  if (existing) updateAvatar(existing, id);
  else slot.replaceChildren(avatarArt(id, className));
}

export function installAvatarArt() {
  const home = document.getElementById('qabasGuideCards');
  const detail = document.getElementById('detailView');
  const identity = document.getElementById('qabasRoleHomeTitle');
  if (!home || !detail) return;
  function update() {
    const role = QabasRoles.role;
    if (!['student', 'parent'].includes(role)) return;
    const source = role === 'parent' ? QabasRoles.familySource() : 'learner';
    const visibleGrade = /^#progress(?:$|~)/.test(location.hash) ?
      detail.querySelector('.qprofile-grade select')?.value : null;
    if (role === 'student') {
      const slot = identity?.parentElement?.querySelector('[data-profile-portrait]');
      const savedGrade = preferences().lastGrade;
      if (slot) placeArt(slot, avatarId(savedGrade || visibleGrade || avatarGrade(source)), 'qabas-student-profile-avatar');
    } else {
      const homeId = avatarId(avatarGrade(source, ''), {source});
      const card = home.querySelector('[data-qabas-destination="progress"] .icon');
      if (card) placeArt(card, homeId);
      const welcome = document.querySelector('#qv2-role-hero[data-qv2-welcome-role="parent"] strong');
      const welcomeAvatar = welcome?.querySelector('.qabas-avatar-welcome');
      if (welcomeAvatar) updateAvatar(welcomeAvatar, homeId);
      else welcome?.prepend(avatarArt(homeId, 'qabas-avatar-welcome'));
    }
    const header = detail.querySelector('.qv2-context[data-qv2-tone="learning"], .qv2-context[data-qv2-tone="assessment"]');
    const art = header?.querySelector(':scope > .qv2-context-art');
    if (!art || detail.querySelector('#challengeBody[data-floating-activity], .q-lab-workspace')) return;
    const id = avatarId(avatarGrade(source), {source, purpose:'school'});
    if (art.matches('.qabas-avatar')) updateAvatar(art, id);
    else art.replaceWith(avatarArt(id, 'qv2-context-art'));
  }
  new MutationObserver(update).observe(home, {childList:true});
  new MutationObserver(update).observe(detail, {childList:true});
  if (identity) new MutationObserver(update).observe(identity, {childList:true});
  addEventListener('hashchange', update);
  document.addEventListener('qabas-role-changed', update);
  document.addEventListener('qabas-avatar-changed', update);
  document.addEventListener('qabas-profile-grade-changed', update);
  QabasPrivacyData.onReset(update);
  update();
}
