/* Page references are recorded in docs/labs/curriculum-alignment.json. The context is original Qabas guidance. */
(() => {
  const glossary=Object.freeze([
    Object.freeze({"subject":"الرياضيات","grade":4,"semester":1,"lesson":"القيمة المنزلية ضمن مئات الألوف","term":"المنزلة","avoid":["الخانة"],"context":"عند الحديث عن موقع الرقم وقيمته في العدد.","studentPages":["صفحة العارض 13"],"teacherPages":["صفحة الملف 26"],"alignment":"place","retryPrompt":"أعد قراءة المنزلة المطلوبة، ثم قارِنها بالمنزلة التي سجّلتها في ملاحظاتك."}),
    Object.freeze({"subject":"الرياضيات","grade":4,"semester":2,"lesson":"تكافؤ الكسور الاعتيادية والكسور العشرية","term":"أجزاء من مئة","avoid":["شبكة المئة"],"context":"عند وصف الأجزاء الناتجة عن تقسيم الوحدة إلى مئة جزء متساوٍ.","studentPages":["صفحة العارض 178"],"teacherPages":["صفحة الملف 272"],"alignment":"hundredths"}),
    Object.freeze({"subject":"الرياضيات","grade":4,"semester":2,"lesson":"جمع الكسور العشرية","term":"جمع الكسور العشرية","avoid":["حاذِ الفواصل"],"context":"في شرح الجمع، نرتّب الفواصل العشرية بعضها تحت بعض ونجمع الأرقام في المنزلة نفسها.","studentPages":["صفحة العارض 191"],"teacherPages":["الصفحة 284"],"alignment":"add-decimals"}),
    Object.freeze({"subject":"الرياضيات","grade":4,"semester":2,"lesson":"طرح الكسور العشرية","term":"طرح الكسور العشرية","avoid":["توحيد عدد المنازل"],"context":"نضع الأرقام من المنزلة نفسها بعضها تحت بعض. يجوز كتابة صفر على يمين الجزء العشري عند الحاجة من دون تغيير قيمة العدد.","studentPages":["صفحة العارض 196"],"teacherPages":["الصفحة 295"],"alignment":"subtract-decimals"}),
    Object.freeze({"subject":"الرياضيات","grade":4,"semester":1,"lesson":"الطرح مع وجود الأصفار","term":"إعادة التجميع","avoid":["الاستلاف"],"context":"عند إعادة تمثيل وحدة من منزلة في صورة عشر وحدات من المنزلة التي تليها يمينًا.","studentPages":["صفحة العارض 56"],"teacherPages":["الصفحة 95"],"alignment":"zero-borrow"}),
    Object.freeze({"subject":"العلوم","grade":4,"semester":1,"lesson":"الخلايا","term":"الخلية النباتية والخلية الحيوانية","avoid":[],"context":"عند المقارنة بين تراكيب العيّنتين وما يمكن ملاحظته فيهما.","studentPages":["صفحة العارض 14","صفحة العارض 16"],"teacherPages":["صفحة الملف 25"],"alignment":"cells","verifiedPrintedPages":[15]}),
    Object.freeze({"subject":"العلوم","grade":4,"semester":1,"lesson":"تغيرات حالة المادة","term":"الانصهار والتجمّد","avoid":[],"context":"عند وصف تغيّر حالة المادة من الصلبة إلى السائلة أو بالعكس.","studentPages":["صفحة العارض 72","صفحة العارض 73"],"teacherPages":["سند جزئي · ص م٨ (ملف ٩)","سند جزئي · ص ١٢٢ (ملف ١٥٣)","سند جزئي · ص ١٣١ (ملف ١٦٢)"],"alignment":"water","verifiedPrintedPages":[70,71]}),
    Object.freeze({"subject":"العلوم","grade":4,"semester":2,"lesson":"الشغل والطاقة","term":"الشغل والطاقة","avoid":[],"context":"في سياق حركة الجسم بفعل قوة والطاقة المرتبطة بالشغل.","studentPages":["صفحة العارض 72"],"teacherPages":[],"alignment":"work-energy"}),
    Object.freeze({"subject":"الرياضيات","grade":8,"semester":1,"lesson":"نظرية فيثاغورس","term":"نظرية فيثاغورس","avoid":[],"context":"عند ربط طولي الضلعين القائمين بطول الوتر في مثلث قائم الزاوية.","studentPages":["صفحة العارض 95"],"teacherPages":["الصفحة 108"],"alignment":"pythagoras"}),
    Object.freeze({"subject":"الرياضيات","grade":8,"semester":2,"lesson":"تمثيل الدوال الخطية","term":"الدالة الخطية","avoid":[],"context":"في سياق تمثيل أزواج مرتبة ينتمي تمثيلها إلى مستقيم.","studentPages":["صفحة العارض 100"],"teacherPages":["صفحة الملف 151"],"alignment":"linear"}),
    Object.freeze({"subject":"العلوم","grade":8,"semester":2,"lesson":"الموجات","term":"طول الموجة والتردد","avoid":[],"context":"عند التمييز بين المسافة بين نقطتين متناظرتين متتاليتين وعدد الاهتزازات في وحدة الزمن.","studentPages":["صفحة العارض 19","صفحة العارض 20"],"teacherPages":[],"alignment":"wave"}),
    Object.freeze({"subject":"العلوم","grade":8,"semester":1,"lesson":"جهازا التنفس والإخراج","term":"الحجاب الحاجز","avoid":[],"context":"عند تفسير تغيّر حيز الصدر أثناء الشهيق والزفير في النموذج.","studentPages":["صفحة العارض 91"],"teacherPages":["الصفحة 206"],"alignment":"lung-volume"})
  ]);

  const domains={
    knowing:'المعرفة',applying:'التطبيق',reasoning:'الاستدلال',
    'المعرفة':'المعرفة','التطبيق':'التطبيق','الاستدلال':'الاستدلال'
  };
  const prompts={
    'المعرفة':[
      'حدّد المفهوم أو الخاصية التي يسأل عنها السؤال.',
      'استرجع ما تعلّمته عن هذا المفهوم، ثم قارن الأوصاف.',
      'ما الكلمة في السؤال التي تساعدك على اختيار الوصف المناسب؟'
    ],
    'التطبيق':[
      'حدّد المعطيات والمطلوب.',
      'اختر قاعدة أو طريقة تربط المعطيات بالمطلوب.',
      'راجع خطواتك. هل استعملت القيم والوحدات التي يطلبها السؤال؟'
    ],
    'الاستدلال':[
      'حدّد ما تحتاج إلى تفسيره أو المقارنة بينه.',
      'اختر دليلًا من المعطيات أو القراءات، ثم اربطه بتفسيرك.',
      'هل يدعم الدليل نتيجتك؟ قارن تفسيرك بتفسير آخر ممكن.'
    ]
  };
  const youngReasoning=[
    'ما الذي تغيّر؟ وما الذي بقي كما هو؟',
    'ابحث في السؤال أو الرسم عمّا يساعدك على تفسير الإجابة.',
    'اختر دليلًا واحدًا ووضّح كيف يدعم إجابتك.'
  ];
  function guidance(question={}, {step=0,grade,lab=false}={}) {
    const domain=domains[question.cognitiveDomain]||domains[question.cognitive]||
      domains[question.skill]||domains[question.domain]||'التطبيق';
    const age=grade??question.grade??Number(question.path?.match(/^timss([48])/)?.[1]);
    const level=Math.min(2,Math.max(0,Math.trunc(step)||0));
    if (lab && level===0) {
      const topic=glossary.find(entry=>entry.alignment===question.id);
      return topic?.retryPrompt || 'ارجع إلى ملاحظاتك وحدّد ما تساعدك القراءات على تفسيره.';
    }
    if (level===1 && (question.table||question.v?.html?.includes('<table')))
      return 'اقرأ عناوين الصفوف والأعمدة، ثم حدّد القيم التي تحتاج إليها.';
    if (level===1 && (question.diagram||question.mathVisual||question.v))
      return 'اقرأ التسميات في الرسم، ثم حدّد الجزء الذي يشير إليه السؤال.';
    const choices=domain==='الاستدلال' && age===4?youngReasoning:prompts[domain];
    return choices[level];
  }
  function explanation(question={}, selected, status) {
    let specific=status==='correct'?question.correctAnswerExplanation:'';
    if (status==='wrong'||status==='partial') {
      const keys=Number.isInteger(selected)?[question.options?.[selected],question.optionIds?.[selected]]:[selected];
      const feedback=question.incorrectAnswerFeedback;
      if (feedback) {
        const key=keys.find(item=>typeof item==='string'&&Object.hasOwn(feedback,item));
        specific=feedback[key];
      }
    }
    const general=question.explanation||question.feedback||question.e;
    return [...new Set([specific,general].filter(value=>typeof value==='string'&&value.trim()).map(value=>value.trim()))].join(' ');
  }
  // Before another attempt, use only guidance that does not state the answer.
  function hint(question={}, {selected,step=0,grade,lab=false}={}) {
    const authored=Number.isInteger(selected)?question.hints?.[selected]:null;
    if(authored)return authored;
    const options=question.options||question.choices||[];
    const key=Number.isInteger(selected)?options[selected]:selected;
    const optionId=Number.isInteger(selected)?question.optionIds?.[selected]:null;
    const evidence=question.possibleMisconceptions?.[key]||question.possibleMisconceptions?.[optionId]||question.incorrectAnswerFeedback?.[key]||question.incorrectAnswerFeedback?.[optionId]||(Array.isArray(question.feedback)?question.feedback[selected]:'')||'';
    if(/حجم الجسم|حجم المسمار/.test(evidence))return 'هل الحجم هو العامل الوحيد الذي ينبغي مقارنته؟';
    if(/التقريب|منزلة/.test(evidence))return 'لاحظ المنزلة المطلوبة والرقم المجاور لها.';
    if(/التدريج|المحور/.test(evidence))return 'لاحظ مقدار الزيادة بين كل علامتين.';
    if(/الفرق|المجموع/.test(evidence))return 'هل نبحث عن المجموع أم عن الفرق؟';
    if(/الأعمدة|العمود|التدريج/.test(question.prompt||''))return 'لاحظ ما تمثّله علامات التدريج، ثم أعد قراءة المعطيات.';
    const authoredHint=(Array.isArray(question.feedback)?question.feedback[selected]:question.hint)||'';
    const answer=options[question.answer??question.correct];
    if(typeof authoredHint==='string'&&authoredHint.length<=110&&/^(?:راجع|فكّر|لاحظ|قارن|اقرأ|هل|ما الذي|حدّد|تأمّل)/u.test(authoredHint)&&!/الإجابة الصحيحة|الجواب الصحيح|الناتج الصحيح/u.test(authoredHint)&&typeof answer==='string'&&!authoredHint.includes(answer))return authoredHint;
    return guidance(question,{step,grade,lab});
  }
  function result(question, {status='wrong',selected,retry=false,independent=false,step=0,grade,lab=false,answer}={}) {
    if (independent) return '';
    if (retry) return 'حاول مرة أخرى. '+hint(question,{selected,step,grade,lab});
    const label={correct:'أحسنت.',wrong:'راجع طريقة الحل.',partial:'إجابة صحيحة جزئيًا.',empty:'ابدأ بهذه الخطوة.'}[status]||'';
    const reason=status==='empty'?guidance(question,{step,grade,lab}):explanation(question,selected,status);
    return [label,answer&&status==='wrong'?'الإجابة الصحيحة: '+answer+'.':'',reason].filter(Boolean).join(' ');
  }
  globalThis.QabasLearningFeedback=Object.freeze({glossary,guidance,hint,explanation,result});
})();
