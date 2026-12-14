export const fields=['logs','sev','investigate','contain']
export const labels=['Evidence','Severity','Investigation','Containment']
export const limits=[4,1,2,2]
export const weights=[40,20,20,20]
export const draft=()=>({logs:[],sev:null,investigate:[],contain:[],notes:'',step:0})
export const initial=()=>Array.from({length:5},()=>({current:null,attempts:[]}))
export const count=(d,i)=>i===1?Number(d.sev!==null):d[fields[i]].length
export const complete=(d,i)=>count(d,i)===limits[i]
export const ready=d=>fields.every((_,i)=>complete(d,i))
export const correct=(c,i,j)=>i===1?c.sev===j:!!c[fields[i]][j][i===0?4:1]
export function score(c,d){
 const parts=fields.map((f,i)=>{
   const selections=i===1?[d.sev]:[...new Set(d[f])]
   return Math.min(limits[i],selections.filter(j=>correct(c,i,j)).length)*(weights[i]/limits[i])
 })
 return {parts,total:parts.reduce((sum,s)=>sum+s,0)}
}
export function saveAttempt(c,record){
 const d=record.current
 if(!d||!ready(d))return false
 record.attempts.push({...d,submitted:Date.now(),...score(c,d)})
 record.current=null
 return true
}
export const pct=records=>records.filter(r=>r.attempts.length).length
export const status=r=>r.current?'In progress':r.attempts.length?'Completed':'Not started'
export function start(records,i){
 records[i].current??=draft()
 return records[i].current
}
