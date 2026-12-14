
'use strict';
// v0.6: round limits, written captains' round, question status/history and filtered corrections.
const roman=['I','II','III'];
const statusInfo={locked:['🔒','Nepanaudotas'],active:['●','Aktyvus'],yes:['✓','Atsakytas'],no:['✕','Neatsakytas'],presented:['▤','Pateiktas, neįvertintas'],grading:['◐','Vertinamas']};
let matrixSelected=null,matrixScroll=0;
function markKey(t,k){return `${t}|${k}`}
function questionPoints(t,r,k,awards=S.awards){return Math.round(awards.filter(a=>a.team===t&&a.round===r&&a.question===k).reduce((n,a)=>n+a.points,0)*10000)/10000}
function activeEventList(events){
  const undone=new Set();
  for(const e of events||[])if(e.action==='UNDO'){const m=e.result?.match(/^#(\d+)\b/);if(m)undone.add(+m[1])}
  return (events||[]).filter(e=>!undone.has(e.id))
}
function upgradeRounds(rs,awards,round,events,live){
  const ev=activeEventList(events);
  for(let i=0;i<3;i++){
    const r=rs[i];if(r.mechanics===6)continue;
    const wasFinished=r.finished;r.mechanics=6;r.gate=false;r.outcomes={};
    for(const k of r.used)r.outcomes[k]=awards.some(a=>a.round===i&&a.question===k&&!a.correction)?'yes':'no';
    if(i===2){
      r.phase=wasFinished?'done':'present';r.marks={};r.questionValues={};
      const g=S.data.length-1,oldActive=r.pos!==null?key(g,r.pos):null;
      if(oldActive&&Object.keys(r.graded||{}).length&&!r.used.includes(oldActive))r.used.push(oldActive);
      for(const k of r.used){
        const q=Number(k.split(':')[1]),pos=position(2,{g,q});
        r.questionValues[k]=S.points[2];
        for(const t of S.teams){
          let a=awards.filter(a=>a.team===t.id&&a.round===2&&a.question===k&&!a.correction);
          let last=ev.filter(e=>e.position===pos&&e.actor===t.name&&['Atsakė','Dalinis atsakymas','Neatsakė'].includes(e.action)).at(-1);
          let f=oldActive===k&&Object.hasOwn(r.graded||{},t.id)?r.graded[t.id]:a.length?(last?.action==='Dalinis atsakymas'?.5:1):last?.action==='Neatsakė'?0:null;
          if(f!==null)r.marks[markKey(t.id,k)]={fraction:f,points:a.reduce((n,x)=>n+x.points,0)};
        }
      }
      r.graded={};r.attempts=0;r.team=0;
      if(wasFinished&&live&&round===2&&r.used.some(k=>S.teams.some(t=>!Object.hasOwn(r.marks,markKey(t.id,k))))){r.phase='grade';r.finished=false;r.pos=null}
      else if(wasFinished)r.pos=null;
      else if(oldActive&&r.used.includes(oldActive)){const n=S.data[g].items.findIndex((_,q)=>!r.used.includes(key(g,q)));r.pos=n<0?null:n}
    }
    if(!r.finished&&!(i===2&&r.phase==='grade')&&r.used.length>=S.targets[i]&&!r.attempts){r.gate=true;r.pos=null}
  }
}
function migrateMechanics(){
  const old=S.rounds.some(r=>r.mechanics!==6);
  upgradeRounds(S.rounds,S.awards,S.round,S.events,S.started);
  for(const h of S.history)upgradeRounds(h.rounds,h.awards,h.round,(S.events||[]).filter(e=>e.id<(h.eventStart??0)),S.started);
  if(old&&S.started&&S.round===2&&R().phase==='grade')logEvent('III turo būsena perkelta į vertinimo matricą','SISTEMA','III','Ankstesni taškai išsaugoti; nepatvirtintus langelius reikia įvertinti.');
  delete S.uiMode
}
function initRound(r,i){
  return Object.assign(r,{mechanics:6,gate:false,outcomes:{},...(i===2?{phase:'present',marks:{},questionValues:{}}:{})})
}
function current(){
  const r=R();if(r.pos===null||r.finished||r.gate||S.round===2&&r.phase!=='present')return null;
  let [g,q]=S.round===1?r.pos:[group(),r.pos];let item=S.data[g]?.items[q];return item?{g,q,...item}:null
}
function actor(){return S.round===2?'VISI KAPITONAI':S.teams[R().team]?.name||'VEDĖJAS'}
function questionStatus(r,g,q){
  const rr=S.rounds[r],k=key(g,q);
  if(rr.used.includes(k)){
    if(r===2){
      const marks=S.teams.map(t=>rr.marks?.[markKey(t.id,k)]);
      if(!marks.every(m=>m!==undefined))return marks.some(m=>m!==undefined)?'grading':'presented';
      return marks.some(m=>m.fraction>0)?'yes':'no'
    }
    const original=rr.outcomes?.[k]==='yes';
    const base=S.awards.filter(a=>a.round===r&&a.question===k&&!a.correction);
    const positive=S.teams.some(t=>questionPoints(t.id,r,k)>0);
    // A zero-value accepted answer is still an accepted answer. Positive manual awards can change an unanswered result.
    return positive||original&&!base.some(a=>a.points>0)?'yes':'no'
  }
  const c=r===S.round?current():null;
  return S.started&&c?.g===g&&c?.q===q?'active':'locked'
}
function statusIcon(st){const [symbol,label]=statusInfo[st];return `<span class="qstate qs-${st}" title="${label}" aria-label="${label}">${symbol}</span>`}
function logQuestion(action='Pateiktas klausimas'){const c=current();if(c)logEvent(S.round===2?'Atvertas klausimas':action,actor(),position(S.round,c),c.shortTitle)}
function chooseTopic(g){
  if(!S.started||S.paused||S.round!==1||R().finished||R().gate||!groups().includes(g))return false;
  const c=current();if(c){if(c.g===g){view='game';render();return true}return false}
  const q=firstUnused(g);if(q<0)return false;snapshot();R().pos=[g,q];R().attempts=0;view='game';logQuestion('Pasirinktas klausimas');transition();return true
}
function advanceQuestion(c,outcome){
  const r=R(),k=key(c.g,c.q);
  if(!r.used.includes(k))r.used.push(k);
  if(S.round!==2){r.outcomes[k]=outcome;nextTeam()}
  r.attempts=0;r.graded={};
  if(r.used.length>=S.targets[S.round]||r.used.length>=count()){
    r.gate=true;r.pos=null;
    logEvent('Pasiekta turo riba','SISTEMA',roman[S.round],`${r.used.length}/${S.targets[S.round]} · ${count()-r.used.length} liko`);
  }else if(S.round===1){r.pos=null}
  else {const p=firstUnused(c.g);r.pos=p<0?null:p;if(current())logQuestion()}
  view='game';transition()
}
function finish(c){advanceQuestion(c,R().outcomes[key(c.g,c.q)]||'yes')}
function result(fraction){
  const c=current();if(!S.started||S.paused||S.round===2||!c||review||view!=='game'||![0,.5,1].includes(fraction))return false;
  const r=R(),t=S.teams[r.team];snapshot();
  const pts=Math.round(S.points[S.round]*fraction*10000)/10000;
  logEvent(fraction===1?'Atsakė':fraction===.5?'Dalinis atsakymas':'Neatsakė',t.name,position(S.round,c),`${pts?'+':''}${fmt(pts)} tšk. · ${c.shortTitle}`);
  if(fraction===0){nextTeam();r.attempts++;logEvent('Perduotas klausimas',actor(),position(S.round,c),c.shortTitle);transition()}
  else{award(t.id,fraction,c);advanceQuestion(c,'yes')}
  playSignal(fraction?'correct':'wrong');return true
}
function skip(){
  const c=current();if(!S.started||S.paused||S.round===2||!c||review||view!=='game')return false;
  snapshot();logEvent('Klausimas baigtas be atsakymo','VEDĖJAS',position(S.round,c),`${actor()} · ${c.shortTitle}`);advanceQuestion(c,'no');return true
}
function continueRound(){
  const r=R();if(!S.started||S.paused||r.finished||!r.gate||r.used.length>=count()||S.round===2&&r.phase!=='present')return false;
  snapshot();r.gate=false;
  logEvent('Turas pratęstas vienu klausimu','VEDĖJAS',roman[S.round],`${r.used.length+1} klausimas; planas ${S.targets[S.round]}`);
  if(S.round!==1){const p=firstUnused(group());r.pos=p<0?null:p;logQuestion()}
  view='game';transition();return true
}
function endRound(){
  const r=R();if(!S.started||S.paused||r.finished||S.round===2&&r.phase!=='present')return false;
  if(!r.gate&&!confirm(S.round===2?`Baigti klausimų pateikimą? Į matricą pateks ${r.used.length} jau pateiktų klausimų. Aktyvus klausimas nebus įtrauktas, kol nepaspaustas „Kitas klausimas“.`:`Baigti ${roman[S.round]} turą? Užbaigta ${r.used.length} klausimų.`))return false;
  snapshot();
  const c=current();if(S.round!==2&&c&&r.attempts){const k=key(c.g,c.q);if(!r.used.includes(k))r.used.push(k);r.outcomes[k]='no';logEvent('Klausimas baigtas be atsakymo','VEDĖJAS',position(S.round,c),`${actor()} · Baigiant turą`)}
  r.gate=false;r.pos=null;r.attempts=0;
  if(S.round===2){
    r.phase='grade';matrixSelected=null;matrixScroll=0;
    logEvent('Baigtas klausimų pateikimas','VEDĖJAS','III',`${r.used.length} klausimų · ${S.teams.length} kapitonų`);
    logEvent('Pradėtas vertinimas','VEDĖJAS','III')
  }else{r.finished=true;logEvent('Baigtas turas','VEDĖJAS',roman[S.round],`${r.used.length} užbaigta iš ${count()} parengtų`)}
  view='game';transition();return true
}
function captainNext(){
  const c=current(),r=R();if(!S.started||S.paused||S.round!==2||r.phase!=='present'||view!=='game'||!c)return false;
  snapshot();r.questionValues[key(c.g,c.q)]=S.points[2];
  logEvent('Pateiktas klausimas','VISI KAPITONAI',position(2,c),`${c.shortTitle} · ${fmt(S.points[2])} tšk.`);
  advanceQuestion(c);return true
}
function captainColumns(){const r=S.rounds[2];return r.used.map(k=>{const [g,q]=k.split(':').map(Number);return {g,q,k,pos:position(2,{g,q}),title:S.data[g].items[q].shortTitle}})}
function captainProgress(){const r=S.rounds[2],cols=captainColumns();return {done:cols.reduce((n,c)=>n+S.teams.filter(t=>Object.hasOwn(r.marks,markKey(t.id,c.k))).length,0),total:cols.length*S.teams.length}}
function setCaptainGrade(t,k,fraction){
  const r=S.rounds[2];if(!S.started||S.paused||S.round!==2||r.phase!=='grade'||r.finished||!S.teams.some(x=>x.id===t)||!r.used.includes(k)||![null,0,.5,1].includes(fraction))return false;
  const mk=markKey(t,k),old=r.marks[mk];if(fraction===null&&!old||old&&old.fraction===fraction)return false;
  snapshot();S.history.at(-1).matrix=true;
  const [g,q]=k.split(':').map(Number),team=S.teams.find(x=>x.id===t),value=r.questionValues[k]??S.points[2];
  S.awards=S.awards.filter(a=>!(a.team===t&&a.round===2&&a.question===k&&!a.correction));
  let next=null;
  if(fraction===null)delete r.marks[mk];
  else{next={fraction,points:Math.round(value*fraction*10000)/10000};r.marks[mk]=next;if(fraction>0)S.awards.push({team:t,round:2,question:k,points:next.points,captainGrade:true})}
  const desc=m=>m?`${m.fraction===1?'Atsakė':m.fraction===.5?'Dalinis':'Neatsakė'} · ${fmt(m.points)} tšk.`:'Neįvertinta';
  logEvent(fraction===null?'Vertinimas pašalintas':old?'Vertinimas pakeistas':'Kapitonas įvertintas',team.name,position(2,{g,q}),`${desc(old)} → ${desc(next)}`);
  save();return true
}
function finishCaptainRound(){
  const r=R(),p=captainProgress();
  if(!S.started||S.paused||S.round!==2||r.phase!=='grade'||r.finished||p.done!==p.total)return false;
  if(!confirm('Baigti III turą? Visi pateikti atsakymai įvertinti.'))return false;
  snapshot();r.phase='done';r.finished=true;r.gate=false;matrixSelected=null;
  logEvent('Baigtas III turo vertinimas','VEDĖJAS','III',`${p.done}/${p.total} atsakymų`);logEvent('Baigtas turas','VEDĖJAS','III',`${r.used.length} klausimų`);view='game';transition();return true
}
function board(){
  const r=R(),c=current();
  return `<div class="row spread"><h2>Pasirink temą</h2><small>${r.used.length}/${S.targets[1]}</small></div>`+groups(1).map(g=>{
    const topic=S.data[g],available=firstUnused(g)>=0&&!r.gate&&!r.finished&&(!c||c.g===g);
    return `<section class="panel topic topiccard ${c?.g===g?'activeq':''}" ${available?`data-topic-card="${g}"`:''}><button class="topichead" data-topic="${g}" ${available?'':'disabled'}><span>${esc(topic.name)}</span><small>${topic.items.length-r.used.filter(x=>x.startsWith(g+':')).length}/${topic.items.length} liko</small></button><div class="statuscells">${topic.items.map((_,q)=>{
      const st=questionStatus(1,g,q),click=st==='locked'?'disabled':st==='active'?'data-act="back"':`data-v06="review:1:${g}:${q}"`;
      return `<button class="statuscell" ${click} aria-label="${q+1} · ${statusInfo[st][1]}">${statusIcon(st)}<small>${q+1}</small></button>`
    }).join('')}</div></section>`
  }).join('')+`<small>Pasirink temos kortelę – atveriamas pirmas nepanaudotas klausimas. Varnelė arba kryžiukas – klausimo istorija.${c?' Norėdamas atšaukti pasirinkimą, naudok UNDO.':''}</small><button data-act="list">Klausimų apžvalga</button>${c?'<button data-act="back">Grįžti į aktyvų klausimą</button>':''}`
}
function listRows(){
  const r=listRound,needle=query.toLocaleLowerCase('lt').trim();
  return groups(r).map(g=>{
    const rows=S.data[g].items.map((it,q)=>{
      const st=questionStatus(r,g,q),used=S.rounds[r].used.includes(key(g,q));
      if(needle&&(!used||!`${position(r,{g,q})} ${it.shortTitle} ${it.qtext} ${it.answer}`.toLocaleLowerCase('lt').includes(needle)))return '';
      return `<button class="questionrow" ${used?`data-v06="review:${r}:${g}:${q}"`:st==='active'?'data-act="back"':'disabled'}><strong>${position(r,{g,q})}</strong><span>${used?esc(it.shortTitle):statusInfo[st][1]}</span>${statusIcon(st)}</button>`
    }).join('');return rows?`<section class="panel"><h3>${esc(S.data[g].name)}</h3>${rows}</section>`:''
  }).join('')||'<p class="muted">Klausimų nerasta.</p>'
}
function questionHistory(r,g,q){
  const pos=position(r,{g,q}),events=S.events.filter(e=>e.position===pos),st=questionStatus(r,g,q),k=key(g,q);
  const pts=S.teams.map(t=>({name:t.name,id:t.id,pts:questionPoints(t.id,r,k)}));
  return `<section class="panel questionhistory"><div class="row spread"><h2>Klausimo istorija</h2>${statusIcon(st)}</div>${events.length?events.map(e=>`<div class="qevent"><small>${esc(new Date(e.time).toLocaleTimeString('lt-LT'))}</small><div><b>${esc(e.actor)} · ${esc(e.action)}</b><p>${esc(e.result)}</p></div></div>`).join(''):'<p class="muted">Šiam klausimui įvykių istorija neišsaugota.</p>'}<h3>Galiojantys taškai</h3>${pts.map(t=>`<div class="row spread"><span>${esc(t.name)}</span><strong>${fmt(t.pts)} tšk.</strong></div>`).join('')}</section>`
}
function reviewContent(){
  const {r,g,q}=review,it=S.data[g].items[q],st=questionStatus(r,g,q);
  return `<section class="panel questionhistory"><div class="row spread"><span class="gold">${position(r,{g,q})} · ${esc(S.data[g].name)}</span>${statusIcon(st)}</div><span class="caps">${statusInfo[st][1]}</span><span class="caps">Klausimas</span><p class="question">${esc(it.qtext)}</p><span class="caps">Atsakymas</span><p class="question done">${esc(it.answer)}</p></section>${questionHistory(r,g,q)}`
}
function gatePopup(){
  const r=R(),left=count()-r.used.length;
  return `<dialog id="roundGate" class="roundgate"><div class="gateinner"><span class="caps gold">${roman[S.round]} TURAS</span><h2>${left>0?'Numatytas kiekis pasiektas':'Visi parengti klausimai panaudoti'}</h2><div class="gatecounts"><div><strong>${r.used.length} / ${S.targets[S.round]}</strong><small>${S.round===2?'Pateikta klausimų':'Užbaigta klausimų'}</small></div><div><strong>${left}</strong><small>Rezervinių klausimų</small></div></div><button class="primary" data-act="endRound">${S.round===2?'Baigti pateikimą ir vertinti':'Baigti turą'}</button><button data-v06="continueRound" ${left<=0?'disabled':''}>Tęsti žaidimą (+1 klausimas)</button><button data-act="scores">Peržiūrėti rezultatus</button></div></dialog>`
}
function timerMarkup(){return S.showTimer?'<div class="timer"><span id="clock" class="clock">01:00</span><button id="timerButton" data-act="timer" class="primary">▶ Paleisti</button></div><div class="track"><div id="progress"></div></div>':''}
function captainPresentView(){
  const r=R(),c=current();
  return {main:`<section class="panel team"><span class="caps">Kapitonų mūšis</span><h2>Atsakinėja visi kapitonai</h2><small>${S.teams.length} komandų · ${fmt(S.points[2])} tšk. už atsakymą</small><div class="statuscells">${S.data.at(-1).items.map((_,q)=>`<span class="statuscell">${statusIcon(questionStatus(2,S.data.length-1,q))}<small>${q+1}</small></span>`).join('')}</div></section><section class="roundtools row spread"><small>${r.used.length} iš ${S.targets[2]} klausimų pateikta</small><button data-act="endRound" class="flat">Baigti pateikimą</button></section>${c?card(c):''}`,footer:c?`<footer class="footer">${timerMarkup()}<button class="primary captainnext" data-v06="captainNext">Kitas klausimas →</button></footer>`:''}
}
function matrixView(){
  const r=R(),cols=captainColumns(),p=captainProgress(),selected=matrixSelected&&cols.some(c=>c.k===matrixSelected.k)&&S.teams.some(t=>t.id===matrixSelected.t)?matrixSelected:null;
  const head=cols.map(c=>`<th><button data-v06="matrixQuestion:${c.g}:${c.q}" aria-label="Peržiūrėti ${c.pos}">${c.q+1}</button></th>`).join('');
  const cells=S.teams.map(t=>`<tr><th scope="row">${esc(t.name)}</th>${cols.map(c=>{
    const m=r.marks[markKey(t.id,c.k)],st=!m?'blank':m.fraction===0?'wrong':m.fraction===.5?'half':'right',sel=selected?.t===t.id&&selected.k===c.k;
    return `<td><button class="gradecell grade-${st} ${sel?'grade-selected':''}" data-v06="selectGrade:${t.id}:${c.g}:${c.q}" aria-label="${esc(t.name)} · ${c.pos} · ${m?fmt(m.points)+' tšk.':'Neįvertinta'}" aria-pressed="${sel}">${m?fmt(m.points):'–'}</button></td>`
  }).join('')}<td class="matrixsum">${fmt(total(t.id,2))}</td></tr>`).join('');
  const col=selected?cols.find(c=>c.k===selected.k):null,value=selected?r.questionValues[selected.k]??S.points[2]:0,team=selected?S.teams.find(t=>t.id===selected.t):null;
  return {main:`<section class="panel prep"><div class="row spread"><h2>III turas · Vertinimas</h2><strong class="gold">${p.done}/${p.total}</strong></div><small>Įvertinta atsakymų · ${cols.length} pateikta klausimų</small><div class="track matrixtrack"><div style="width:${p.total?p.done/p.total*100:100}%"></div></div></section><div class="matrixscroll" id="matrixScroll"><table class="captainmatrix"><thead><tr><th scope="col">Komanda</th>${head}<th scope="col">Σ</th></tr></thead><tbody>${cells}</tbody></table></div><div class="matrixlegend"><span>– Neįvertinta</span><span class="qs-no">0 Neatsakė</span><span class="qs-grading">½ Dalinis</span><span class="qs-yes">✓ Atsakė</span></div><small>Paspausk langelį vertinimui. Klausimo numeris atveria klausimą ir atsakymą. Σ įtraukia ir rankines korekcijas.</small>`,footer:`<footer class="footer matrixfooter">${selected?`<div class="row spread"><strong class="gold">${esc(team.name)} · ${col.pos}</strong><button class="flat" data-v06="clearSelection" aria-label="Uždaryti vertinimą">×</button></div><div class="matrixchoices"><button class="bad" data-v06="grade:0">✕ ${fmt(0)}</button><button class="partial" data-v06="grade:0.5">½ ${fmt(value/2)}</button><button class="good" data-v06="grade:1">✓ ${fmt(value)}</button></div><button class="flat" data-v06="grade:clear">Pašalinti vertinimą</button>`:''}<button class="primary" data-v06="finishCaptain" ${p.done!==p.total?'disabled':''}>Baigti III turą</button></footer>`}
}
function rememberMatrix(){const el=$('#matrixScroll');if(el)matrixScroll=el.scrollLeft}
function showMatrixQuestion(g,q){
  if(S.round!==2||R().phase!=='grade'||!R().used.includes(key(g,q)))return;
  const it=S.data[g].items[q];showDialog(position(2,{g,q}),`<article><span class="caps">Klausimas</span><p>${esc(it.qtext)}</p><span class="caps">Atsakymas</span><p class="done">${esc(it.answer)}</p></article>`)
}
function eligibleCorrections(){
  const rows=[];for(let r=0;r<3;r++)for(let g of groups(r))for(let q=0;q<S.data[g].items.length;q++){
    const k=key(g,q),rr=S.rounds[r],c=r===S.round?current():null;
    if(rr.used.includes(k)||r<2&&c?.g===g&&c?.q===q&&rr.attempts>0)rows.push({r,g,q,k,pos:position(r,{g,q}),title:S.data[g].items[q].shortTitle,st:questionStatus(r,g,q)})
  }return rows
}
function correctionDialog(){
  if(!S.started)return;const rows=eligibleCorrections();if(!rows.length){alert('Dar nėra panaudotų ar vertintų klausimų.');return}
  showDialog('Taškų korekcija',`<div class="prep"><label class="field">Komanda<select id="corrTeam">${S.teams.map(t=>`<option value="${t.id}">${esc(t.name)}</option>`).join('')}</select></label><label class="field">Turas<select id="corrRound">${roman.map((n,i)=>`<option value="${i}" ${i===S.round?'selected':''}>${n} turas</option>`).join('')}</select></label><label class="field" id="corrTopicWrap">Tema<select id="corrTopic"><option value="all">Visos temos</option>${groups(1).map(g=>`<option value="${g}">${esc(S.data[g].name)}</option>`).join('')}</select></label><label class="field">Klausimas<select id="corrQuestion"></select></label><small id="corrCurrent"></small><label class="field">Taškų pokytis (+ / −)<input id="corrAmount" type="number" step=".0001" min="-1000" max="1000" placeholder="Pvz. 1 arba -0,5"></label><label class="field">Priežastis<textarea id="corrReason" maxlength="500" placeholder="Kodėl koreguojami taškai?"></textarea></label><small>Keičiasi tik taškai. Žaidimo eiga nesikeičia.</small><p id="corrError" role="alert"></p><button class="primary" id="corrSave">Patvirtinti korekciją</button></div>`);
  const d=document.querySelector('dialog[open]'),el=id=>d.querySelector('#'+id);
  function points(){const row=rows.find(c=>`${c.r}|${c.k}`===el('corrQuestion').value);el('corrCurrent').textContent=row?`Komanda už šį klausimą turi ${fmt(questionPoints(+el('corrTeam').value,row.r,row.k))} tšk.`:'Šiame filtre nėra panaudotų klausimų.';el('corrSave').disabled=!row}
  function filter(){const r=+el('corrRound').value,topic=el('corrTopic').value;el('corrTopicWrap').hidden=r!==1;el('corrQuestion').innerHTML='<option value="">Pasirink klausimą</option>'+rows.filter(c=>c.r===r&&(r!==1||topic==='all'||+topic===c.g)).map(c=>`<option value="${c.r}|${c.k}">${statusInfo[c.st][0]} ${c.pos} · ${esc(c.title)}</option>`).join('');points()}
  el('corrRound').onchange=()=>{el('corrTopic').value='all';filter()};el('corrTopic').onchange=filter;el('corrTeam').onchange=points;el('corrQuestion').onchange=points;filter();
  el('corrSave').onclick=()=>{try{const [r,k]=el('corrQuestion').value.split('|'),n=el('corrAmount').value;scoreCorrection(+el('corrTeam').value,+r,k,n===''?NaN:Number(n),el('corrReason').value);d.close();render()}catch(e){el('corrError').textContent=e.message}}
}
function game(){
  const r=R(),c=current();let main='',footer='',popup='';
  if(view==='home'||!S.started&&!['archive','library','history'].includes(view))main=homeView();
  else if(view==='archive')main=archiveView();
  else if(view==='library')main=libraryView();
  else if(view==='scores')main=scoreView();
  else if(view==='list')main=listView();
  else if(view==='review'&&review&&S.rounds[review.r].used.includes(key(review.g,review.q))){
    const i=S.rounds[review.r].used.indexOf(key(review.g,review.q));main=reviewContent();footer=`<footer class="footer"><div class="navrow"><button data-act="reviewPrev" ${i<=0?'disabled':''}>‹</button><button data-act="list">Ankstesni klausimai</button><button data-act="reviewNext" ${i>=S.rounds[review.r].used.length-1?'disabled':''}>›</button></div><button data-act="back">Grįžti į žaidimą</button></footer>`
  }else if(r.finished){
    main=`<section class="panel empty"><h2 class="done">${S.round===2?'Paskutinis turas baigtas':'Turas baigtas'}</h2><p>${r.used.length} / ${S.targets[S.round]} numatytų klausimų.</p></section><button data-act="scores">Rezultatai</button><button data-act="list">Klausimų apžvalga</button>${S.round<2?'<button class="primary" data-act="nextRound">Kitas turas →</button>':'<button class="primary" data-act="finishGame">Baigti žaidimą</button>'}`
  }else if(r.gate){main=`<section class="panel empty"><h2>${roman[S.round]} turas · sprendimas</h2><p>${r.used.length}/${S.targets[S.round]} klausimų</p></section>`;popup=gatePopup()}
  else if(S.round===2){const layout=r.phase==='grade'?matrixView():captainPresentView();main=layout.main;footer=layout.footer}
  else if(S.round===1&&(view==='board'||!c)){main=teamPanel()+board()+roundControls()}
  else if(c){
    main=`<div class="actions topactions"><button class="flat" data-act="skip">Baigti be atsakymo</button><button class="partial" data-act="partial">Dalinis +${fmt(S.points[S.round]/2)}</button></div>`+teamPanel()+roundControls()+card(c);
    footer=`<footer class="footer">${timerMarkup()}<div class="actions"><button class="good" data-act="complete">✓ Atsakė +${fmt(S.points[S.round])}</button><button class="bad" data-act="wrong">✕ Neatsakė</button></div>${S.round===1?'<button data-act="board">▦ Temų lenta</button>':''}</footer>`
  }
  return `${header()}<main class="main">${main}</main>${footer}${S.started&&!S.paused?bottomNav():''}${popup}`
}
function afterRender06(){
  const d=$('#roundGate');if(d){d.addEventListener('cancel',e=>e.preventDefault());if(typeof d.showModal==='function'){if(!d.open)d.showModal()}else d.setAttribute('open','')}
  const m=$('#matrixScroll');if(m)m.scrollLeft=matrixScroll
}
app.addEventListener('click',e=>{
  const b=e.target.closest('button[data-v06]');if(!b||b.disabled)return;e.stopImmediatePropagation();
  const [a,...args]=b.dataset.v06.split(':');
  if(a==='continueRound')continueRound();
  else if(a==='captainNext')captainNext();
  else if(a==='finishCaptain')finishCaptainRound();
  else if(a==='review'){listRound=+args[0];showReview(+args[1],+args[2])}
  else if(a==='matrixQuestion')showMatrixQuestion(+args[0],+args[1]);
  else if(a==='selectGrade'){rememberMatrix();matrixSelected={t:+args[0],k:key(+args[1],+args[2])};render()}
  else if(a==='clearSelection'){rememberMatrix();matrixSelected=null;render()}
  else if(a==='grade'&&matrixSelected){rememberMatrix();const {t,k}=matrixSelected,cols=captainColumns(),i=cols.findIndex(c=>c.k===k);const f=args[0]==='clear'?null:Number(args[0]);setCaptainGrade(t,k,f);if(f!==null)matrixSelected=i+1<cols.length?{t,k:cols[i+1].k}:null;render()}
},true);
migrateState();
for(const k of soundKeys)if(S.sounds[k].name)audioDB('get',null,k).then(x=>{if(x)soundBlobs[k]=x}).catch(()=>{});
if(!S.started&&view==='game')view='home';
render();save();
