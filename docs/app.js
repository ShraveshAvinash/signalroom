import {cases,severity,levels} from './cases.js'
import {fields,labels,limits,weights,initial,count,complete,ready,correct,saveAttempt,pct,status,start} from './model.js'
import {icon} from './icons.js'
import {radar} from './radar.js'
import {terms} from './glossary.js'

const $=sel=>document.querySelector(sel)
const main=$('#main'), modal=$('#modal')
const key='signalroom:soc:1'
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const name=i=>'SOC-'+String(i+1).padStart(3,'0')
const tile=c=>`<span class="tile ${c.color}">${icon(c.icon,25)}</span>`
const guideLink=`<button class="subtle" data-action="guide">${icon('help',16)}Scoring guide</button>`
const localNote='Progress and notes are saved only in this browser.'
const practice='All investigations are fictional. Scores reflect simulated practice only.'
const footer=()=>`<footer><span>${icon('shield',17)}${practice}</span>${guideLink}</footer>`
const search=(id,placeholder)=>`<label class="search">${icon('search',17)}<input type="search" id="${id}" aria-label="${placeholder}" placeholder="${placeholder}" autocomplete="off"></label>`
const select=(id,title,values,value,symbol='')=>`<label class="select">${symbol?icon(symbol,16):''}<select aria-label="${title}" id="${id}">${[title,...values].map((v,i)=>`<option value="${i?v:''}" ${i&&v===value?'selected':''}>${v}</option>`).join('')}</select>${icon('down',15)}</label>`
function meter(n){return `<div class="meter"><div class="segments" aria-hidden="true">${cases.map((_,i)=>`<i class="${i<n?'filled':''}"></i>`).join('')}</div><span><strong>${n} of 5</strong> cases completed</span></div>`}
let records=initial(),page='cases',idx=-1,level='',state='',termCat='',query='',source='',selectedOnly=false,opened=new Set(),toastTimer
let canStore=true,returnCase=null
try{
 const raw=localStorage.getItem(key)
 if(raw){const stored=JSON.parse(raw); if(Array.isArray(stored)&&stored.length===5)records=stored}
}catch{storageError()}
function storageError(){canStore=false;$('#storage-warning').hidden=false}
function save(){try{localStorage.setItem(key,JSON.stringify(records))}catch{storageError()}}
function notify(message){clearTimeout(toastTimer);$('#notice').textContent=message;$('#notice').classList.add('show');toastTimer=setTimeout(()=>$('#notice').classList.remove('show'),2700)}
function header(){
 $('#top').innerHTML=`<div class="wrap bar">
 <a class="brand" href="#cases"><img width="38" height="38" src="./signal.svg" alt="">Signalroom</a>
 <nav aria-label="Main">${[['cases','cases','Cases'],['progress','chart','Progress'],['glossary','book','Glossary']].map(([p,ic,label])=>`<a href="#${p}" ${(page===p||p==='cases'&&['case','review'].includes(page))?'aria-current="page"':''}>${icon(ic,18)}${label}</a>`).join('')}</nav>
 <button class="byline" data-action="about" aria-label="About Signalroom by Shravesh" title="About this project">${icon('code',19)}<span>by <strong>Shravesh</strong></span></button>
 </div>`
}
function row(i,primary){
 const c=cases[i],r=records[i],s=status(r),finished=s==='Completed'
 return `<a class="case-row" aria-label="${c.title}, ${s}, ${finished?'Review':r.current?'Resume':'Start case'}" href="#${finished?'review':'case'}/${i+1}">
 <div class="case-label">${tile(c)}<div><h3>${c.title}</h3><div class="meta"><span class="code">${name(i)}</span><b></b>${c.category}</div></div></div>
 <div class="difficulty d${c.level}"><span class="bars"><i></i><i></i><i></i></span>${levels[c.level]}</div>
 <div class="duration">${icon('clock',16)}${c.minutes} min</div>
 <div class="status ${finished?'done':r.current?'active':''}">${finished?icon('check',14):'<i></i>'}${s}</div>
 <div class="btn ${primary?'primary':''}">${finished?'Review':r.current?'Resume':'Start case'}</div></a>`
}
function renderQueue(){
 const visible=cases.map((c,i)=>i).filter(i=>(!level||levels[cases[i].level]===level)&&(!state||status(records[i])===state))
 const recommended=visible.find(i=>records[i].current)??visible.find(i=>!records[i].attempts.length)
 $('#queue').innerHTML=visible.length?`<div class="table-head"><span>Case</span><span>Difficulty</span><span>Est. time</span><span>Status</span></div>`+visible.map(i=>row(i,i===recommended)).join(''):`<div class="empty"><h3>No cases match these filters</h3><button class="btn" data-action="clear">Clear filters</button></div>`
}
function home(){
 main.innerHTML=`<section class="hero">
 ${radar()}
 <div class="hero-copy"><div class="eyebrow"><i></i>Simulation mode</div><h1>SOC Investigation Lab</h1>
 <p>Investigate fictional security alerts and get feedback on your decisions.</p>
 ${meter(pct(records))}</div></section>
 <section aria-labelledby="cases-title">
 <div class="section-head"><h2 id="cases-title">Case queue</h2><div class="filters">
 ${select('difficulty','All difficulties',levels,level,'filter')}
 ${select('status','All statuses',['Not started','In progress','Completed'],state)}</div></div>
 <div id="queue" class="panel"></div></section>${footer()}`
 renderQueue()
}
const crumb=`<a href="#cases" class="crumb">${icon('back',17)}Case queue</a>`
function title(c,i,review=false){
 return `<div class="titlebar"><div>${crumb}<div class="case-heading">${tile(c)}<div><div class="meta"><span class="code">${name(i)}</span><b></b>${c.category}<b></b>${review?'Case review':levels[c.level]}</div><h1>${c.title}</h1></div></div></div>
 <div class="tools">${guideLink}${!review?`<button class="btn" data-action="notes">${icon('note',17)}Case notes</button>`:''}</div></div>`
}
const current=()=>records[idx]?.current
function caseView(){
 returnCase=idx
 const c=cases[idx]
 if(!current()&&records[idx].attempts.length){location.replace('#review/'+(idx+1));return}
 start(records,idx);save()
 main.innerHTML=`${title(c,idx)}
 <p class="brief">${c.brief}</p>
 <div class="workspace"><section class="panel events">
 <div class="inside"><div class="inline"><h2>Event logs</h2><span class="small">${c.date} · UTC</span></div>
 <p>Select the four strongest records as evidence. Expand a row for details.</p>
 <div class="filters logfilters">${search('logsearch','Search logs')}${select('logsource','All sources',[...new Set(c.logs.map(l=>l[1]))],source)}<button id="marked" class="btn" data-action="marked"></button></div></div>
 <div class="log-header"><span>Time</span><span>Source</span><span>Event</span></div>
 <div id="logs"></div></section>
 <section class="panel assessment" aria-label="Your assessment" id="assessment"></section></div>
 <div class="case-foot"><span>${icon('lock',15)}${canStore?localNote:'Progress is temporary in this browser.'}</span><span>Simulated logs · No live actions</span></div>`
 showLogs();assessment()
}
function showLogs(){
 const c=cases[idx],d=current()
 const selected=d.logs
 $('#marked').innerHTML=icon('pin',16)+`<span>${selected.length}/4 selected</span>`
 $('#marked').setAttribute('aria-pressed',String(selectedOnly))
 $('#marked').setAttribute('title','Show selected evidence only')
 const shown=c.logs.map((l,j)=>j).filter(j=>{
  const l=c.logs[j]
  return (!selectedOnly||selected.includes(j))&&(!source||l[1]===source)&&l.slice(0,4).join(' ').toLowerCase().includes(query.trim().toLowerCase())
 })
 $('#logs').innerHTML=shown.map(j=>{
 const [time,src,event,details]=c.logs[j],checked=selected.includes(j)
 return `<div class="log ${checked?'chosen':''}"><div class="event-line">
 <label class="pick"><input type="checkbox" data-log="${j}" aria-label="Select ${time} ${event}" ${checked?'checked':''}></label>
 <button data-action="expand" data-n="${j}" aria-expanded="${opened.has(j)}" class="event-row"><time>${time}</time><span class="source">${src}</span><span class="event-name">${event}</span>${icon('down',16)}</button></div>
 ${opened.has(j)?`<dl class="detail">${details.split(' | ').map(s=>{const [k,v]=s.split('=');return '<div><dt>'+k+'</dt><dd>'+v+'</dd></div>'}).join('')}</dl>`:''}</div>`
 }).join('')||`<div class="empty"><h3>${selectedOnly&&!selected.length?'No evidence selected yet':'No matching events'}</h3><button class="btn" data-action="clearlogs">Show all logs</button></div>`
}
function assessment(){
 const d=current(),c=cases[idx],step=d.step,i=step+1
 const titles=['Rate the severity','Investigate further','Choose containment','Review decisions']
 const prompts=['How urgent is this incident? Choose one level.','Choose the two most useful investigation steps.','Choose the two best immediate response decisions.','Check your selections before submitting.']
 const canContinue=step===3?ready(d):complete(d,i)
 const hint=step===3&&!canContinue?'Select four records in the event logs to submit.':step===0?'You can select evidence at any step.':step===3?'Your review will include a score and feedback.':count(d,i)+' of 2 steps selected'
 const options=i===1?severity:c[fields[i]]
 $('#assessment').innerHTML=`<div class="inside"><div class="inline"><div class="eyebrow">Your assessment</div><span class="small">Step ${step+1} of 4</span></div>
 <div class="steps">${titles.map((_,n)=>`<i class="${n<=step?'filled':''}"></i>`).join('')}</div>
 <h2 tabindex="-1">${titles[step]}</h2><p>${prompts[step]}</p>
 ${step<3?`<div class="choices">${options.map(([title,text],j)=>{
 const picked=i===1?d.sev===j:d[fields[i]].includes(j)
 return `<label class="option ${picked?'chosen':''}"><input type="${i===1?'radio':'checkbox'}" name="answer" data-answer="${j}" ${picked?'checked':''}><span>${i===1?`<strong class="sev${j}">${title}</strong><span class="small">${text}</span>`:title}</span></label>`
 }).join('')}</div>`:fields.map((f,n)=>`<div class="summary-block"><div class="inline"><strong>${labels[n]}${n===0?' ('+d.logs.length+'/4)':''}</strong><button class="text-btn" data-action="edit" aria-label="Edit ${labels[n].toLowerCase()}" data-n="${n-1}">Edit</button></div>
 ${n===1?severity[d.sev][0]:'<ul>'+[...d[f]].sort().map(j=>`<li>${c[f][j][n===0?2:0]}</li>`).join('')+'</ul>'}</div>`).join('')}
 <div class="hint ${step===3&&!canContinue?'warn':''}">${hint}</div>
 <div class="actions">${step>0?'<button data-action="prev" class="btn">Back</button>':''}<button data-action="next" class="btn primary" ${canContinue?'':'disabled'}>${step===3?'Submit investigation':step===2?'Review decisions':'Continue'}</button></div></div>`
}
function stepTo(n){
 current().step=n;save();assessment()
 $('#assessment h2').focus({preventScroll:true})
 const box=$('#assessment').getBoundingClientRect()
 if(box.top<0||box.bottom>innerHeight)$('#assessment').scrollIntoView({block:'start'})
}
function reviewBlock(c,d,i){
 const f=fields[i]
 if(i===1)return `<section class="panel review-block"><div class="inline"><h2>Severity</h2><b>${d.parts[i]} / 20</b></div>
 <div class="comparison"><span>Your rating <b class="sev${d.sev}">${severity[d.sev][0]}</b></span><span>Lab rating <b class="sev${c.sev}">${severity[c.sev][0]}</b></span></div><p>${c.reasoning}</p></section>`
 const details=c[f].map((o,j)=>{
 const picked=d[f].includes(j),good=correct(c,i,j)
 const label=good?(picked?'Correct':'Missed'):picked?'Reconsider':'Excluded'
 return `<div class="response"><span class="tag ${good&&picked?'good':!picked&&!good?'neutral':'missed'}">${label}</span><div><strong>${i===0?o[0]+' · '+o[2]:o[0]}</strong><p>${o[i===0?5:2]}</p>${i===0?`<details class="raw"><summary>View record</summary><span>${o[1]} · ${o[3]}</span></details>`:''}</div></div>`
 })
 return `<section class="panel review-block"><div class="inline"><h2>${labels[i]}</h2><b>${d.parts[i]} / ${weights[i]}</b></div>${details.join('')}</section>`
}
function review(attempt){
 const record=records[idx],c=cases[idx]
 if(!record.attempts.length){location.replace('#cases');return}
 const a=record.attempts[attempt-1]?attempt:record.attempts.length,d=record.attempts[a-1]
 const next=cases.map((_,n)=>(idx+n+1)%cases.length).find(n=>!records[n].attempts.length)
 const missing=[3,1,2,0].find(i=>d.parts[i]<weights[i])
 const focus=()=>{
   if(missing===undefined)return 'You matched the analyst’s assessment across all four areas.'
   if(missing===1)return 'You chose '+severity[d.sev][0]+'. The lab rates this incident '+severity[c.sev][0]+'. Review the impact and scope below.'
   const f=fields[missing], newChoice=c[f].find((_,j)=>correct(c,missing,j)&&!d[f].includes(j))
   if(missing===0)return 'Revisit the '+newChoice[0]+' record. '+newChoice[5]
   return (missing===2?'For your investigation, ':'For containment, ')+newChoice[0][0].toLowerCase()+newChoice[0].slice(1)
 }
 main.innerHTML=`${title(c,idx,true)}
 <section class="panel result"><div class="score-ring" style="--score:${d.total}%"><span>${d.total}<small>/100</small></span></div><div><div class="eyebrow">Simulated practice · Attempt ${a}</div><h2>${c.verdict}</h2><p>${focus()}</p></div>
 <div class="actions"><button class="btn" data-action="retry">${icon('retry',16)}${record.current?'Resume retry':'Try again'}</button><a class="btn primary" href="${next!==undefined?'#case/'+(next+1):'#progress'}">${next!==undefined?'Next case':'View progress'}</a></div></section>
 <div class="review-grid"><div class="feedback">${[1,0,2,3].map(i=>reviewBlock(c,d,i)).join('')}</div>
 <aside><div class="panel inside"><div class="eyebrow">Senior analyst review</div><h2>Example handoff</h2><p>${c.handoff}</p><hr><h3>From vulnerability management</h3><p>${c.bridge}</p>${d.notes.trim()?`<hr><h3>Your case notes</h3><p class="note-text">${esc(d.notes)}</p>`:''}</div>
 <a class="btn" href="#progress">${icon('chart')}View practice history</a></aside></div>${footer()}`
}
function progress(){
 const done=pct(records),attempts=records.flatMap((r,i)=>r.attempts.map((d,a)=>({...d,a:a+1,i}))).sort((a,b)=>b.submitted-a.submitted)
 const ongoing=records.filter(r=>r.current).length,n=attempts.length
 const mean=arr=>Math.round(arr.reduce((a,b)=>a+b,0)/n)
 const first=records.findIndex(r=>r.current||!r.attempts.length)
 main.innerHTML=`<section class="page-title"><div class="eyebrow">Simulation mode</div><h1>Practice progress</h1><p>${canStore?localNote:'This session is temporary.'} Completed cases count once, even after retries.</p></section>
 <div class="panel stats"><div><h3>Cases completed</h3>${meter(done)}</div><div>In progress<strong>${ongoing}</strong></div><div>Attempts<strong>${n}</strong></div><div>Average score<strong>${n?mean(attempts.map(d=>d.total))+'%':'—'}</strong></div></div>
 <div class="progress-layout"><section><div class="section-head"><h2>Attempt history</h2></div>
 <div class="panel">${attempts.map(d=>`<a class="history" href="#review/${d.i+1}/${d.a}">${tile(cases[d.i])}<div><h3>${cases[d.i].title}</h3><div class="small">Attempt ${d.a} · ${new Date(d.submitted).toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'})}</div></div><strong>${d.total}/100</strong>${icon('right',17)}</a>`).join('')||`<div class="empty">${icon('chart',32)}<h3>No completed investigations yet</h3><p>Submit a case to see your score and analyst feedback here.</p><a class="btn primary" href="#cases">Browse cases</a></div>`}</div>
 ${ongoing?`<div class="section-head"><h2>In progress</h2></div><div class="panel">${records.map((r,i)=>r.current?`<a class="history" href="#case/${i+1}">${tile(cases[i])}<div><h3>${cases[i].title}</h3><div class="small">${r.current.logs.length} of 4 records selected · Step ${r.current.step+1} of 4</div></div><strong>Resume</strong>${icon('right',17)}</a>`:'').join('')}</div>`:''}</section>
 <section><div class="section-head"><h2>Decision accuracy</h2></div><div class="panel inside">${labels.map((l,i)=>{const val=n?mean(attempts.map(d=>100*d.parts[i]/weights[i])):0;return `<div class="accuracy"><div class="inline">${l}<b>${n?val+'%':'—'}</b></div><div><i style="width:${val}%"></i></div></div>`}).join('')}<p>Average points earned in each area across all submitted attempts.</p></div>
 ${n&&first!==-1?`<a class="btn primary wide" href="#case/${first+1}">Continue practice</a>`:''}
 ${n||ongoing?'<button class="subtle clear-data" data-action="reset">Reset practice data on this browser</button>':''}</section></div>${footer()}`
}
function glossary(){
 termCat=''
 main.innerHTML=`<section class="page-title">${returnCase!==null&&records[returnCase].current?`<a class="crumb glossary-back" href="#case/${returnCase+1}">${icon('back',17)}Resume ${cases[returnCase].title}</a>`:''}<div class="eyebrow">Reference</div><h1>SOC glossary</h1><p>Look up terms and acronyms used in the investigations.</p></section>
 <div class="filters gl-search">${search('term','Search terms and definitions')}${select('topic','All topics',[...new Set(terms.map(t=>t[3]))],'','filter')}</div><div id="definitions"></div>${footer()}`
 showTerms()
}
function showTerms(){
 const q=$('#term').value.toLowerCase().trim()
 const visible=terms.filter(t=>(!termCat||t[3]===termCat)&&t.join(' ').toLowerCase().includes(q))
 $('#definitions').innerHTML=`<span class="small" role="status">${visible.length} ${visible.length===1?'term':'terms'}</span><div class="definitions">`+visible.map(([t,long,def,category])=>`<article class="panel inside"><div class="inline"><h2>${t}</h2><span class="small">${category}</span></div>${long?`<strong>${long}</strong>`:''}<p>${def}</p></article>`).join('')+'</div>'+(!visible.length?'<div class="panel empty"><h3>No matching terms</h3><button class="btn" data-action="clearterms">Clear search</button></div>':'')
}
function openDialog(title,content){
 modal.innerHTML=`<div class="inline"><h2 id="dialog-title">${title}</h2><button class="close" data-action="close" aria-label="Close dialog">${icon('close',22)}</button></div>${content}`
 if(!modal.open)modal.showModal()
}
function guide(){
 openDialog('Scoring guide',`<p>Each fictional case has 100 possible points. Choose the strongest evidence and the most useful immediate decisions for the facts provided.</p>
 <div class="rubric">${['Four records, 10 points each','One rating under this lab’s policy','Two steps, 10 points each','Two decisions, 10 points each'].map((text,i)=>`<div class="inline"><div><strong>${labels[i]}</strong><div class="small">${text}</div></div><b>${weights[i]} pts</b></div>`).join('')}</div>
 <p>Incorrect choices earn zero for that choice. Time and notes do not affect your score. The lab assumes actions follow the organization’s approved response process.</p>
 <h3>Severity policy</h3>${severity.map(([n,t],i)=>`<p class="policy"><b class="sev${i}">${n}</b> ${t}</p>`).join('')}
 <details class="references"><summary>Further reading</summary>
 <a href="https://csrc.nist.gov/pubs/sp/800/61/r3/final" target="_blank" rel="noopener noreferrer">NIST · Incident response recommendations</a>
 <a href="https://learn.microsoft.com/en-us/security/operations/incident-response-playbook-phishing" target="_blank" rel="noopener noreferrer">Microsoft · Phishing investigation playbook</a>
 <a href="https://learn.microsoft.com/en-us/defender-endpoint/respond-machine-alerts" target="_blank" rel="noopener noreferrer">Microsoft · Device response actions</a>
 <a href="https://learn.microsoft.com/en-us/entra/architecture/security-operations-user-accounts" target="_blank" rel="noopener noreferrer">Microsoft · User account monitoring</a>
 <a href="https://learn.microsoft.com/en-us/entra/id-governance/privileged-identity-management/pim-how-to-configure-security-alerts" target="_blank" rel="noopener noreferrer">Microsoft · Privileged role alerts</a></details>`)
}
function route(){
 if(location.hash==='#main'&&main.childElementCount){main.focus();return}
 if(modal.open)modal.close()
 let [path,n,a]=location.hash.slice(1).split('/')
 idx=Number(n)-1
 page=['progress','glossary'].includes(path)||(['case','review'].includes(path)&&Number.isInteger(idx)&&cases[idx])?path:'cases'
 if(page!=='glossary')returnCase=null
 query=source='';selectedOnly=false;opened.clear()
 header()
 if(page==='case')caseView()
 else if(page==='review')review(Number(a))
 else if(page==='progress')progress()
 else if(page==='glossary')glossary()
 else home()
 document.title=(main.querySelector('h1')?.innerText||'SOC Investigation Lab')+' · Signalroom'
 window.scrollTo(0,0);main.focus({preventScroll:true})
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-action]')
 if(!b)return
 const action=b.dataset.action,n=Number(b.dataset.n),d=current()
 switch(action){
 case 'about':
 openDialog('About Signalroom',`<div class="person"><span>${icon('code',20)}</span><div><h3>Shravesh</h3><div class="small">Personal cybersecurity project</div></div></div>
 <p>In vulnerability management, I check a finding against the evidence before deciding what needs attention. I wanted to practise that same judgment when an alert comes in.</p>
 <p>Each case starts with an alert and eight records. What do the logs actually prove, and what would you do next?</p>
 <dl class="profile-fields"><dt>Professional background</dt><dd>Vulnerability management</dd><dt>Simulated practice</dt><dd>SOC triage, investigation and containment</dd></dl>
 <p>The cases use fictional data. No action affects a real account, device or network.</p>
 <button class="btn wide" data-action="guide">${icon('help',16)}Scoring guide</button>`);break
 case 'reset':openDialog('Reset practice data?',`<p>This permanently removes all notes, scores, drafts and attempts from this browser.</p><div class="actions"><button data-action="close" class="btn">Cancel</button><button class="btn danger" data-action="confirmreset">Delete practice data</button></div>`);break
 case 'confirmreset':
 records=initial();save();modal.close();level=state=''
 if(location.hash==='#cases')route();else location.hash='cases'
 notify('Practice data cleared');break
 case 'guide':guide();break
 case 'close':modal.close();break
 case 'notes':
 openDialog('Case notes',`<p>${cases[idx].title} · ${name(idx)}</p><textarea aria-label="Case notes" id="notes" maxlength="6000" placeholder="Summarize the timeline and what you still need to verify. Use fictional details only.">${esc(d.notes)}</textarea><p>${canStore?'Saved automatically in this browser.':'Temporary notes for this session.'} Your notes appear in your review and are unscored.</p><button class="btn primary wide" data-action="close">Done</button>`)
 $('#notes').focus();break
 case 'clear':level=state='';home();break
 case 'clearterms':glossary();$('#term').focus();break
 case 'marked':selectedOnly=!selectedOnly;showLogs();break
 case 'clearlogs':selectedOnly=false;query=source='';$('#logsearch').value='';$('#logsource').value='';showLogs();break
 case 'expand':
 if(opened.has(n))opened.delete(n);else opened.add(n)
 showLogs();$(`[data-action="expand"][data-n="${n}"]`).focus({preventScroll:true});break
 case 'edit':
 if(n<0){selectedOnly=false;query=source='';$('#logsearch').value='';$('#logsource').value='';showLogs();$('.events').scrollIntoView({block:'start'});$('#logsearch').focus({preventScroll:true})}
 else stepTo(n)
 break
 case 'prev':stepTo(d.step-1);break
 case 'next':
 if(d.step===3){
 if(saveAttempt(cases[idx],records[idx])){save();location.replace('#review/'+(idx+1)+'/'+records[idx].attempts.length)}
 }else if(complete(d,d.step+1))stepTo(d.step+1)
 break
 case 'retry':start(records,idx);save();location.hash='case/'+(idx+1);break
 }
})
document.addEventListener('change',e=>{
 const el=e.target,d=current()
 if(el.id==='difficulty'){level=el.value;renderQueue()}
 if(el.id==='status'){state=el.value;renderQueue()}
 if(el.id==='logsource'){source=el.value;showLogs()}
 if(el.id==='topic'){termCat=el.value;showTerms()}
 if(el.hasAttribute('data-log')||el.hasAttribute('data-answer')){
 const log=el.hasAttribute('data-log'),i=log?0:d.step+1,j=Number(log?el.dataset.log:el.dataset.answer),f=fields[i]
 if(i===1)d.sev=j
 else if(!el.checked)d[f]=d[f].filter(v=>v!==j)
 else if(d[f].length<limits[i])d[f].push(j)
 else{el.checked=false;notify(log?'Uncheck a record first. You can select four.':'Uncheck a step first. You can select two.');return}
 save()
 if(log){showLogs();$(`[data-log="${j}"]`)?.focus({preventScroll:true});if(d.step===3)assessment()}
 else {assessment();$(`[data-answer="${j}"]`).focus({preventScroll:true})}
 }
})
document.addEventListener('input',e=>{
 if(e.target.id==='logsearch'){query=e.target.value;showLogs()}
 if(e.target.id==='notes'){current().notes=e.target.value;save()}
 if(e.target.id==='term')showTerms()
})
modal.addEventListener('click',e=>{if(e.target===modal){const r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}})
$('.skip').addEventListener('click',e=>{e.preventDefault();main.focus()})
window.addEventListener('hashchange',route)
window.addEventListener('storage',e=>{if(e.key===key&&e.newValue){try{records=JSON.parse(e.newValue);route();notify('Progress updated from another tab.')}catch{storageError()}}})
route()
