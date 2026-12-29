export const minutes=grade=>grade===4?36:45;
// Only bundled, reviewed records can authorize a form. Never trust imported answers,
// local storage, sourceType, or a question's own assertion of publication.
const approvedItems = new Map();
const approvedForms = new Map();
export const targets = {
  math4: [[40,40,20],[50,30,20]], science4: [[35,40,25],[45,35,20]],
  math8: [[35,40,25],[30,30,20,20]], science8: [[35,35,30],[35,20,25,20]]
};
export function distribution(rows,key){
  const points=rows.reduce((n,q)=>n+q.points,0);
  return targets[key].map((axis,i)=>axis.map((target,j)=>{
    const achieved=rows.filter(q=>q[i?'contentIndex':'cognitiveIndex']===j).reduce((n,q)=>n+q.points,0);
    return {target,points:achieved,percent:points?100*achieved/points:null};
  }));
}
export function permitted(config,id,previous=[]){
  const {grade,scope,mode}=config;
  const model=approvedForms.get(id);
  if(!model||typeof model.build!=='function'||!model.edition||model.grade!==grade||model.scope!==scope||!['strict','training'].includes(mode))return false;
  const subjects=scope==='both'?['math','science']:[scope];
  const used=new Set(previous);
  return model.parts.length===subjects.length&&model.parts.every((part,i)=>{
    const key=subjects[i]+grade;
    if(!targets[key]||part.subject!==subjects[i]||!part.items.length||!part.review||
       part.minutes!==minutes(grade))return false;
    let sum=0;
    for(const code of part.items){
      const q=approvedItems.get(code);
      if(!q||globalThis.QabasQuestionSources?.classify?.(q)!=="original"||q.code!==code||used.has(code)||q.grade!==grade||q.subject!==subjects[i]||
        q.kind!=='released-original'||!q.cycle||!q.sourcePage||!q.textReview||
        !/^https:\/\/(nces\.ed\.gov|timssandpirls\.bc\.edu|www\.iea\.nl)\//.test(q.url)||
        !q.permission?.evidence||q.permission.webArabicOffline!==true||
        !q.originalRubric||q.originalKey==null||!q.response||!q.stimulusReview||
        !Number.isInteger(q.points)||q.points<=0||
        !targets[key][0][q.cognitiveIndex]||!targets[key][1][q.contentIndex])return false;
      used.add(code);sum+=q.points;
    }
    return sum===part.totalPoints;
  });
}
export function available(config){
  return [...approvedForms.keys()].filter(id=>permitted(config,id));
}

// bind only to the reviewed edition, including after restore
export function allowedSession(s){
  if(!s||!permitted(s,s.model))return false;
  const model=approvedForms.get(s.model);
  return s.edition===model.edition&&s.parts.length===model.parts.length&&
    model.parts.every((part,i)=>JSON.stringify(part.items)===JSON.stringify(s.parts[i].ids));
}
export function startSession(config,id,time){
  const [model]=available(config);
  if(!model)throw Error("No authorized TIMSS form");
  const approved=approvedForms.get(model);
  const s=approved.build(config,id,time);
  if(!allowedSession(s))throw Error("Unreviewed selection");
  return s;
}

export function approvedMinutes(config){
  return approvedForms.get(available(config)[0])?.parts[0].minutes;
}
