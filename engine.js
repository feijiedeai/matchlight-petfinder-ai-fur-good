/* Matchlight | MIT | No network calls, payment integration, or external dependencies. */
(function(root){
"use strict";
const causes=["Vet access","Food pantry","Foster care","Transport"], integer=(x,m)=>Number.isSafeInteger(x)&&x>=1&&x<=m;
const starter=()=>({v:1,revision:0,gifts:[{id:"P01",cause:0,amount:40},{id:"P02",cause:1,amount:30},{id:"P03",cause:2,amount:30},{id:"P04",cause:3,amount:20}],offers:[{id:"S01",name:"Open paws",cap:60,causes:[0,1,2,3]},{id:"S02",name:"Clinic circle",cap:40,causes:[0]},{id:"S03",name:"Pantry friends",cap:35,causes:[1,2]}],receipt:null});
function valid(a){
 if(!a||a.v!==1||!Number.isSafeInteger(a.revision)||a.revision<0||!Array.isArray(a.gifts)||!Array.isArray(a.offers)||a.gifts.length>60||a.offers.length>20)return false;
 const id=(x)=>typeof x==="string"&&/^[a-zA-Z0-9-]{1,65}$/.test(x);
 const distinct=(xs)=>new Set(xs.map(x=>x.id)).size===xs.length;
 return a.gifts.every(g=>g&&id(g.id)&&Number.isInteger(g.cause)&&g.cause>=0&&g.cause<4&&integer(g.amount,10000))&&distinct(a.gifts)&&a.offers.every(o=>o&&id(o.id)&&typeof o.name==="string"&&o.name.trim().length>0&&o.name.length<=35&&integer(o.cap,10000)&&Array.isArray(o.causes)&&o.causes.length>=1&&o.causes.length<=4&&new Set(o.causes).size===o.causes.length&&o.causes.every(c=>Number.isInteger(c)&&c>=0&&c<4))&&distinct(a.offers);
}
function solve(a){
 if(!valid(a))throw Error("Drive format not supported.");
 const gs=a.gifts,os=a.offers,k=os.length,n=k+6,s=n-2,t=n-1,tot=[0,0,0,0];gs.forEach(g=>tot[g.cause]+=g.amount);const base=tot.reduce((x,y)=>x+y,0);
 const claim=tot.map((x,c)=>Math.min(x,os.reduce((v,o)=>v+(o.causes.includes(c)?o.cap:0),0)));
 function stage(fr,full=false){
  const r=Array.from({length:n},()=>Array(n).fill(0));os.forEach((o,j)=>{r[s][j]=o.cap;o.causes.forEach(c=>r[j][k+c]=base)});
  const floor=claim.map(x=>Math.ceil(x*fr/100));floor.forEach((v,c)=>r[k+c][t]=v);
  function push(){
    let sum=0;while(true){const prev=Array(n).fill(-1);prev[s]=s;let q=[s];
    for(let h=0;h<q.length&&prev[t]===-1;h++){const v=q[h];for(let w=0;w<n;w++)if(r[v][w]>0&&prev[w]===-1){prev[w]=v;q.push(w)}}
    if(prev[t]===-1)return sum;let inc=Infinity;for(let w=t;w!==s;w=prev[w])inc=Math.min(inc,r[prev[w]][w]);
    for(let w=t;w!==s;w=prev[w]){r[prev[w]][w]-=inc;r[w][prev[w]]+=inc}sum+=inc}
  }
  let z=push();if(z!==floor.reduce((a,b)=>a+b,0))return null;
  if(!full)return true;tot.forEach((v,c)=>r[k+c][t]+=v-floor[c]);z+=push();return {r,match:z};
 }
 let lo=0,hi=100;while(lo<hi){const mid=Math.ceil((lo+hi)/2);if(stage(mid))lo=mid;else hi=mid-1}
 const {r,match}=stage(lo,true);
 const flows=os.map((o,j)=>tot.map((_,c)=>r[k+c][j])),bys=flows.map(xs=>xs.reduce((x,y)=>x+y,0)),byc=tot.map((_,c)=>flows.reduce((s,x)=>s+x[c],0));
 const plain=stage(0,true);const plainByC=tot.map((_,c)=>os.reduce((z,o,j)=>z+plain.r[k+c][j],0));
 const ratio=values=>claim.some(x=>x>0)?Math.min(...claim.map((x,i)=>x?Math.floor(100*values[i]/x):100)):null;
 const ns=os.map(o=>o.cap),order=os.map((_,i)=>i).sort((a,b)=>os[a].causes.length-os[b].causes.length),narrowByC=[0,0,0,0];let narrow=0;
 gs.forEach(g=>{let d=g.amount;order.forEach(j=>{if(os[j].causes.includes(g.cause)){const x=Math.min(d,ns[j]);d-=x;ns[j]-=x;narrow+=x;narrowByC[g.cause]+=x}})});
 // Independent QA's stronger whole-batch fair-greedy comparator:
 // narrow eligibility first; each ringgit goes toward the lowest attainable coverage.
 const fairGreedyByC=[0,0,0,0];
 for(const j of order){const o=os[j];for(let n=0;n<o.cap;n++){let best=-1;
  for(const c of o.causes){
   if(fairGreedyByC[c]>=tot[c])continue;
   if(best<0||fairGreedyByC[c]*claim[best]<fairGreedyByC[best]*claim[c]||
     (fairGreedyByC[c]*claim[best]===fairGreedyByC[best]*claim[c]&&(claim[c]>claim[best]||(claim[c]===claim[best]&&c<best))))best=c;
  }
  if(best<0)break;fairGreedyByC[best]++;
 }}
 const fairGreedy=fairGreedyByC.reduce((a,b)=>a+b,0),fairGreedyFloor=ratio(fairGreedyByC);
 const next=os.map(o=>o.cap);let fifo=0;
 gs.forEach(g=>{let z=g.amount;os.forEach((o,j)=>{if(o.causes.includes(g.cause)){let x=Math.min(z,next[j]);z-=x;next[j]-=x;fifo+=x}})});
 return {fairGreedy,fairGreedyByC,fairGreedyFloor,plainFloor:ratio(plainByC),plainByC,narrowFloor:ratio(narrowByC),narrow,floorPct:claim.some(x=>x>0)?lo:null,claim,base,match,fifo,total:base+match,gain:match-fifo,flows,bys,byc,tot,cap:os.reduce((s,o)=>s+o.cap,0)};
}
function seal(a){if(!valid(a))throw Error("Invalid");if(a.receipt)return false;const x=solve(a);a.receipt={revision:a.revision,base:x.base,match:x.match,total:x.total};return true;}
function restored(raw){try{const a=JSON.parse(raw);if(!valid(a))return null;if(a.receipt!==null){const x=solve(a),p=a.receipt;if(!p||p.revision!==a.revision||p.match!==x.match||p.total!==x.total||p.base!==x.base)return null}return a}catch{return null}}
function append(a,kind,row){if(!valid(a)||a.receipt||!["gifts","offers"].includes(kind)||a[kind].some(x=>x.id===row.id))return false;const n={...a,[kind]:[...a[kind],row]};if(!valid(n))return false;a[kind].push(row);a.revision++;return true}
const api={causes,starter,valid,solve,seal,restored,append};if(typeof module!=="undefined")module.exports=api;root.Matchlight=api;
})(globalThis);
