import assert from 'node:assert/strict'
import {cases, severity} from './docs/cases.js'
import {terms} from './docs/glossary.js'
import {initial,start,pct,saveAttempt,score,ready,status} from './docs/model.js'
const records=initial()
assert.equal(cases.length,5)
assert.equal(new Set(terms.map(t=>t[0])).size,terms.length)
assert.equal(severity.length,4)
const expected=[
 [[0,3,4,7],2,[0,2],[1,3]],
 [[2,3,4,5],2,[1,3],[0,2]],
 [[1,2,3,6],1,[0,3],[1,2]],
 [[0,2,5,6],0,[1,2],[0,3]],
 [[0,3,4,6],3,[0,2],[1,3]]
]
const combos=(n,k)=>Array.from({length:2**n},(_,m)=>Array.from({length:n},(_,i)=>i).filter(i=>m&(1<<i))).filter(b=>b.length===k)
const choices=combos(4,2),evidence=combos(8,4)
let runs=0
for(const [i,c] of cases.entries()){
 assert.equal(c.logs.length,8)
 assert.equal(c.investigate.length,4)
 assert.equal(c.contain.length,4)
 const record=records[i]
 assert.equal(status(record),'Not started')
 const d=start(records,i)
 assert.equal(status(record),'In progress')
 assert.equal(ready(d),false)
 assert.equal(saveAttempt(c,record),false)
 const [logs,sev,investigate,contain]=expected[i]
 const times=c.logs.map(l=>l[0])
 assert.deepEqual(times,[...times].sort())
 for(const l of c.logs){
   assert.ok(l[5]&&l[3].split(' | ').every(field=>field.split('=').length===2))
 }
 const correct={logs,sev,investigate,contain}
 Object.assign(d,correct,{notes:'Keep my notes'})
 assert.equal(ready(d),true)
 assert.equal(start(records,i),d)
 assert.equal(saveAttempt(c,record),true)
 assert.equal(saveAttempt(c,record),false)
 assert.equal(status(record),'Completed')
 assert.equal(record.attempts[0].total,100)
 assert.equal(pct(records),i+1)
 let min=Infinity,max=0,perfect=0
 for(const logs of evidence)for(let sev=0;sev<4;sev++)for(const investigate of choices)for(const contain of choices){
   const attempt={logs,sev,investigate,contain}
   const result=score(c,attempt)
   const matches=field=>attempt[field].filter(v=>correct[field].includes(v)).length*10
   const parts=[matches('logs'),sev===correct.sev?20:0,matches('investigate'),matches('contain')]
   assert.deepEqual(result.parts,parts)
   assert.equal(result.total,parts.reduce((a,b)=>a+b,0))
   min=Math.min(min,result.total);max=Math.max(max,result.total)
   if(result.total===100)perfect++
   runs++
 }
 assert.deepEqual([min,max,perfect],[0,100,1])
 const retry=start(records,i)
 assert.equal(retry.notes,'')
 Object.assign(retry,correct,{sev:(correct.sev+1)%4})
 assert.ok(saveAttempt(c,record))
 assert.equal(record.attempts[1].total,80)
 assert.equal(record.attempts[0].notes,'Keep my notes')
 assert.equal(pct(records),i+1)
 console.log('PASS',c.title)
}
assert.deepEqual(records,JSON.parse(JSON.stringify(records)))
console.log(runs,'complete decision sets verified. Draft, history, retry and glossary checks passed.')
