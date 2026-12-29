/* Question number, prompt and response presentation shared by platform and games. */
(() => {
  const digits=value=>String(value).replace(/[0-9]/g,n=>'٠١٢٣٤٥٦٧٨٩'[n]);
  const latin=value=>String(value).replace(/[٠-٩۰-۹]/g,n=>String('٠١٢٣٤٥٦٧٨٩۰۱۲۳۴۵۶۷۸۹'.indexOf(n)%10));
  const escape=value=>String(value ?? '').replace(/[&<>"']/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[ch]);
  const label=n=>'السؤال '+digits(n);

  function number(n,total) {
    const quantity=total==null?'':'<span class="qview-total"><span> من </span><bdi dir="ltr">'+escape(digits(total))+'</bdi></span>';
    return '<span class="qview-number" dir="rtl"><span>السؤال </span><bdi class="qview-number-value" dir="ltr">'+escape(digits(n))+'</bdi>'+quantity+'</span>';
  }

  function prompt(text,question={}) {
    const value=String(text ?? '');
    const prefix=/^[\s\u061c\u200e\u200f]*(?:السؤال|سؤال)\s*([0-9٠-٩۰-۹]{1,3})\s*(?:[:：.)\u060C\-\u2013]\s*|\n+)(?=\S)/u;
    if (prefix.test(value)) return value.replace(prefix,'');
    const reference=question.sourceQuestionNumber ?? question.number ?? question.originalItemId;
    const numbered=/^[\s\u061c\u200e\u200f]*(?:\(([0-9٠-٩۰-۹]{1,3})\)|([0-9٠-٩۰-۹]{1,3})[).:-])\s+(?=[\u0621-\u064a])/u.exec(value);
    return numbered && reference!=null && latin(numbered[1]||numbered[2])===latin(reference)
      ? value.slice(numbered[0].length) : value;
  }

  function rawSource(q) {
    return !!(q.sourceQuestionImage && !q.answerRule && !q.options && !q.selection);
  }

  const answerSlots=/[□▢☐]|_{3,}/gu;
  const slotWidths=[1.52,1.86,2.42,2.98,3.54,4.10,4.66,5.22];
  const slotBase=0xe100;
  const slotNumber=n=>Math.max(1,Math.min(slotWidths.length,Number(n)||2));
  const slotMarker=n=>String.fromCharCode(slotBase+slotNumber(n)-1);
  const markerWidth=glyph=>slotWidths[glyph.charCodeAt(0)-slotBase]||0;
  const mathMarks=/[+−×÷=<>≤≥*/⁄-]|&(?:lt|gt);/u;
  const leadingInstruction=/(?:[.؟?:：؛]|\n)\s*$/u;

  const isolateMath=(text,direction)=> (direction==='rtl'?'\u2067':'\u2066')+text+'\u2069';
  const placeValueTerms=value=>{
    const whole=latin(value);
    if(!/^\d+$/u.test(whole))return [];
    return [...whole].flatMap((digit,index)=>digit==='0'?[]:[digits(digit+'0'.repeat(whole.length-index-1))]);
  };
  const horizontalTokens=/<\/?[a-z][^>]*>|&(?:lt|gt);|[()+−×÷=<>≤≥*/-]/giu;
  const numberOnly=/^[\d٠-٩۰-۹□▢☐_\s.,،٫٬⁄/%٪()+−×÷=<>≤≥*⁰¹²³⁴⁵⁶⁷⁸⁹-]+$/u;

  // Isolate each operand so its digits keep their order in the reading direction.
  function horizontalMath(source,direction) {
    const tokens=[];
    let depth=0,start=0;
    for(const match of source.matchAll(horizontalTokens)) {
      const value=match[0],index=match.index;
      if(value==='(') {depth++;continue;}
      if(value===')') {if(--depth<0) return '';continue;}
      if(depth || /^<\/?[a-z]/iu.test(value)) continue;
      if(value==='/'&&!/\s\/\s/u.test(source.slice(index-1,index+2))) continue;
      const term=source.slice(start,index).trim();
      if(!term) continue; // A leading sign belongs to its operand.
      tokens.push(term,value==='<'?'&lt;':value==='>'?'&gt;':value);
      start=index+value.length;
    }
    const last=source.slice(start).trim();
    if(depth||!tokens.length||!last) return '';
    tokens.push(last);
    const expression=tokens.map((token,index)=>{
      if(index%2) return direction==='rtl'?'\u200f '+token+' \u200f':'\u200e '+token+' \u200e';
      if(token.startsWith('(')&&token.endsWith(')')) {
        const group=horizontalMath(token.slice(1,-1),direction);
        if(group) return isolateMath('('+group+')',direction);
      }
      return isolateMath(token,'ltr');
    }).join('');
    return isolateMath(expression,direction);
  }

  function expressionOrder(value,requested) {
    const wrapped=/^[\u2066-\u2068][\s\S]*\u2069$/u.test(value);
    const inner=wrapped?value.slice(1,-1):value;
    const override=/^([\u202a\u202b\u202d\u202e])([\s\S]*)\u202c$/u.exec(inner);
    const original=override?override[2]:inner;
    const explicit=requested==='ltr'||requested==='rtl'?requested:'';
    const authoredDirection=/[\u202a-\u202e]/u.test(original) || /^<[^>]+\sdir=["'](?:rtl|ltr)["']/iu.test(original);
    const groupedRtl=value.startsWith('\u2067') && /[\u2066-\u2068]/u.test(inner);
    if (!explicit && (authoredDirection || groupedRtl)) return value;
    const logical=original.replace(/\p{Bidi_Control}/gu,'');
    const text=logical.replace(/<\/?[a-z][^>]*>/giu,'').replace(/&lt;/g,'<').replace(/&gt;/g,'>');
    if(!explicit && !numberOnly.test(text)) return value;
    const direction=explicit || (override && /[\u202a\u202d]/u.test(override[1])?'ltr':'rtl');
    return horizontalMath(logical,direction) || value;
  }

  // The addition string is authored in descending place order. Keep that order in Arabic text.
  const expandedCandidate=/[0-9٠-٩۰-۹□▢☐_]+(?:\s*\+\s*[0-9٠-٩۰-۹□▢☐_]+)+(?:\s*=\s*[0-9٠-٩۰-۹□▢☐_]+)?/gu;
  const expandedRun=value=>horizontalMath(digits(value),'ltr')||isolateMath(digits(value),'ltr');
  function expandedNumberText(value,{equation=false}={}) {
    const terms=placeValueTerms(value);
    const total=latin(value);
    const text=terms.join(' + ')||(/^0+$/u.test(total)?'٠':'');
    return text?expandedRun(equation?text+' = '+total:text):'';
  }
  const expandedPlaceValue=value=>'<div class="qview-expanded-card"><bdi class="qview-expanded-math" dir="ltr">'+
    expandedNumberText(value)+'</bdi></div>';

  // Structured expressions are opt-in. Legacy text only accepts bounded numeric tokens.
  function mathNode(node){
    if(typeof node==='string'||typeof node==='number')return escape(digits(node));
    if(!node||typeof node!=='object')throw TypeError('math node');
    const render=mathNode;
    switch(node.kind){
      case 'fraction':{
        const a=render(node.top),b=render(node.bottom);
        return '<span class="math4-fraction" role="math" dir="ltr"><span>'+a+'</span><span>'+b+'</span></span>';
      }
      case 'mixed':return '<span class="math4-mixed" dir="ltr">'+render(node.whole)+' '+render(node.part)+'</span>';
      case 'power':return '<bdi class="qb-power" dir="'+(node.dir==='ltr'?'ltr':'rtl')+'">'+render(node.base)+'<sup dir="ltr">'+render(node.exponent)+'</sup></bdi>';
      case 'root':return '<bdi dir="ltr">√<span style="text-decoration:overline">'+render(node.value)+'</span></bdi>';
      case 'row':return '<bdi dir="'+(node.dir==='ltr'?'ltr':'rtl')+'">'+node.items.map(render).join(' ')+'</bdi>';
      default:throw TypeError('math kind');
    }
  }
  function mathMarkup(html,question={}){
    if(question.mathNotation==='literal')return html;
    return String(html).split(/(<[^>]*>)/u).map(chunk=>{
      if(chunk.startsWith('<'))return chunk;
      return chunk.replace(/(?:https?:\/\/|www\.)\S+|(?<![\p{L}\p{N}./⁄:ـ])(?:([٠-٩0-9]+)\u00a0)?([٠-٩0-9]+|[□▢☐])[/⁄]([٠-٩0-9]+|[□▢☐])(?![\p{L}\p{N}/⁄:]|\.[\p{L}\p{N}])|(\([−+-]?[٠-٩0-9]+[سصعنبكأxyz]?(?:[⁰¹²³⁴⁵⁶⁷⁸⁹]+)?\)|(?:سم|ملم|كم|مم|م)|[٠-٩0-9]*[سصعنبكأxyz]|[٠-٩0-9]+)(?:\^([−+-]?[٠-٩0-9]+)|([⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+))(?![\p{N}^/٫])/gu,
        (raw,whole,top,bottom,base,exp,raised)=>{
          if(base){
            const exponent=exp||Array.from(raised,c=>'0123456789−+'['⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺'.indexOf(c)]).join('');
            const dir=question.mathDirection||(/[xyz]/.test(base)?'ltr':'rtl');
            if(base.startsWith('('))return '<bdi class="qb-power" dir="'+dir+'">('+(/^[−+-]/.test(base[1])?'<bdi dir="ltr">'+digits(base.slice(1,-1))+'</bdi>':mathMarkup(base.slice(1,-1),question))+')<sup dir="ltr">'+escape(digits(exponent))+'</sup></bdi>';
            return mathNode({kind:'power',base,exponent,dir});
          }
          if(!top||question.fractionNotation==='literal')return raw;
          const part={kind:'fraction',top,bottom};
          return mathNode(whole?{kind:'mixed',whole,part}:part);
        });
    }).join('');
  }
  function embeddedMarkup(value,question={},mode='prompt') {
    value=mathMarkup(value??'',question);
    const text=String(value??'');
    const expanded=question.mathNotation==='expanded-place-value';
    if (!expanded&&!text.match(answerSlots)) return text;
    const plain=text.replace(/<[^>]*>|\p{Bidi_Control}/gu,'');
    const count=(plain.match(answerSlots)||[]).length;
    const rule=question.answerRule;
    const scalar=['number','decimal','fraction','rational','g8-equivalent','g8-decimal','g8-decimal-value'].includes(rule?.[0]);
    const values=mode==='option'?[]:count===1 && (scalar || question.number!==undefined)
      ?[scalar?rule[1]:question.number]:rule?.[0]==='any-list' && Array.isArray(rule[1])?rule[1]:[];
    const oneCharacter=/(?:رقمًا? (?:واحدًا?|مفقودًا?)|رقم واحد|رمز العملية|علامة العملية|(?:ضع|اختر|اكتب) (?:العملية|عمليتين))/u.test(plain) ||
      ['symbol','operation','operator','compare'].includes(rule?.[0]);
    let index=0;
    function slots(part) {
      return part.replace(answerSlots,(match,offset,chunk)=>{
        const sample=String(values[index++]??'').trim();
        const packed=/[٠-٩۰-۹\d□▢☐]/u.test((chunk[offset-1]||'')+(chunk[offset+match.length]||''));
        const numeric=/^[-−+]?\d+(?:[./٫]\d+)?$/u.test(latin(sample));
        const size=slotNumber(packed||oneCharacter?1:numeric?Array.from(sample).length:2);
        const compact=packed?' qview-slot-packed':'';
        return '<span class="qview-answer-slot'+compact+'" data-answer-width="'+size+'" style="--q-slot-width:'+
          slotWidths[size-1]+'em" role="img" aria-label="خانة إجابة فارغة"></span>';
      });
    }
    function boxes(value) {
      return value.split(/(<[^>]*>)/u).map(part=>{
        if(part.startsWith('<')) return part;
        let previous=0,result='';
        for(const run of part.matchAll(/[\d٠-٩۰-۹□▢☐]{2,}/gu)) {
          if(!run[0].match(answerSlots) || !/[\d٠-٩۰-۹]/u.test(run[0])) continue;
          result+=slots(part.slice(previous,run.index))+'<bdi class="qview-packed-number" dir="ltr">\u202d'+slots(run[0])+'\u202c</bdi>';
          previous=run.index+run[0].length;
        }
        return result+slots(part.slice(previous));
      }).join('');
    }
    function expression(value,standalone,punctuation='') {
      const text=expressionOrder(value,question.mathDirection);
      return '<span class="qview-math-scroll'+(standalone?' qview-math-standalone':'')+'">'+
        '<span class="qview-inline-math">'+boxes(text)+'</span>'+punctuation+'</span>';
    }
    if(expanded)return text.split(/(<[^>]*>)/u).map(part=>part.startsWith('<')?part:
      boxes(part.replace(/\p{Bidi_Control}/gu,'').replace(expandedCandidate,run=>
        '<bdi class="qview-expanded-math" dir="ltr">'+expandedRun(run)+'</bdi>'))).join('');
    let start=0,previous=0,output='';
    const ends=[];
    for(let i=0;i<text.length;i++) {
      const character=text[i];
      if (/[\u2066-\u2068\u202a\u202b\u202d\u202e]/u.test(character)) {
        if(!ends.length) start=i;
        ends.push(character>='\u2066'?'\u2069':'\u202c');
      } else if(character===ends.at(-1)) {
        ends.pop();
        if(ends.length) continue;
        const token=text.slice(start,i+1);
        if (!token.match(answerSlots) || !mathMarks.test(token)) continue;
        const before=text.slice(previous,start);
        const standalone=mode==='prompt'&&leadingInstruction.test(before);
        const trailing=standalone&&/^[.،؛؟!?]/u.test(text.slice(i+1))?text[i+1]:'';
        output+=boxes(before)+expression(token,standalone,trailing);
        previous=i+1+trailing.length;
      }
    }
    if (previous) return output+boxes(text.slice(previous));
    // Some source transcriptions use ordinary spaces instead of directional isolates.
    const candidate=/(?:[+−-]?[0-9٠-٩۰-۹□▢☐_]+(?:[٫.,][0-9٠-٩۰-۹]+)?\s*)(?:(?:[+−×÷=<>≤≥*/⁄-]|&(?:lt|gt);)\s*[+−-]?[0-9٠-٩۰-۹□▢☐_]+(?:[٫.,][0-9٠-٩۰-۹]+)?\s*)+/gu;
    return text.split(/(<[^>]*>)/u).map(part=>{
      if(part.startsWith('<')) return part;
      let start=0,result='';
      for(const match of part.matchAll(candidate)) {
        const value=match[0];
        if(!value.match(answerSlots)) continue;
        const before=part.slice(start,match.index);
        result+=boxes(before)+expression(digits(value.trimEnd()),mode==='prompt'&&leadingInstruction.test(before))+value.slice(value.trimEnd().length);
        start=match.index+value.length;
      }
      return result+boxes(part.slice(start));
    }).join('');
  }

  const embeddedText=(value,question,mode)=>embeddedMarkup(escape(value),question,mode);

  function answerStyle(q,part=null) {
    const entry=part || q;
    if (entry.options || entry.selection || entry.type==='match' || entry.answerRule?.[0]==='match') return 'none';
    if (!part && rawSource(q)) return 'embedded';
    const text=String(entry.prompt || '')+' '+String(entry.response || '');
    if (entry.embeddedAnswerSpace || /□|▢|☐|_{3,}|\.{3,}|…{2,}|\(\s{2,}\)/u.test(text)) return 'embedded';
    const rules=entry.answerRule;
    if (/خطوات (?:الحل|حل[ّ]?ك)|اكتب (?:العملية|العمليات)|أظهر حل|بي[ّ]?ن (?:الحل|طريقة الحل)|وض[ّ]?ح طريقة الحل/u.test(text)) return 'steps';
    if (entry.criterion!=null || /فس[ّ]?ر|عل[ّ]?ل|بر[ّ]?ر|استدل|اشرح|اذكر السبب|كيف عرفت|بم تفس[ّ]?ر|ما سبب|لماذا|(?:ادعم|وض[ّ]?ح) إجابتك/u.test(text)) return 'reasoning';
    if ((part && entry.number!==undefined) || ['numeric','short-answer'].includes(entry.type) || rules || /(?:^|\s)(?:كم|احسب|أوجد|ما قيمة|ما ناتج)(?:\s|$)/u.test(text)) return 'short';
    return 'written';
  }

  function paperSpace(q,part=null) {
    const style=answerStyle(q,part);
    const count={short:1,steps:3,reasoning:4,written:3}[style] || 0;
    return count?'<div class="qview-response-lines qview-response-'+style+'" data-answer-lines="'+count+'" aria-hidden="true">'+
      '<span></span>'.repeat(count)+'</div>':'';
  }

  function textRows(q,part=null) {
    const style=answerStyle(q,part);
    return style==='reasoning'?4:style==='short'?1:3;
  }

  function image(src,alt) {
    const filename=src.split('/').at(-1);
    const marks=globalThis.qabasQuestionDisplayMarks?.[filename];
    const layers=marks?marks.map(mark=>'<span aria-hidden="true" class="qview-image-mask" style="left:'+mark[0]+
      '%;top:'+mark[1]+'%;width:'+mark[2]+'%;height:'+mark[3]+'%;background:#'+(mark[4] || 'fff')+'"></span>').join(''):'';
    return '<span class="qview-source-frame"><img src="'+escape(src)+'" alt="'+escape(alt)+'">'+layers+'</span>';
  }

  const comparisonSymbols=['>','<','='];
  const comparisonNames={'>':'أكبر من','<':'أصغر من','=':'يساوي'};

  function comparisonPart(left,right,sign,feedback,options={}) {
    const values=options.values || Object.fromEntries(comparisonSymbols.map(symbol=>[symbol,symbol]));
    const comparison={left,right,values,caption:options.prompt || ''};
    return {prompt:options.prompt || left+' … '+right,options:comparisonSymbols.map(symbol=>values[symbol]),
      key:values[sign],feedback,comparison};
  }

  function comparisonGlyph(comparison,value) {
    const symbol=comparisonSymbols.find(sign=>comparison.values[sign]===value);
    return symbol || '';
  }

  function comparison(comparison,{id='',onInput='',answer='',status=''}={}) {
    const {left,right,values}=comparison;
    const glyph=comparisonGlyph(comparison,answer);
    const name='رمز المقارنة بين '+left+' و'+right+'، من اليسار إلى اليمين';
    const state=['correct','wrong','unverified','empty'].includes(status)?' qabas-comparison-'+status:'';
    const slot=id?'<select id="'+escape(id)+'" class="qabas-comparison-slot qabas-comparison-input" data-comparison-input dir="ltr" aria-label="'+
      escape(name)+'" onchange="'+escape(onInput)+'"><option value="" aria-label="اختر رمز المقارنة"></option>'+
      comparisonSymbols.map(sign=>'<option value="'+escape(values[sign])+'" aria-label="'+comparisonNames[sign]+'">'+escape(sign)+'</option>').join('')+'</select>':
      '<span class="qabas-comparison-slot'+state+'" role="img" aria-label="'+(comparisonNames[glyph] || 'دائرة فارغة لرمز المقارنة')+'">'+escape(glyph)+'</span>';
    return '<span class="qabas-comparison-scroll"><span class="qabas-comparison" dir="ltr"><bdi class="qabas-comparison-left" dir="auto">'+escape(left)+
      '</bdi>'+slot+'<bdi class="qabas-comparison-right" dir="auto">'+escape(right)+'</bdi></span></span>';
  }

  const confirmAnswerLabel='تأكيد الإجابة';
  function confirmAnswerButton({id='',onClick='',disabled=false,submit=false}={}) {
    return '<button class="qabas-confirm-answer" type="'+(submit?'submit':'button')+'"'+
      (id?' id="'+escape(id)+'"':'')+(onClick?' onclick="'+escape(onClick)+'"':'')+
      (disabled?' disabled':'')+'>'+(globalThis.QabasIcons?.action('check')||'')+confirmAnswerLabel+'</button>';
  }

  function listFields(q){
    const rule=q?.answerRule;
    if(!['list','any-list'].includes(rule?.[0]))return null;
    const size=rule[0]==='list'?rule.length-1:rule[1].length;
    if(size<2||size>12)return null;
    const labels={
      'timss8math-source-g8-enrichment-028-90':['الكيس الأول','الكيسان معًا'],
      'timss8math-source-g8-enrichment-002-01':['المحيط','المساحة'],
      'timss8math-source-g8-enrichment-016-59':['س','ص'],
      'timss8math-source-g8-enrichment-018-65':['الإحداثي السيني','الإحداثي الصادي']
    }[q.id];
    return {names:labels||Array.from({length:size},(_,i)=>'القيمة '+digits(i+1)),kind:'list',
      prefix:[q.grade,q.subject,q.id].map(encodeURIComponent).join(':'),
      pack:values=>values.every(x=>!x.trim())?'':values.join('؛'),
      unpack:value=>String(value??'').replace(/^\(([^()]+)\)$/,'$1').split(/[،,؛;]/).map(v=>v.trim())};
  }
  function listPrompt(text){
    return String(text).replace(' افصل بين الأعداد بفاصلة عربية.','').replace(' افصل بين القيم بفاصلة عربية.','')
      .replace('، مفصولة بفاصلة عربية.','.').replace('، مفصولتين بفاصلة.','.').replace('، وافصل بينها بفواصل.','.').replace('، وافصل بينهما بفاصلة.','.')
      .replace(' اكتب كسرًا باستعمال /.','').replace(' افصل بين الأعداد بفاصلة.','').replace('، وافصل بينها بفاصلة.','.').replace('، واكتب القيمتين بالترتيب مفصولتين بفاصلة.','.');
  }
  // Numbers are zero-based response indices. Strings are immutable stimulus cells.
  function responseGrid(id,parts,controls,source){
    let rows,heading=true;
    const names=parts.map(p=>p.prompt);
    const byRow=(left,right)=>[[left,right],...names.map((name,i)=>[name,i])];
    switch(id){
      case 'timss8math-source-g8-enrichment-013-46':
        rows=[['س','−٢',1,'٢'],['ص',0,'٠',2]];heading=false;break;
      case 'timss4math-source-memo1-data-1':
      case 'timss4math-data-source-92-1':
        rows=[['الفئة','يرتدون قبعة','دون قبعة'],['الفتيان',0,1],['الفتيات',2,3]];break;
      case 'timss4math-source-memo1-data-2':
        rows=[['نوع البيتزا','صغير','وسط','كبير'],['الجبنة',0,'',''],['المشروم','',1,2],['الخضار',3,'','']];break;
      case 'timss4math-source-memo2-shapes-1':
        rows=[['الأضلاع','له ٤ أضلاع','ليس له ٤ أضلاع'],['جميعها بالطول نفسه','أ، و',0],['ليست جميعها بالطول نفسه',1,2]];break;
      case 'timss4math-source-memo2-shapes-2':rows=byRow('الخاصية','رمز الشكل');break;
      case 'timss4math-source-memo2-shapes-9':rows=[['الزاوية','نوع الزاوية'],['أ','قائمة'],['ب',0],['ج',1],['د',2]];break;
      case 'timss4math-source-memo2-shapes-12':rows=byRow('الشكل','العدد');break;
      case 'timss4math-source-memo2-shapes-15':rows=byRow('المخطط','حالة الصندوق بعد الطي');break;
      case 'timss4math-source-memo2-measure-18':rows=byRow('القياس','الوحدة');break;
      case 'timss4math-algebra-source-118-3':rows=[['أ','ب'],['٢',0],['٥',1]];break;
      case 'timss4math-algebra-source-129-14':rows=[['الشكل','عدد الدوائر'],['٤',0],['٥',1],['١٠',2]];break;
      case 'timss4math-approved-extra-152-15':
        rows=[['الدراجة / الساعات','٣','٤','٥','٦'],['الجبلية',0,1,2,3],['السباق',4,5,6,7]];break;
      case 'timss8math-source-g8-enrichment-019-67':
        rows=[['الشكل','١','٢','٣','٤'],['عدد المستطيلات الصغيرة','٢','٤','٨',0]];break;
      case 'timss4science-guide-source-102-5':rows=byRow('الآلة البسيطة','رمز الصورة');break;
      case 'timss4science-source-g4s-paper-03-05':rows=byRow('المادة','حالة المادة');break;
      case 'timss4science-source-g4s-paper-06-10':rows=byRow('الصفة','الحيوان');break;
      case 'timss4science-source-g4s-paper-02-10':rows=byRow('الحيوان','التصنيف');break;
      case 'timss4science-source-g4s-timss-06-02':rows=byRow('المصدر','نوع الماء');break;
      case 'timss4science-source-g4s-timss-06-12':rows=byRow('المصدر','مصدر طاقة؟');break;
      case 'timss8math-source-g8-enrichment-025-82':rows=byRow('العبارة','الإجابة');break;
      case 'timss8math-source-g8-enrichment-025-83':rows=byRow('العبارة','الإجابة');break;
      case 'timss8science-source-paper-2-2':
      case 'timss8science-source-paper-8-2':
      case 'timss8science-source-guide-7-6':rows=byRow('المادة','نوع المادة');break;
      case 'timss8science-source-paper-10-2':rows=byRow('السائل','حمضي ويتفاعل مع القاعدة؟');break;
      case 'timss8science-source-paper-24-3':rows=byRow('المرض','مسبّب المرض');break;
      case 'timss8science-source-paper-5-2':
      case 'timss8science-source-guide-12-16':rows=byRow('السائل','لون الكاشف');break;
      case 'timss8science-source-guide-13-17':rows=byRow('المحلول','التصنيف');break;
      default:{
        if(!source?.some(row=>row.some(v=>String(v).includes('□'))))return null;
        let n=0;
        rows=source.map(row=>row.map(v=>String(v).includes('□')?
          String(v).split('□').flatMap((s,i)=>i?[n++,s]:[s]):String(v)));
      }
    }
    const used=new Set();
    function cell(v){
      if(Array.isArray(v))return v.map(cell).join('');
      if(typeof v!=='number')return escape(v);
      if(used.has(v)||!controls[v])throw Error('Invalid response grid '+id);
      used.add(v);
      return '<div class="qb-cell" data-grid-index="'+v+'">'+controls[v]+'</div>';
    }
    const html=rows.map((row,i)=>'<tr>'+row.map((v,j)=>{
      const label=(heading&&!i)||!j;
      return label?'<th scope="'+(j?'col':'row')+'">'+cell(v)+'</th>':'<td>'+cell(v)+'</td>';
    }).join('')+'</tr>').join('');
    const instructions=id==='timss4math-source-memo1-data-3'?'<ul>'+names.map(name=>'<li>'+escape(name)+'</li>').join('')+'</ul>':'';
    return instructions+'<div class="qb-grid-scroll"><table dir="rtl" class="qb-answer-grid" aria-label="جدول الإجابة"><tbody>'+html+'</tbody></table></div>'+
      controls.filter((_,i)=>!used.has(i)).join('');
  }
  function gridOrder(a,b){
    const index=node=>Number(node.closest('[data-grid-index]')?.dataset.gridIndex??Infinity);
    return index(a)-index(b);
  }
  globalThis.QabasQuestionView=Object.freeze({responseGrid,gridOrder,listFields,listPrompt,mathNode,mathMarkup,label,number,prompt,rawSource,embeddedMarkup,embeddedText,
    placeValueTerms,expandedNumberText,expandedPlaceValue,slotMarker,markerWidth,answerStyle,paperSpace,textRows,image,confirmAnswerLabel,confirmAnswerButton,
    get comparisonInstruction(){return globalThis.QabasQuestionInstructions.response.symbol;},
    comparisonPart,comparison,comparisonGlyph});
})();
