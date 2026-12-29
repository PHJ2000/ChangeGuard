// Shared UI for guided scoring, optional treatment evidence and portfolio review.
function prompts(){
  return [
    [t('Who could be affected?','من قد يتأثر؟'),t(['Sandbox only','One user','A team','Many teams','All users'],['بيئة معزولة','مستخدم واحد','فريق','عدة فرق','جميع المستخدمين'])],
    [t('What could stop working?','ما حجم تعطل الخدمة المحتمل؟'),t(['No interruption','Minor slowdown','Partial outage','Key service unavailable','Critical operations halted'],['دون انقطاع','بطء طفيف','انقطاع جزئي','توقف خدمة رئيسية','توقف عمليات حرجة'])],
    [t('How complex is the rollout?','ما مدى تعقيد التنفيذ؟'),t(['Repeatable single step','Few known steps','Several dependencies','Coordinated migration','First of its kind'],['خطوة مكررة','خطوات معروفة','عدة اعتماديات','ترحيل منسّق','تنفيذ لأول مرة'])],
    [t('How often have similar changes failed?','كم مرة فشلت تغييرات مشابهة؟'),t(['Almost never','Rarely','Sometimes or unknown','Often','Almost always'],['تكاد لا تفشل','نادرًا','أحيانًا أو غير معلوم','غالبًا','بشكل شبه دائم'])]
  ];
}
function selectRating(id,label,options,current){
  return `<label>${label}<select id="${id}"><option value="0">—</option>${options.map((item,i)=>`<option value="${i+1}" ${current===i+1?'selected':''}>${i+1} · ${item}</option>`).join('')}</select></label>`;
}
function assistantForm(){
  return `<details class="guided" ${change.answers?'open':''}><summary>${t('Calculate from four questions','احسب المخاطر من أربعة أسئلة')}</summary>
    <p>${t('The higher of scope and disruption sets impact. The higher of complexity and failure frequency sets likelihood.','الأثر هو الأعلى بين النطاق والتعطل. الاحتمالية هي الأعلى بين التعقيد وتكرار الفشل.')}</p>
    <div class="fields">${prompts().map(([label,options],i)=>selectRating('q'+i,label,options,change.answers?.[i])).join('')}</div>
    <div class="row"><small id="suggestion" role="status"></small><button id="apply">${t('Apply rating','اعتماد الدرجات')}</button></div></details>`;
}
function residualForm(){
  return `<section class="card"><h2>${t('Residual risk','المخاطر المتبقية')}</h2>
    <p class="hint">${t('Optional. Describe controls in place, then reassess both ratings. Checks alone do not lower risk.','اختياري. صف الضوابط المطبّقة ثم أعد تقدير الدرجتين. إكمال قائمة التحقق وحده لا يخفض المخاطر.')}</p>
    <div class="fields"><label class="wide">${t('Controls and evidence','الضوابط والأدلة')}<textarea id="controls" maxlength="2000" dir="auto" placeholder="${t('e.g. Pilot rollout and verified failover','مثال، تشغيل تجريبي واختبار التحويل الاحتياطي')}">${safe(change.controls||'')}</textarea></label>
    ${selectRating('afterImpact',t('Impact after controls','الأثر بعد الضوابط'),impactScale(),change.afterImpact)}
    ${selectRating('afterLikelihood',t('Likelihood after controls','الاحتمالية بعد الضوابط'),likelihoodScale(),change.afterLikelihood)}</div>
    <div id="comparison" aria-live="polite"></div></section>`;
}
function bindScores(){
  const answers=()=>[0,1,2,3].map(i=>Number($('q'+i).value));
  function suggest(){
    const list=answers();
    $('apply').textContent=t('Apply rating','اعتماد الدرجات');
    $('apply').disabled=list.includes(0);
    if(list.includes(0)){
      $('suggestion').textContent=t('Answer all four, then apply to save the suggestion.','أجب عن الأسئلة الأربعة ثم طبّق الاقتراح لحفظه.');return;
    }
    const {impact,likelihood}=recommend(list);
    $('suggestion').textContent=t('Suggested','المقترح')+' · '+impact+' × '+likelihood+' = '+impact*likelihood;
  }
  for(let i=0;i<4;i++) $('q'+i).onchange=suggest;
  suggest();
  $('apply').onclick=()=>{
    Object.assign(change,recommend(answers()),{answers:answers()});
    dirty=true;update();toast(t('Guided rating applied.','تم تطبيق التقييم المقترح.'));
  };
  for(const id of ['afterImpact','afterLikelihood','controls']) $(id).oninput=()=>{
    change[id]=id==='controls'?$(id).value:+$(id).value;
    dirty=true;update();
  };
}
function showComparison(){
  const a=assess(change),r=a.residual;
  const incomplete=!r&&!!(change.afterImpact||change.afterLikelihood||change.controls?.trim());
  const warning=t('Add both ratings and a control description, or clear all three fields.','أدخل الدرجتين ووصف الضوابط أو امسح الحقول الثلاثة.');
  $('controls').setCustomValidity(incomplete?warning:'');
  $('comparison').innerHTML=r?`<div class="route row"><strong>${t('Before → after','قبل ← بعد')} <bdi dir="ltr">${a.score} → ${r.score}</bdi></strong>${riskChip(r)}</div>`:`<p class="hint">${incomplete?warning:t('Not assessed','لم تُقيّم بعد')}</p>`;
}
function extraReport(c){
  const r=assess(c).residual;
  return [
    [t('Controls and evidence','الضوابط والأدلة'),c.controls||''],
    [t('Residual impact','الأثر المتبقي'),c.afterImpact||''],
    [t('Residual likelihood','الاحتمالية المتبقية'),c.afterLikelihood||''],
    [t('Residual score','درجة المخاطر المتبقية'),r?.score||''],
    [t('Residual risk','المخاطر المتبقية'),r?bands()[r.band]:t('Not assessed','لم تُقيّم بعد')],
    [t('Guided ratings','درجات الاستبيان'),c.answers?.join(' / ')||'']
  ];
}
function riskChip(a){
  return a?`<span class="badge b${a.band}">${a.score} · ${bands()[a.band]}</span>`:`<small>${t('Not rated','غير مقيّم')}</small>`;
}
function examples(){
  const titles=t(['Reporting database upgrade','Pilot branch rollout','Restore checkout service','Update help articles','Rotate test logs','Replace a core switch','Refresh analytics cache','Update gateway rules'],['ترقية قاعدة بيانات التقارير','تجربة فرع جديد','استعادة خدمة الدفع','تحديث مقالات الدعم','تدوير سجلات الاختبار','استبدال مبدّل رئيسي','تحديث ذاكرة التحليلات','تعديل قواعد البوابة']);
  return [[4,3,3,2],[3,2,2,1],[5,5,4,3],[1,2,1,1],[2,2,0,0],[5,4,4,3],[2,3,2,2],[4,4,0,0]].map(([impact,likelihood,afterImpact,afterLikelihood],i)=>({
    ...blank(),title:titles[i],service:t(['Analytics','Retail','Payments','Support'][i%4],['التحليلات','الفروع','الدفع','الدعم'][i%4]),
    owner:t(['Platform','Operations','Applications'][i%3],['المنصة','التشغيل','التطبيقات'][i%3]),
    impact,likelihood,afterImpact,afterLikelihood,example:true,standard:i===3||i===4,emergency:i===2,
    verified:![0,2,7].includes(i),tested:i!==2,notified:i!==7,
    rollback:i===7?'':t('Revert to the previous version if service checks fail.','استعد الإصدار السابق عند فشل فحص الخدمة.'),
    controls:afterImpact?t('Staged rollout with service monitoring.','تنفيذ مرحلي مع مراقبة الخدمة.'):''
  }));
}
function priority(items){
  return [...items].sort((x,y)=>Number(y.emergency)-Number(x.emergency)||assess(y).score-assess(x).score);
}
function cab(items,simulation=false){
  if(!items.length)return;
  const sorted=priority(items);
  const date=new Date().toLocaleDateString(ar?'ar-SA-u-ca-gregory':'en-GB');
  const count=items.filter(x=>assess(x).gaps.length).length;
  $('paper').innerHTML=`<h2>ChangeGuard · CAB / ECAB · ${date}</h2><h1>${t('Change review agenda','جدول أعمال لجنة التغيير')}</h1>
    <p>${simulation?t('DEMO · Fictional portfolio','عرض تجريبي · بيانات افتراضية'):t('Selected changes','التغييرات المحددة')} · ${items.length} | ${t('With open checks','بها نقاط معلّقة')} · ${count}</p>
    <p>${t('For discussion only. Emergency changes require immediate escalation.','للمناقشة فقط. تتطلب الطوارئ تصعيدًا فوريًا.')}</p>
    ${sorted.map((c,i)=>{
      const a=assess(c);
      return `<article class="agenda"><h3>${i+1}. <bdi>${safe(c.title)}</bdi> · ${types()[a.type]}${c.example?t(' (example)',' (مثال)'):''}</h3>
        <p>${safe(c.service||'—')} · ${safe(c.owner||'—')} · ${routes()[a.type]}</p>
        <p>${t('Initial','الأولي')} ${riskChip(a)} · ${t('Residual','المتبقي')} ${riskChip(a.residual)}</p>
        <p>${t('Controls','الضوابط')} — ${safe(c.controls||'—')}</p>
        <p>${labels().rollback} — ${safe(c.rollback||'—')}</p>
        <p>${t('Open checks','نقاط معلّقة')} — ${a.gaps.map(k=>gaps()[k]).join(' ')||t('None','لا يوجد')}</p>
        <p>${t('Decision / reviewer / date','القرار / المراجع / التاريخ')} ____________________________________</p></article>`;
    }).join('')}`;
  window.print();
}
let simulation=location.hash==='#demo', dashBand='', dashType='', dashScope='all';
function dashboard(){
  const source=simulation?examples():records;
  const data=priority(source.filter(c=>{
    const a=assess(c);
    return (dashBand===''||a.band===+dashBand)&&(dashType===''||a.type===+dashType)
      &&(dashScope==='all'||(dashScope==='gaps'?a.gaps.length:dashScope==='high'?a.residual?.band>=2:!a.residual));
  }));
  const results=data.map(assess),n=data.length;
  const count=fn=>results.filter(fn).length;
  const totalHigh=count(a=>a.band>=2),open=count(a=>a.gaps.length),rated=count(a=>a.residual);
  const opt=(key,value,label)=>`<option value="${value}" ${key===String(value)?'selected':''}>${label}</option>`;
  const stats=[
    [t('Changes','التغييرات'),n,t('In current view','حسب التصفية')],
    [t('High or critical','مرتفعة أو حرجة'),totalHigh,t('Before controls','قبل الضوابط')],
    [t('High or critical residual','متبقية مرتفعة أو حرجة'),count(a=>a.residual?.band>=2),t('Rated '+rated+' of '+n,'شمل التقييم '+rated+' من أصل '+n)],
    [t('Needs follow-up','تحتاج متابعة'),open,t('Changes with open checks','تغييرات بها نقاط معلّقة')]
  ];
  const colors=['#25a686','#e4b23c','#ef8647','#c84458'];
  let angle=0;
  const distribution=bands().map((name,i)=>{
    const value=count(a=>a.band===i),start=angle;
    angle+=n?value/n*100:0;
    return {name,value,paint:colors[i]+' '+start+'% '+angle+'%'};
  });
  const checks=t(['Implementation test','Rollback plan','Rollback test','Notifications'],['اختبار التنفيذ','خطة التراجع','اختبار التراجع','إشعار المعنيين']);
  $('main').innerHTML=`<div class="row top"><div><h1>${t('Risk dashboard','لوحة المخاطر')}</h1><p>${simulation?t('Fictional examples · No records will be saved.','بيانات افتراضية · لن تُحفظ في السجل.'):t('Saved changes in this browser','التغييرات المحفوظة في هذا المتصفح')}</p></div>
    <div class="actions"><button id="demo" aria-pressed="${simulation}">${icon('sample')}${simulation?t('My records','سجلاتي'):t('Explore demo','استعراض مثال')}</button>
    <button id="agenda" ${n?'':'disabled'}>${icon('file')}${t('CAB report','تقرير CAB')}</button>
    <button id="new" class="primary">${icon('plus')}${t('New assessment','تقييم جديد')}</button></div></div>
    <div class="dashFilters">
    <select id="severity" aria-label="${t('Initial risk','المخاطر الأولية')}">${opt(dashBand,'',t('All initial risks','جميع المخاطر الأولية'))}${bands().map((v,i)=>opt(dashBand,i,v)).join('')}</select>
    <select id="routeFilter" aria-label="${t('Change type','نوع التغيير')}">${opt(dashType,'',t('All change types','جميع أنواع التغيير'))}${types().map((v,i)=>opt(dashType,i,v)).join('')}</select>
    <select id="scope" aria-label="${t('Follow-up','المتابعة')}">${['all','gaps','high','unknown'].map((v,i)=>opt(dashScope,v,t(['All checks','Open checks','High or critical residual','Residual not rated'][i],['كل الحالات','نقاط معلّقة','مخاطر متبقية مرتفعة أو حرجة','لم تُقيّم المخاطر المتبقية'][i]))).join('')}</select>
    <button id="reset" class="minor">${t('Clear filters','مسح الفلاتر')}</button></div>
    ${source.length?`<div class="stats kpis">${stats.map(([title,value,hint])=>`<div class="card"><h3>${title}</h3><strong>${value}</strong><small>${hint}</small></div>`).join('')}</div>
    <div class="charts"><section class="card"><h2>${t('Initial risk','المخاطر الأولية')}</h2>
    <div class="breakdown"><div class="donut" style="background:${n?'conic-gradient('+distribution.map(d=>d.paint).join(',')+')':'#ebefef'}"><div><strong>${n}</strong><small>${t('Changes','تغييرات')}</small></div></div>
    <div class="keys">${distribution.map((d,i)=>`<div><i style="background:${colors[i]}"></i>${d.name}<b>${d.value}</b></div>`).join('')}</div></div></section>
    <section class="card"><h2>${t('Outstanding checks by control','النقاط المعلّقة حسب الضابط')}</h2>
    ${['test','plan','verify','notify'].map((v,i)=>{
      const num=count(a=>a.gaps.includes(v));
      return `<div class="barline"><span>${checks[i]}</span><div><i style="width:${num/Math.max(1,n)*100}%"></i></div><b>${num}</b></div>`;
    }).join('')}</section></div>
    <section class="card"><div class="row"><h2>${t('Review queue','قائمة المراجعة')}</h2><small>${t('Emergencies first, then highest initial risk','الطوارئ أولًا ثم الأعلى خطورة قبل الضوابط')}</small></div>
    <div class="scroll">${n?`<table><thead><tr>${[labels().title,t('Review','المراجعة'),t('Initial','الأولي'),t('Residual','المتبقي'),t('Open checks','نقاط معلّقة')].map(h=>'<th>'+h+'</th>').join('')}</tr></thead>
    <tbody>${data.map((c,i)=>`<tr><td><button class="minor item" data-review="${i}"><bdi>${safe(c.title)}</bdi></button><small>${safe(c.owner||'—')}</small></td><td>${routes()[results[i].type]}</td><td>${riskChip(results[i])}</td><td>${riskChip(results[i].residual)}</td><td>${results[i].gaps.length}</td></tr>`).join('')}</tbody></table>`:`<p class="empty">${t('No matching records.','لا توجد سجلات مطابقة.')}</p>`}</div></section>`:
    `<section class="welcome"><div><h2>${t('Start a change review','ابدأ مراجعة التغييرات')}</h2>
    <p>${t('Explore eight fictional changes or import a workbook from the register.','جرّب ثمانية تغييرات افتراضية أو استورد ملف Excel من السجل.')}</p>
    <div class="actions"><button id="try">${t('View demo dashboard','عرض لوحة تجريبية')}</button><button id="goList">${t('Open register','فتح السجل')}</button></div></div>
    <div class="tiles" aria-hidden="true">${Array.from({length:25},(_,i)=>'<i class="b'+rating(5-Math.floor(i/5),i%5+1).band+'"></i>').join('')}</div></section>`}`;
  $('severity').onchange=e=>{dashBand=e.target.value;dashboard()};
  $('routeFilter').onchange=e=>{dashType=e.target.value;dashboard()};
  $('scope').onchange=e=>{dashScope=e.target.value;dashboard()};
  $('reset').onclick=()=>{dashBand=dashType='';dashScope='all';dashboard()};
  $('demo').onclick=()=>{simulation=!simulation;$('reset').click()};
  if($('try')) $('try').onclick=()=>$('demo').click();
  if($('goList')) $('goList').onclick=()=>$('list').click();
  $('new').onclick=()=>replace(blank());
  $('agenda').onclick=()=>cab(data,simulation);
  document.querySelectorAll('[data-review]').forEach(el=>el.onclick=()=>replace(data[+el.dataset.review]));
}
