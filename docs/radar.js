// Decorative instrument illustration. The plotted points are fixed, fictional signals.
const polar=(r,a)=>[Math.cos(a*Math.PI/180)*r,Math.sin(a*Math.PI/180)*r].map(v=>+v.toFixed(2)).join(',')
const ring=(r,stroke,opacity,dash='')=>`<circle r="${r}" fill="none" stroke="${stroke}" opacity="${opacity}" stroke-dasharray="${dash}"/>`
const plus=(x,y)=>`<path d="M${x-4} ${y}h8m-4 -4v8" stroke="#66758a" opacity=".65"/>`
const signal=(x,y,r=3,hot=true)=>`<g transform="translate(${x},${y})"><circle r="${r*4.6}" fill="url(#flare)"/>${hot?ring(r*2.5,'#ff7c42',.48):''}<circle r="${r}" fill="#ff8c50" stroke="#ffbc80" stroke-width=".7"/></g>`
const continents=`
M0 57l12-9 25-1 6-10 37-2 14 8 16-8 13 7 19-4 12 8 17 5-9 11 11 5 9 15 17 3 15 12 15-6 5-10 10 7 2 12 16 8 6 8-15 4-15-4-10 6-10 11-8 3-4 8 1 16-6-4-3-10-10 1-8 9-10-4-5-8-5 6 5 15 14 5 10-6 7 4-7 9 8 11-4 4-17-12-13-4-8-9-9-8-6-13-8-13-7-2-6-16-6-7 3-14-13-6-6-18-7-3-13-6-19 3-21 8 2-12-12-1-3 7-21 6z
M158 32l19-10 24 5 13-8 25 8 9 11-8 4-14-6 3 9-13 5-7 13-12-3-10-12-7 8-10-13z
M196 64l10-1 3 13-5 4-8-7zM210 53l14-4 16 8 4 12-6 2-12-7-8 9z
M241 24l20-13 57-3 28 8-12 13-22 15-22 11-14 19-10-8 1-12-12-12z
M217 184l12-9 21 6 13 11 6 9 18 2 10 10-4 17-16 13-4 16-11 15-4 13-16 16-3-11 6-34-5-13 1-14-17-12-7-18z
M343 68l10-2 6 6-16 4zM369 84l5-2 8 15-7 5-6-7-7 6-2-9z
M385 80l4-14 17-15 19-8 15-1-2 12-11 7-2 13-6 5-4-4 6-19-7 3-10 19-9-2z
M368 119l12-4-1-7 9-5 8-15 14-8 19-1 11-11 19-6 8-9 29-4 9-13 31 1 12 6 6-12 18-8 32 4 12-12 26 2 22 8 32 3 20 17 52 0 13 21-14 8-20-4-18 16-9 10-18-6-13 5-13 14 1 15-11-4-7-12-10 9 6 15-6 12-8 10-13 4 2 11-13 8-7-13-12-1-1 12 9 13-10 9-14-10-12-18-11 2-12 18-7 13-9-13-7-24-16-8-7-7-14 2 9 13-11 12-11 5-12-20-5-17-10-7-5-7-7 1-9-4 2 11-11-4-6-11-10-3 8 15-5 2-10-14-15 2-5 9-13 4-7-3z
M382 130l23-1 12 10 18-1 11 21 11 17 14-3-6 11-15 15-1 17-9 12-2 13-19 10-8-12-1-22-9-10 1-13-10-13-22 1-12-14 4-19z
M461 223l8-12 3 4-5 19-6 3zM580 205l22 9 6 10-16-2zM615 211l10-17 15 10-4 13-10 3zM642 246l15-11 14-12 21 2 5-10 8 14 2 15 11 16-6 21-15 3-14-12-16-1-16 7-13-4z`
export function radar(){
 const ticks=Array.from({length:120},(_,i)=>`<path d="M${polar(i%5?115:111,i*3)}L${polar(118,i*3)}" stroke="${i%5?'#985c42':'#ee8c57'}" opacity="${i%5?.45:.74}"/>`).join('')
 const beam=Array.from({length:85},(_,i)=>`<path d="M0 0L${polar(106,-84+i*.62)} ${polar(106,-83+i*.62)}Z" fill="#ff722a" opacity="${((i/85)**2*.29).toFixed(3)}"/>`).join('')
 return `<svg viewBox="0 0 760 300" class="radar" aria-hidden="true">
 <defs>
 <pattern id="dots" width="4.4" height="4.4" patternUnits="userSpaceOnUse"><circle cx="2.2" cy="2.2" r="1.28" fill="#506076"/></pattern>
 <pattern id="grid" width="38" height="38" patternUnits="userSpaceOnUse" x="10" y="0"><path d="M0 38V0H38" stroke="#465266" stroke-width=".85" fill="none"/></pattern>
 <radialGradient id="flare"><stop stop-color="#ff903e" stop-opacity=".72"/><stop offset=".45" stop-color="#ff5f17" stop-opacity=".24"/><stop offset="1" stop-color="#fc641d" stop-opacity="0"/></radialGradient>
 <radialGradient id="surface"><stop stop-color="#f56429" stop-opacity=".09"/><stop offset="1" stop-color="#fa722a" stop-opacity="0"/></radialGradient>
 </defs>
 <rect width="760" height="300" fill="url(#grid)" opacity=".48"/>
 <path d="${continents}" opacity=".68" fill="url(#dots)"/>
 ${[[86,76],[162,190],[276,76],[314,228],[580,38],[618,190],[694,114],[352,38],[656,266]].map(p=>plus(...p)).join('')}
 <g transform="translate(428 152)">
 <circle r="163" fill="url(#surface)"/>
 ${ring(187,'#6b7484',.28,'2 6')}${ring(148,'#976749',.29,'2 5')}${ring(124,'#be7349',.52)}
 ${ticks}
 ${[26,53,80,106].map((r,i)=>ring(r,'#ff864a',i===3?.78:.57)).join('')}
 <path d="M-157 0H157M0-150V149" stroke="#ff8c54" stroke-width=".9" opacity=".56"/>
 <path d="M-75-75 75 75M-75 75 75-75" stroke="#db7e49" opacity=".39" stroke-dasharray="2 4"/>
 <g class="sweep">${beam}<path d="M0 0L${polar(107,-31.7)}" stroke="#ff9a5e" stroke-width="1.7"/></g>
 ${signal(-71,-31,3.2)}${signal(-43,56,3.6)}${signal(52,-35,4)}${signal(75,34,2.5,false)}${signal(0,0,3,false)}
 <path d="M-124 0h8m232 0h8M0-124v8M0 116v8" stroke="#ff9658" stroke-width="2"/>
 </g>
 ${signal(209,115,2.6,false)}${signal(591,99,2.4,false)}${signal(652,187,2.5,false)}${signal(258,210,2,false)}
 <path d="M210 115Q275 62 357 121M480 117Q539 60 591 99M503 186Q580 230 652 187M258 210Q320 236 385 208" stroke="#f68a52" stroke-dasharray="3 5" opacity=".4" fill="none"/>
 </svg>`
}
