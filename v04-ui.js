
'use strict';
let packMode='edit', activeLibraryIndex=-1;
const qid=()=>`q-${Date.now().toString(36)}-${Math.random().toString(36).slice(2,9)}`;
function packActive(p){return samePack(p)}
function libraryView(){
  return `<div class="row spread"><h2>Protmūšių biblioteka</h2><button data-act="home">Meniu</button></div><small>Rinkiniai saugomi tik šiame įrenginyje.${S.started?' Žaidimo metu rinkinių turinys užrakintas.':''}</small><div class="actions"><button class="primary" data-act="newPack" ${S.started?'disabled':''}>＋ Naujas rinkinys</button><label class="filebutton ${S.started?'disabled':''}">↑ Importuoti<input id="libraryImport" type="file" accept=".docx,.doc,.pdf,.md,.json,.xlsx" ${S.started?'disabled':''}></label></div><small id="importStatus">DOCX, MD, JSON, XLSX. DOC / PDF: konvertuok pagal AI kontraktą.</small>${S.library.map((p,i)=>`<section class="panel librarycard"><div class="row spread"><strong>${esc(p.title)}</strong>${packActive(p)?'<small class="gold">Pasirinktas</small>':''}</div><small>${p.data.reduce((n,g)=>n+g.items.length,0)} klausimų · ${p.data.length-2} II turo temos</small><div class="actions"><button data-pack-action="preview:${i}" ${S.started?'disabled':''}>Peržiūrėti</button><button data-pack-action="edit:${i}" ${S.started?'disabled':''}>Redaguoti</button><button data-pack-action="copy:${i}" ${S.started?'disabled':''}>Kopijuoti</button><button data-pack-action="export:${i}" ${S.started?'disabled':''}>JSON ↓</button><button data-load-pack="${i}" ${S.started?'disabled':''}>Naudoti</button><button class="flat" data-pack-action="delete:${i}" ${S.started||packActive(p)?'disabled':''}>Pašalinti</button></div></section>`).join('')||'<p>Biblioteka tuščia.</p>'}<section class="panel librarycard"><h3>Importavimo dokumentacija</h3><a class="contractlink" href="./QUIZ_CONTRACT_LT.md" download="QUIZ_CONTRACT_LT_v0.5.md">↓ AI JSON kontraktas v0.5 (MD)</a><a class="contractlink" href="./quiz.example.json" download>↓ JSON pavyzdys</a><a class="contractlink" href="./quiz.schema.json" download>↓ JSON schema</a></section>`
}
function previewPack(p){
  showDialog('Rinkinio apžvalga · '+esc(p.title),p.data.map((g,i)=>`<h3>${esc(g.name)} · ${g.items.length}</h3>`+g.items.map((q,j)=>`<article><strong>${position(i===0?0:i===p.data.length-1?2:1,{g:i,q:j})} · ${esc(q.shortTitle||'')}</strong><p>${esc(q.qtext)}</p><p class="done">${esc(q.answer)}</p></article>`).join('')).join(''))
}
function newPack(){
  if(S.started)return;
  libraryIndex=-1;packMode='new';libraryDraft={title:'Naujas protmūšis',points:[1,3,5],targets:[1,1,1],data:['Bendrieji','Tema 1','Kapitonų mūšis'].map(name=>({id:qid(),name,items:[{id:qid(),shortTitle:'',qtext:'',answer:''}]}))};editGroup=editQ=0;view='libraryEdit';render()
}
function openPack(i,mode='edit'){
  if(S.started||!S.library[i])return;
  libraryDraft=clone(S.library[i]);libraryIndex=mode==='copy'?-1:i;packMode=mode;
  if(mode==='copy')libraryDraft.title=(libraryDraft.title+' – kopija').slice(0,160);
  editGroup=editQ=0;view='libraryEdit';render()
}
function packEditor(){
  let p=libraryDraft,g=p.data[editGroup],q=g.items[editQ],topic=editGroup>0&&editGroup<p.data.length-1;
  return `<header><div class="row spread"><h1>Rinkinio redaktorius</h1><button data-act="cancelPack">Atšaukti</button></div></header><main class="main settings"><section class="panel"><label class="field">Rinkinio pavadinimas<input id="packTitle" maxlength="160" value="${esc(p.title)}"></label><label class="field">Turas / tema<select id="packGroup">${p.data.map((x,i)=>`<option value="${i}" ${i===editGroup?'selected':''}>${i===0?'I':i===p.data.length-1?'III':'II-'+i} · ${esc(x.name)} (${x.items.length})</option>`).join('')}</select></label><label class="field">Turo / temos pavadinimas<input id="packGroupName" maxlength="120" value="${esc(g.name)}"></label><div class="actions"><button data-act="addTopic" ${p.data.length>=32?'disabled':''}>＋ II turo tema</button><button data-act="removeTopic" ${!topic||p.data.length<=3?'disabled':''}>Pašalinti temą</button></div>${topic?`<div class="actions"><button data-act="topicUp" ${editGroup<=1?'disabled':''}>↑ Tema</button><button data-act="topicDown" ${editGroup>=p.data.length-2?'disabled':''}>↓ Tema</button></div>`:''}</section><section class="panel"><label class="field">Klausimas<select id="packQ">${g.items.map((it,i)=>`<option value="${i}" ${i===editQ?'selected':''}>${position(editGroup===0?0:editGroup===p.data.length-1?2:1,{g:editGroup,q:i})} · ${esc((it.shortTitle||it.qtext||'Naujas klausimas').slice(0,80))}</option>`).join('')}</select></label><label class="field">Trumpasis pavadinimas<input id="packShort" maxlength="120" value="${esc(q.shortTitle||'')}"></label><label class="field">Klausimas<textarea id="packText" maxlength="12000">${esc(q.qtext)}</textarea></label><label class="field">Atsakymas<textarea id="packAnswer" maxlength="12000">${esc(q.answer)}</textarea></label><div class="actions"><button data-act="addQ" ${g.items.length>=300?'disabled':''}>＋ Klausimas</button><button data-act="removeQ" ${g.items.length<=1?'disabled':''}>Pašalinti</button><button data-act="qUp" ${editQ===0?'disabled':''}>↑ Aukštyn</button><button data-act="qDown" ${editQ===g.items.length-1?'disabled':''}>↓ Žemyn</button></div></section><button data-act="previewPack">Viso rinkinio peržiūra</button><button data-act="exportDraftMD">MD šablonas ↓</button></main><footer class="footer"><button class="primary" data-act="saveLibrary">Išsaugoti rinkinį</button></footer>`
}
function readPack(){
  if(view!=='libraryEdit'||!libraryDraft)return;
  let p=libraryDraft,g=p.data[editGroup],q=g.items[editQ];p.title=$('#packTitle').value;g.name=$('#packGroupName').value;q.shortTitle=$('#packShort').value;q.qtext=$('#packText').value;q.answer=$('#packAnswer').value
}
function editPackAction(a){
  readPack();let p=libraryDraft,g=p.data[editGroup],empty=()=>({id:qid(),shortTitle:'',qtext:'',answer:''});
  if(a==='addTopic'&&p.data.length<32){p.data.splice(p.data.length-1,0,{id:qid(),name:'Tema '+(p.data.length-1),items:[empty()]});editGroup=p.data.length-2;editQ=0}
  else if(a==='removeTopic'&&editGroup>0&&editGroup<p.data.length-1&&p.data.length>3&&confirm('Pašalinti visą temą su klausimais?')){p.data.splice(editGroup,1);editGroup=Math.min(editGroup,p.data.length-2);editQ=0}
  else if(a==='topicUp'&&editGroup>1){[p.data[editGroup-1],p.data[editGroup]]=[p.data[editGroup],p.data[editGroup-1]];editGroup--}
  else if(a==='topicDown'&&editGroup<p.data.length-2&&editGroup>0){[p.data[editGroup+1],p.data[editGroup]]=[p.data[editGroup],p.data[editGroup+1]];editGroup++}
  else if(a==='addQ'&&g.items.length<300){g.items.push(empty());editQ=g.items.length-1}
  else if(a==='removeQ'&&g.items.length>1&&confirm('Pašalinti klausimą?')){g.items.splice(editQ,1);editQ=Math.min(editQ,g.items.length-1)}
  else if(a==='qUp'&&editQ>0){[g.items[editQ-1],g.items[editQ]]=[g.items[editQ],g.items[editQ-1]];editQ--}
  else if(a==='qDown'&&editQ<g.items.length-1){[g.items[editQ+1],g.items[editQ]]=[g.items[editQ],g.items[editQ+1]];editQ++}
  render()
}
function saveLibrary(){
  if(S.started||!libraryDraft)return;readPack();
  try{const p=libraryDraft,max=roundCounts(p.data);p.targets=p.targets.map((v,i)=>Math.min(v,max[i]));const validated=makePack(p),old=S.library[libraryIndex],isActive=packActive(old);
    if(libraryIndex<0)S.library.push(validated);else S.library[libraryIndex]=validated;
    if(isActive){let previousPoints=S.points,previousTargets=S.targets;Object.assign(S,normalizePack(validated));S.points=previousPoints;S.targets=previousTargets.map((v,i)=>Math.min(v,max[i]))}
    libraryDraft=null;view='library';render()
  }catch(e){alert(e.message)}
}
async function importLibrary(file){
  if(!file||S.started||importBusy)return;importBusy=true;let status=$('#importStatus');if(status)status.textContent='Skaitomas dokumentas…';
  try{if(file.size>15*1024*1024)throw Error('Dokumentas viršija 15 MB.');let ext=file.name.split('.').pop().toLowerCase(),p;
    if(ext==='json')p=normalizePack(JSON.parse(await file.text()),file.name);
    else if(['md','docx','xlsx'].includes(ext)){let data=ext==='md'?parseMD(await file.text()):ext==='docx'?await parseDOCX(file):await parseXLSX(file);p=normalizePack({title:file.name.replace(/\.[^.]+$/,''),data},file.name)}
    else throw Error('DOC / PDF konvertuok į JSON naudodamas AI kontraktą.');
    if(S.started||view!=='library')return;libraryDraft=p;libraryIndex=-1;packMode='import';editGroup=editQ=0;view='libraryEdit';render();previewPack(p)
  }catch(e){if($('#importStatus'))$('#importStatus').textContent='Importas nepavyko: '+e.message;else alert(e.message)}finally{importBusy=false}
}
function loadPack(i){if(S.started||!S.library[i])return;Object.assign(S,normalizePack(S.library[i]));resetSession();view='home';render()}
function homeView(){
  if(v05())return home05();
  return `<section class="panel homegrid"><h2>${esc(S.title)}</h2><small>${S.started?(S.paused?'Pristabdytas žaidimas':'Žaidimas vyksta')+' · '+position(S.round,null)+' turas · '+S.rounds.reduce((n,r)=>n+r.used.length,0)+' klausimai užbaigti':S.data.reduce((n,g)=>n+g.items.length,0)+' klausimų · '+S.teams.length+' komandos'}</small>${S.started?`<button class="primary" data-act="resume">▶ Tęsti žaidimą</button>${!S.paused?'<button data-act="exitGame">Pristabdyti / išeiti iš žaidimo</button>':''}<button data-act="finishGame">Baigti žaidimą</button><button class="bad" data-act="newGame">Pradėti iš naujo</button><button data-act="history">Žaidimo istorija</button>`:'<button class="primary" data-act="start">Pradėti žaidimą</button>'}<button data-act="settings">Pasiruošimas / nustatymai</button><button data-act="library">Protmūšių biblioteka</button><button data-act="archive">Rezultatų archyvas</button></section>`
}
function bottomNav(){return `<nav class="bottomnav" aria-label="Pagrindinė navigacija">${[['back','▣','Žaidimas'],['list','☰','Klausimai'],['scores','♜','Rezultatai'],['history','◷','Istorija'],['home','⌂','Meniu']].map(([a,i,t])=>`<button data-act="${a}" class="${(a==='back'&&['game','board'].includes(view)||a==='list'&&['list','review'].includes(view)||a===view)?'active':''}"><b>${i}</b>${t}</button>`).join('')}</nav>`}
function archiveView(){return `<div class="row spread"><h2>Rezultatų archyvas</h2><button data-act="home">Meniu</button></div>${S.archive.map((a,i)=>`<button class="questionrow" data-archive-item="${i}"><span>${esc(a.title)} · ${esc(new Date(a.date).toLocaleDateString('lt-LT'))}<br><small>${esc(a.status||'baigtas')} · ${(a.events||[]).length} istorijos įrašų</small></span>›</button>`).reverse().join('')||'<p>Dar nėra baigtų protmūšių.</p>'}`}
function showArchive(i){
  let a=S.archive[i];if(!a)return;let sum=(id,r)=>a.awards.filter(x=>x.team===id&&(r===undefined||x.round===r)).reduce((n,x)=>n+x.points,0);
  showDialog(esc(a.title),`<p>${esc(new Date(a.date).toLocaleString('lt-LT'))} · ${esc(a.status||'baigtas')}</p><div class="scoregrid caps"><span>Komanda</span><span>I</span><span>II</span><span>III</span><span>Iš viso</span></div>${[...a.teams].sort((x,y)=>sum(y.id)-sum(x.id)).map(t=>`<div class="scoregrid"><span>${esc(t.name)}</span>${[0,1,2].map(r=>`<span>${fmt(sum(t.id,r))}</span>`).join('')}<strong>${fmt(sum(t.id))}</strong></div>`).join('')}<button id="archiveHistory">Žaidimo istorija</button><button id="archiveExport">Eksportuoti TXT</button>${v05()?'<button id="archivePresent">Pristatymo režimas</button>':''}`);
  let d=document.querySelector('dialog[open]');d.querySelector('#archiveHistory').onclick=()=>{d.close();historyArchive=i;historyQuery='';view='history';render()};d.querySelector('#archiveExport').onclick=()=>exportHistory(a);if(v05())d.querySelector('#archivePresent').onclick=()=>{d.close();openPresentation(i)}
}
function soundPanel(k){
  let c=draft.sounds[k];return `<section class="panel soundcard"><label class="row spread"><strong>${soundNames[k]}</strong><input type="checkbox" id="enabled-${k}" ${c.enabled?'checked':''} ${!draft.masterSound?'disabled':''}></label><label class="field">Melodija<select id="choice-${k}">${[['a',soundOptions[k][0]],['b',soundOptions[k][1]],['custom','Mano garso failas']].map(([v,n])=>`<option value="${v}" ${c.choice===v?'selected':''}>${n}</option>`).join('')}</select></label><label class="field">Garso failas<input type="file" id="file-${k}" accept="audio/*,.mp3,.wav,.ogg,.m4a,.flac,.aac"></label><small>${esc(c.name||'Failas nepasirinktas')}</small><label class="field">Garsumas (${Math.round(c.volume*100)} %)<input type="range" id="volume-${k}" min="0" max="1" step=".05" value="${c.volume}"></label><button data-preview-sound="${k}">${previewKey===k?'■ Sustabdyti perklausą':'♪ Perklausyti'}</button></section>`
}
function settings(){
  const tabs=[['teams','Komandos'],['rules','Žaidimo taisyklės'],['audio','Laikmatis ir garsai']];
  let content='';
  if(settingsTab==='teams')content=`<section class="panel"><h2>Komandos ir eiliškumas</h2>${S.started?'<small>Komandos užrakintos, kol žaidimas nebaigtas.</small>':''}<label class="field">Komandų skaičius<select id="teamCount" ${S.started?'disabled':''}>${Array.from({length:9},(_,i)=>i+2).map(n=>`<option value="${n}" ${n===draft.teams.length?'selected':''}>${n}</option>`).join('')}</select></label><small>Numeris išlieka, rodyklės keičia atsakinėjimo eilę.</small>${draft.teams.map((t,i)=>`<div class="teamedit"><small>#${t.id}</small><input aria-label="Komandos ${t.id} pavadinimas" data-team="${i}" value="${esc(t.name)}" maxlength="80" ${S.started?'disabled':''}><button data-move="${i}:-1" ${S.started||i===0?'disabled':''}>↑</button><button data-move="${i}:1" ${S.started||i===draft.teams.length-1?'disabled':''}>↓</button></div>`).join('')}</section>`;
  else if(settingsTab==='rules')content=`<section class="panel"><h2>Bendras klausimų skaičius ture</h2><small>Visoms komandoms kartu, ne vienai komandai.</small><div class="pointgrid">${draft.targets.map((p,i)=>`<label class="field">${['I','II','III'][i]} turas<input id="target${i}" type="number" min="1" max="${roundCounts(draft.data)[i]}" value="${p}" ${S.started?'disabled':''}>${i<2?`<small>Vid. ${fmt(p/draft.teams.length)} komandai</small>`:'<small>Bendri kapitonų klausimai</small>'}</label>`).join('')}</div><small>Galima baigti anksčiau arba naudoti rezervinius klausimus.</small></section><section class="panel"><h2>Taškų vertė</h2><div class="pointgrid">${draft.points.map((p,i)=>`<label class="field">${['I','II','III'][i]} turas<input id="points${i}" type="number" min="0" max="1000" step=".01" value="${p}"></label>`).join('')}</div><small>Dalinis atsakymas = ½ vertės. Jau skirti taškai nesikeičia.</small></section>`;
  else content=`<section class="panel"><h2>Laikmatis</h2><label class="row"><input type="checkbox" id="showTimer" ${draft.showTimer?'checked':''}> Rodyti laikmatį žaidimo ekrane</label><label class="field">Trukmė (sekundėmis)<input id="seconds" type="number" min="1" max="600" value="${draft.seconds}"></label><label class="row spread"><strong>Visi garsai</strong><input type="checkbox" id="masterSound" ${draft.masterSound?'checked':''}></label><small>Bendras jungiklis nekeičia individualių pasirinkimų. Perklausa veikia nepriklausomai.</small></section>${soundKeys.filter((k,i)=>i<4||draft.uiMode!=='v0.4').map(soundPanel).join('')}`;
  return `<header><div class="row spread"><h1>Nustatymai</h1><button data-act="cancel">Atšaukti</button></div></header><main class="main settings">${modeSetting()}<div class="settingsnav">${tabs.map(([k,t])=>`<button class="${settingsTab===k?'selected':''}" data-settings-tab="${k}">${t}</button>`).join('')}</div>${content}<details class="panel"><summary>Programėlė ir atsarginės kopijos</summary><div class="utility"><label class="field">Klausimų teksto dydis<input id="font" type="range" min="17" max="30" step="1" value="${draft.font}"></label><label class="row"><input type="checkbox" id="awake" ${draft.keepAwake?'checked':''}> Neleisti ekranui užmigti (jei palaikoma)</label><small id="offlineStatus">Patikrink offline pasirengimą.</small><button data-act="offlineCheck">Patikrinti offline pasirengimą</button>${installPrompt?'<button data-act="install">Įdiegti programėlę</button>':''}<button data-act="backup">Eksportuoti atsarginę kopiją</button>${!S.started?'<label class="field">Atkurti atsarginę kopiją<input type="file" id="backupFile" accept=".json"></label>':''}<small id="storage">${storage?'Progresas saugomas šiame telefone.':'Nepavyksta išsaugoti progreso.'}</small></div></details></main><footer class="footer"><button class="primary" data-act="saveSettings">Išsaugoti nustatymus</button></footer>`
}
function readSettings(){
  if(view!=='settings'||!draft)return;
  let el=id=>$('#'+id),val=(id,old)=>el(id)?el(id).value:old,ck=(id,old)=>el(id)?el(id).checked:old;
  draft.seconds=Math.max(1,Math.min(600,Number(val('seconds',draft.seconds))||60));draft.font=Number(val('font',draft.font));draft.keepAwake=ck('awake',draft.keepAwake);draft.showTimer=ck('showTimer',draft.showTimer);draft.masterSound=ck('masterSound',draft.masterSound);draft.uiMode=val('uiMode',draft.uiMode)==='v0.4'?'v0.4':'v0.5';
  if(!S.started)draft.targets=draft.targets.map((v,i)=>{let e=el('target'+i);return e?Math.max(1,Math.min(+e.max,Math.floor(+e.value)||v)):v});
  draft.points=draft.points.map((v,i)=>{let e=el('points'+i);return e&&e.value!==''&&Number.isFinite(+e.value)?Math.max(0,Math.min(1000,+e.value)):v});document.querySelectorAll('[data-team]').forEach(e=>draft.teams[+e.dataset.team].name=e.value);
  for(let k of soundKeys){let c=draft.sounds[k];c.enabled=ck('enabled-'+k,c.enabled);c.choice=val('choice-'+k,c.choice);c.volume=Number(val('volume-'+k,c.volume))}
}
async function applySettings(){
  readSettings();for(let k of soundKeys){let c=draft.sounds[k];if((soundKeys.indexOf(k)<4||draft.uiMode!=='v0.4')&&c.enabled&&c.choice==='custom'&&!pendingSounds[k]&&!soundBlobs[k]){alert(soundNames[k]+': pasirink garso failą.');return}}
  try{for(let k of soundKeys)if(pendingSounds[k]){await audioDB('put',pendingSounds[k],k);soundBlobs[k]=pendingSounds[k]}}catch(e){alert('Nepavyko išsaugoti garso failo. Nustatymai neišsaugoti.');return}
  if(S.started&&JSON.stringify(S.points)!==JSON.stringify(draft.points))logEvent('Pakeistos taškų vertės','VEDĖJAS','GAME',`${S.points.join('/')} → ${draft.points.join('/')}`);
  if(S.started&&S.seconds!==draft.seconds)logEvent('Pakeista laikmačio trukmė','VEDĖJAS','GAME',`${S.seconds} → ${draft.seconds} s`);
  if(!S.started){S.teams=draft.teams.map(t=>({...t,name:t.name.trim()||'Komanda '+t.id}));S.targets=clone(draft.targets)}
  if(S.started&&S.uiMode!==draft.uiMode)logEvent('Pakeistas programėlės režimas','VEDĖJAS','GAME',`${S.uiMode} → ${draft.uiMode}`);
  for(let k of ['seconds','font','keepAwake','showTimer','points','masterSound','sounds','uiMode'])S[k]=clone(draft[k]);
  S.audioName=S.sounds.timer.name;S.volume=S.sounds.timer.volume;S.sound=S.sounds.timer.enabled?(S.sounds.timer.choice==='custom'?'custom':S.sounds.timer.choice==='b'?'pulse':'tick'):'silent';
  if(!S.keepAwake&&wake){wake.release().catch(()=>{});wake=null}if(remaining>S.seconds)remaining=S.seconds;
  draft=null;pendingSounds={};view=settingsReturn;if(!v05()&&['prep','fx','presentation'].includes(view))view='home';face=gameFace;render();requestWake()
}
async function backup(){
  if(view==='settings')readSettings();let sounds={};for(const k of soundKeys)if(soundBlobs[k])sounds[k]=await new Promise((ok,no)=>{let r=new FileReader();r.onload=()=>ok(r.result);r.onerror=no;r.readAsDataURL(soundBlobs[k])});
  download('protmusis-backup.json',JSON.stringify({backupVersion:2,state:S,sounds}), 'application/json')
}
async function restoreBackup(file){
  if(!file||S.started)return;try{let b=JSON.parse(await file.text()),x=b.state;
    if(![1,2].includes(b.backupVersion)||!x||!Array.isArray(x.teams)||x.teams.length<2||x.teams.length>10||!Array.isArray(x.rounds)||x.rounds.length!==3||!Array.isArray(x.awards)||!Array.isArray(x.history)||!Array.isArray(x.library)||!Array.isArray(x.archive))throw Error('Netinkama atsarginė kopija.');
    normalizePack(makePack(x));if(!confirm('Atkurti kopiją ir pakeisti dabartinius duomenis?'))return;
    let incoming=b.backupVersion===1?{timer:b.audio}:b.sounds||{};
    for(let k of soundKeys){if(incoming[k]){let blob=await (await fetch(incoming[k])).blob();await audioDB('put',blob,k);soundBlobs[k]=blob}else{await audioDB('delete',null,k);delete soundBlobs[k]}}
    S={...initial(),...x};migrateState();historyArchive=S.ui?.historyArchive??null;draft=null;pendingSounds={};view=S.paused?'home':['game','list','scores','board','review','home','archive','library','history'].includes(S.ui?.view)?S.ui.view:'game';review=S.ui?.review||null;face=S.ui?.face||'q';gameFace=S.ui?.gameFace||'q';listRound=S.ui?.listRound??S.round;query=S.ui?.query||'';remaining=S.ui?.remaining??S.seconds;render()
  }catch(e){alert('Nepavyko atkurti: '+e.message)}
}
function render(){
  document.documentElement.style.setProperty('--qsize',S.font+'px');app.classList.toggle('mode05',v05());
  if(S.paused&&['game','board','list','review'].includes(view))view='home';if(!v05()&&['prep','fx','presentation'].includes(view))view='home';
  app.innerHTML=v05()&&view==='prep'?prepView():v05()&&view==='fx'?fxView():v05()&&view==='presentation'?presentationView():view==='settings'?settings():view==='libraryEdit'?packEditor():view==='history'?`${header()}<main class="main">${historyView()}</main>${S.started&&!S.paused?bottomNav():''}`:game();updateTimer();save()
}
function back(){if(S.paused){view='home';render();return}review=null;face=gameFace;view=S.started?'game':'home';render();window.scrollTo(0,0)}
function navigate(a){
  if(view==='game')gameFace=face;
  if(a==='home'&&!S.paused&&['game','board','list','scores','review','history'].includes(view)){S.resumeView=view;S.resumeReview=clone(review);S.resumeFace=face;S.resumeHistoryArchive=historyArchive}
  if(a==='list'){if(view!=='review'){listRound=S.round;query=''}}
  if(a==='history'){historyArchive=null;historyQuery=''}
  if(a==='home'&&S.paused){view='home';render();return}
  if(S.paused&&['list','board'].includes(a))return;
  view=a;review=null;face=gameFace;render();window.scrollTo(0,0)
}
app.addEventListener('change',e=>{
  let id=e.target.id;
  if(view==='library'&&id==='libraryImport'){importLibrary(e.target.files[0]);return}
  if(view==='libraryEdit'&&id==='packGroup'){readPack();editGroup=+e.target.value;editQ=0;render();return}
  if(view==='libraryEdit'&&id==='packQ'){readPack();editQ=+e.target.value;render();return}
  if(view!=='settings')return;
  if(id==='backupFile'){restoreBackup(e.target.files[0]);return}
  if(id.startsWith('file-')&&soundKeys.includes(id.slice(5))){let f=e.target.files[0];if(f){readSettings();let k=id.slice(5);if(f.size>15*1024*1024){alert('Garso failas viršija 15 MB.');return}pendingSounds[k]=f;draft.sounds[k].name=f.name;draft.sounds[k].choice='custom';stopAudio();render()}return}
  if(id==='teamCount'&&!S.started){let n=+e.target.value;readSettings();while(draft.teams.length<n){let i=Array.from({length:10},(_,i)=>i+1).find(i=>!draft.teams.some(t=>t.id===i));draft.teams.push({id:i,name:'Komanda '+i})}draft.teams.length=n;render();return}
  if(id==='masterSound'||id==='uiMode'||id.startsWith('choice-')){readSettings();stopAudio();render()}
});
app.addEventListener('input',e=>{if(e.target.id==='historySearch'){historyQuery=e.target.value;$('#historyRows').innerHTML=historyRows((historyArchive===null?S:S.archive[historyArchive])?.events||[])}});
app.addEventListener('click',e=>{
  if(e.target.closest('#flip')){if(Date.now()>ignoreClickUntil)flip();return}
  let b=e.target.closest('button');if(!b||b.disabled)return;let a=b.dataset.act;
  if(b.dataset.listRound!==undefined){listRound=+b.dataset.listRound;query='';render();return}
  if(b.dataset.loadPack!==undefined){loadPack(+b.dataset.loadPack);return}
  if(b.dataset.archiveItem!==undefined){showArchive(+b.dataset.archiveItem);return}
  if(b.dataset.round!==undefined){changeRound(+b.dataset.round);return}
  if(b.dataset.topic!==undefined){chooseTopic(+b.dataset.topic);return}
  if(b.dataset.review){let [g,q]=b.dataset.review.split(':').map(Number);showReview(g,q);return}
  if(b.dataset.move&&!S.started){readSettings();let [i,d]=b.dataset.move.split(':').map(Number);[draft.teams[i],draft.teams[i+d]]=[draft.teams[i+d],draft.teams[i]];render();return}
  if(b.dataset.settingsTab){readSettings();stopAudio();settingsTab=b.dataset.settingsTab;render();return}
  if(b.dataset.previewSound){readSettings();previewSound(b.dataset.previewSound);return}
  if(b.dataset.packAction&&!S.started){let [act,i]=b.dataset.packAction.split(':');i=+i;let p=S.library[i];if(!p)return;if(act==='preview')previewPack(p);else if(act==='edit'||act==='copy')openPack(i,act);else if(act==='export')download(p.title+'.json',JSON.stringify(p,null,2),'application/json');else if(act==='delete'&&!packActive(p)&&confirm('Pašalinti rinkinį?')){S.library.splice(i,1);render()}return}
  if(['addTopic','removeTopic','topicUp','topicDown','addQ','removeQ','qUp','qDown'].includes(a)){editPackAction(a);return}
  switch(a){
    case 'start':if(v05()){view='prep';render()}else startSession();break;case 'resume':resumeSession();break;case 'timer':toggleTimer();break;case 'complete':result(1);break;case 'partial':result(.5);break;case 'skip':skip();break;case 'wrong':result(0);break;case 'undo':undo();break;case 'reviewPrev':reviewJump(-1);break;case 'reviewNext':reviewJump(1);break;case 'nextRound':changeRound(S.round+1);break;
    case 'scores':case 'board':case 'list':case 'library':case 'archive':case 'home':case 'history':navigate(a);break;
    case 'endRound':endRound();break;case 'backup':backup().catch(e=>alert(e.message));break;case 'offlineCheck':offlineCheck();break;case 'newGame':newGame();break;case 'exitGame':exitGame();break;case 'finishGame':finishSession();break;case 'back':back();break;
    case 'settings':settingsReturn=view==='review'?'game':view;if(view==='game')gameFace=face;stopTimer(false);draft=clone(S);pendingSounds={};settingsTab='teams';view='settings';render();window.scrollTo(0,0);break;
    case 'cancel':stopAudio();draft=null;pendingSounds={};view=settingsReturn;face=gameFace;render();break;
    case 'saveSettings':stopAudio();applySettings();break;
    case 'newPack':newPack();break;case 'cancelPack':if(confirm('Atšaukti neišsaugotus pakeitimus?')){libraryDraft=null;view='library';render()}break;case 'saveLibrary':saveLibrary();break;case 'previewPack':readPack();previewPack(libraryDraft);break;case 'exportDraftMD':readPack();download('klausimai.md',exportMD(libraryDraft.data),'text/markdown;charset=utf-8');break;
    case 'exportHistory':exportHistory(historyArchive===null?null:S.archive[historyArchive]);break;
    case 'install':if(installPrompt){installPrompt.prompt();installPrompt=null;render()}break
  }
});
if(location.protocol!=='file:'){
  armBack();window.addEventListener('popstate',()=>{
    if(['prep','fx','presentation'].includes(view)){if(view==='presentation'&&document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});view='home';render();armBack();return}
    if(view==='libraryEdit'){if(confirm('Atšaukti neišsaugotus pakeitimus?')){libraryDraft=null;view='library';render()}armBack();return}
    if(view==='settings'){if(confirm('Atšaukti neišsaugotus nustatymus?')){stopAudio();draft=null;pendingSounds={};view=settingsReturn;render()}armBack();return}
    if(S.started&&!S.paused){if(!['game','home'].includes(view)){back();armBack();return}if(confirm('Išeiti iš protmūšio? Žaidimo būsena bus išsaugota.')){pauseSession();history.back()}else armBack();return}
    if(view!=='home'){view='home';render();armBack();return}
    if(!confirm('Išeiti iš programėlės?'))armBack();else history.back()
  })
}
// Initial render occurs after v05.js loads.
