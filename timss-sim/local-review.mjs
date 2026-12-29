import {minutes,distribution} from './official.mjs';
// Frozen local Qabas forms. Bank classification is not publication permission.
const layouts={
  math4:[
    ["timss4math-source-memo1-1","5a5ea99068a20a6f5d5bd9547bb74798c2ab46c6ad63396b16237d0b1df99906",null,"M041010"],
    ["timss4math-source-memo2-measure-32","5f5d919f083348555b489de6adad9613f2ef688a700bdf1bd8c86356b53583c1",null,"M031043"],
    ["timss4math-source-memo1-add-9","3fe337ba7d07234a4b8baa2160487cba074ea59d40e61dbc2004283277beebca",null,"M031317"],
    ["timss4math-source-memo2-9","5d35ba76488a633569d735a52e12bc77577bd2f25e93e9a9d30df1e443c1b40e",null,"M041098"],
    ["timss4math-source-memo2-fractions-7","3767ccbb737eb4d64533124825ddca873b1a45d256b9171f74ea9f4e1c391f63",null,"M031210"],
    ["timss4math-source-memo2-decimals-13","aa2fd898ed6ae66bb532fdf77933957ffcda3340968aebc4241b494534de8152",null,"M051305"],
    ["timss4math-source-memo1-algebra-4","0f2ed65ddf5648738c53405c79ecfdfd85f245b0d70c9478db11cfc7e91376ad",null,"M041107"],
    ["timss4math-source-memo1-data-25","2b91be6598470eae30c68c97f55eebd927f11627319e2dbc2d3709199c56fdf9","1af06a4f212b526122822182e799c20edc7f012d90925ff2378b787251d383b9",null],
    ["timss4math-source-memo2-shapes-5","6742f155e1e253afcf7ed54d53494de24d85d2f136c91346beb1fab307585c3e","9ad3add0b64c50aa283bf7cb5b5af4c416b69d0748581a9b331ada51473b5a78",null],
    ["timss4math-source-memo2-shapes-13","dba6ac14eaf87e04860b307f005ae38607cd347813b3e2c0efe6d7e1c61c873a","dced6a60a07f08dc0629f431e7510a3d0fee25eab47770b990a85bd42e33cd18",null],
    ["timss4math-source-memo2-spatial-15","3cfd6ff397a62daf25f875caebeb3fe3d0366884e216fa0a417ae7645a97c8d5","adaefc65a07a316b2f29b2b0c007f4d7de22ee6062f67c6f09120d42853c45b3",null],
    ["timss4math-source-memo2-shapes-14","55180101224e610efaf58d77214d2d2250e364eb65104f4637ddcb1257df2beb","4549a2bc4930fed8de470cd986ce380ccfe4c4bb50c4137d26defb747e10055f",null],
    ["timss4math-source-memo1-9","d94fcac25e15302af24ef8f4c2b0673fd505b9aafaec375c01a5036bcd502c4a",null,null],
    ["timss4math-source-memo2-measure-1","bb825ce697f6572fb975ad25f187558bd1afd8b96cf1601c7a37a2957ec2df5e","89c03f1e826c9202631f7fb421c78fd7cb7248f92305beb20ab9c4f2aeaff99c",null],
    ["timss4math-source-memo2-5","7121299a2bc6e3d74d1bb0e7e3ecf9c8e6f2247abe5618be15154c78121a543d",null,null],
    ["timss4math-source-memo2-spatial-6","7a2b0b267ad3e201bcf34eabffaca08c986c185b95295a61032e095d742a1aa8","8a5ed0e639b05904e51438b8205c9e28970e1a5a216a43bf909b11774ad62cff",null],
    ["timss4math-source-memo2-15","a0eb762ec2fcd2bb8fce0080ed376387dac5c7c1d6fac53c2ed7a00b616b88d8",null,null],
    ["timss4math-source-memo2-measure-22","a3d2f7b1486a984432c780209bf07aaa6058d3131dc6185134e0c7e2dd7f0675","7406351241d5d96ee8ef871878b5f79e0323c46645a8c2f96784bf7e3ac788d1",null],
    ["timss4math-source-memo1-algebra-20","64729833b3a65c8939711279ca48786debc8e9f202a01ab8632617f88b073808",null,null],
    ["timss4math-source-memo2-spatial-11","cdea4b2e39bea2ffbef1ef5e654ee8b811880d34f6985f04569e41c85d5bab78","db12577580177b5d07eb5cd43180a5f58699a3d347581833ddaed3dd209cedef",null]
  ],
  science4:[
    ["timss4science-source-g4s-paper-04-02","efeccd54959fcbacddf7d5e63a7b4345907aff8c14e2c09533b27e3bfe3d635c",null,"S041208"],
    ["timss4science-source-g4s-timss-07-04","98a927fd17b5666b210caf74d9c169723da10316a328dac4dfc6494865511419",null,"S031275"],
    ["timss4science-source-g4s-paper-01-06","0bf9817ca3bc902466f694c6cb7351005e783736579a117edb3876098c89c817",null,null],
    ["timss4science-source-g4s-paper-03-06","4c81483996c3648fd962958ae531a73d005dd63df4e47989430f90962841d93b","49130032176819648afb48ae61f7252bd69f4130d899b149d56acc88cfb12254",null],
    ["timss4science-source-g4s-paper-01-12","4ae7a14dce3b6a6406cde4c263db3aaeff67bff61a2662d16b0adc15ea8c27c3",null,null],
    ["timss4science-source-g4s-paper-03-13","a6537774a6464aba8119948428b92b2bc749ca37ecebe8cbef22e946560c4238",null,null],
    ["timss4science-source-g4s-timss-06-10","7fda776416729113470f49d8a65415e4dbe454964524e7a4eec6d5c01ad130ce",null,null],
    ["timss4science-source-g4s-paper-01-10","a22d9d4e41642cab51b7ca4d6211e1ee27f01968c91a7c60cb7ceddd93571ee4",null,null],
    ["timss4science-source-g4s-timss-11-01","26b7d5218e5582b9ea07ada16c297998c142d9efd7382c7680eb71a495f82353",null,null],
    ["timss4science-source-g4s-paper-02-02","49b62682b6a18fb6c265624ff40c3bc68dfe75a6367a64e7db4edaf5934bb5be","33aed806d405181715ae17173519990b76e350778d40e229f37e5d756ab6b936",null],
    ["timss4science-source-g4s-paper-04-13","c625ef7dfdc78e4a7a1acf9ced38954a7d131e428c7c82862137806c4a70e05e",null,null],
    ["timss4science-source-g4s-timss-11-02","35fb89f198a66851f2490e1856e3e5e667eda372f5cac5d175b08e9234d2984e",null,null],
    ["timss4science-source-g4s-paper-05-11","d15c2a9e2d15baee981b9ebed2020d5bfa114371da5288a71529db3d9d836af2",null,null],
    ["timss4science-source-g4s-paper-02-12","48ee7f4d1282b79fad12891c42565f7b93000f79b5bbdcde92c2f5e7259428ec",null,null],
    ["timss4science-source-g4s-timss-10-05","e91968b1e3de9f9591623fa8dbbd7360381774f6a23645d614aa6f47f38c20b5","7147daa4f43b001c4f7ae9a9efecf8aa7ebaa8e2428c98b4cbd302742083c544",null],
    ["timss4science-source-g4s-timss-03-05","4d4d79298094d15a649bf00d1226b2596b976c661cb275a4cc4fa5b27da9bd95",null,null],
    ["timss4science-source-g4s-timss-12-03","443a0af377acd53999f8a3f252ee99b2569b44785334a91326e5820a33dbefd9",null,null],
    ["timss4science-source-g4s-timss-08-02","de0cda743a4cee6338b819448463c2a7655aab2d8314849539ad7876f51b5eb5",null,null],
    ["timss4science-source-g4s-paper-06-05","43891aa9f7017faf888445655db6f63128dc0f26890c4ed567c54afc106140c6",null,null],
    ["timss4science-source-g4s-timss-12-07","9174d6835af8f501d28b5135ec31d5af3f4fd6a182bdd4f7b7caf841bd406c1b",null,null]
  ],
  math8:[
    ["timss8math-source-g8-enrichment-010-29","154f7c075a6c5713ae8404c36d9a6b59681879b9d6b1c61c8c4de714955c92a0",null,"M032477"],
    ["timss8math-source-g8-enrichment-021-74","b93691cee6c5ee39f8793396eb1d884f3ba0f86fa6b9f8ba809daec284175065",null,null],
    ["timss8math-source-g8-enrichment-002-02","38e77ebc7fd99cea09c47e1995b247a09af5a62f18c0b18b7453fc1da03e53c4","e097d119223aa5958992cd3acbd03f4847f4b21335fcef52f58fdf66e2e9392a",null],
    ["timss8math-source-g8-enrichment-009-22","5dc37237c2f55a23d9527ce33ca25e2c172b2f8e598d10134e63966b01b62e86",null,null],
    ["timss8math-source-g8-enrichment-028-92","ed859ef38772826c3a31df4ffcada8bfcf96702ebf7cc6d3a3c1c7e01b78ab77",null,null],
    ["timss8math-source-g8-enrichment-004-08","8c27df4dbeab0bd0c105bf8f70292a628baf8517f298fb3bb698de74ce2569b7","3233719800cdc807ab89061385cdad4ad635885eb689292475491dbc0b139eec",null],
    ["timss8math-source-g8-enrichment-010-25","19b9ad27b8cf8562c003feffc19c4bf4fa4239b3c8b5667fdbc42b16c730d38d",null,null],
    ["timss8math-source-g8-enrichment-028-89","8f02efe9abd7032b443301921f56eab28687be8250ce181cf57321d0cd91d61f",null,null],
    ["timss8math-source-g8-enrichment-014-51","51c73a2121c96ff7d324ee876c548fc5b7185de0a00f869d47d67b6f5935e6d6",null,null],
    ["timss8math-source-g8-enrichment-005-09","a56c4a3a33874602a33d88157cc2872552b85b4de0a37ba23f9b04884ff19381","e1d20bca0b0940aaa2e9f96337a3b6eb79d0ae797acbd469668db761e30db89f",null],
    ["timss8math-source-g8-enrichment-023-77","0b992ff35aff963d6ea4a20650d50dd2637e2eea795a689252099b69387f8e84",null,null],
    ["timss8math-source-g8-enrichment-014-52","e3f967a47e6a3017770069552579a68378932b677e7fda15222dabe63e55e174",null,null],
    ["timss8math-source-g8-enrichment-007-13","22562a29e93f2939734732c3b8957152a845040709e170d48e38ae410c6289ec","6c457827ed4e71567b4f2e758c48dc89123670d49c3bad3ee487e87551cc2314",null],
    ["timss8math-source-g8-enrichment-017-60","595fcabe11e7a7e83aafbd823dcee33074a5446bc43d73549db4bc7fd6815ac5",null,null],
    ["timss8math-source-g8-enrichment-022-76","01cbf0eee6d5524cb78758bcfa3ad9956c7f4a673b20be12eea6da2d02b4c264","14bdccaf6f9961d1a2152742bb1d169dab9558b60360ffdf729ebc7c2b5b033f",null],
    ["timss8math-source-g8-enrichment-014-48","dcaac11204d18f5ef56c2d9ecb5c5e6614943dca746772a5e9d736e9ddf16601","571a49716f4e2157ca0cd35c936b34f2f1746d50e4901f308497d4e5ea47ad41",null],
    ["timss8math-source-g8-enrichment-027-88","ad0403e61deb6fb86a59ad5ebe3aba47b19d36037c633cf489faa2cb79bb87f2","2c90677d266bbee160b046c47aa2869a3924325856f431e97c44c3fd6a9f7d15",null],
    ["timss8math-source-g8-enrichment-016-57","a94690cd9f7c929790b6fff9c9cdb171e1beafcc5fd032ce3b0310d1c6f472ba","0524a47e904621a75faa2967efb206098d1c2c3ed21c8994bb44bf48b67d2e42",null],
    ["timss8math-source-g8-enrichment-011-34","19128405b419377a59d115c5e592aef7d665efa39de3e3e3401a82d2b60aa4d7",null,null],
    ["timss8math-source-g8-enrichment-020-69","eb4b3841b9839a5d25214ac94140b7a8a9fdcfa3d3c272d3c3a1bca0d300ef58",null,null]
  ],
  science8:[
    ["timss8science-source-guide-62-3","c43c96ba461c66e4984553b35828926c38d713339531b94a2ec0e706deee3ca8","e0b305895c6607a7c50d7640828f36ae6a6458e2bee977b163b551f30f4c4d90","S042304"],
    ["timss8science-source-paper-2-1","20fbe9ff18455f6e39f26e0dcf01cb68fc66a4e34eaf567a50ae056153237ec2",null,null],
    ["timss8science-source-paper-42-2","9efe9ca167d7aeb33da149dc3fd931e72165cafd65023a73196f80f3782a1a31",null,null],
    ["timss8science-source-paper-36-1","e9cdc75075ffad63630a6237d4f3d1a18c6df664a3f354d7ea0b799c092ea8a9",null,null],
    ["timss8science-source-paper-6-3","373858435c8eca46ec3f5fbb5d5a8267f362168661c3e36fbec4f7260a0f7039",null,null],
    ["timss8science-source-guide-99-24","b3f383a0e2b93a443636e745929b7e6d4bca2490d1c8273fa64349c3e5224914","ee27e7f1fb310e66f5a10294a6dfb003de9a192cf0e7c4492fc6ce190e0fd584",null],
    ["timss8science-source-paper-17-1","5523235fee1ffcf9c27fa485a2a076b48d752600c015d65b9c54a45f5131b22f",null,null],
    ["timss8science-source-guide-44-33","09629cc22640aec2d6e74ffd6a65f41248122032428cd7336196b083aaad4484",null,null],
    ["timss8science-source-paper-26-3","e90516bf28e2dad320a4c2de1fdeb26841ad7d159dc91ce6f2599c9266a3acbf",null,null],
    ["timss8science-source-paper-39-1","c152c8d969ce268d449e70d54274f701ec85aefb85a7abad56c537d557743192",null,null],
    ["timss8science-source-guide-52-43","4005dd492303d03139104ee3bfef70cbe944e334b8ccbc694fcfac15935983d0",null,null],
    ["timss8science-source-paper-13-1","622bf4e8c2ce10b5cc9b59eeac351542a043c68cab65bed9cd2a7bf752e68f99",null,null],
    ["timss8science-source-guide-102-32","50aca50b370638e39634cc3956cdc204e49aa8a9f2a93cd34a35c8e62034a0cd","dfadf7afa512fd37ba83f14973ddb2da5f38cdbd5d140696685213cba73f3945",null],
    ["timss8science-source-paper-27-3","5614b255bbfbcdcc7e419d6712630a63804084a424177ad94b37fb39c077636b",null,null],
    ["timss8science-source-guide-44-34","aad71c7fa60c1199a893edd1b3c44485268578ff872ffd906dd9ba43e900f0ab","c2a70e930b3305877af6acf014ca59fdabe22317999af52a62e7ef2092aa8f24",null],
    ["timss8science-source-guide-12-15","1dd4c2ca0bfbe5e07e0bcf59cfb78a10863649f3c832286dbc618abef8ebbb48",null,null],
    ["timss8science-source-paper-32-2","16edf8f8d2c66e2ba10e1fd92e5d8780bafdec30cdb33946c495f2cd8a1a236b",null,null],
    ["timss8science-source-guide-50-39","0cf92e850fa4e26d9fedd6e8d4d8e3d84b3ba1cf5afb1ff94f93924b06e7a6c9","8a9b72fecdf3d0e96e8d20c386279e5b63a434d1fe11973904305929fea1f2b9",null],
    ["timss8science-source-paper-37-2","2fb39775131d48815e84c8dbd05a010f67229a0dceea319ab09b0e708b4fb69e",null,null],
    ["timss8science-source-guide-68-20","e8cbc2d26c284dce40486a453ca6525b00abcc224b41acb7bc137120e564094a",null,null]
  ]
};
// Qabas practice only. The separate international publication registry is unchanged.
export const publicPractice=globalThis.location?.origin==='https://qabas-bh.github.io' &&
  location.pathname.startsWith('/qabas-learning/');
export const preview=publicPractice||(globalThis.location?.hostname==='127.0.0.1' &&
  new URLSearchParams(location.search).get('timssReview')==='1');
export const reviewEdition='local-bank80-v1';
export const storageName=preview?'timss-demo:local-bank80':'timss-demo';
async function hash(bytes){
  const digest=await crypto.subtle.digest('SHA-256',bytes);
  return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('');
}
async function verifiedGraph(src,expected){
  const response=await fetch(src);
  if(!response.ok)throw Error('graph');
  const file=await response.blob();
  if(await hash(await file.arrayBuffer())!==expected)throw Error('graph');
  const url=URL.createObjectURL(file);
  const image=new Image();image.src=url;await image.decode();
  return url;
}
export async function assemble(grade,subject,pool,publication){
  const order=layouts[subject+grade];
  if(order?.length!==20||new Set(order.map(r=>r[0])).size!==20)throw Error('layout');
  const list=[];
  for(const [id,fingerprint,graphHash,published] of order){
    const matches=pool.filter(q=>q.id===id);
    if(matches.length!==1)throw Error(id);
    const q=matches[0],code=published||id;
    const numeric=q.type==='short-answer'&&q.answerRule?.[0]==='number'&&/^\d{1,8}$/.test(q.answerRule[1]);
    if((published&&publication(q)?.itemId!==published)||q.grade!==grade||
       (!numeric&&(q.type!=='choice'||![3,4].includes(q.options.length)||
       !Number.isInteger(q.answer)||!q.options[q.answer])))throw Error(code);
    const raw=JSON.stringify([q.id,q.grade,q.prompt,q.options,q.answer,q.type,q.timssPublication,q.sourceGraph?.src,q.lessonId,q.skill,q.explanation,q.domain,q.cognitive,q.lesson,q.table,q.sourceLabel,q.page,...(numeric?[q.answerRule,q.correctAnswer]:[])]);
    if(await hash(new TextEncoder().encode(raw))!==fingerprint)throw Error(code);
    list.push(Object.freeze({id:code,localId:id,timssPublication:q.timssPublication,grade,subject,page:q.page,sourceLabel:q.sourceLabel,table:q.table,points:1,
      prompt:q.prompt,options:Object.freeze(numeric?[]:[...q.options]),type:numeric?"number":q.type,answer:numeric?Number(q.answerRule[1]):q.answer,
      graph:q.sourceGraph?await verifiedGraph(q.sourceGraph.src,graphHash):null,domain:q.domain,cognitive:q.cognitive,lesson:q.lesson,
      lessonId:q.lessonId,skill:q.skill,explanation:q.explanation}));
  }
  return Object.freeze(list);
}
const catalog=new Map();
// Raw bank rows retain provenance that is lost when adapting an answer for display.
const sources=new Map();
export function sourceClass(item){
  const source=sources.get(item?.localId||item?.id);
  try{return source?globalThis.QabasQuestionSources.classify(source):'review'}catch{return 'review'}
}
export function originalItem(item){
  try{
    return !!item?.sourceLabel?.trim()&&Number(item.page)>0&&sourceClass(item)==='original'&&globalThis.QabasQuestionSources.classify(item)==='original';
  }catch{return false}
}
function eligible(items){
  return Array.isArray(items)&&items.length>0&&items.every(originalItem);
}
export const currentLayout=4;
const archivedBlueprint=new Map();
const balanced=new Map();
const cognition=['المعرفة','التطبيق','الاستدلال'];
const content=[["الأعداد","الهندسة والقياس","البيانات"],["علوم الحياة","العلوم الفيزيائية","علوم الأرض"],["الأعداد","الجبر","الهندسة","البيانات والاحتمال"],["الأحياء","الكيمياء","الفيزياء","علوم الأرض"]];
const domains=Object.fromEntries(['math4','science4','math8','science8'].map((k,i)=>[k,content[i]]));

// Keep historical assignments intact. A change to an input must not silently
// substitute a different question or answer in an existing layout.
async function prepareBlueprint(key,subject,pool){
  const {default:data}=await import('./blueprint-data.mjs');
  const {fingerprint}=await import('./review-forms.mjs');
  const plan=data[key];
  const source=new Map(pool.map(q=>[q.id,q]));
  if(key==='math8'){
    const extras=assessmentScopedPool({path:'timss8math',semester:0},'practice');
    for(const q of extras){
      if(/^timss8math-approved-extra-2-[134]$/.test(q.id)){
        source.set(q.id,q);sources.set(q.id,q);
      }
    }
  }
  const rows=plan.items.map(([id])=>source.get(id));
  if(rows.some(q=>!q)||await hash(new TextEncoder().encode(JSON.stringify(rows.map(fingerprint))))!==plan.digest)
    throw Error('Blueprint bank changed: '+key);
  const base=new Map((catalog.get(key)||[]).map(q=>[q.localId,q]));
  const items=rows.map((row,i)=>{
    const [,cognitiveIndex,contentIndex]=plan.items[i];
    const q=base.get(row.id)||adapt(row,subject);
    return Object.freeze({...q,cognitiveIndex,contentIndex,cognitive:cognition[cognitiveIndex],
      domain:domains[key][contentIndex],sourceLabel:q.sourceLabel||row.sourceLabel||'مصدر تعليمي معتمد'});
  });
  archivedBlueprint.set(key,plan.forms.map(indices=>Object.freeze(indices.map(i=>items[i]))));
  const {numbers,replacements,confirmedNumber}=await import('./released-numbers.mjs');
  if(key==='math8')for(const row of numbers)if(await confirmedNumber(row,hash))sources.set(row.id,row);
  const seen=new Set();
  const forms=plan.forms.map((indices,set)=>{
    const changes=replacements[key][set];
    const questions=indices.map((index,slot)=>{
      const ref=changes[slot]??index;
      if(typeof ref==='number')return items[ref];
      const row=numbers.find(n=>n.id===ref);
      if(key!=='math8'||!row||seen.has(ref)||!row.options[row.answer])throw Error('Invalid number item');
      seen.add(ref);
      return Object.freeze({...row,localId:ref,grade:8,subject,type:'choice',
        options:Object.freeze(row.options),domain:'الأعداد',contentIndex:0,
        cognitive:cognition[row.cognitiveIndex],sourceLabel:'IEA · TIMSS '+String(row.cycle).replace(/\d/g,d=>'٠١٢٣٤٥٦٧٨٩'[d])+' · ترجمة قَبَس'});
    });
    if(key==='math8'){
      const topics=questions.filter(q=>q.contentIndex===0).map(q=>q.topic);
      if(topics.includes(undefined)||new Set(topics).size!==3||topics.some(t=>topics.filter(x=>x===t).length!==2))
        throw Error('Invalid number topics');
    }
    if(questions.length!==20||new Set(questions.map(q=>q.id)).size!==20||
       questions.some(q=>!q.domain||!q.cognitive||q.grade!==Number(key.at(-1))||q.points!==1)||
       distribution(questions,key).flat().some(d=>d.percent!==d.target))
      throw Error('Invalid blueprint: '+key);
    return Object.freeze(questions);
  });
  if(key==='math8'&&seen.size!==30)throw Error('Incomplete number rotation');
  balanced.set(key,forms);
}
function adapt(q,subject){
  const graph=q.sourceQuestionImage||q.sourceGraph?.src;
  if(graph&&!/^\.\/assets\/assessment-questions\/[\w.-]+$/.test(graph))throw Error(q.id);
  const written=q.type==='written';
  const rule=q.answerRule;
  const key=rule?(rule[0]==='decimal-between'?rule.at(-1):math4Key(rule)):q.answer;
  return Object.freeze({id:q.id,localId:q.id,grade:q.grade,subject,points:1,
    sourceLabel:q.sourceLabel,page:q.page,lesson:q.lesson,lessonId:q.lessonId,skill:q.skill,
    domain:q.domain,cognitive:q.cognitive,table:written?null:q.table,graph,prompt:written?'اقرأ السؤال المصوّر وأجب عن جميع أجزائه':q.prompt,
    options:q.selection||q.options||[],type:q.type,answerRule:rule,answer:written?q.modelAnswer||null:key,
    explanation:q.explanation||'',rubric:written?{instructions:q.modelAnswer||'تحتاج هذه الإجابة إلى تقييم المعلم وفق دليل السؤال.'}:undefined});
}
async function extend(key,subject,pool){
  const {assignments,fingerprint}=await import('./review-forms.mjs');
  const lookup=new Map(pool.map(q=>[q.id,q]));
  await Promise.all(assignments[key].map(async ([digest,ids],index)=>{
    try{
      const rows=ids.map(id=>lookup.get(id));
      if(rows.some(q=>!q)||
         await hash(new TextEncoder().encode(JSON.stringify(rows.map(fingerprint))))!==digest)throw Error('changed bank');
      catalog.set(key+':'+(index+2),Object.freeze(rows.map(q=>adapt(q,subject))));
    }catch(e){console.warn(key,index+2,e.message)}
  }));
}
export const bankReady=preview?Promise.all(Object.keys(layouts).map(async key=>{
    const grade=Number(key.slice(-1)),subject=key.slice(0,-1);
    try{
      const pool=assessmentScopedPool({path:'timss'+grade+subject,semester:0},'paper');
      for(const row of pool)sources.set(row.id,row);
      await extend(key,subject,pool);
      catalog.set(key,await assemble(grade,subject,pool,QabasQuestionSources.verifiedPublication));
      await prepareBlueprint(key,subject,pool);
    }catch(error){console.warn('TIMSS local review unavailable',key,error.message)}
  })):Promise.resolve();

// Keep previously saved attempts in the order recorded when they started.
export function archivedItems(grade,subject,set=1,layout=currentLayout){
  if(layout===3)return archivedBlueprint.get(subject+grade)?.[set-1];
  if(layout===currentLayout)return balanced.get(subject+grade)?.[set-1];
  if(layout!==1&&layout!==2)return;
  const key=subject+grade,items=catalog.get(key+(set===1?'':':'+set));
  if(!items||key!=='science4'||![3,4].includes(set)||layout===1)return items;
  const partner=catalog.get(key+':'+(7-set));
  if(!partner)return;
  const result=items.slice();
  result[1]=partner[1];
  return Object.freeze(result);
}
export function localItems(...args){
  const items=archivedItems(...args);
  return eligible(items)?items:undefined;
}
export function partsFor(config){
  const parts=archivedParts(config);
  return parts.every(eligible)?parts:[];
}
export function archivedParts({grade,scope,mode,set=1,layout,parts:saved}){
  if(!Number.isInteger(set)||set<1||!preview||![4,8].includes(grade)||!['training','strict'].includes(mode)||
     !['math','science','both'].includes(scope))return [];
  const subjects=scope==='both'?['math','science']:[scope];
  const parts=subjects.map(subject=>archivedItems(grade,subject,set,layout??(saved?1:currentLayout)));
  return parts.every(items=>items?.length)?parts:[];
}
export const reviewMinutes=config=>minutes(config.grade);

// Normalised coordinates keep annotations aligned across devices and print.
export function validInk(value){
  return typeof value?.text==='string'&&value.text.length<=2000&&Array.isArray(value.lines)&&
    value.lines.length>0&&value.lines.length<=100&&value.lines.join('').length<=24000&&
    value.lines.every(line=>typeof line==='string'&&/^\d{1,3},\d{1,3}( \d{1,3},\d{1,3})*$/.test(line));
}
export function sheet(src,value,editable=false,plot=false){
  const lines=validInk(value)?value.lines:[];
  const ink=lines.map(line=>'<polyline points="'+line+'"/>').join('');
  return (editable?'<div style="max-width:100%;overflow:auto;max-height:62vh">':'')+'<div style="position:relative;background:white;margin:8px auto;max-width:800px">'+
    '<img style="width:100%;display:block" src="'+src+'" alt="السؤال المصوّر">'+
    '<svg data-ink viewBox="0 0 1000 1000" preserveAspectRatio="none" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none" fill="none" stroke="#1351bb" stroke-linecap="round" stroke-linejoin="round" stroke-width="5">'+ink+'</svg></div>'+
    (editable?'</div><button type="button" data-magnify aria-pressed="false">تكبير السؤال</button>'+(plot?' <button type="button" data-pen aria-pressed="false">رسم خط على الصورة</button> <button type="button" data-undo>تراجع عن خط</button> <button type="button" data-erase-lines>مسح الخطوط</button>':''):'');
}
export function bindInk(dialog,save){
  const svg=dialog.querySelector('[data-ink]'),pen=dialog.querySelector('[data-pen]');
  if(!svg)return;
  const zoom=dialog.querySelector('[data-magnify]');
  zoom.onclick=()=>{
    const large=zoom.getAttribute('aria-pressed')!=='true';
    zoom.setAttribute('aria-pressed',String(large));
    zoom.textContent=large?'تصغير السؤال':'تكبير السؤال';
    svg.parentElement.style.width=large?'200%':'100%';
    svg.parentElement.style.maxWidth=large?'none':'800px';
  };
  if(!pen)return;
  let stroke,pointer;
  dialog.querySelector('[data-erase-lines]').onclick=()=>{if(!stroke){svg.replaceChildren();save([])}};
  const lines=()=>Array.from(svg.children,node=>node.getAttribute('points'));
  pen.onclick=()=>{
    const enabled=pen.getAttribute('aria-pressed')!=='true';
    pen.setAttribute('aria-pressed',String(enabled));
    pen.textContent=enabled?'إنهاء الرسم':'الرسم على السؤال';
    svg.style.pointerEvents=enabled?'all':'none';
    svg.style.touchAction=enabled?'none':'auto';
  };
  dialog.querySelector('[data-undo]').onclick=()=>{
    if(svg.lastElementChild&&!stroke){svg.lastElementChild.remove();save(lines())}
  };
  function point(e){
    const r=svg.getBoundingClientRect();
    const unit=x=>Math.max(0,Math.min(999,Math.round(x*1000)));
    return unit((e.clientX-r.left)/r.width)+','+unit((e.clientY-r.top)/r.height);
  }
  svg.onpointerdown=e=>{
    if(stroke||e.button!==0)return;
    pointer=e.pointerId;svg.setPointerCapture(pointer);
    stroke=document.createElementNS(svg.namespaceURI,'polyline');
    const start=point(e);
    stroke.setAttribute('points',start+' '+start);svg.append(stroke);
  };
  svg.onpointermove=e=>{
    if(!stroke||pointer!==e.pointerId)return;
    const old=stroke.getAttribute('points'),next=point(e);
    stroke.setAttribute('points',old.split(' ')[0]+' '+next);
  };
  svg.onlostpointercapture=()=>{
    if(!stroke||!svg.isConnected)return;
    const current=lines();
    if(stroke.getAttribute('points').split(' ')[0]===stroke.getAttribute('points').split(' ')[1])stroke.remove();
    else if(validInk({text:'',lines:current}))save(current);
    else{stroke.remove();dialog.querySelector('[data-notice]').textContent='بلغت حد الرسم. تراجع عن خط أو أكمل إجابتك كتابةً.'}
    stroke=null;
  };
}
