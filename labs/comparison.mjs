// Each series has one unit and one zero baseline shared by BOTH observations.
// Categorical observations retain their own descriptions instead of a numerical score.
const measurements={
  area:['المساحة (وحدة مربعة)','area'],
  'square-root':['المساحة (وحدة مربعة)','area'],
  'rectangle-perimeter':['المحيط (وحدة)','perimeter'],
  'circle-measures':['المساحة (سم²)','area'],
  'measure-sphere':['مساحة السطح (سم²)','area'],
  'kite-diagonals':['المساحة (سم²)','area'],
  'pyramid-surface':['مساحة السطح (سم²)','area'],
  'polygon-interior':['مجموع الزوايا (°)','total'],
  'direct-variation':['قيمة ص','y'],
  'sequence-step':['قيمة الحد','value'],
  'power-tiles':['قيمة القوة','value'],
  'pythagoras':['طول الوتر (وحدة)','c'],
  volume:['الحجم (سم³)','volume'],
  solution:['التركيز (غ/ل)','concentration'],
  wave:['الطول الموجي (م)','wavelength'],
  'air-altitude':['الضغط التقريبي (كيلوباسكال)',r=>Math.round(r.pressure*10)/10],
  'pressure-area':['الضغط (باسكال)','pressure'],
  'uniform-motion':['المسافة (م)','distance'],
  'constant-acceleration':['السرعة (م/ث)','speed'],
  'work-energy':['الشغل (جول)','work'],
  'surface-friction':['مسافة الانزلاق (م)','meters'],
  'sound-pitch':['عدد الدورات في ١٠ ملّي ثانية','cycles'],
  'lunar-phases':['النسبة المضيئة المرئية (٪)','percent'],
  'lens-focus':['بُعد الشعاع الطرفي عن المحور على مستوى الشاشة (سم)','gap'],
  'heat-contact':['فرق درجتي الحرارة (°س)',r=>r.hot-r.cool],
  'direction-of-heat':['فرق درجتي الحرارة (°س)',r=>Math.abs(r.a-r.b)]
};
export function comparisonSeries(id,results){
  const series=measurements[id];
  if(!series)return null;
  const [label,read]=series;
  const values=results.map(r=>typeof read==='function'?read(r):r[read]);
  const maximum=Math.max(...values);
  return {label,values,widths:values.map(v=>maximum?100*v/maximum:0)};
}
export function renderComparison(host,id,results,descriptions,num){
  const series=comparisonSeries(id,results);
  host.replaceChildren();
  if(series){
    const label=document.createElement('strong');
    label.textContent=series.label;
    host.append(label);
  }
  descriptions.forEach((description,i)=>{
    const row=document.createElement('div');
    if(series){
      const track=document.createElement('div');
      track.setAttribute('aria-hidden','true');
      const bar=document.createElement('span');
      bar.style.inlineSize=series.widths[i]+'%';
      track.append(bar);
      row.append(track);
    }
    const title=document.createElement('b');
    title.textContent=i?'الثانية':'الأولى';
    if(series)title.textContent+=' · '+num(series.values[i]);
    const body=document.createElement('span');
    body.textContent=description;
    row.append(title,body);
    host.append(row);
  });
}
