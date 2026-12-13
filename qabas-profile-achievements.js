(() => {
  const paths = ['timss4math', 'timss4science', 'timss8math', 'timss8science'];
  const dayFormat = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Bahrain', year: 'numeric', month: '2-digit', day: '2-digit',
  });
  function day(date) {
    const values = Object.fromEntries(dayFormat.formatToParts(date).map(({type, value}) => [type, value]));
    return Date.parse(values.year + '-' + values.month + '-' + values.day + 'T00:00:00Z');
  }
  const dated = rows => rows.filter(row => Number.isFinite(row.date) && row.date > 0).sort((a, b) => a.date - b.date);
  function unique(rows, key) {
    const found = new Map();
    for (const row of rows) if (!found.has(key(row))) found.set(key(row), row);
    return [...found.values()];
  }
  function trainingDays(practice) {
    return unique(dated(practice), row => day(row.date));
  }
  function consecutive(days) {
    let previous, streak = 0, best = 0, date;
    for (const row of days) {
      const current = day(row.date);
      streak = current - previous === 86400000 ? streak + 1 : 1;
      best = Math.max(best, streak);
      if (streak === 3 && !date) date = row.date;
      previous = current;
    }
    return {count: best, date};
  }
  function corrected(rows) {
    const wrong = new Map();
    const fixes = [];
    const key = row => `${row.path}|${row.item}`;
    for (const row of dated(rows)) {
      if (!row.correct && !row.hint && !wrong.has(key(row))) wrong.set(key(row), row.date);
      if (row.correct && !row.hint && wrong.get(key(row)) < row.date) fixes.push(row);
    }
    return unique(fixes, key);
  }
  function evaluate(data, grade) {
    const subjects = paths.filter(path => path[5] === String(grade));
    const attempts = unique((data.attempts || []).filter(row => subjects.includes(row.id)),
      row => row.transferId || [row.id, row.mode, row.kind, row.date, row.total, row.score].join('|'));
    const evidence = unique((data.evidence || []).filter(row => subjects.includes(row.path)),
      row => row.transferId || [row.path, row.item, row.date, row.origin].join('|'));
    const labs = unique(dated((data.labHistory || []).filter(row => subjects.includes(row.path))),
      row => [row.path, row.lab ?? row.trial, row.date, row.sessionOrdinal].join('|'));
    const practice = attempts.filter(row => row.mode === 'practice');
    const exams = attempts.filter(row => row.mode === 'simulation' && !['diagnostic', 'skills'].includes(row.kind));
    const perfect = dated(exams.filter(row => row.total > 0 && row.score === row.total &&
      (row.presented === undefined || row.presented === row.total) &&
      (!row.pointsPossible || row.pointsEarned === row.pointsPossible)));
    const mastery = dated(attempts.filter(row => row.skillResults?.some(skill => skill.level === 'master' && skill.evidence > 0)));
    const days = trainingDays(practice);
    const streak = consecutive(days);
    const fixes = corrected(evidence);
    const games = Object.entries(data.games || {}).filter(([id]) => {
      const path = ['drive', 'treasures'].includes(id) ? 'timss4math' : /^science-(timss[48]science)-[12]-(?:drive|treasures)$/.exec(id)?.[1];
      return subjects.includes(path);
    });
    const finished = games.filter(([, game]) => Array.from({length: 6}, (_, stage) => game.stages?.[stage]?.done === true).every(Boolean));
    const rows = [
      ['pearl', 'لؤلؤة المعرفة', 'أكمل أول جلسة تدريبية.', 1, practice.length, dated(practice)[0]?.date],
      ['castle', 'قلعة الإتقان', 'أتقن مهارة وفق معيار الإتقان المعتمد.', 1, mastery.length, mastery[0]?.date],
      ['sail', 'شراع الطموح', 'تدرّب في خمسة أيام مختلفة.', 5, days.length, days[4]?.date],
      ['summit', 'قمّة التميّز', 'أحرز الدرجة الكاملة في اختبار إلكتروني مكتمل.', 1, perfect.length, perfect[0]?.date],
      ['compass', 'بوصلة الاكتشاف', 'أكمل ثلاثة أنشطة مختبرية موثّقة.', 3, labs.length, labs[2]?.date],
      ['flame', 'شعلة قَبَس', 'تدرّب ثلاثة أيام متتالية.', 3, streak.count, streak.date],
      ['palm', 'نخلة النمو', 'صحّح عشرة أخطاء سابقة موثّقة.', 10, fixes.length, fixes[9]?.date],
      ['cup', 'كأس التفوق', 'أكمل جميع مراحل ثلاث ألعاب تعليمية بنجاح.', 3, finished.length],
    ];
    const earned = rows.filter(([, , , target, count]) => count >= target);
    rows.push(['flag', 'فخر البحرين', 'اكتسب الشارات الثماني الأخرى.', 8, earned.length,
      earned.length === 8 && earned.every(row => row[5]) ? Math.max(...earned.map(row => row[5])) : undefined]);
    const badges = rows.map(([id, label, condition, target, count, date]) => ({
      id, label, condition, target, count: Math.min(target, count), earned: count >= target, date,
    }));
    const latest = dated([
      ...attempts.map(row => ({...row, label: row.mode === 'practice' ? 'جلسة تدريبية' :
        ['diagnostic', 'skills'].includes(row.kind) ? 'جلسة تشخيصية' : row.mode === 'simulation' ? 'اختبار إلكتروني' :
        row.mode === 'daily' ? 'تحدّي اليوم' : 'نشاط تعليمي'})),
      ...labs.map(row => ({...row, id: row.path, label: 'نشاط مختبري'})),
      ...games.flatMap(([id, game]) => (game.history || []).map(row => ({...row, label:
        id.includes('drive') ? 'سباق المعرفة' : 'مغامرة كنوز الأعداد'}))),
    ]).reverse().slice(0, 4);
    return {badges, latest, counts: {sessions: attempts.length, exams: exams.length, days: days.length,
      answers: evidence.length, corrections: fixes.length, badges: badges.filter(row => row.earned).length}};
  }
  globalThis.QabasProfileAchievements = Object.freeze({evaluate});
})();
