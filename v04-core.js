
'use strict';
const VERSION='v0.5';
const soundKeys=['timer','end','correct','wrong','roundfx','breakfx','suspensefx','winnerfx'];
const soundNames={timer:'Laikmačio garsas',end:'Laiko pabaigos signalas',correct:'Teisingas atsakymas',wrong:'Neteisingas atsakymas',roundfx:'Turo pradžia',breakfx:'Pertrauka',suspensefx:'Intriga',winnerfx:'Nugalėtojai'};
const soundOptions={timer:['Klasikinis tiksėjimas','Elektroninis pulsas'],end:['Varpeliai','Trumpas signalas'],correct:['Trumpas varpelis','Pergalės melodija'],wrong:['Trumpas buzzer signalas','Žemėjanti melodija'],roundfx:['Švelnus perėjimas','Du švelnūs tonai'],breakfx:['Ramus akordas','Trumpas varpelis'],suspensefx:['Tylus pulsas','Kylantys tonai'],winnerfx:['Šiltas akordas','Santūri kulminacija']};
let soundBlobs={}, pendingSounds={}, settingsTab='teams', libraryDraft=null, libraryIndex=-1, historyQuery='', historyArchive=S.ui?.historyArchive??null, resumeView='game', previewKey=null;
function samePack(p){return !!p&&p.title===S.title&&JSON.stringify(validateData(p.data))===JSON.stringify(validateData(S.data))}
function migrateState(){
  S.uiMode=S.uiMode==='v0.4'?'v0.4':'v0.5';
  S.events=Array.isArray(S.events)?S.events:[];
  S.history=Array.isArray(S.history)?S.history:[];
  S.paused=!!S.paused&&S.started;
  S.masterSound=S.masterSound!==false;
  S.sounds??={timer:{enabled:S.sound!=='silent',choice:S.sound==='custom'?'custom':S.sound==='pulse'?'b':'a',volume:S.volume??.55,name:S.audioName||''},end:{enabled:S.sound!=='silent',choice:'a',volume:S.volume??.55,name:''},correct:{enabled:true,choice:'a',volume:.7,name:''},wrong:{enabled:true,choice:'a',volume:.7,name:''}};
  for(const k of soundKeys)S.sounds[k]??={enabled:true,choice:'a',volume:soundKeys.indexOf(k)>=4?.32:.65,name:''};
  S.resumeView??='game';
  S.rounds.forEach((r,i)=>{r.begun??=S.started&&i<=S.round;});
  if(S.started&&!S.events.length)logEvent('Istorija pradėta nuo v0.4; ankstesni įvykiai nebuvo registruojami','SISTEMA','GAME');
  if(!S.library.some(samePack))S.library.push(makePack(S));
}
function position(r=S.round,c=current()){
  const roman=['I','II','III'][r]||'GAME';
  if(!c)return roman;
  return r===0?`I-${String(c.q+1).padStart(2,'0')}`:r===1?`II-${c.g}-${c.q+1}`:`III-${c.q+1}`;
}
function actor(){return S.teams[R().team]?.name||'VEDĖJAS'}
function logEvent(action,who='VEDĖJAS',pos=position(),result=''){
  S.events??=[];
  const e={id:(S.events.at(-1)?.id||0)+1,time:new Date().toISOString(),position:pos,actor:String(who),action:String(action),result:String(result)};
  S.events.push(e);return e;
}
function logQuestion(action='Pateiktas klausimas'){const c=current();if(c)logEvent(action,actor(),position(S.round,c),c.shortTitle)}
function snapshot(){
  S.history.push({round:S.round,rounds:clone(S.rounds),awards:clone(S.awards),archived:S.archived,eventStart:(S.events.at(-1)?.id||0)+1});
  if(S.history.length>200)S.history.shift();
}
function resetSession(){
  stopTimer(true);S.started=false;S.paused=false;S.round=0;S.rounds=blankRounds();S.awards=[];S.history=[];S.events=[];S.archived=false;S.sessionId=null;S.resumeView='game';S.resumeReview=null;S.resumeFace='q';S.resumeHistoryArchive=null;face=gameFace='q';review=null;remaining=S.seconds;
}
function startSession(){
  if(S.started){resumeSession();return}
  resetSession();S.started=true;S.sessionId=Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,8);
  view='game';R().begun=true;logEvent('Pradėtas žaidimas','VEDĖJAS','GAME',`${S.title} · ${S.teams.length} komandos`);logEvent('Pradėtas turas','VEDĖJAS','I',`${S.targets[0]} numatyti klausimai`);logQuestion();transition();requestWake();
}
function exitGame(){
  if(!S.started||S.paused)return;
  if(!confirm('Pristabdyti žaidimą ir grįžti į meniu? Progresas bus išsaugotas.'))return;
  pauseSession();
}
function pauseSession(){
  if(!S.started||S.paused)return;
  if(['game','board','list','scores','review','history'].includes(view)){S.resumeView=view;S.resumeReview=clone(review);S.resumeFace=face;S.resumeHistoryArchive=historyArchive}
  S.paused=true;stopTimer(false);logEvent('Žaidimas pristabdytas','VEDĖJAS','GAME',position());
  if(wake){wake.release().catch(()=>{});wake=null}view='home';render();
}
function resumeSession(){
  if(!S.started)return;const wasPaused=S.paused;S.paused=false;
  if(wasPaused)logEvent('Žaidimas tęsiamas','VEDĖJAS','GAME',position());
  view=wasPaused?(S.resumeView||'game'):'game';if(wasPaused){review=S.resumeReview||null;historyArchive=S.resumeHistoryArchive??null}if(view==='review'&&!review)view='game';face=view==='review'?(S.resumeFace||'q'):gameFace;render();requestWake();
}
function archiveCurrent(status='baigtas'){
  S.sessionId??=Date.now().toString(36);
  const entry={id:S.sessionId,title:S.title,date:new Date().toISOString(),status,teams:clone(S.teams),awards:clone(S.awards),rounds:S.rounds.map(r=>r.used.length),events:clone(S.events),targets:clone(S.targets)};const i=S.archive.findIndex(a=>a.id===S.sessionId);if(i<0)S.archive.push(entry);else S.archive[i]=entry;S.archived=true;save();
}
function finishSession(){
  if(!S.started||!confirm('Baigti žaidimą? Rezultatai ir visa istorija bus išsaugoti archyve.'))return;
  stopTimer(false);logEvent('Žaidimas baigtas','VEDĖJAS','GAME');archiveCurrent();S.started=false;S.paused=false;S.history=[];review=null;view='home';if(wake){wake.release().catch(()=>{});wake=null}render();
}
function newGame(){
  if(!confirm('Pradėti iš naujo? Dabartiniai taškai ir progresas bus išvalyti.'))return;
  if(S.started){stopTimer(false);logEvent('Žaidimas pradėtas iš naujo','VEDĖJAS','GAME');archiveCurrent('pradėtas iš naujo')}
  resetSession();startSession();
}
function changeRound(n){
  if(!S.started||S.paused||!allowedRound(n)||n===S.round)return;
  snapshot();S.round=n;view='game';const begun=R().begun;R().begun=true;logEvent(begun?'Atvertas turas':'Pradėtas turas','VEDĖJAS',position(n,null),`${R().used.length} užbaigta; ${S.targets[n]} numatyta`);if(!begun&&!R().finished)logQuestion();transition();
}
function chooseTopic(g){
  if(!S.started||S.paused||S.round!==1||!groups().includes(g))return;
  let c=current();if(c){if(c.g===g){view='game';transition()}return}
  let q=firstUnused(g);if(q<0)return;snapshot();R().pos=[g,q];R().attempts=0;view='game';logQuestion('Pasirinktas klausimas');transition();
}
function finish(c){
  let r=R();if(!r.used.includes(key(c.g,c.q)))r.used.push(key(c.g,c.q));if(S.round!==2)nextTeam();
  r.attempts=0;r.graded={};
  if(S.round===1){r.pos=null;r.finished=r.used.length===count()}else{let p=firstUnused(c.g);r.pos=p<0?null:p;r.finished=p<0}
  if(r.finished)logEvent('Turas baigtas','SISTEMA',position(S.round,null),`${r.used.length} klausimų`);else if(current())logQuestion();
  view='game';transition();
}
function result(fraction){
  let c=current();if(!S.started||S.paused||!c||review||view!=='game')return;let r=R(),t=S.teams[r.team];
  if(S.round===2&&Object.hasOwn(r.graded,t.id))return;
  snapshot();const points=Math.round(S.points[S.round]*fraction*10000)/10000;logEvent(fraction===1?'Atsakė':fraction===.5?'Dalinis atsakymas':'Neatsakė',t.name,position(S.round,c),`${points?'+':''}${fmt(points)} tšk. · ${c.shortTitle}`);
  if(S.round===2){r.graded[t.id]=fraction;award(t.id,fraction,c);let next=S.teams.findIndex(x=>!Object.hasOwn(r.graded,x.id));if(next<0){r.team=0;finish(c)}else{r.team=next;logEvent('Perduotas klausimas',actor(),position(S.round,c),c.shortTitle);transition()}}
  else if(fraction===0){nextTeam();r.attempts++;logEvent('Perduotas klausimas',actor(),position(S.round,c),c.shortTitle);transition()}
  else{award(t.id,fraction,c);finish(c)}
  playSignal(fraction?'correct':'wrong');
}
function skip(){
  let c=current();if(!S.started||S.paused||!c||review||view!=='game')return;
  snapshot();logEvent('Klausimas baigtas be atsakymo','VEDĖJAS',position(S.round,c),`${actor()} · ${c.shortTitle}`);if(S.round===2)R().team=0;finish(c)
}
function endRound(){
  if(!S.started||S.paused||R().finished||!confirm(`Baigti ${S.round+1} turą? Užbaigta ${R().used.length} klausimų; likę klausimai nebus užduodami.`))return;
  snapshot();let c=current();if(c&&(R().attempts||Object.keys(R().graded).length)){if(!R().used.includes(key(c.g,c.q)))R().used.push(key(c.g,c.q))}
  logEvent('Baigtas turas','VEDĖJAS',position(S.round,null),`${R().used.length} užbaigta iš ${count()} parengtų`);R().finished=true;R().pos=null;view='game';transition()
}
function undo(){
  if(!S.started||!S.history.length||S.paused&&!(S.uiMode!=='v0.4'&&S.history.at(-1)?.correction))return;let p=S.history.pop(),before=clone(S.awards),affected=S.events.find(e=>e.id===p.eventStart),oldPos=position();
  S.round=p.round;S.rounds=p.rounds;S.awards=p.awards;
  const delta=S.teams.map(t=>{let sum=a=>a.filter(x=>x.team===t.id).reduce((n,x)=>n+x.points,0),d=sum(S.awards)-sum(before);return d?`${t.name} ${d>0?'+':''}${fmt(d)} tšk.`:''}).filter(Boolean).join('; ');
  logEvent('UNDO','VEDĖJAS',affected?.position||position(),`${affected?'#'+affected.id+' · '+affected.actor+' · '+affected.action+'; ':''}${delta||'Būsena atkurta'} · ${oldPos} → ${position()}`);
  if(S.archived&&!p.archived){S.archive=S.archive.filter(a=>a.id!==S.sessionId);S.archived=false}if(p.correction){view='scores';save();render();return}view='game';transition()
}
function audioDB(mode,blob,k='timer'){return new Promise((resolve,reject)=>{let r=indexedDB.open('pastys-quiz-audio',1);r.onupgradeneeded=()=>{if(!r.result.objectStoreNames.contains('files'))r.result.createObjectStore('files')};r.onerror=()=>reject(r.error);r.onsuccess=()=>{let db=r.result,t=db.transaction('files',mode==='get'?'readonly':'readwrite'),st=t.objectStore('files'),q=mode==='get'?st.get(k):mode==='delete'?st.delete(k):st.put(blob,k);t.oncomplete=()=>{db.close();resolve(q.result)};t.onerror=t.onabort=()=>{db.close();reject(t.error)}}})}
function soundConfig(k,source=S){return source.sounds[k]}
function isAudible(k,source=S){return source.masterSound&&soundConfig(k,source).enabled}
function stopAudio(){clearTimeout(previewTimer);previewTimer=null;previewKey=null;if(audioEl){audioEl.pause();try{audioEl.currentTime=0}catch(e){}audioEl=null}if(audioURL){URL.revokeObjectURL(audioURL);audioURL=null}for(const o of oscillators){try{o.stop()}catch(e){}}oscillators.clear()}
function playCustom(blob,vol,loop=false){
  if(!blob){return false}
  audioURL=URL.createObjectURL(blob);audioEl=new Audio(audioURL);audioEl.volume=vol;audioEl.loop=loop;
  audioEl.play().catch(()=>{console.warn('Garso failo nepavyko atkurti.');});return true
}
function builtIn(k,choice,vol,at=0){
  if(k==='timer'){tone(choice==='b'?440:880,choice==='b'?.14:.045,at,.7,vol);return}
  const fx={roundfx:[[[392,.16],[523,.28]],[[440,.16],[659,.28]]],breakfx:[[[392,.28],[330,.4]],[[659,.15],[523,.3]]],suspensefx:[[[165,.1],[165,.1],[165,.15],[220,.25]],[[220,.12],[247,.15],[294,.23]]],winnerfx:[[[392,.16],[494,.18],[587,.4]],[[440,.16],[554,.18],[659,.4]]]};if(fx[k]){let off=at;for(const [f,d] of fx[k][choice==='b'?1:0]){tone(f,d,off,.7,vol);off+=d+.09}return}
  let seq=k==='end'?(choice==='b'?[[700,.3],[700,.3]]:[[523,.22],[659,.22],[784,.35]]):k==='correct'?(choice==='b'?[[523,.15],[659,.15],[784,.18],[1047,.35]]:[[880,.13],[1175,.28]]):(choice==='b'?[[440,.18],[330,.22],[220,.32]]:[[155,.32]]);
  let offset=at;for(let [f,d] of seq){tone(f,d,offset,1,vol);offset+=d+.05}
}
function playSignal(k,source=S,preview=false){
  if(!preview&&!isAudible(k,source))return;
  stopAudio();let cfg=soundConfig(k,source);if(cfg.choice==='custom'){if(!playCustom((preview?pendingSounds[k]:null)||soundBlobs[k],cfg.volume,false)&&preview)alert('Pasirink garso failą.')}
  else builtIn(k,cfg.choice,cfg.volume)
}
function beat(){if(!isAudible('timer'))return;let c=S.sounds.timer;if(c.choice!=='custom')builtIn('timer',c.choice,c.volume)}
function chime(){playSignal('end')}
function tick(){
  if(!running)return;remaining=Math.max(0,(deadline-performance.now())/1000);let n=Math.ceil(remaining);
  if(remaining<=0){stopTimer(false);if(S.started&&!S.paused)logEvent('Baigėsi atsakymo laikas','SISTEMA',position(),actor());save();chime();if(view==='fx')render();return}
  if(n!==lastTick){lastTick=n;beat();save()}updateTimer()
}
function toggleTimer(){
  if(!S.started||S.paused||!current())return;
  if(running){remaining=Math.max(0,(deadline-performance.now())/1000);stopTimer(false);logEvent('Laikmatis sustabdytas','VEDĖJAS',position(),`${actor()} · liko ${Math.ceil(remaining)} s`);save();return}
  stopTimer(true);audio();const c=S.sounds.timer;if(isAudible('timer')&&c.choice==='custom')playCustom(soundBlobs.timer,c.volume,true);
  remaining=S.seconds;deadline=performance.now()+remaining*1000;running=true;lastTick=-1;logEvent('Laikmatis paleistas','VEDĖJAS',position(),`${actor()} · ${S.seconds} s`);tick();interval=setInterval(tick,80);save();requestWake()
}
function previewSound(k){
  if(previewKey===k){stopAudio();render();return}
  stopAudio();let c=draft.sounds[k];if(c.choice==='custom'){
    if(!playCustom(pendingSounds[k]||soundBlobs[k],c.volume,false)){alert('Pasirink garso failą.');return}
    previewKey=k;audioEl.onended=()=>{if(previewKey===k){stopAudio();if(view==='settings')render()}}
  }else if(k==='timer'){previewKey=k;for(let n=0;n<5;n++)builtIn(k,c.choice,c.volume,n);previewTimer=setTimeout(()=>{stopAudio();if(view==='settings')render()},5000)}
  else{previewKey=k;builtIn(k,c.choice,c.volume);previewTimer=setTimeout(()=>{stopAudio();if(view==='settings')render()},1600)}
  render()
}
function historyText(a=null){
  let x=a||S,events=x.events||[],sum=(id,r)=>x.awards.filter(z=>z.team===id&&(r===undefined||z.round===r)).reduce((n,z)=>n+z.points,0),safe=v=>String(v??'').replace(/[\r\n|]+/g,' ');
  let rows=events.map(e=>[new Date(e.time).toLocaleString('lt-LT'),e.position,e.actor,e.action,e.result].map(safe).join(' | '));
  return `${x.title}\n${a?'Archyvas: '+(a.status||'baigtas'):'Einamoji žaidimo būsena'}\nLAIKAS | POZICIJA | VEIKĖJAS | VEIKSMAS | REZULTATAS\n${rows.join('\n')}\n\nREZULTATAI\nKomanda | I | II | III | Iš viso\n${[...x.teams].sort((a,b)=>sum(b.id)-sum(a.id)).map(t=>[safe(t.name),...[0,1,2].map(r=>fmt(sum(t.id,r))),fmt(sum(t.id))].join(' | ')).join('\n')}\n`
}
function exportHistory(a=null){download('protmusis-istorija-'+(a?.id||S.sessionId||'dabar')+'.txt',historyText(a),'text/plain;charset=utf-8')}
function historyRows(events){let q=historyQuery.trim().toLocaleLowerCase('lt');return events.filter(e=>!q||[e.position,e.actor,e.action,e.result].join(' ').toLocaleLowerCase('lt').includes(q)).map(e=>`<article class="panel event"><div class="row spread"><strong class="gold">${esc(e.position)}</strong><small>${esc(new Date(e.time).toLocaleTimeString('lt-LT'))}</small></div><b>${esc(e.actor)} · ${esc(e.action)}</b><small>${esc(e.result)}</small></article>`).join('')||'<p class="muted">Įrašų nėra.</p>'}
function historyView(){let a=historyArchive===null?S:S.archive[historyArchive],events=a?.events||[];return `<div class="row spread"><h2>Žaidimo istorija</h2><button data-act="${historyArchive===null?'back':'archive'}">Grįžti</button></div><small>${esc(a?.title)} · ${events.length} įrašų</small><input id="historySearch" value="${esc(historyQuery)}" placeholder="Ieškoti pagal poziciją, komandą ar veiksmą"><button data-act="exportHistory">↓ Eksportuoti TXT</button><div id="historyRows">${historyRows(events)}</div>`}
migrateState();
for(const k of soundKeys)if(S.sounds[k].name)audioDB('get',null,k).then(x=>{if(x)soundBlobs[k]=x}).catch(()=>{});
