export const avatarKey = 'qabas-student-avatars-v1';

const familyStore = () => QabasRoles.familyStores.learner;
const local = source => QabasRoles.familyStores[source || 'learner'];
const school = Object.freeze({
  4: [{id:'school-4-boy', label:'طالب بالزي المدرسي'}, {id:'school-4-girl', label:'طالبة بالزي المدرسي'}],
  8: [{id:'school-8-boy', label:'طالب بالزي المدرسي'}, {id:'school-8-girl', label:'طالبة بالزي المدرسي'}],
});
const heritage = Object.freeze([
  {id:'heritage-boy', label:'طالب بالزي البحريني الشعبي'},
  {id:'heritage-girl', label:'طالبة بالزي البحريني الشعبي'},
]);

export function avatarOptions(grade) {
  return [...school[grade === '8' ? 8 : 4], ...heritage];
}

export function avatarGrade(source, route = location.hash) {
  const explicit = /timss([48])|^#grade([48])-/.exec(route);
  if (explicit) return explicit[1] || explicit[2];
  const {section} = QabasPdfName.profile(source || 'learner');
  if (section.startsWith('ثامن')) return '8';
  if (section.startsWith('رابع')) return '4';
  try { return /timss([48])/.exec(local(source).getItem('qabas-next-v1-last-subject') || '')?.[1] || '4'; }
  catch { return '4'; }
}

function preferences() {
  const saved = JSON.parse(familyStore().getItem(avatarKey) || '{}');
  return saved && typeof saved === 'object' && !Array.isArray(saved) ? saved : {};
}

export function avatarId(grade, {source = 'learner', purpose = 'profile'} = {}) {
  const options = avatarOptions(grade);
  let selected = options[0].id;
  if (source === 'learner') try {
    const saved = preferences()[grade];
    if (options.some(option => option.id === saved)) selected = saved;
  } catch { /* The school avatar is available without storage. */ }
  const girl = selected.endsWith('-girl');
  if (purpose === 'national') return girl ? 'national-girl' : 'national-boy';
  if (purpose === 'school') return options[girl ? 1 : 0].id;
  return selected;
}

export function setAvatar(grade, id) {
  if (QabasRoles.role !== 'student' || !avatarOptions(grade).some(option => option.id === id)) return false;
  try {
    if (!QabasPrivacyData.canWrite(avatarKey)) return false;
    familyStore().setItem(avatarKey, JSON.stringify({...preferences(), [grade]: id}));
    document.dispatchEvent(new Event('qabas-avatar-changed'));
    return true;
  } catch { return false; }
}

export function avatarArt(id, className = '') {
  const portrait = document.createElement('span');
  portrait.className = 'qabas-avatar' + (className ? ' ' + className : '');
  portrait.dataset.avatar = id;
  portrait.setAttribute('aria-hidden', 'true');
  return portrait;
}

function placeArt(slot, id, className) {
  const existing = slot.querySelector(':scope > .qabas-avatar');
  if (existing) existing.dataset.avatar = id;
  else slot.replaceChildren(avatarArt(id, className));
}

export function installAvatarArt() {
  const home = document.getElementById('qabasGuideCards');
  const detail = document.getElementById('detailView');
  if (!home || !detail) return;
  function update() {
    const role = QabasRoles.role;
    if (!['student', 'parent'].includes(role)) return;
    const source = role === 'parent' ? QabasRoles.familySource() : 'learner';
    const card = home.querySelector('[data-qabas-destination="progress"] .icon');
    if (card) placeArt(card, avatarId(avatarGrade(source, ''), {source, purpose:'school'}), 'qabas-avatar-card');
    const header = detail.querySelector('.qv2-context[data-qv2-tone="learning"], .qv2-context[data-qv2-tone="assessment"]');
    const art = header?.querySelector(':scope > .qv2-context-art');
    if (!art || detail.querySelector('#challengeBody[data-floating-activity], .q-lab-workspace')) return;
    const id = avatarId(avatarGrade(source), {source, purpose:'school'});
    if (art.matches('.qabas-avatar')) art.dataset.avatar = id;
    else art.replaceWith(avatarArt(id, 'qv2-context-art'));
  }
  new MutationObserver(update).observe(home, {childList:true});
  new MutationObserver(update).observe(detail, {childList:true});
  document.addEventListener('qabas-avatar-changed', update);
  QabasPrivacyData.onReset(update);
  update();
}
