{
const V=window.BB_VERSES;
const DUAS=window.BB_DUAS;
const CITIES=window.BB_CITIES||[];
const PRAY=[["Fajr","الفجر"],["Dhuhr","الظهر"],["Asr","العصر"],["Maghrib","المغرب"],["Isha","العشاء"]];
const PH=[["سُبْحَانَ ٱللَّهِ","SubhanAllah","Glory be to Allah"],["ٱلْحَمْدُ لِلَّهِ","Alhamdulillah","All praise is for Allah"],["ٱللَّهُ أَكْبَرُ","Allahu Akbar","Allah is the Greatest"],["أَسْتَغْفِرُ ٱللَّهَ","Astaghfirullah","I seek Allah's forgiveness"],["لَا إِلَٰهَ إِلَّا ٱللَّهُ","La ilaha illallah","There is no god but Allah"]];
const AFTER=[33,33,34];
const PAL=[["Emerald","#0e9f6e","#34d399"],["Ocean","#2563eb","#38bdf8"],["Rose","#e11d63","#fb7185"],["Sunset","#ea580c","#fbbf24"],["Lavender","#7c3aed","#c084fc"],["Graphite","#334155","#94a3b8"],["Teal","#0f766e","#2dd4bf"],["Gold","#b7791f","#f6d365"]];
const CATS=["All","Saved",...new Set(DUAS.map(d=>d[0]))];
const DAYS=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
const MOODS=["Rough","Low","Okay","Good","Great"];
const PROMPTS=["One thing I'm grateful for today","What did I learn today?","What would make tomorrow better?","Who made my day better, and how?","A moment I felt close to Allah today","What am I proud of today?","What drained me today, and what helped?"];
const CHEERS=["Small deeds done consistently add up. Keep going.","MashaAllah. Keep showing up.","Every day counted. May Allah make it easy to continue.","Consistency beats intensity. Keep it up."];
const METHODS={MWL:["Muslim World League",18,17],ISNA:["ISNA, North America",15,15],Egypt:["Egyptian General Authority",19.5,17.5],Makkah:["Umm al-Qura, Makkah",18.5,"90"],Karachi:["Islamic Sciences, Karachi",18,18],Gulf:["Gulf region",18.2,18.2],SEA:["Singapore, Malaysia, Indonesia",20,18]};
const K="bebetter.v1";
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
const CHK='<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg>';
const STAR='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.8z"/></svg>';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const key=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const back=n=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-n);return d};
const tk=()=>key(back(0));
const wd=k=>(new Date(k+"T12:00").getDay()+6)%7;
const wkOff=()=>(new Date().getDay()+6)%7;
const dayNum=()=>{const n=new Date();return Math.floor(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/864e5)};
const devTz=(()=>{try{return Intl.DateTimeFormat().resolvedOptions().timeZone||"UTC"}catch(e){return "UTC"}})();
let S,editing=false,undo=null,tt,cat="All",ac=null,addDays=[0,1,2,3,4,5,6];

/* ---------- prayer time maths (runs on the device) ---------- */
const D2R=Math.PI/180,sin=d=>Math.sin(d*D2R),cos=d=>Math.cos(d*D2R),tan=d=>Math.tan(d*D2R),asin=x=>Math.asin(x)/D2R,acos=x=>Math.acos(x)/D2R,atan2=(y,x)=>Math.atan2(y,x)/D2R,acot=x=>Math.atan(1/x)/D2R;
const fix=(a,b)=>a-b*Math.floor(a/b);
function julian(y,m,d){if(m<=2){y--;m+=12}const A=Math.floor(y/100),B=2-A+Math.floor(A/4);return Math.floor(365.25*(y+4716))+Math.floor(30.6001*(m+1))+d+B-1524.5}
function sunPos(jd){const D=jd-2451545,g=fix(357.529+.98560028*D,360),q=fix(280.459+.98564736*D,360),L=fix(q+1.915*sin(g)+.02*sin(2*g),360),e=23.439-.00000036*D,RA=atan2(cos(e)*sin(L),cos(L))/15;return{decl:asin(sin(e)*sin(L)),eqt:q/15-fix(RA,24)}}
// returns [fajr, sunrise, dhuhr, asr, maghrib, isha] as Dates; high latitudes use the angle-based rule
function calcTimes(y,m,d,lat,lng,method,asrF){
 const jd=julian(y,m,d)-lng/(15*24),M=METHODS[method]||METHODS.MWL;
 const mid=t=>fix(12-sunPos(jd+t).eqt,24);
 const ang=(a,t,ccw)=>{const dc=sunPos(jd+t).decl,T=acos((-sin(a)-sin(dc)*sin(lat))/(cos(dc)*cos(lat)))/15;return mid(t)+(ccw?-T:T)};
 const asr=(f,t)=>{const dc=sunPos(jd+t).decl;return ang(-acot(f+tan(Math.abs(lat-dc))),t)};
 let fajr=ang(M[1],5/24,1);const rise=ang(.833,6/24,1),dhuhr=mid(12/24),as=asr(asrF,13/24),set=ang(.833,18/24);
 let isha=typeof M[2]=="string"?set+(+M[2])/60:ang(M[2],18/24);
 const night=fix(rise-set,24),pf=M[1]/60*night;
 if(isNaN(fajr)||fix(rise-fajr,24)>pf)fajr=rise-pf;
 if(typeof M[2]!="string"){const pi=M[2]/60*night;if(isNaN(isha)||fix(isha-set,24)>pi)isha=set+pi}
 const base=Date.UTC(y,m-1,d),off=-lng/15;
 return [fajr,rise,dhuhr,as,set,isha].map(h=>new Date(base+(h+off)*3600e3));
}
function cityYMD(tz,offDays){const d=new Date(Date.now()+offDays*864e5);let s;try{s=new Intl.DateTimeFormat("en-CA",{timeZone:tz,year:"numeric",month:"2-digit",day:"2-digit"}).format(d)}catch(e){s=key(d)}return s.split("-").map(Number)}
const tcache={};
function times(off){const p=S.pt;if(!p)return null;const [y,m,d]=cityYMD(p.tz,off),ck=[y,m,d,p.lat,p.lng,p.method,p.asr].join();return tcache[ck]||(tcache[ck]=calcTimes(y,m,d,p.lat,p.lng,p.method,p.asr))}
const P5=[0,2,3,4,5];
const fmt=d=>{try{return d.toLocaleTimeString(undefined,{hour:"numeric",minute:"2-digit",timeZone:S.pt.tz})}catch(e){return d.toLocaleTimeString(undefined,{hour:"numeric",minute:"2-digit"})}};
function prayState(){
 const T0=times(-1),T=times(0),T1=times(1);if(!T)return null;
 const now=Date.now(),seq=[{i:4,t:T0[5]},...P5.map((ix,i)=>({i,t:T[ix]})),{i:0,t:T1[0]}];
 let c=0;while(c+1<seq.length&&seq[c+1].t<=now)c++;
 return {T,T1,cur:seq[c],next:seq[c+1],now};
}
function prayEnds(i){const T=times(0),T1=times(1);return [T[1],T[3],T[4],T[5],T1[0]][i]}
const pname=i=>i==1&&new Date().getDay()==5?"Jumu'ah":PRAY[i][0];
function defMethod(tz){return /^America\//.test(tz)?"ISNA":/Riyadh|Aden/.test(tz)?"Makkah":/Dubai|Qatar|Kuwait|Bahrain|Muscat/.test(tz)?"Gulf":/Karachi|Kolkata|Dhaka|Kabul/.test(tz)?"Karachi":/Cairo|Khartoum|Tripoli|Beirut|Damascus|Amman|Baghdad|Jerusalem|Gaza/.test(tz)?"Egypt":/Kuala_Lumpur|Singapore|Jakarta|Brunei/.test(tz)?"SEA":"MWL"}
const defAsr=tz=>/Karachi|Kolkata|Dhaka|Kabul|Tashkent|Almaty/.test(tz)?2:1;
function cityPt(c,auto){return {name:c[0],lat:c[2],lng:c[3],tz:c[4],method:defMethod(c[4]),asr:defAsr(c[4]),auto:!!auto}}

/* ---------- state ---------- */
// A new user starts empty; "fresh" keeps the first-run setup on screen until it's finished.
const blank=()=>({habits:[],log:{},sample:false,fresh:true});
function load(){try{const j=JSON.parse(localStorage.getItem(K));if(j&&j.habits&&j.log)return j}catch(e){}return null}
function save(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}cloudSave()}
function norm(j){
S=Object.assign({pal:0,custom:null,mode:"auto",vo:{},fav:[],tb:{m:"after",i:0,n:0,t:33},rev:{},ms:null},j||blank());
if(!("pt" in S)){const c=CITIES.find(c=>c[4]==devTz);S.pt=c?cityPt(c,true):null}}
norm(load());

const day=k=>S.log[k]||{s:[0,0,0,0,0],h:[]};
const edit=k=>{const d=S.log[k]||(S.log[k]={s:[0,0,0,0,0],h:[]});d.d=d.d||0;return d};
const sched=(h,k)=>!h.days||h.days.includes(wd(k));
const hList=k=>S.habits.filter(h=>sched(h,k));
const sCount=k=>day(k).s.filter(Boolean).length;
const hCount=k=>{const d=day(k);return hList(k).filter(h=>d.h.includes(h.id)).length};
const frac=k=>{const t=5+hList(k).length;return t?(sCount(k)+hCount(k))/t:0};
const allSalah=k=>day(k).s.every(Boolean);
function streak(test){let n=test(tk())?0:1,c=0;while(test(key(back(n)))){c++;n++}return c}
function hStreak(h){const k0=tk();let n=sched(h,k0)&&!day(k0).h.includes(h.id)?1:0,c=0;for(let g=0;g<800;g++,n++){const k=key(back(n));if(!sched(h,k))continue;if(day(k).h.includes(h.id))c++;else break}return c}
function daysLabel(ds){if(!ds||ds.length==7)return "";const s=ds.slice().sort().join();if(s=="0,1,2,3,4")return "Weekdays";if(s=="5,6")return "Weekends";return ds.slice().sort().map(i=>DAYS[i].slice(0,3)).join(" ")}
const dayChips=(sel,attr)=>DAYS.map((d,i)=>`<button type="button" data-${attr}="${i}" aria-pressed="${sel.includes(i)}" aria-label="${d}">${d[0]}</button>`).join("");
function face(m){const c=(m-3)*5;return `<svg class="face" viewBox="0 0 40 40" aria-hidden="true"><circle class="fc" cx="20" cy="20" r="17"/><circle cx="14" cy="17" r="2.3"/><circle cx="26" cy="17" r="2.3"/><path d="M12.5 ${27-c/2}Q20 ${27+c} 27.5 ${27-c/2}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/></svg>`}

/* ---------- motion helpers ---------- */
function burst(el,n=12,spread=46,conf=false){
 if(RM||!el)return;const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2;
 const cs=getComputedStyle(document.documentElement),cols=[cs.getPropertyValue("--a"),cs.getPropertyValue("--a2"),"#fff"];
 for(let i=0;i<n;i++){const p=document.createElement("i");p.className="pt";p.style.background=cols[i%3];
  if(conf){p.style.borderRadius="2px";p.style.width="7px";p.style.height="12px"}
  document.body.append(p);const a=Math.random()*Math.PI*2,d=spread*(.55+Math.random()*.6),dx=Math.cos(a)*d,dy=Math.sin(a)*d,rot=Math.random()*540;
  p.animate([{transform:`translate(${cx}px,${cy}px) scale(1)`,opacity:1},{transform:`translate(${cx+dx}px,${cy+dy}px) rotate(${rot/2}deg) scale(1)`,opacity:1,offset:.6},{transform:`translate(${cx+dx*1.1}px,${cy+dy+(conf?80:10)}px) rotate(${rot}deg) scale(.4)`,opacity:0}],{duration:conf?1300:650,easing:"cubic-bezier(.2,.8,.3,1)"}).onfinish=()=>p.remove()}
}
function countTo(el,to,suf=""){
 const from=parseFloat(el.textContent)||0;if(RM||from==to){el.textContent=to+suf;return}
 const t0=performance.now();const f=t=>{const p=Math.min(1,(t-t0)/600),e=1-(1-p)**3;el.textContent=Math.round(from+(to-from)*e)+suf;if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)
}
function buzz(p){try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}}
function setRing(el,r,f){const C=2*Math.PI*r;el.style.strokeDasharray=C;el.style.strokeDashoffset=C*(1-Math.max(0,Math.min(1,f)))}
function chime(){try{ac=ac||new AudioContext();const t=ac.currentTime;[[659,0],[880,.18],[1319,.36]].forEach(([fq,s])=>{const o=ac.createOscillator(),g=ac.createGain();o.type="sine";o.frequency.value=fq;g.gain.setValueAtTime(0,t+s);g.gain.linearRampToValueAtTime(.18,t+s+.02);g.gain.exponentialRampToValueAtTime(.001,t+s+.9);o.connect(g).connect(ac.destination);o.start(t+s);o.stop(t+s+1)})}catch(e){}}
function wake(){try{ac=ac||new AudioContext();ac.resume()}catch(e){}}

/* ---------- milestones ---------- */
function badge(m,locked){return `<svg class="bdg${locked?" lk":""}" viewBox="0 0 100 100" aria-hidden="true"><g transform="translate(50 50)"><rect class="b1" x="-33" y="-33" width="66" height="66" rx="9"/><rect class="b1" x="-33" y="-33" width="66" height="66" rx="9" transform="rotate(45)"/><circle class="b2" r="28"/><ellipse class="b3" cx="-8" cy="-17" rx="15" ry="7" transform="rotate(-25)"/></g><text class="bn" x="50" y="53">${esc(m.n)}</text><text class="bu" x="50" y="67">${esc(m.unit)}</text></svg>`}
function msList(){
 const L=[],logs=Object.values(S.log);
 const ss=streak(allSalah);
 for(const n of [3,7,14,30,60,100,365])L.push({id:"s"+n,n,goal:n,unit:"days",title:n+"-day salah streak",short:"Salah streak",val:ss});
 for(const h of S.habits){const st=hStreak(h);for(const n of [7,21,30,66,100,365])L.push({id:"h:"+h.id+":"+n,n,goal:n,unit:"days",title:n+"-day streak: "+h.name,short:h.name,val:st})}
 const dt=logs.reduce((a,d)=>a+(d.d||0),0);for(const n of [1000,10000,100000])L.push({id:"d"+n,n:n/1000+"k",goal:n,unit:"dhikr",title:n.toLocaleString()+" dhikr",short:"Dhikr",val:dt});
 const je=logs.filter(d=>d.j&&d.j.trim()).length;for(const n of [7,30,100])L.push({id:"j"+n,n,goal:n,unit:"entries",title:n+" journal entries",short:"Journal",val:je});
 return L;
}
const msq=[];
function checkMs(silent){
 const first=!S.ms;S.ms=S.ms||{};let changed=first;
 for(const m of msList())if(m.val>=m.goal&&!S.ms[m.id]){S.ms[m.id]=tk();changed=true;if(!silent&&!first)msq.push(m)}
 if(changed)save();
 if(msq.length&&$("ov").hidden)showMs();
}
function showMs(){
 const m=msq[0];if(!m){$("ov").hidden=true;return}
 $("ovb").innerHTML=badge(m);$("ovt").textContent=m.title;$("ovs").textContent=CHEERS[Math.floor(Math.random()*CHEERS.length)];
 $("ov").hidden=false;const c=$("ovc");c.style.animation="none";void c.offsetWidth;c.style.animation="";
 setTimeout(()=>burst($("ovb"),70,320,true),300);buzz([30,50,30,50,120]);chime();$("ovx").focus();
}

/* ---------- theme and header ---------- */
function applyTheme(){
 const r=document.documentElement;let a,a2;
 if(S.custom){a=S.custom;a2="color-mix(in oklab,"+S.custom+" 55%,#fff)"}else{[,a,a2]=PAL[S.pal]||PAL[0]}
 r.style.setProperty("--a",a);r.style.setProperty("--a2",a2);
 r.classList.toggle("m-light",S.mode=="light");r.classList.toggle("m-dark",S.mode=="dark");
}
function renderHeader(){
 const h=new Date().getHours(),now=new Date();
 $("greet").textContent=h<5?"Peaceful night":h<12?"Good morning":h<17?"Good afternoon":"Good evening";
 $("gdate").textContent=now.toLocaleDateString(undefined,{weekday:"long",day:"numeric",month:"long"});
 try{$("hdate").textContent=new Intl.DateTimeFormat("en-u-ca-islamic-umalqura",{day:"numeric",month:"long",year:"numeric"}).format(now)}catch(e){$("hdate").textContent=""}
}

/* ---------- today ---------- */
let lastNext=null;
function renderPrayer(){
 const el=$("ptbody"),st=prayState();
 if(!st){lastNext=null;el.innerHTML=`<div class="ch"><h2>Prayer times</h2></div><p class="sub" style="margin:0 0 14px;font-size:15px">Set your city to see today's prayer times and a countdown to the next one.</p><button class="btn" data-go="settings" data-focus="csearch">Set your city</button>`;return}
 const {T,cur,next,now}=st;lastNext=next.t.getTime();
 const cells=[["Fajr",T[0]],["Sunrise",T[1]],[pname(1),T[2]],["Asr",T[3]],["Maghrib",T[4]],["Isha",T[5]]];
 el.innerHTML=`<div class="ch"><h2>${pname(next.i)} in</h2><button class="ghost" data-go="settings" data-focus="csearch" aria-label="Change city">${esc(S.pt.name)}</button></div>
 <div class="cd"><b id="cdt">0:00</b><span class="sub">at ${fmt(next.t)}</span></div>
 <div class="pbar"><i id="pbf"></i></div><div class="pbl"><span>${pname(cur.i)} ${fmt(cur.t)}</span><span>${pname(next.i)} ${fmt(next.t)}</span></div>
 <div class="ptimes">${cells.map(([n,t])=>`<div class="${t.getTime()==next.t.getTime()?"nx":t<=now?"past":""}">${n}<strong>${fmt(t)}</strong></div>`).join("")}</div>`;
 ptTick(true);
}
function ptTick(quiet){
 const st=prayState();if(!st)return;
 if(st.next.t.getTime()!=lastNext){const was=lastNext;renderPrayer();renderToday();if(was&&!quiet&&!document.hidden){toast("It's time for "+pname(st.cur.i));chime();buzz([60,80,60])}return}
 const left=Math.max(0,Math.ceil((st.next.t-st.now)/1000)),h=Math.floor(left/3600),m=Math.floor(left%3600/60),s=left%60;
 const cd=$("cdt");if(cd)cd.textContent=(h?h+":"+String(m).padStart(2,"0"):m)+":"+String(s).padStart(2,"0");
 const pb=$("pbf");if(pb)pb.style.width=Math.min(100,(st.now-st.cur.t)/(st.next.t-st.cur.t)*100).toFixed(2)+"%";
}

function renderToday(){
 const k=tk(),d=day(k),sc=sCount(k),hs=hList(k),hc=hCount(k);
 setRing($("ringfg"),64,frac(k));countTo($("pct"),Math.round(frac(k)*100),"%");
 const ss=streak(allSalah);
 $("stats").innerHTML=[["Prayers",sc+" of 5"],["Habits",hc+" of "+hs.length],...((d.t||[]).length?[["Tasks",d.t.filter(x=>x.d).length+" of "+d.t.length]]:[]),["Salah streak",ss+(ss==1?" day":" days")],["Dhikr",d.d||0]].map(([a,b])=>`<div class="stat"><span>${a}</span><strong>${b}</strong></div>`).join("");
 $("scount").textContent=sc==5?"All prayed, alhamdulillah":sc+" of 5 prayed";
 const T=S.pt?times(0):null;
 $("salah").innerHTML=PRAY.map(([n,ar],i)=>`<button class="row${d.s[i]?" on":""}" data-s="${i}" aria-pressed="${!!d.s[i]}"><span class="tick">${CHK}</span><span class="nm"><span>${pname(i)}</span></span>${d.s[i]==2?'<span class="tag">Late</span>':""}${T?`<span class="pt-t">${fmt(T[P5[i]])}</span>`:""}<span class="arn" lang="ar">${ar}</span></button>`).join("");
 const hb=$("habits");
 if(!S.habits.length)hb.innerHTML=`<div class="empty">No habits yet. Add one below.</div>`;
 else if(editing)hb.innerHTML=S.habits.map(h=>`<div class="ed" data-hid="${esc(h.id)}"><input data-r="${esc(h.id)}" value="${esc(h.name)}" maxlength="40" aria-label="Habit name"><button class="x" data-del="${esc(h.id)}" aria-label="Delete ${esc(h.name)}">✕</button><div class="days">${dayChips(h.days||[0,1,2,3,4,5,6],"day")}</div></div>`).join("");
 else if(!hs.length)hb.innerHTML=`<div class="empty">Rest day: no habits are scheduled today.</div>`;
 else hb.innerHTML=hs.map(h=>{const on=d.h.includes(h.id),st=hStreak(h),dl=daysLabel(h.days);
  const dots=[6,5,4,3,2,1,0].map(n=>{const kk=key(back(n));return `<i class="${!sched(h,kk)?"o":day(kk).h.includes(h.id)?"f":""}"></i>`}).join("");
  return `<button class="row${on?" on":""}" data-h="${esc(h.id)}" aria-pressed="${on}"><span class="tick">${CHK}</span><span class="nm"><span>${esc(h.name)}</span>${dl?`<small>${dl}</small>`:""}</span><span class="meta">${st} day streak<span class="dots">${dots}</span></span></button>`}).join("");
 const rest=S.habits.filter(h=>!sched(h,k));
 $("hrest").hidden=editing||!rest.length;$("hrest").textContent="Rest day today: "+rest.map(h=>h.name).join(", ");
 $("hedit").textContent=editing?"Done":"Edit";$("hadd").hidden=editing;$("snote").hidden=!S.sample;
 $("hdays").innerHTML=dayChips(addDays,"ad");
 renderTasks();renderMood();renderVerse(false);
}
/* Daily tasks: one-off to-dos for a single day, kept in that day's log as t:[{id,n,d}] */
function carryFrom(){const k=tk(),have=new Set((day(k).t||[]).map(x=>x.from).filter(Boolean));
 for(let n=1;n<=7;n++){const kk=key(back(n)),left=(day(kk).t||[]).filter(x=>!x.d&&!x.m&&!have.has(kk+"/"+x.id));if(left.length)return{kk,n,left}}return null}
function renderTasks(){
 const k=tk(),ts=day(k).t||[],done=ts.filter(x=>x.d).length;
 $("tcount").textContent=!ts.length?"":done==ts.length?"All done":done+" of "+ts.length+" done";
 $("tasks").innerHTML=ts.length?ts.map(x=>`<div class="trow"><button class="row${x.d?" on":""}" data-t="${esc(x.id)}" aria-pressed="${!!x.d}"><span class="tick">${CHK}</span><span class="nm"><span>${esc(x.n)}</span></span></button><button class="x" data-tdel="${esc(x.id)}" aria-label="Delete ${esc(x.n)}">✕</button></div>`).join(""):`<div class="empty">Nothing planned yet. Add what you'll do today.</div>`;
 const c=carryFrom(),cb=$("tcarry");cb.hidden=!c;
 if(c)cb.textContent="Bring over "+c.left.length+" unfinished from "+(c.n==1?"yesterday":DAYS[(back(c.n).getDay()+6)%7]);
}
function renderMood(){
 const k=tk(),d=day(k);
 $("moods").innerHTML=MOODS.map((m,i)=>`<button data-mo="${i+1}" aria-pressed="${d.mo==i+1}">${face(i+1)}${m}</button>`).join("");
 $("jprompt").textContent=PROMPTS[dayNum()%PROMPTS.length];
 if(document.activeElement!=$("jtext"))$("jtext").value=d.j||"";
}
function renderVerse(anim){
 const v=V[(dayNum()+(S.vo[tk()]||0))%V.length];
 if($("ven").textContent==v[4])return;
 $("var").textContent=v[3];$("ven").textContent=v[4];$("vref").textContent="Surah "+v[2]+" · "+v[0]+":"+v[1];
 if(anim){const e=$("verse");e.classList.remove("fade");void e.offsetWidth;e.classList.add("fade")}
}

/* ---------- dhikr ---------- */
function tbCur(){const t=S.tb;return t.m=="after"?{p:PH[t.i],target:AFTER[t.i]}:{p:PH[t.m],target:t.t}}
function renderTasbih(){
 const t=S.tb,c=tbCur();
 $("tmodes").innerHTML=[["after","After salah"],...PH.map((p,i)=>[i,p[1]])].map(([m,l])=>`<button data-m="${m}" aria-pressed="${t.m==m}">${l}</button>`).join("");
 $("tar").textContent=c.p[0];$("ttr").textContent=c.p[1];$("tmean").textContent=c.p[2];
 $("tn").textContent=t.n;$("tof").textContent="of "+c.target;setRing($("tring"),94,t.n/c.target);
 $("tphase").innerHTML=t.m=="after"?AFTER.map((_,i)=>`<i class="${i<t.i||(i==t.i&&t.n>=AFTER[i])?"f":""}"></i>`).join(""):"";
 $("ttarget").hidden=t.m=="after";for(const b of $("ttarget").children)b.setAttribute("aria-pressed",+b.dataset.t==t.t);
 $("ttoday").textContent=(day(tk()).d||0)+" today";
}
function tap(){
 const t=S.tb,c=tbCur();t.n++;edit(tk()).d++;
 const core=$("bead").querySelector(".core");
 if(!RM){const rp=document.createElement("span");rp.className="rip";$("bead").append(rp);setTimeout(()=>rp.remove(),650);const b=$("tn");b.classList.remove("bump");void b.offsetWidth;b.classList.add("bump")}
 if(t.n>=c.target){
  if(t.m=="after"&&t.i<2){buzz([25,40,25]);burst(core,14,140);renderTasbih();t.i++;t.n=0;setTimeout(renderTasbih,350)}
  else{buzz([40,60,40,60,80]);burst(core,40,220,true);toast(t.m=="after"?"Tasbih complete, may Allah accept it":c.target+" × "+c.p[1]+" complete");renderTasbih();t.n=0;if(t.m=="after")t.i=0;setTimeout(renderTasbih,600);save();setTimeout(()=>checkMs(),900)}
 }else{buzz(8);renderTasbih()}
 save();
}
function renderDuas(){
 $("dcats").innerHTML=CATS.map(c=>`<button data-c="${c}" aria-pressed="${c==cat}">${c}</button>`).join("");
 const list=DUAS.map((d,i)=>[d,i]).filter(([d,i])=>cat=="All"||(cat=="Saved"?S.fav.includes(i):d[0]==cat));
 $("dcount").textContent=list.length+(list.length==1?" dua":" duas");
 $("duas").innerHTML=list.length?list.map(([d,i],j)=>`<div class="dua" style="--j:${j}"><div class="dh"><div><strong>${esc(d[1])}</strong><span class="sub">${esc(d[0])} · ${esc(d[4])}</span></div><div style="display:flex;gap:6px"><button class="star" data-cp="${i}" aria-label="Copy dua"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg></button><button class="star" data-fav="${i}" aria-pressed="${S.fav.includes(i)}" aria-label="Save dua">${STAR}</button></div></div><p class="ar" lang="ar">${esc(d[2])}</p><p class="en">${esc(d[3])}</p></div>`).join(""):`<div class="empty">Tap the star on any dua to save it here.</div>`;
}

/* ---------- review ---------- */
const monday=n=>key(back(wkOff()+n*7));
function renderReview(){
 const off=wkOff(),days=off+1,wk=monday(0);
 const sum=(from,to,fn)=>{let t=0;for(let n=from;n<=to;n++)t+=fn(key(back(n)));return t};
 const pw=sum(0,off,sCount),pl=sum(off+1,off+7,sCount),hw=sum(0,off,hCount),hpos=sum(0,off,k=>hList(k).length);
 const dw=sum(0,off,k=>day(k).d||0);
 $("rwk").textContent="From "+back(off).toLocaleDateString(undefined,{day:"numeric",month:"short"});
 const diff=pw-sum(off+1,off+1+off,sCount);
 $("rbig").innerHTML=[[pw+"/"+days*5,"prayers",diff?`<span class="d ${diff>0?"up":"dn"}">${diff>0?"↑":"↓"}${Math.abs(diff)}</span>`:""],[(hpos?Math.round(hw/hpos*100):0)+"%","habits done",""],[dw,"dhikr",""]].map(([a,b,c])=>`<div><strong>${a}${c}</strong><span class="sub">${b}</span></div>`).join("");
 let best=0,bk=tk();for(let n=0;n<=off;n++){const f=frac(key(back(n)));if(f>best){best=f;bk=key(back(n))}}
 const bd=new Date(bk+"T12:00").toLocaleDateString(undefined,{weekday:"long"});
 const weak=S.habits.map(h=>{let sc=0,dn=0;for(let n=0;n<=off;n++){const k=key(back(n));if(sched(h,k)){sc++;if(day(k).h.includes(h.id))dn++}}return [h,dn,sc]}).filter(x=>x[2]).sort((a,b)=>a[1]/a[2]-b[1]/b[2])[0];
 const mp=PRAY.map((p,i)=>[p[0],sum(0,off,k=>day(k).s[i]?1:0)]).sort((a,b)=>a[1]-b[1])[0];
 const late=sum(0,off,k=>day(k).s.filter(v=>v==2).length);
 const moods=[];for(let n=0;n<=off;n++){const m=day(key(back(n))).mo;if(m)moods.push(m)}
 const avg=moods.length?moods.reduce((a,b)=>a+b,0)/moods.length:0;
 $("rins").innerHTML=[["Best day",bd+" · "+Math.round(best*100)+"%"],weak?["Needs attention",weak[0].name+" · "+weak[1]+"/"+weak[2]]:null,mp[1]<days?["Most missed prayer",mp[0]+" · "+mp[1]+"/"+days]:["Prayers","None missed this week"],pw?["Prayed on time",(pw-late)+" of "+pw]:null,avg?["Average mood",MOODS[Math.round(avg)-1]]:null,["Last week",pl+"/35 prayers"]].filter(Boolean).map(([a,b])=>`<div><span>${a}</span><strong>${esc(b)}</strong></div>`).join("");
 const lg=(S.rev[monday(1)]||{}).goal;
 $("lastgoal").innerHTML=lg?`<div class="goal"><small>Your goal for this week</small><strong>${esc(lg)}</strong></div>`:"";
 const r=S.rev[wk]||{};for(const f of ["good","imp","goal"]){const el=$("rv-"+f);if(document.activeElement!=el)el.value=r[f]||""}
 // heat map
 const total=28+off+1;let h=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(x=>`<em>${x}</em>`).join(""),j=0;
 for(let n=total-1;n>=-(6-off);n--){j++;if(n<0){h+=`<i style="opacity:.25;--j:${j}"></i>`;continue}
  const k=key(back(n)),f=frac(k);
  h+=`<i class="${n==0?"t":""}" style="--j:${j};background:${f?`color-mix(in oklab,var(--a) ${Math.round(25+f*75)}%,var(--line))`:"var(--line)"}" title="${back(n).toLocaleDateString(undefined,{day:"numeric",month:"short"})}: ${Math.round(f*100)}%"></i>`}
 $("heat").innerHTML=h;
 const N14=[13,12,11,10,9,8,7,6,5,4,3,2,1,0];
 const bar=(ds,name)=>{const sc=ds.filter(x=>x!=null).length,c=ds.filter(Boolean).length;
  return `<div class="hb"><strong>${esc(name)}</strong><span class="meta">${sc?Math.round(c/sc*100):0}%</span><div class="dots">${ds.map(x=>`<i class="${x==null?"o":x?"f":""}"></i>`).join("")}</div></div>`};
 $("sbars").innerHTML=PRAY.map(([n],i)=>bar(N14.map(n=>!!day(key(back(n))).s[i]),n)).join("");
 $("hbars").innerHTML=S.habits.length?S.habits.map(hb=>bar(N14.map(n=>{const k=key(back(n));return sched(hb,k)?day(k).h.includes(hb.id):null}),hb.name)).join(""):`<div class="empty">No habits yet.</div>`;
 // mood chart
 const mv=N14.map(n=>day(key(back(n))).mo||0),got=mv.filter(Boolean);
 $("mchart").innerHTML=mv.map((m,i)=>`<i class="${m?"":"no"}" style="--j:${i};height:${m*20}%" title="${back(N14[i]).toLocaleDateString(undefined,{weekday:"short",day:"numeric"})}: ${m?MOODS[m-1]:"no check-in"}"></i>`).join("");
 $("mlab").innerHTML=N14.map(n=>`<span>${DAYS[(back(n).getDay()+6)%7][0]}</span>`).join("");
 $("mavg").textContent=got.length?"Mostly "+MOODS[Math.round(got.reduce((a,b)=>a+b,0)/got.length)-1].toLowerCase():"No check-ins yet";
 // journal
 const entries=Object.keys(S.log).filter(k=>S.log[k].j&&S.log[k].j.trim()).sort().reverse();
 $("jcount").textContent=entries.length+(entries.length==1?" entry":" entries");
 const je=k=>{const d=S.log[k];return `<div class="je"><div class="sub">${d.mo?face(d.mo):""}${new Date(k+"T12:00").toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short"})}</div><p>${esc(d.j)}</p></div>`};
 $("jlist").innerHTML=entries.length?entries.slice(0,4).map(je).join("")+(entries.length>4?`<details><summary>Show ${entries.length-4} more</summary><div class="jl">${entries.slice(4).map(je).join("")}</div></details>`:""):`<div class="empty">Write a line under "How are you today?" and it will show here.</div>`;
 renderMs();
}
function renderMs(){
 const L=msList(),got=L.filter(m=>S.ms&&S.ms[m.id]).sort((a,b)=>(S.ms[b.id]>S.ms[a.id]?1:-1));
 $("mscount").textContent=got.length+" earned";
 $("msgot").innerHTML=got.length?got.map((m,j)=>`<figure style="--j:${j}" title="${esc(m.title)}">${badge(m)}${esc(m.short)}</figure>`).join(""):`<div class="empty" style="grid-column:1/-1">Keep a streak going for 3 days to earn your first badge.</div>`;
 const seen=new Set(),nx=L.filter(m=>!(S.ms&&S.ms[m.id])).sort((a,b)=>b.val/b.goal-a.val/a.goal).filter(m=>{const g=m.id.replace(/\d+$/,"");if(seen.has(g))return false;seen.add(g);return true}).slice(0,3);
 $("msnext").innerHTML=nx.map(m=>`<div class="nu">${badge(m,true)}<div>${esc(m.title)}<div class="meter"><i style="width:${Math.min(100,m.val/m.goal*100)}%"></i></div></div><span>${Math.floor(m.val).toLocaleString()} / ${m.goal.toLocaleString()}</span></div>`).join("");
}

/* ---------- settings ---------- */
function renderSettings(){
 $("sw").innerHTML=PAL.map(([n,a,a2],i)=>`<button data-p="${i}" aria-pressed="${!S.custom&&S.pal==i}"><span class="orb" style="background:radial-gradient(circle at 32% 28%,${a2},${a} 70%)"></span>${n}</button>`).join("");
 $("cpick").value=S.custom||PAL[S.pal][1];
 for(const b of $("mode").children)b.setAttribute("aria-pressed",b.dataset.m==S.mode);
 const p=S.pt;
 $("smpl").hidden=!S.sample;
 $("ptcur").textContent=p?p.name+(p.auto?" (from your time zone)":""):"Not set";
 $("pmethod").innerHTML=Object.entries(METHODS).map(([k,m])=>`<option value="${k}"${p&&p.method==k?" selected":""}>${m[0]}</option>`).join("");
 $("pmethod").disabled=!p;
 for(const b of $("pasr").children)b.setAttribute("aria-pressed",!!p&&+b.dataset.a==p.asr);
}
function setPt(pt){S.pt=pt;lastNext=null;save();renderPrayer();renderToday();renderSettings();renderSetup()}

/* ---------- first-run setup ---------- */
const STARTERS=[["Read 1 page of Quran"],["Morning adhkar"],["Gym",[0,2,4]],["Walk 30 minutes"],["Drink 8 glasses of water"],["No phone after Isha"],["Sleep before 11"],["Read a book"]];
const picked=new Set();
function renderSetup(){
 const on=!!S.fresh,was=!$("setup").hidden;
 $("setup").hidden=!on;
 for(const el of [document.querySelector(".wrap"),document.querySelector("nav")])el.inert=on;
 if(!on)return;
 $("sucur").textContent=S.pt?S.pt.name+(S.pt.auto?" (from your time zone)":""):"Not set";
 for(const b of $("suhab").children)b.setAttribute("aria-pressed",picked.has(+b.dataset.st));
 if(!was)$("suh").focus();
}
$("suhab").innerHTML=STARTERS.map(([n,days],i)=>`<button type="button" data-st="${i}">${n}${days?` <small>${daysLabel(days)}</small>`:""}</button>`).join("");
$("suhab").addEventListener("click",e=>{const b=e.target.closest("[data-st]");if(!b)return;const i=+b.dataset.st;picked.has(i)?picked.delete(i):picked.add(i);renderSetup()});
$("sugo").addEventListener("click",()=>{
 S.habits=[...picked].sort((a,b)=>a-b).map(i=>({id:"h"+(i+1),name:STARTERS[i][0],days:STARTERS[i][1]||[0,1,2,3,4,5,6]}));
 picked.clear();delete S.fresh;go("today");commit();toast("You're all set. Bismillah.");$("greet").focus();
});
$("surest").addEventListener("click",()=>$("bfile").click());

function render(){applyTheme();renderHeader();renderPrayer();renderToday();renderTasbih();renderDuas();renderReview();renderSettings();renderSetup()}
function toast(msg,fn){clearTimeout(tt);$("tmsg").textContent=msg;undo=fn||null;$("tundo").hidden=!fn;$("toast").classList.add("show");tt=setTimeout(()=>$("toast").classList.remove("show"),4000)}
const commit=()=>{save();render();checkMs()};

/* ---------- events: today ---------- */
$("salah").addEventListener("click",e=>{const b=e.target.closest("[data-s]");if(!b)return;wake();const d=edit(tk()),i=+b.dataset.s,was=d.s[i];
 d.s[i]=was?0:(S.pt&&Date.now()>prayEnds(i)?2:1);commit();
 const nb=$("salah").querySelector(`[data-s="${i}"]`);
 if(!was){nb.classList.add("pop");burst(nb.querySelector(".tick"));buzz(12);if(d.s.every(Boolean)){setTimeout(()=>burst($("salahcard"),60,260,true),250);toast("All five prayers done, alhamdulillah")}else if(d.s[i]==2)toast("Marked as prayed late. May Allah accept it.")}});
$("habits").addEventListener("click",e=>{
 const dy=e.target.closest("[data-day]");
 if(dy){const h=S.habits.find(h=>h.id==dy.closest("[data-hid]").dataset.hid);if(!h)return;const i=+dy.dataset.day,cur=h.days||[0,1,2,3,4,5,6];
  if(cur.includes(i)&&cur.length==1){toast("Pick at least one day");return}
  h.days=cur.includes(i)?cur.filter(x=>x!=i):[...cur,i].sort();save();dy.setAttribute("aria-pressed",h.days.includes(i));renderReview();return}
 const b=e.target.closest("[data-h]");
 if(b){wake();const d=edit(tk()),id=b.dataset.h,was=d.h.includes(id);d.h=was?d.h.filter(x=>x!=id):[...d.h,id];commit();
  if(!was){const nb=$("habits").querySelector(`[data-h="${CSS.escape(id)}"]`);nb.classList.add("pop");burst(nb.querySelector(".tick"));buzz(12);if(hCount(tk())==hList(tk()).length)setTimeout(()=>burst(nb,40,200,true),200)}return}
 const x=e.target.closest("[data-del]");
 if(x){const i=S.habits.findIndex(h=>h.id==x.dataset.del);if(i<0)return;const [gone]=S.habits.splice(i,1);commit();toast("Removed "+gone.name,()=>{S.habits.splice(i,0,gone);commit()})}
});
$("habits").addEventListener("change",e=>{const id=e.target.dataset.r;if(!id)return;const h=S.habits.find(h=>h.id==id);const v=e.target.value.trim();if(h&&v){h.name=v;save();renderReview()}});
$("tadd").addEventListener("submit",e=>{e.preventDefault();const v=$("tname").value.trim();if(!v)return;const d=edit(tk()),id="t"+Date.now().toString(36);
 d.t=[...(d.t||[]),{id,n:v,d:0}];$("tname").value="";commit();$("tasks").querySelector(`[data-t="${id}"]`)?.classList.add("new")});
$("tasks").addEventListener("click",e=>{
 const b=e.target.closest("[data-t]");
 if(b){wake();const d=edit(tk()),x=(d.t||[]).find(x=>x.id==b.dataset.t);if(!x)return;x.d=x.d?0:1;commit();
  if(x.d){const nb=$("tasks").querySelector(`[data-t="${CSS.escape(x.id)}"]`);nb.classList.add("pop");burst(nb.querySelector(".tick"));buzz(12);if(d.t.every(y=>y.d))setTimeout(()=>burst(nb,40,200,true),200)}return}
 const del=e.target.closest("[data-tdel]");
 if(del){const d=edit(tk()),i=(d.t||[]).findIndex(x=>x.id==del.dataset.tdel);if(i<0)return;const [gone]=d.t.splice(i,1);commit();toast("Removed "+gone.n,()=>{edit(tk()).t.splice(i,0,gone);commit()})}
});
$("tcarry").addEventListener("click",()=>{const c=carryFrom();if(!c)return;const d=edit(tk()),old=edit(c.kk);
 d.t=[...(d.t||[]),...c.left.map((x,i)=>({id:"t"+Date.now().toString(36)+i,n:x.n,d:0,from:c.kk+"/"+x.id}))];
 old.t=old.t.map(x=>c.left.includes(x)?{...x,m:1}:x);commit();toast("Brought over "+c.left.length+(c.left.length==1?" task":" tasks"))});
$("hedit").addEventListener("click",()=>{editing=!editing;if(!editing)commit();else renderToday()});
$("hdays").addEventListener("click",e=>{const b=e.target.closest("[data-ad]");if(!b)return;const i=+b.dataset.ad;
 if(addDays.includes(i)&&addDays.length==1){toast("Pick at least one day");return}
 addDays=addDays.includes(i)?addDays.filter(x=>x!=i):[...addDays,i].sort();b.setAttribute("aria-pressed",addDays.includes(i))});
$("hadd").addEventListener("submit",e=>{e.preventDefault();const v=$("hname").value.trim();if(!v)return;const id="h"+Date.now().toString(36);
 S.habits.push({id,name:v,days:addDays.slice()});const lbl=daysLabel(addDays);addDays=[0,1,2,3,4,5,6];$("hname").value="";commit();
 $("habits").querySelector(`[data-h="${id}"]`)?.classList.add("new");toast("Added "+v+(lbl?" · "+lbl:""))});
$("moods").addEventListener("click",e=>{const b=e.target.closest("[data-mo]");if(!b)return;const d=edit(tk()),v=+b.dataset.mo;d.mo=d.mo==v?0:v;save();renderMood();
 const nb=$("moods").querySelector(`[data-mo="${v}"]`);if(d.mo){burst(nb,12,50);buzz(10)}renderReview()});
let js;
$("jtext").addEventListener("input",e=>{edit(tk()).j=e.target.value;save();$("jsaved").classList.add("on");clearTimeout(js);js=setTimeout(()=>{$("jsaved").classList.remove("on");renderReview();checkMs()},1500)});
$("vnext").addEventListener("click",()=>{const k=tk();S.vo={[k]:(S.vo[k]||0)+1};save();renderVerse(true)});
$("vcopy").addEventListener("click",()=>copy($("var").textContent+"\n\n"+$("ven").textContent+"\n— "+$("vref").textContent,"Verse copied"));
function copy(t,ok){try{navigator.clipboard.writeText(t).then(()=>toast(ok),()=>toast("Copy isn't allowed here"))}catch(e){toast("Copy isn't allowed here")}}
document.addEventListener("click",e=>{const g=e.target.closest("[data-go]");if(!g)return;go(g.dataset.go);const f=g.dataset.focus;if(f)setTimeout(()=>$(f)?.focus(),350)});

/* ---------- events: dhikr ---------- */
$("bead").addEventListener("click",tap);
$("tmodes").addEventListener("click",e=>{const b=e.target.closest("[data-m]");if(!b)return;const m=b.dataset.m;S.tb.m=m=="after"?m:+m;S.tb.i=0;S.tb.n=0;save();renderTasbih()});
$("ttarget").addEventListener("click",e=>{const b=e.target.closest("[data-t]");if(!b)return;S.tb.t=+b.dataset.t;S.tb.n=Math.min(S.tb.n,S.tb.t-1);save();renderTasbih()});
$("treset").addEventListener("click",()=>{S.tb.n=0;S.tb.i=0;save();renderTasbih()});
document.addEventListener("keydown",e=>{if(e.code=="Space"&&!$("v-dhikr").hidden&&$("ov").hidden&&!/INPUT|TEXTAREA|BUTTON|SELECT/.test(document.activeElement.tagName)){e.preventDefault();tap()}});
$("dcats").addEventListener("click",e=>{const b=e.target.closest("[data-c]");if(!b)return;cat=b.dataset.c;renderDuas()});
$("duas").addEventListener("click",e=>{
 const f=e.target.closest("[data-fav]");if(f){const i=+f.dataset.fav,on=S.fav.includes(i);S.fav=on?S.fav.filter(x=>x!=i):[...S.fav,i];save();
  if(cat=="Saved")renderDuas();else{f.setAttribute("aria-pressed",!on);if(!on)burst(f,10,34)}toast(on?"Removed from saved":"Saved");return}
 const c=e.target.closest("[data-cp]");if(c){const d=DUAS[+c.dataset.cp];copy(d[2]+"\n\n"+d[3]+"\n— "+d[4],"Dua copied")}});

/* ---------- events: review ---------- */
let st2;
for(const f of ["good","imp","goal"])$("rv-"+f).addEventListener("input",e=>{const wk=monday(0);S.rev[wk]=S.rev[wk]||{};S.rev[wk][f]=e.target.value;save();$("rsaved").classList.add("on");clearTimeout(st2);st2=setTimeout(()=>$("rsaved").classList.remove("on"),1200)});

/* ---------- events: settings ---------- */
function cityPicker(input,results,geo){
 const inp=$(input),res=$(results),btn=$(geo);
 inp.addEventListener("input",()=>{const q=inp.value.trim().toLowerCase();
  const hits=q?CITIES.map((c,i)=>[c,i]).filter(([c])=>(c[0]+" "+c[1]).toLowerCase().includes(q)).sort((a,b)=>(b[0][0].toLowerCase().startsWith(q))-(a[0][0].toLowerCase().startsWith(q))).slice(0,8):[];
  res.innerHTML=q&&!hits.length?`<div class="empty">No match. Try a nearby big city, or use your location.</div>`:hits.map(([c,i])=>`<button type="button" data-ci="${i}">${esc(c[0])}<span>${esc(c[1])}</span></button>`).join("")});
 res.addEventListener("click",e=>{const b=e.target.closest("[data-ci]");if(!b)return;const c=CITIES[+b.dataset.ci];setPt(cityPt(c));inp.value="";res.innerHTML="";inp.focus();if(!S.fresh)toast("Prayer times set for "+c[0])});
 btn.addEventListener("click",()=>{
  const done=()=>btn.textContent="Use my location",fail=()=>{done();toast("Location isn't available here. Search for your city instead.")};
  try{if(!navigator.geolocation)return fail();btn.textContent="Locating…";
   navigator.geolocation.getCurrentPosition(p=>{done();const lat=Math.round(p.coords.latitude*100)/100,lng=Math.round(p.coords.longitude*100)/100;
    setPt({name:"My location",lat,lng,tz:devTz,method:defMethod(devTz),asr:defAsr(devTz),auto:false});if(!S.fresh)toast("Prayer times set for your location")},fail,{timeout:10000,maximumAge:36e5})}catch(e){fail()}});
}
cityPicker("csearch","cres","geo");
cityPicker("sucity","sures","sugeo");
$("pmethod").addEventListener("change",e=>{if(!S.pt)return;S.pt.method=e.target.value;setPt(S.pt)});
$("pasr").addEventListener("click",e=>{const b=e.target.closest("[data-a]");if(!b||!S.pt)return;S.pt.asr=+b.dataset.a;setPt(S.pt)});
$("sw").addEventListener("click",e=>{const b=e.target.closest("[data-p]");if(!b)return;S.pal=+b.dataset.p;S.custom=null;commit();burst($("sw").querySelector(`[data-p="${b.dataset.p}"] .orb`),14,50)});
$("cpick").addEventListener("input",e=>{S.custom=e.target.value;save();applyTheme();renderSettings()});
$("mode").addEventListener("click",e=>{const b=e.target.closest("[data-m]");if(!b)return;S.mode=b.dataset.m;commit()});
$("clrs").addEventListener("click",()=>{if(!S.sample){toast("No sample history left");return}const old=JSON.stringify(S.log),oms=JSON.stringify(S.ms);for(const k in S.log)if(S.log[k].x)delete S.log[k];S.sample=false;S.ms=null;checkMs(true);save();render();toast("Sample history cleared",()=>{S.log=JSON.parse(old);S.ms=JSON.parse(oms);S.sample=true;save();render()})});
let armed=false;
$("reset").addEventListener("click",()=>{if(!armed){armed=true;$("reset").textContent="Tap again to confirm";setTimeout(()=>{armed=false;$("reset").textContent="Reset all"},3000);return}
 armed=false;$("reset").textContent="Reset all";const old=JSON.stringify(S);S=Object.assign({},S,{habits:[],log:{},sample:false,vo:{},fav:[],rev:{},ms:{},tb:{m:"after",i:0,n:0,t:33}});save();render();toast("Everything reset",()=>{S=JSON.parse(old);save();render()})});
$("bexp").addEventListener("click",()=>{
 const url=URL.createObjectURL(new Blob([BB_BACKUP.pack(S)],{type:"application/json"})),a=document.createElement("a");
 a.href=url;a.download="bebetter-backup-"+tk()+".json";document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),10000);
});
$("bimp").addEventListener("click",()=>$("bfile").click());
$("bfile").addEventListener("change",async e=>{
 const file=e.target.files[0];e.target.value="";if(!file)return;
 let data;
 try{data=BB_BACKUP.unpack(await file.text(),{methods:Object.keys(METHODS),phrases:PH.length,duas:DUAS.length,palettes:PAL.length})}
 catch(err){toast(err.name=="BackupError"?err.message:"Couldn't read that file");return}
 const old=JSON.stringify(S),swap=j=>{norm(j);lastNext=null;checkMs(true);save();render()};
 swap(data);toast("Backup restored",()=>swap(JSON.parse(old)));
});
$("tundo").addEventListener("click",()=>{if(undo)undo();undo=null;$("toast").classList.remove("show")});
$("ovx").addEventListener("click",()=>{msq.shift();if(msq.length)showMs();else $("ov").hidden=true});
$("ov").addEventListener("click",e=>{if(e.target==$("ov"))$("ovx").click()});
document.addEventListener("keydown",e=>{if(e.key!="Escape")return;if(!$("ov").hidden)$("ovx").click()});

/* ---------- navigation ---------- */
const navb=[...document.querySelectorAll("nav button")];
function movePill(b){const p=$("pill");p.style.width=b.offsetWidth+"px";p.style.transform=`translateX(${b.offsetLeft}px)`}
function go(v){
 const b=navb.find(x=>x.dataset.v==v);if(!b)return;
 for(const x of navb)x.removeAttribute("aria-current");b.setAttribute("aria-current","page");movePill(b);
 for(const s of document.querySelectorAll(".view")){const on=s.id=="v-"+v;if(on&&s.hidden){s.hidden=false;s.classList.remove("enter");void s.offsetWidth;s.classList.add("enter")}else if(!on)s.hidden=true}
 if(v=="review")renderReview();if(v=="today")renderToday();window.scrollTo({top:0,behavior:RM?"auto":"smooth"});
}
for(const b of navb)b.addEventListener("click",()=>go(b.dataset.v));
const ro=new ResizeObserver(()=>movePill(navb.find(x=>x.hasAttribute("aria-current"))));ro.observe(document.querySelector("nav"));
document.querySelectorAll(".view").forEach(v=>v.querySelectorAll(".card").forEach((c,i)=>c.style.setProperty("--i",i)));

let lastDay=tk();
document.addEventListener("visibilitychange",()=>{if(document.hidden)return;if(tk()!=lastDay){lastDay=tk();render()}ptTick(true)});
render();
checkMs(true);
/* Cloud sync: on claude.ai, keeps data in the signed-in person's private db space.
   One doc for settings ("core") and one per day ("d-YYYY-MM-DD"). Elsewhere, localStorage only. */
var cdb=null,ccol=null,cready=false,ctimer=null,cbusy=false,cagain=false,csent={};
function cloudSave(){if(!cready)return;clearTimeout(ctimer);ctimer=setTimeout(cloudFlush,700)}
async function cloudFlush(){
 if(cbusy){cagain=true;return}cbusy=true;
 try{
  const want={};const core=Object.assign({},S);delete core.log;want.core=JSON.stringify(core);
  for(const d in S.log)want["d-"+d]=JSON.stringify(S.log[d]);
  for(const id in want)if(csent[id]!==want[id]){await ccol.doc(id).set({v:want[id],t:Date.now()});csent[id]=want[id]}
  for(const id in csent)if(!(id in want)){await ccol.doc(id).delete();delete csent[id]}
  syncNote("ok");
 }catch(e){syncNote("err")}
 cbusy=false;if(cagain){cagain=false;cloudFlush()}}
function syncNote(st){const el=$("syncst");if(!el)return;
 el.textContent=st=="ok"?"Saved to your Claude account, so it stays between visits and shows on any device you sign in on.":st=="wait"?"Connecting to your Claude account…":st=="err"?"Couldn't reach your Claude account just now. Changes are kept on this device and will sync on your next change.":"Everything is saved on this device, in this browser."}
async function cloudInit(){
 if(!window.claude||!claude.use)return;
 const [db,user]=await Promise.all([claude.use("db"),claude.use("user")]);
 if(!db||!user)return;
 syncNote("wait");
 let id;try{id=await user.id()}catch(e){syncNote("err");return}
 if(!id){syncNote();return}
 cdb=db;ccol=db.collection("data/users/"+id);
 let done=false,unsub=null;
 const lt=setTimeout(()=>{if(!done)syncNote("err")},10000);
 const take=snap=>{
  if(done||snap.metadata&&snap.metadata.fromCache)return;
  done=true;clearTimeout(lt);if(typeof unsub=="function")unsub();
  const docs={};snap.docs.forEach(d=>{const x=d.data();if(x&&typeof x.v=="string"){docs[d.id]=x.v;csent[d.id]=x.v}});
  if(docs.core){
   try{const j=JSON.parse(docs.core);j.log={};for(const k in docs)if(k.startsWith("d-"))j.log[k.slice(2)]=JSON.parse(docs[k]);
    norm(j);
    try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}render()}catch(e){}
   cready=true;syncNote("ok");
  }else{cready=true;syncNote("ok")}
 };
 try{unsub=ccol.onSnapshot(take,()=>{clearTimeout(lt);syncNote("err")})}catch(e){clearTimeout(lt);syncNote("err")}
}
cloudInit();
setInterval(()=>ptTick(false),1000);
requestAnimationFrame(()=>movePill(navb[0]));
}
if("serviceWorker" in navigator&&location.protocol.startsWith("http"))addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>{}));
