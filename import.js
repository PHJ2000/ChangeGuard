// Read a single local worksheet. Never execute formulas or follow workbook links.
async function spreadsheet(file){
  const invalid=t('Use a single-sheet .xlsx file under 5 MiB without formulas.','استخدم ملف xlsx بورقة واحدة دون صيغ وبحجم أقل من 5 ميغابايت.');
  const reject=()=>{throw Error(invalid)};
  if(file.size>5*1024*1024) reject();
  const raw=new Uint8Array(await file.arrayBuffer()),view=new DataView(raw.buffer);
  const u16=i=>view.getUint16(i,true),u32=i=>view.getUint32(i,true);
  const utf8=b=>new TextDecoder('utf-8',{fatal:true}).decode(b);
  let end=raw.length-22;
  while(end>=Math.max(0,raw.length-65557)&&u32(end)!==0x06054b50) end--;
  if(end<0||u32(end)!==0x06054b50||u16(end+10)>256) reject();
  const entries=new Map();
  for(let i=0,p=u32(end+16);i<u16(end+10);i++){
    if(u32(p)!==0x02014b50||u16(p+8)&1)reject();
    const size=u16(p+28),name=utf8(raw.slice(p+46,p+46+size));
    if(entries.has(name)||/vbaProject\.bin$/i.test(name))reject();
    entries.set(name,{offset:u32(p+42),method:u16(p+10),packed:u32(p+20),bytes:u32(p+24)});
    p+=46+size+u16(p+30)+u16(p+32);
  }
  if([...entries.keys()].filter(n=>/^xl\/worksheets\/[^/]+\.xml$/i.test(n)).length!==1)reject();
  async function parse(path){
    const e=entries.get(path);
    if(!e||e.bytes>8*1024*1024||u32(e.offset)!==0x04034b50)reject();
    const start=e.offset+30+u16(e.offset+26)+u16(e.offset+28);
    let bytes=raw.slice(start,start+e.packed);
    if(e.method===8){
      const reader=new Blob([bytes]).stream().pipeThrough(new DecompressionStream('deflate-raw')).getReader();
      bytes=new Uint8Array(e.bytes);
      let pos=0;
      while(true){
        const {done,value}=await reader.read();
        if(done)break;
        if(pos+value.length>bytes.length){await reader.cancel();reject()}
        bytes.set(value,pos);pos+=value.length;
      }
      if(pos!==bytes.length)reject();
    }else if(e.method!==0||bytes.length!==e.bytes)reject();
    const xml=utf8(bytes);
    if(/<!DOCTYPE|<!ENTITY/i.test(xml))reject();
    const doc=new DOMParser().parseFromString(xml,'application/xml');
    if(doc.getElementsByTagName('parsererror').length)reject();
    return doc;
  }
  const nodes=(d,k)=>Array.from(d.getElementsByTagNameNS('*',k));
  const literal=el=>nodes(el,'t').map(v=>v.textContent).join('').replace(/_x005F_x([0-9a-f]{4})_/gi,'_x$1_');
  const strings=entries.has('xl/sharedStrings.xml')?nodes(await parse('xl/sharedStrings.xml'),'si').map(literal):[];
  const sheet=await parse('xl/worksheets/sheet1.xml');
  if(nodes(sheet,'f').length)reject();
  const rows=nodes(sheet,'row');
  if(rows.length>1001)throw Error(t('Limit: 1,000 rows.','الحد الأقصى 1000 صف.'));
  return rows.map((row,i)=>{
    const values=[];
    let col=0;
    for(const cell of nodes(row,'c')){
      const ref=cell.getAttribute('r');
      if(ref){
        const match=/^([A-Z]{1,3})[0-9]+$/.exec(ref);
        if(!match)reject();
        col=[...match[1]].reduce((s,ch)=>s*26+ch.charCodeAt(0)-64,0)-1;
      }
      if(col>=100||Object.hasOwn(values,col))reject();
      const kind=cell.getAttribute('t'),val=nodes(cell,'v')[0]?.textContent??'';
      if(kind==='e')reject();
      const text=kind==='inlineStr'?literal(cell):kind==='s'?strings[Number(val)]:val;
      if(typeof text!=='string')reject();
      values[col++]=text;
    }
    return {line:row.getAttribute('r')||String(i+1),values};
  }).filter(row=>row.values.some(v=>v.trim()));
}
function prepareImport(rows,current){
  const normalize=s=>s.trim().toLowerCase().normalize('NFC').replace(/[\u064B-\u065F]/g,'').replace(/\s+/g,' ');
  const aliases={
    title:['Change title','عنوان التغيير','Title'],owner:['Change owner','مسؤول التغيير','Owner'],
    service:['Affected service','الخدمة المتأثرة','Service'],impact:['Impact','الأثر'],likelihood:['Likelihood','الاحتمالية'],
    standard:['Matches a pre-authorized procedure','يطابق إجراءً معتمدًا مسبقًا','Standard'],
    emergency:['Emergency change','تغيير طارئ','Emergency'],
    tested:['Implementation tested','تم اختبار التنفيذ'],rollback:['Rollback plan','خطة التراجع'],
    verified:['Rollback tested','تم اختبار التراجع'],notified:['Affected stakeholders notified','تم إبلاغ الأطراف المتأثرة'],
    example:['Example based','مبني على مثال'],controls:['Controls and evidence','الضوابط والأدلة'],
    afterImpact:['Residual impact','الأثر المتبقي'],afterLikelihood:['Residual likelihood','الاحتمالية المتبقية'],
    answers:['Guided ratings','درجات الاستبيان']
  };
  const headers=rows[0]?.values.map(normalize)||[],mapping={};
  for(const [key,names] of Object.entries(aliases)){
    const cols=[];
    headers.forEach((h,i)=>{if(names.map(normalize).includes(h))cols.push(i)});
    if(cols.length>1)throw Error(t('Duplicate column','عمود مكرر')+' · '+names[0]);
    mapping[key]=cols[0];
  }
  if(['title','impact','likelihood'].some(k=>mapping[k]===undefined))
    throw Error(t('Required columns: Change title, Impact, Likelihood.','الأعمدة المطلوبة هي عنوان التغيير والأثر والاحتمالية.'));
  const signature=c=>JSON.stringify(Object.keys(aliases).map(k=>typeof c[k]==='string'?(c[k].trim()||null):c[k]||null));
  const seen=new Set(current.map(signature)),items=[],errors=[];
  let duplicates=0;
  for(const {line,values} of rows.slice(1)){
    try{
      const value=k=>(values[mapping[k]]??'').trim();
      const c=blank();
      for(const k of ['title','service','owner','rollback','controls']){
        c[k]=value(k);
        if(c[k].length>({rollback:3000,controls:2000}[k]||150))throw Error(t('Text too long','نص طويل')+' · '+aliases[k][0]);
      }
      if(!c.title)throw Error(t('Missing title','العنوان مفقود'));
      for(const k of ['standard','emergency','tested','verified','notified','example']){
        const v=normalize(value(k));
        if(!['','false','0','no','لا','true','1','yes','نعم'].includes(v))throw Error(aliases[k][0]+' · '+t('Use Yes or No','استخدم نعم أو لا'));
        c[k]=['true','1','yes','نعم'].includes(v);
      }
      if(c.verified&&!c.rollback)throw Error(t('Missing rollback plan','خطة التراجع مفقودة'));
      const digit=v=>v.replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)));
      for(const k of ['impact','likelihood','afterImpact','afterLikelihood']){
        if(k.startsWith('after')&&!value(k))continue;
        if(!/^[1-5]$/.test(digit(value(k))))throw Error(aliases[k][0]+' · 1–5');
        c[k]=Number(digit(value(k)));
      }
      if((c.controls||c.afterImpact||c.afterLikelihood)&&!assess(c).residual)
        throw Error(t('Incomplete residual assessment','تقييم متبقٍ غير مكتمل'));
      if(value('answers')){
        c.answers=value('answers').split('/').map(Number);
        const r=recommend(c.answers);
        if(r.impact!==c.impact||r.likelihood!==c.likelihood)throw Error(t('Guided ratings conflict','درجات الاستبيان غير متطابقة'));
      }
      const sig=signature(c);
      if(seen.has(sig)){duplicates++;continue}
      seen.add(sig);
      items.push({...c,id:crypto.randomUUID(),updated:new Date().toISOString()});
    }catch(error){errors.push(line+' · '+error.message)}
  }
  return {items,errors,duplicates};
}
function openImport(){
  const panel=$('importArea');
  panel.hidden=false;panel.className='card importBox';
  panel.innerHTML=`<div class="row"><h2>${t('Import Excel','استيراد Excel')}</h2><button id="closeImport">${t('Close','إغلاق')}</button></div>
    <p>${t('One .xlsx sheet, up to 1,000 records and 5 MiB. Use values only. Scores are recalculated. Existing records are never overwritten.','ورقة xlsx واحدة، بحد أقصى 1000 سجل و5 ميغابايت. استخدم القيم فقط. يُعاد الحساب وتبقى السجلات السابقة دون استبدال.')}</p>
    <div class="actions"><button id="template">${t('Download example template','تنزيل نموذج بمثال')}</button><input type="file" id="workbook" accept=".xlsx" aria-label="Excel"></div><div id="previewRows" role="status"></div>`;
  $('template').onclick=()=>download([examples()[0]],'ChangeGuard-template.xlsx');
  $('closeImport').onclick=()=>{panel.hidden=true;panel.replaceChildren()};
  const input=$('workbook'),box=$('previewRows');
  input.onchange=async()=>{
    const file=input.files[0];box.replaceChildren();
    if(!file)return;
    input.disabled=true;
    try{
      const {items,errors,duplicates}=prepareImport(await spreadsheet(file),records);
      box.innerHTML=`<h3>${t('New','جديد')} · ${items.length} / ${t('Duplicates skipped','تكرارات مستبعدة')} · ${duplicates} / ${t('Errors','أخطاء')} · ${errors.length}</h3>
        ${errors.length?`<p>${t('Fix these rows before importing.','صحح الصفوف التالية قبل الاستيراد.')}</p><ul>${errors.slice(0,15).map(e=>'<li>'+safe(e)+'</li>').join('')}</ul>`:''}
        <div class="scroll"><table><tbody>${items.slice(0,10).map(c=>`<tr><td>${safe(c.title)}</td><td>${safe(c.owner)}</td><td>${riskChip(assess(c))}</td></tr>`).join('')}</tbody></table></div>
        <small>${t('Preview shows up to 10 new records.','تعرض المعاينة أول 10 سجلات جديدة كحد أقصى.')}</small>
        <button id="confirmImport" class="primary" ${!items.length||errors.length?'disabled':''}>${t('Import','استيراد')} (${items.length})</button>`;
      box.querySelector('button').onclick=()=>{
        if(items.length&&!errors.length&&persist([...items,...records])){
          simulation=false;dashBand=dashType='';dashScope='all';render();toast(t('Imported','تم الاستيراد')+' · '+items.length);
        }
      };
    }catch(e){box.textContent=t('Import failed. ','تعذّر الاستيراد. ')+e.message}
    finally{input.disabled=false;input.value=''}
  };
}
