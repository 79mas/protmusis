
'use strict';
// v0.5 presentation layer. Same data model and game engine in both interface modes.
function v05(){return S.uiMode!=='v0.4'}
function modeLabel(){return v05()?'v0.5':'v0.4 rež.'}
function modeSetting(){
  return `<section class="panel modepanel"><label class="field">Programėlės režimas<select id="uiMode"><option value="v0.5" ${draft.uiMode!=='v0.4'?'selected':''}>v0.5 – išplėstinis</option><option value="v0.4" ${draft.uiMode==='v0.4'?'selected':''}>v0.4 – ankstesnis</option></select></label><small>Įdiegta v0.5. Režimo pakeitimas nekeičia žaidimo, komandų, taškų, bibliotekos ar istorijos. Nauji v0.5 įrankiai v0.4 režime paslepiami.</small></section>`
}
function prepView(){
  const max=roundCounts(S.data);
  return `<header><div class="row spread"><h1>Pasiruošimas</h1><button data-act="home">Meniu</button></div></header><main class="main"><section class="panel prep"><div class="caps gold">Klausimynas</div><h2>${esc(S.title)}</h2><small>${max.reduce((n,x)=>n+x,0)} parengta · ${S.data.length-2} II turo temos</small><button data-act="library">Keisti / peržiūrėti rinkinį</button></section><section class="panel prep"><div class="row spread"><h3>Komandos · ${S.teams.length}</h3><button data-v05="settings:teams">Keisti</button></div><div class="prepteams">${S.teams.map((t,i)=>`<span>${i+1}. ${esc(t.name)} <small>(Nr. ${t.id})</small></span>`).join('')}</div></section><section class="panel prep"><div class="row spread"><h3>Žaidimo taisyklės</h3><button data-v05="settings:rules">Keisti</button></div><div class="scoregrid caps"><span>Turas</span><span>Num.</span><span>Visi</span><span>Taškai</span><span>½</span></div>${max.map((n,i)=>`<div class="scoregrid"><b>${['I','II','III'][i]}</b><span>${S.targets[i]}</span><span>${n}</span><span>${fmt(S.points[i])}</span><span>${fmt(S.points[i]/2)}</span></div>`).join('')}</section><section class="panel prep"><div class="row spread"><h3>Laikmatis ir garsai</h3><button data-v05="settings:audio">Keisti</button></div><p>${S.seconds} s · Laikmatis ${S.showTimer?'rodomas':'paslėptas'} · Garsai ${S.masterSound?'įjungti':'išjungti'}</p><small>${soundKeys.slice(0,4).map(k=>soundNames[k]+': '+(isAudible(k)?'✓':'–')).join(' · ')}</small><button data-v05="fx">Garso pultas</button></section><small>Klausimynas ir komandos užrakinami pradėjus žaidimą. Galima baigti turą anksčiau arba naudoti rezervinius klausimus.</small></main><footer class="footer"><button class="primary" data-v05="startConfirmed">▶ Pradėti žaidimą</button></footer>`
}
function home05(){
  let games=S.started,used=S.rounds.reduce((n,r)=>n+r.used.length,0);
  return `<section class="panel prep"><span class="caps gold">${games?(S.paused?'Pristabdytas žaidimas':'Žaidimas vyksta'):'Pasirinktas klausimynas'}</span><h2>${esc(S.title)}</h2><small>${games?`${position(S.round,null)} turas · ${used} klausimai užbaigti`:`${roundCounts(S.data).reduce((a,b)=>a+b,0)} klausimai · ${S.teams.length} komandos`}</small></section><section class="panel homegrid"><h3>Pasiruošimas</h3>${!games?'<button class="primary" data-v05="prep">Pasirengimo santrauka</button>':''}<button data-act="library">Protmūšių biblioteka</button><button data-act="settings">Nustatymai</button></section><section class="panel homegrid"><h3>Vedėjo pultas</h3>${games?`<button class="primary" data-act="resume">▶ Tęsti žaidimą</button>${!S.paused?'<button data-act="exitGame">Pristabdyti / išeiti iš žaidimo</button>':''}<button data-act="finishGame">Baigti žaidimą</button><button class="bad" data-act="newGame">Pradėti iš naujo</button>`:'<button data-v05="prep">▶ Pradėti žaidimą</button>'}<button data-v05="fx">♪ Garso pultas</button></section><section class="panel homegrid"><h3>Rezultatai</h3>${games?'<button data-act="scores">Einamieji rezultatai</button><button data-act="history">Žaidimo istorija</button>':''}<button data-act="archive">Rezultatų archyvas</button></section>`
}
function eligibleCorrections(){
  const rows=[];
  for(let r=0;r<3;r++)for(let g of groups(r))for(let q=0;q<S.data[g].items.length;q++){
    let k=key(g,q),pos=position(r,{g,q}),rr=S.rounds[r];
    // An actual evaluated/used question, including a prior evaluated wrong answer.
    let recorded=S.events.some(e=>e.position===pos&&['Atsakė','Dalinis atsakymas','Neatsakė','Klausimas baigtas be atsakymo'].includes(e.action));
    const active=r===S.round&&current()?.g===g&&current()?.q===q&&(rr.attempts>0||Object.keys(rr.graded).length>0);
    if(rr.used.includes(k)||recorded||active||S.awards.some(a=>a.round===r&&a.question===k))rows.push({r,g,q,k,pos,title:S.data[g].items[q].shortTitle});
  }
  return rows
}
function scoreCorrection(teamId,r,k,amount,reason){
  if(!v05()||!S.started||!S.teams.some(t=>t.id===teamId))throw Error('Korekcija negalima.');
  let c=eligibleCorrections().find(x=>x.r===r&&x.k===k);if(!c)throw Error('Pasirink jau vertintą klausimą.');
  if(!Number.isFinite(amount)||amount===0||Math.abs(amount)>1000||Math.round(amount*10000)!==amount*10000&&Math.abs(Math.round(amount*10000)-amount*10000)>1e-7)throw Error('Įvesk nenulinį taškų pokytį nuo −1000 iki +1000 (iki 4 skaitmenų po kablelio).');
  reason=String(reason||'').trim();if(!reason||reason.length>500)throw Error('Nurodyk korekcijos priežastį (iki 500 ženklų).');
  const t=S.teams.find(t=>t.id===teamId),before=total(teamId,r);snapshot();S.history.at(-1).correction=true;
  S.awards.push({team:teamId,round:r,question:k,points:amount,correction:true,reason});
  logEvent('Taškų korekcija','VEDĖJAS',c.pos,`${t.name} · ${amount>0?'+':''}${fmt(amount)} tšk. · ${fmt(before)} → ${fmt(total(teamId,r))} tšk. ture · ${reason}`);
  save();return true
}
function correctionDialog(){
  if(!v05()||!S.started)return;let rows=eligibleCorrections();
  if(!rows.length){alert('Dar nėra vertintų klausimų.');return}
  showDialog('Taškų korekcija',`<div class="prep"><label class="field">Komanda<select id="corrTeam">${S.teams.map(t=>`<option value="${t.id}">${esc(t.name)}</option>`).join('')}</select></label><label class="field">Turas ir klausimas<select id="corrQuestion">${rows.map(c=>`<option value="${c.r}|${c.k}">${c.pos} · ${esc(c.title)}</option>`).join('')}</select></label><label class="field">Taškų pokytis (su + arba −)<input id="corrAmount" type="number" step=".0001" min="-1000" max="1000" placeholder="Pvz. 1 arba -0,5"></label><label class="field">Priežastis<textarea id="corrReason" maxlength="500" placeholder="Kodėl koreguojami taškai?"></textarea></label><small>Keičiasi tik taškai. Klausimų ir komandų eiga nesikeičia. Korekcija registruojama istorijoje.</small><p id="corrError" role="alert" class="muted"></p><button class="primary" id="corrSave">Patvirtinti korekciją</button></div>`);
  let d=document.querySelector('dialog[open]');d.querySelector('#corrSave').onclick=()=>{
    try{let [r,k]=d.querySelector('#corrQuestion').value.split('|'),t=+d.querySelector('#corrTeam').value,n=d.querySelector('#corrAmount').value;scoreCorrection(t,+r,k,n===''?NaN:Number(n),d.querySelector('#corrReason').value);d.close();render()}
    catch(e){d.querySelector('#corrError').textContent=e.message}
  }
}
function rankTeams(x){
  const sums=t=>Math.round(x.awards.filter(a=>a.team===t.id).reduce((n,a)=>n+a.points,0)*10000)/10000;
  let rows=x.teams.map(t=>({name:t.name,id:t.id,points:sums(t)})).sort((a,b)=>b.points-a.points||a.id-b.id);
  for(let i=0;i<rows.length;i++)rows[i].rank=i&&rows[i].points===rows[i-1].points?rows[i-1].rank:i+1;
  return rows
}
function resultPresentation(x,final=false){
  let rows=rankTeams(x),leaders=rows.filter(t=>t.rank<=3);
  return `<section class="presentation"><p class="caps gold">PROTMŪŠIS</p><h1>${final?'Galutiniai rezultatai':'Einamieji rezultatai'}</h1><h2>${esc(x.title)}</h2><div class="podium">${[2,1,3].map(n=>{let ts=leaders.filter(t=>t.rank===n);return ts.length?`<div class="podiumplace place${n}"><strong>${n}</strong>${ts.map(t=>`<div><b>${esc(t.name)}</b><span>${fmt(t.points)} tšk.</span></div>`).join('')}</div>`:'<div class="podiumempty"></div>'}).join('')}</div><div class="presentationlist">${rows.map(t=>`<div><span>${t.rank}.</span><b>${esc(t.name)}</b><strong>${fmt(t.points)} tšk.</strong></div>`).join('')}</div><p class="muted">${final?'Ačiū visiems dalyvavusiems!':'Rezultatai dar gali keistis.'}</p></section>`
}
let presentationIndex=null,presentationReturn='scores',fxReturn='home';
function presentationData(){return presentationIndex===null?S:S.archive[presentationIndex]}
function presentationView(){let x=presentationData();return `<header><div class="row spread"><button data-v05="presentationBack">Grįžti</button><div class="actions"><button data-v05="fullscreen">Visas ekranas</button><button data-v05="external">Kitas ekranas</button></div></div></header><main class="main">${x?resultPresentation(x,presentationIndex!==null&&x.status!=='pradėtas iš naujo'):'<p>Rezultatų nėra.</p>'}</main>`}
function openPresentation(i=null){if(!v05())return;presentationIndex=i;presentationReturn=i===null?'scores':'archive';view='presentation';render();window.scrollTo(0,0)}
function fullscreenResults(){
  if(document.fullscreenElement){document.exitFullscreen?.().catch(()=>{});return}
  if(!document.documentElement.requestFullscreen){alert('Ši naršyklė nepalaiko viso ekrano režimo.');return}
  document.documentElement.requestFullscreen().catch(()=>alert('Nepavyko įjungti viso ekrano režimo.'))
}
function externalResults(){
  const x=presentationData();if(!x)return;
  // A deliberately static, same-device result screen; never opens another game instance.
  const w=window.open('','_blank');if(!w){alert('Naršyklė užblokavo naują langą. Naudok viso ekrano režimą.');return}
  try{w.opener=null;w.document.open();w.document.write('<!doctype html><html lang="lt"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Protmūšis · rezultatai</title><style>body{background:#10182d;color:#f5f0e9;font:clamp(16px,2.4vw,36px) system-ui;margin:0;padding:4vw;text-align:center}.gold,.place1 strong{color:#d4af37}.podium{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));align-items:end;gap:1vw;margin:4vw auto;max-width:1000px}.podiumplace{border:2px solid #d4af37;padding:2vw 1vw;background:#1b2945;border-radius:12px;overflow-wrap:anywhere}.place2{border-color:#a9b6c7}.place3{border-color:#ba875b}.podiumplace>strong{font-size:2em}.podiumplace div{display:grid;gap:4px;margin:12px 0}.presentationlist{max-width:1000px;margin:auto}.presentationlist div{display:grid;grid-template-columns:2em 1fr auto;text-align:left;gap:1em;padding:.6em;border-bottom:1px solid #485675;overflow-wrap:anywhere}.muted{opacity:.7}</style>'+resultPresentation(x,presentationIndex!==null&&x.status!=='pradėtas iš naujo')+'</html>');w.document.close()}catch(e){alert('Nepavyko atidaryti rezultatų lango.')}
}
function fxView(){
  let ks=soundKeys.slice(4);
  return `<header><div class="row spread"><h1>Garso pultas</h1><button data-v05="fxBack">Grįžti</button></div></header><main class="main"><section class="panel prep"><h2>Rankiniai garsai</h2><small>Subtilūs signalai. Atkuriami tik vedėjui pasirinkus; žaidimo eiga nuo jų nesikeičia.</small>${running?'<p class="notice">Laikmatis veikia – papildomi garsai laikinai užrakinti.</p>':!S.masterSound?'<p class="notice">Visi garsai išjungti nustatymuose.</p>':''}</section><div class="fxgrid">${ks.map(k=>`<button data-v05="play:${k}" ${running||!isAudible(k)?'disabled':''}><b>${soundNames[k]}</b><small>${esc(S.sounds[k].choice==='custom'?S.sounds[k].name:soundOptions[k][S.sounds[k].choice==='b'?1:0])}</small></button>`).join('')}</div><button data-v05="stopFX" ${running?'disabled':''}>■ Sustabdyti garsą</button><button data-v05="settings:audio">Garso nustatymai</button></main>`
}
function manualFX(k){
  if(!v05()||running||!soundKeys.slice(4).includes(k)||!isAudible(k))return false;
  if(S.sounds[k].choice==='custom'&&!soundBlobs[k]){alert('Garso failas nepasiekiamas.');return false}
  playSignal(k);if(S.started){logEvent('Paleistas garso efektas','VEDĖJAS',position(),soundNames[k]);save()}return true
}
function v05Action(a){
  if(!v05())return;
  if(a.startsWith('settings:')){settingsReturn=view;stopTimer(false);draft=clone(S);pendingSounds={};settingsTab=a.split(':')[1];view='settings';render();window.scrollTo(0,0);return}
  if(a.startsWith('play:')){manualFX(a.split(':')[1]);return}
  switch(a){
    case 'prep':if(!S.started){view='prep';render()}break;
    case 'startConfirmed':if(!S.started)startSession();break;
    case 'correction':correctionDialog();break;
    case 'present':openPresentation();break;
    case 'presentationBack':if(document.fullscreenElement)document.exitFullscreen?.().catch(()=>{});view=presentationReturn;render();break;
    case 'fullscreen':fullscreenResults();break;
    case 'external':externalResults();break;
    case 'fx':fxReturn=view;view='fx';render();break;
    case 'fxBack':view=fxReturn;render();break;
    case 'stopFX':if(!running)stopAudio();break;
  }
}
app.addEventListener('click',e=>{let b=e.target.closest('button[data-v05]');if(!b||b.disabled)return;e.stopImmediatePropagation();v05Action(b.dataset.v05)},true);
if(!S.started&&view==='game'&&v05())view='home';
render();save();
