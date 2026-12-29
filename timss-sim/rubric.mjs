export const statuses={correct:'صحيحة',wrong:'خاطئة',partial:'جزئية',blank:'متروكة',review:'بانتظار مراجعة المعلم'};
const empty=x=>x==null||typeof x==='string'&&!x.trim();
function ratio(x){
  if(!['string','number'].includes(typeof x))return;
  const s=String(x).replace(/[۰-۹]/g,d=>String(d.charCodeAt(0)-1776)).replace(/⁄/g,'/').replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace('٫','.').replace('−','-').trim();
  if(s.length>64)return;
  const mixed=/^([+-]?)(\d+)\s+(\d+)\s*\/\s*(\d+)$/.exec(s);
  if(mixed){
    const [,sign,whole,part,base]=mixed;
    const d=BigInt(base),n=BigInt(part);
    if(!d||n>=d)return;
    return [(sign==='-'?-1n:1n)*(BigInt(whole)*d+n),d];
  }
  const m=/^([+-]?)(\d+)(?:\.(\d+)|\s*\/\s*(\d+))?$/.exec(s);
  if(!m)return;
  const den=BigInt(m[4]??('1'+'0'.repeat(m[3]?.length||0)));
  if(den)return [BigInt(m[2]+(m[3]||''))*(m[1]==='-'?-1n:1n),den];
}
function equivalent(a,b){
  const x=ratio(a),y=ratio(b);
  return !!x&&!!y&&x[0]*y[1]===y[0]*x[1];
}
const norm=s=>String(s).trim().replace(/\s+/g,' ');
export function mark(q,value){
  const max=q.points,r=q.rubric||{};
  if(!(Number.isFinite(max)&&max>0))throw Error('points');
  const result=(points,status)=>({points,max,status:status||(points===max?'correct':points===0?'wrong':'partial')});
  const review=()=>result(null,'review');
  if(empty(value)||Array.isArray(value)&&value.flat(Infinity).every(empty))return result(0,'blank');
  if(q.type==='written'&&Array.isArray(value?.lines)&&!value.lines.length&&empty(value.text))return result(0,'blank');
  if(q.localId&&q.answerRule){
    if(typeof math4Check!=='function')return review();
    try{return result(math4Check(q.answerRule,value)?max:0)}catch{return review()}
  }
  if(q.type==='written'){
    // Only explicitly keyed exemplars can earn automatic credit. Unseen prose is pending.
    if(typeof value!=='string')return review();
    const match=r.examples?.find(x=>norm(x.text)===norm(value));
    return match&&Number.isFinite(match.points)&&match.points>=0&&match.points<=max?result(match.points):review();
  }
  if(['match','drag','table','drawing'].includes(q.type)){
    // Each criterion addresses a stable pair, drop target, cell or labelled point.
    if(typeof value!=='object'||!r.criteria?.length||!r.criteria.every(c=>c.points>0&&Number.isFinite(c.points))||
       r.criteria.reduce((n,c)=>n+c.points,0)!==max)return review();
    if(new Set(r.criteria.map(c=>String(c.key))).size!==r.criteria.length)return review();
    let attempted=false,points=0;
    for(const c of r.criteria){
      if(c.key==null||String(c.key).trim()===''||q.type!=='drawing'&&c.answer==null)return review();
      const v=Object.hasOwn(value,c.key)?value[c.key]:null;
      if(empty(v))continue;
      if(q.type==='drawing'&&typeof v!=='object')return review();
      attempted=true;
      if(q.type==='drawing'){
        if(![v.x,v.y,c.x,c.y,c.radius].every(Number.isFinite)||c.radius<0)return review();
        if(Math.hypot(v.x-c.x,v.y-c.y)<=c.radius)points+=c.points;
      }else if(c.numeric?equivalent(v,c.answer):v===c.answer)points+=c.points;
    }
    return attempted?result(points):result(0,'blank');
  }
  if(!['number','choice','order'].includes(q.type)||q.answer==null)return review();
  return result((q.type==='number'&&r.equivalent?equivalent(value,q.answer):value===q.answer)?max:0);
}
