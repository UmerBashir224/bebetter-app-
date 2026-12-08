{
const V=window.BB_VERSES;
const DUAS=window.BB_DUAS;
const PRAY=[["Fajr","الفجر"],["Dhuhr","الظهر"],["Asr","العصر"],["Maghrib","المغرب"],["Isha","العشاء"]];
const PH=[["سُبْحَانَ ٱللَّهِ","SubhanAllah","Glory be to Allah"],["ٱلْحَمْدُ لِلَّهِ","Alhamdulillah","All praise is for Allah"],["ٱللَّهُ أَكْبَرُ","Allahu Akbar","Allah is the Greatest"],["أَسْتَغْفِرُ ٱللَّهَ","Astaghfirullah","I seek Allah's forgiveness"],["لَا إِلَٰهَ إِلَّا ٱللَّهُ","La ilaha illallah","There is no god but Allah"]];
const AFTER=[33,33,34];
const PAL=[["Emerald","#0e9f6e","#34d399"],["Ocean","#2563eb","#38bdf8"],["Rose","#e11d63","#fb7185"],["Sunset","#ea580c","#fbbf24"],["Lavender","#7c3aed","#c084fc"],["Graphite","#334155","#94a3b8"],["Teal","#0f766e","#2dd4bf"],["Gold","#b7791f","#f6d365"]];
const CATS=["All","Saved",...new Set(DUAS.map(d=>d[0]))];
const K="bebetter.v1";
const RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
const CHK='<svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"><path d="M5 13l4 4L19 7"/></svg>';
const STAR='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 3.5l2.6 5.4 5.9.8-4.3 4.1 1 5.8L12 16.9l-5.2 2.7 1-5.8-4.3-4.1 5.9-.8z"/></svg>';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const key=d=>d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0");
const back=n=>{const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-n);return d};
const tk=()=>key(back(0));
const wkOff=()=>(new Date().getDay()+6)%7;
const mmss=s=>Math.floor(s/60)+":"+String(Math.floor(s%60)).padStart(2,"0");
let S,editing=false,undo=null,tt,cat="All",ac=null;

function seed(){
 const habits=[["h1","Drink 8 glasses of water"],["h2","Read 1 page of Quran"],["h3","Morning walk"],["h4","No phone after Isha"]].map(([id,name])=>({id,name}));
 const log={};let r=7;const rnd=()=>(r=r*16807%2147483647)/2147483647;
 const tasks=["Study","Deep work","Read","Revision"];
 for(let n=1;n<=24;n++){const s=PRAY.map((_,i)=>rnd()<(n<9?.97:.8)-(i==0?.1:0)?1:0);const h=habits.filter((_,i)=>rnd()<[.9,.85,.6,.5][i]+(n<5?.15:0)).map(x=>x.id);
  const f=[];for(let j=0;j<Math.floor(rnd()*3);j++)f.push({m:25,l:tasks[Math.floor(rnd()*4)]});
  log[key(back(n))]={s,h,d:Math.round(rnd()*3)*100,f,x:1}}
 log[key(back(0))]={s:[1,1,0,0,0],h:["h1"],d:33,f:[{m:25,l:"Study"}]};
 return {habits,log,sample:true};
}
function load(){try{const j=JSON.parse(localStorage.getItem(K));if(j&&j.habits&&j.log)return j}catch(e){}return null}
function save(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}}
S=Object.assign({pal:0,custom:null,mode:"auto",vo:{},fav:[],tb:{m:"after",i:0,n:0,t:33},fo:{dur:25,label:"",end:null,left:null,brk:false},rev:{}},load()||seed());

const day=k=>S.log[k]||{s:[0,0,0,0,0],h:[]};
const edit=k=>{const d=S.log[k]||(S.log[k]={s:[0,0,0,0,0],h:[]});d.f=d.f||[];d.d=d.d||0;return d};
const sCount=k=>day(k).s.reduce((a,b)=>a+b,0);
const hCount=k=>{const d=day(k);return S.habits.filter(h=>d.h.includes(h.id)).length};
const frac=k=>{const t=5+S.habits.length;return t?(sCount(k)+hCount(k))/t:0};
const fMin=k=>(day(k).f||[]).reduce((a,b)=>a+b.m,0);
function streak(test){let n=test(key(back(0)))?0:1,c=0;while(test(key(back(n)))){c++;n++}return c}
const allSalah=k=>day(k).s.every(Boolean);
const hDone=id=>k=>day(k).h.includes(id);

/* motion helpers */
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

function renderToday(){
 const k=tk(),d=day(k),sc=sCount(k),hc=hCount(k);
 setRing($("ringfg"),64,frac(k));countTo($("pct"),Math.round(frac(k)*100),"%");
 const ss=streak(allSalah);
 $("stats").innerHTML=[["Prayers",sc+" of 5"],["Habits",hc+" of "+S.habits.length],["Salah streak",ss+(ss==1?" day":" days")],["Dhikr · focus",(day(k).d||0)+" · "+fMin(k)+" min"]].map(([a,b])=>`<div class="stat"><span>${a}</span><strong>${b}</strong></div>`).join("");
 $("scount").textContent=sc==5?"All prayed, alhamdulillah":sc+" of 5 prayed";
 $("salah").innerHTML=PRAY.map(([n,ar],i)=>`<button class="row${d.s[i]?" on":""}" data-s="${i}" aria-pressed="${!!d.s[i]}"><span class="tick">${CHK}</span><span class="nm"><span>${n}</span></span><span class="arn" lang="ar">${ar}</span></button>`).join("");
 const hb=$("habits");
 if(!S.habits.length)hb.innerHTML=`<div class="empty">No habits yet. Add one below.</div>`;
 else if(editing)hb.innerHTML=S.habits.map(h=>`<div class="ed"><input data-r="${esc(h.id)}" value="${esc(h.name)}" maxlength="40" aria-label="Habit name"><button class="x" data-del="${esc(h.id)}" aria-label="Delete ${esc(h.name)}">✕</button></div>`).join("");
 else hb.innerHTML=S.habits.map(h=>{const on=d.h.includes(h.id),st=streak(hDone(h.id));
  const dots=[6,5,4,3,2,1,0].map(n=>`<i class="${day(key(back(n))).h.includes(h.id)?"f":""}"></i>`).join("");
  return `<button class="row${on?" on":""}" data-h="${esc(h.id)}" aria-pressed="${on}"><span class="tick">${CHK}</span><span class="nm"><span>${esc(h.name)}</span></span><span class="meta">${st} day streak<span class="dots">${dots}</span></span></button>`}).join("");
 for(const s of document.querySelectorAll(".nm>span"))s.parentElement.style.setProperty("--w",s.offsetWidth+"px");
 $("hedit").textContent=editing?"Done":"Edit";$("hadd").hidden=editing;$("snote").hidden=!S.sample;
 renderVerse(false);
}
function renderVerse(anim){
 const n=new Date(),dn=Math.floor(Date.UTC(n.getFullYear(),n.getMonth(),n.getDate())/864e5);
 const v=V[(dn+(S.vo[tk()]||0))%V.length];
 if($("ven").textContent==v[4])return;
 $("var").textContent=v[3];$("ven").textContent=v[4];$("vref").textContent="Surah "+v[2]+" · "+v[0]+":"+v[1];
 if(anim){const e=$("verse");e.classList.remove("fade");void e.offsetWidth;e.classList.add("fade")}
}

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
  else{buzz([40,60,40,60,80]);burst(core,40,220,true);toast(t.m=="after"?"Tasbih complete, may Allah accept it":c.target+" × "+c.p[1]+" complete");renderTasbih();t.n=0;if(t.m=="after")t.i=0;setTimeout(renderTasbih,600)}
 }else{buzz(8);renderTasbih()}
 save();
}
function renderDuas(){
 $("dcats").innerHTML=CATS.map(c=>`<button data-c="${c}" aria-pressed="${c==cat}">${c}</button>`).join("");
 const list=DUAS.map((d,i)=>[d,i]).filter(([d,i])=>cat=="All"||(cat=="Saved"?S.fav.includes(i):d[0]==cat));
 $("dcount").textContent=list.length+(list.length==1?" dua":" duas");
 $("duas").innerHTML=list.length?list.map(([d,i],j)=>`<div class="dua" style="--j:${j}"><div class="dh"><div><strong>${esc(d[1])}</strong><span class="sub">${esc(d[0])} · ${esc(d[4])}</span></div><div style="display:flex;gap:6px"><button class="star" data-cp="${i}" aria-label="Copy dua"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg></button><button class="star" data-fav="${i}" aria-pressed="${S.fav.includes(i)}" aria-label="Save dua">${STAR}</button></div></div><p class="ar" lang="ar">${esc(d[2])}</p><p class="en">${esc(d[3])}</p></div>`).join(""):`<div class="empty">Tap the star on any dua to save it here.</div>`;
}

let ftimer=null;
function fRem(){const f=S.fo;return f.end?Math.max(0,(f.end-Date.now())/1000):f.left!=null?f.left:(f.brk?5:f.dur)*60}
function renderFocus(){
 const f=S.fo,tot=(f.brk?5:f.dur)*60,rem=fRem();
 $("fpre").innerHTML=[15,25,45,60].map(m=>`<button data-d="${m}" aria-pressed="${!f.brk&&f.dur==m}">${m} min</button>`).join("");
 $("ftime").textContent=mmss(Math.ceil(rem));setRing($("fring"),66,1-rem/tot);
 $("flab").textContent=f.end?(f.brk?"Break":"Focusing"):f.left!=null?"Paused":f.brk?"Break ready":"Ready";
 $("fmode").textContent=f.brk?"5 minute break":"Focus session";
 $("fgo").textContent=f.end?"Pause":f.left!=null?"Resume":f.brk?"Start break":"Start";
 if(document.activeElement!=$("flabel"))$("flabel").value=f.label||"";
 const ss=day(tk()).f||[];
 $("ftot").textContent=ss.length+(ss.length==1?" session · ":" sessions · ")+fMin(tk())+" min";
 $("fsess").innerHTML=ss.length?ss.slice().reverse().map(s=>`<div class="sess">${esc(s.l||"Focus")}<span>${s.m} min</span></div>`).join(""):`<div class="empty">No sessions yet today.</div>`;
}
function fTick(){
 const f=S.fo;if(!f.end){clearInterval(ftimer);ftimer=null;return}
 if(Date.now()>=f.end){fDone();return}
 const tot=(f.brk?5:f.dur)*60,rem=fRem();$("ftime").textContent=mmss(Math.ceil(rem));setRing($("fring"),66,1-rem/tot);
 document.title=mmss(Math.ceil(rem))+" · BeBetter";
}
function fDone(){
 const f=S.fo;f.end=null;f.left=null;clearInterval(ftimer);ftimer=null;document.title="BeBetter";
 if(!f.brk){edit(tk()).f.push({m:f.dur,l:f.label||"Focus"});f.brk=true;toast("Session done. Take a short break.");burst($("fring"),40,200,true)}
 else{f.brk=false;toast("Break over. Ready when you are.")}
 chime();buzz([60,80,60]);save();renderFocus();renderToday();
}
function fStart(){const f=S.fo;f.end=Date.now()+fRem()*1000;f.left=null;save();if(!ftimer)ftimer=setInterval(fTick,250);renderFocus()}

const monday=n=>key(back(wkOff()+n*7));
function renderReview(){
 const off=wkOff(),days=off+1,wk=monday(0);
 const sum=(from,to,fn)=>{let t=0;for(let n=from;n<=to;n++)t+=fn(key(back(n)));return t};
 const pw=sum(0,off,sCount),pl=sum(off+1,off+7,sCount);
 const hw=sum(0,off,hCount),hpos=days*S.habits.length;
 const fw=sum(0,off,fMin),dw=sum(0,off,k=>day(k).d||0);
 const st=back(off);$("rwk").textContent="From "+st.toLocaleDateString(undefined,{day:"numeric",month:"short"});
 const diff=pw-sum(off+1,off+1+off,sCount);
 $("rbig").innerHTML=[[pw+"/"+days*5,"prayers",diff?`<span class="d ${diff>0?"up":"dn"}">${diff>0?"↑":"↓"}${Math.abs(diff)}</span>`:""],[(hpos?Math.round(hw/hpos*100):0)+"%","habits done",""],[fw,"focus minutes",""],[dw,"dhikr",""]].map(([a,b,c])=>`<div><strong>${a}${c}</strong><span class="sub">${b}</span></div>`).join("");
 let best=0,bk=tk();for(let n=0;n<=off;n++){const f=frac(key(back(n)));if(f>best){best=f;bk=key(back(n))}}
 const bd=new Date(bk+"T12:00").toLocaleDateString(undefined,{weekday:"long"});
 const weak=S.habits.map(h=>[h,sum(0,off,k=>day(k).h.includes(h.id)?1:0)]).sort((a,b)=>a[1]-b[1])[0];
 const mp=PRAY.map((p,i)=>[p[0],sum(0,off,k=>day(k).s[i])]).sort((a,b)=>a[1]-b[1])[0];
 $("rins").innerHTML=[["Best day",bd+" · "+Math.round(best*100)+"%"],weak?["Needs attention",weak[0].name+" · "+weak[1]+"/"+days]:null,mp[1]<days?["Most missed prayer",mp[0]+" · "+mp[1]+"/"+days]:["Prayers","None missed this week"],["Last week",pl+"/35 prayers"]].filter(Boolean).map(([a,b])=>`<div><span>${a}</span><strong>${esc(b)}</strong></div>`).join("");
 const lg=(S.rev[monday(1)]||{}).goal;
 $("lastgoal").innerHTML=lg?`<div class="goal"><small>Your goal for this week</small><strong>${esc(lg)}</strong></div>`:"";
 const r=S.rev[wk]||{};for(const f of ["good","imp","goal"]){const el=$("rv-"+f);if(document.activeElement!=el)el.value=r[f]||""}
 const t=new Date();t.setHours(12,0,0,0);const total=28+off+1;
 let h=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(x=>`<em>${x}</em>`).join(""),j=0;
 for(let n=total-1;n>=-(6-off);n--){j++;if(n<0){h+=`<i style="opacity:.25;--j:${j}"></i>`;continue}
  const k=key(back(n)),f=frac(k);
  h+=`<i class="${n==0?"t":""}" style="--j:${j};background:${f?`color-mix(in oklab,var(--a) ${Math.round(25+f*75)}%,var(--line))`:"var(--line)"}" title="${back(n).toLocaleDateString(undefined,{day:"numeric",month:"short"})}: ${Math.round(f*100)}%"></i>`}
 $("heat").innerHTML=h;
 const bar=(test,name)=>{const ds=[13,12,11,10,9,8,7,6,5,4,3,2,1,0].map(n=>test(key(back(n))));const c=ds.filter(Boolean).length;
  return `<div class="hb"><strong>${esc(name)}</strong><span class="meta">${Math.round(c/14*100)}%</span><div class="dots">${ds.map(x=>`<i class="${x?"f":""}"></i>`).join("")}</div></div>`};
 $("sbars").innerHTML=PRAY.map(([n],i)=>bar(k=>!!day(k).s[i],n)).join("");
 $("hbars").innerHTML=S.habits.length?S.habits.map(h=>bar(hDone(h.id),h.name)).join(""):`<div class="empty">No habits yet.</div>`;
}

function renderTheme(){
 $("sw").innerHTML=PAL.map(([n,a,a2],i)=>`<button data-p="${i}" aria-pressed="${!S.custom&&S.pal==i}"><span class="orb" style="background:radial-gradient(circle at 32% 28%,${a2},${a} 70%)"></span>${n}</button>`).join("");
 $("cpick").value=S.custom||PAL[S.pal][1];
 for(const b of $("mode").children)b.setAttribute("aria-pressed",b.dataset.m==S.mode);
}
function render(){applyTheme();renderHeader();renderToday();renderTasbih();renderDuas();renderFocus();renderReview();renderTheme()}
function toast(msg,fn){clearTimeout(tt);$("tmsg").textContent=msg;undo=fn||null;$("tundo").hidden=!fn;$("toast").classList.add("show");tt=setTimeout(()=>$("toast").classList.remove("show"),4000)}
const commit=()=>{save();render()};

$("salah").addEventListener("click",e=>{const b=e.target.closest("[data-s]");if(!b)return;const d=edit(tk()),i=+b.dataset.s,was=d.s[i];d.s[i]=was?0:1;commit();
 const nb=$("salah").querySelector(`[data-s="${i}"]`);
 if(!was){nb.classList.add("pop");burst(nb.querySelector(".tick"));buzz(12);if(d.s.every(Boolean)){setTimeout(()=>burst($("salahcard"),60,260,true),250);toast("All five prayers done, alhamdulillah")}}});
$("habits").addEventListener("click",e=>{
 const b=e.target.closest("[data-h]");
 if(b){const d=edit(tk()),id=b.dataset.h,was=d.h.includes(id);d.h=was?d.h.filter(x=>x!=id):[...d.h,id];commit();
  if(!was){const nb=$("habits").querySelector(`[data-h="${CSS.escape(id)}"]`);nb.classList.add("pop");burst(nb.querySelector(".tick"));buzz(12);if(hCount(tk())==S.habits.length)setTimeout(()=>burst(nb,40,200,true),200)}return}
 const x=e.target.closest("[data-del]");
 if(x){const i=S.habits.findIndex(h=>h.id==x.dataset.del);if(i<0)return;const [gone]=S.habits.splice(i,1);commit();toast("Removed "+gone.name,()=>{S.habits.splice(i,0,gone);commit()})}
});
$("habits").addEventListener("change",e=>{const id=e.target.dataset.r;if(!id)return;const h=S.habits.find(h=>h.id==id);const v=e.target.value.trim();if(h&&v){h.name=v;save();renderReview()}});
$("hedit").addEventListener("click",()=>{editing=!editing;renderToday()});
$("hadd").addEventListener("submit",e=>{e.preventDefault();const v=$("hname").value.trim();if(!v)return;const id="h"+Date.now().toString(36);S.habits.push({id,name:v});$("hname").value="";commit();
 $("habits").querySelector(`[data-h="${id}"]`)?.classList.add("new");toast("Added "+v)});
$("vnext").addEventListener("click",()=>{const k=tk();S.vo={[k]:(S.vo[k]||0)+1};save();renderVerse(true)});
$("vcopy").addEventListener("click",()=>copy($("var").textContent+"\n\n"+$("ven").textContent+"\n— "+$("vref").textContent,"Verse copied"));
function copy(t,ok){try{navigator.clipboard.writeText(t).then(()=>toast(ok),()=>toast("Copy isn't allowed here"))}catch(e){toast("Copy isn't allowed here")}}

$("bead").addEventListener("click",tap);
$("tmodes").addEventListener("click",e=>{const b=e.target.closest("[data-m]");if(!b)return;const m=b.dataset.m;S.tb.m=m=="after"?m:+m;S.tb.i=0;S.tb.n=0;save();renderTasbih()});
$("ttarget").addEventListener("click",e=>{const b=e.target.closest("[data-t]");if(!b)return;S.tb.t=+b.dataset.t;S.tb.n=Math.min(S.tb.n,S.tb.t-1);save();renderTasbih()});
$("treset").addEventListener("click",()=>{S.tb.n=0;S.tb.i=0;save();renderTasbih()});
document.addEventListener("keydown",e=>{if(e.code=="Space"&&!$("v-dhikr").hidden&&!/INPUT|TEXTAREA|BUTTON/.test(document.activeElement.tagName)){e.preventDefault();tap()}});
$("dcats").addEventListener("click",e=>{const b=e.target.closest("[data-c]");if(!b)return;cat=b.dataset.c;renderDuas()});
$("duas").addEventListener("click",e=>{
 const f=e.target.closest("[data-fav]");if(f){const i=+f.dataset.fav,on=S.fav.includes(i);S.fav=on?S.fav.filter(x=>x!=i):[...S.fav,i];save();
  if(cat=="Saved")renderDuas();else{f.setAttribute("aria-pressed",!on);if(!on)burst(f,10,34)}toast(on?"Removed from saved":"Saved");return}
 const c=e.target.closest("[data-cp]");if(c){const d=DUAS[+c.dataset.cp];copy(d[2]+"\n\n"+d[3]+"\n— "+d[4],"Dua copied")}});

$("fpre").addEventListener("click",e=>{const b=e.target.closest("[data-d]");if(!b)return;const f=S.fo;f.dur=+b.dataset.d;f.brk=false;f.end=null;f.left=null;save();renderFocus()});
$("fgo").addEventListener("click",()=>{const f=S.fo;try{ac=ac||new AudioContext();ac.resume()}catch(e){}
 if(f.end){f.left=fRem();f.end=null;save();renderFocus();document.title="BeBetter"}else fStart()});
$("freset").addEventListener("click",()=>{const f=S.fo;f.end=null;f.left=null;f.brk=false;save();renderFocus();document.title="BeBetter"});
$("flabel").addEventListener("input",e=>{S.fo.label=e.target.value;save()});

let st2;
for(const f of ["good","imp","goal"])$("rv-"+f).addEventListener("input",e=>{const wk=monday(0);S.rev[wk]=S.rev[wk]||{};S.rev[wk][f]=e.target.value;save();$("rsaved").classList.add("on");clearTimeout(st2);st2=setTimeout(()=>$("rsaved").classList.remove("on"),1200)});

$("sw").addEventListener("click",e=>{const b=e.target.closest("[data-p]");if(!b)return;S.pal=+b.dataset.p;S.custom=null;commit();burst($("sw").querySelector(`[data-p="${b.dataset.p}"] .orb`),14,50)});
$("cpick").addEventListener("input",e=>{S.custom=e.target.value;save();applyTheme();renderTheme()});
$("mode").addEventListener("click",e=>{const b=e.target.closest("[data-m]");if(!b)return;S.mode=b.dataset.m;commit()});
$("clrs").addEventListener("click",()=>{if(!S.sample){toast("No sample history left");return}const old=JSON.stringify(S.log);for(const k in S.log)if(S.log[k].x)delete S.log[k];S.sample=false;commit();toast("Sample history cleared",()=>{S.log=JSON.parse(old);S.sample=true;commit()})});
let armed=false;
$("reset").addEventListener("click",()=>{if(!armed){armed=true;$("reset").textContent="Tap again to confirm";setTimeout(()=>{armed=false;$("reset").textContent="Reset all"},3000);return}
 armed=false;$("reset").textContent="Reset all";const old=JSON.stringify(S);S=Object.assign({},S,{habits:[],log:{},sample:false,vo:{},fav:[],rev:{},tb:{m:"after",i:0,n:0,t:33},fo:{dur:25,label:"",end:null,left:null,brk:false}});commit();toast("Everything reset",()=>{S=JSON.parse(old);commit()})});
$("tundo").addEventListener("click",()=>{if(undo)undo();undo=null;$("toast").classList.remove("show")});

const navb=[...document.querySelectorAll("nav button")];
function movePill(b){const p=$("pill");p.style.width=b.offsetWidth+"px";p.style.transform=`translateX(${b.offsetLeft}px)`}
function go(v){
 const b=navb.find(x=>x.dataset.v==v);
 for(const x of navb)x.removeAttribute("aria-current");b.setAttribute("aria-current","page");movePill(b);
 for(const s of document.querySelectorAll(".view")){const on=s.id=="v-"+v;if(on&&s.hidden){s.hidden=false;s.classList.remove("enter");void s.offsetWidth;s.classList.add("enter")}else if(!on)s.hidden=true}
 if(v=="review")renderReview();if(v=="today")renderToday();window.scrollTo({top:0,behavior:RM?"auto":"smooth"});
}
for(const b of navb)b.addEventListener("click",()=>go(b.dataset.v));
const ro=new ResizeObserver(()=>movePill(navb.find(x=>x.hasAttribute("aria-current"))));ro.observe(document.querySelector("nav"));
document.querySelectorAll(".view").forEach(v=>v.querySelectorAll(".card").forEach((c,i)=>c.style.setProperty("--i",i)));

let lastDay=tk();
document.addEventListener("visibilitychange",()=>{if(document.hidden)return;if(S.fo.end&&Date.now()>=S.fo.end)fDone();if(tk()!=lastDay){lastDay=tk();render()}});
render();
if(S.fo.end){if(Date.now()>=S.fo.end)fDone();else ftimer=setInterval(fTick,250)}
requestAnimationFrame(()=>movePill(navb[0]));
}

if('serviceWorker' in navigator&&location.protocol.startsWith('http'))addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
