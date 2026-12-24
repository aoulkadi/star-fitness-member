
"use strict";
if("scrollRestoration" in history)history.scrollRestoration="manual";
const $=id=>document.getElementById(id);
const DAY=864e5, now=()=>Date.now();
const fmtD=t=>"\u2066"+new Date(t).toLocaleDateString("fr-FR",{day:"2-digit",month:"2-digit",year:"numeric"})+"\u2069";
const fmtT=t=>"\u2066"+new Date(t).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"})+"\u2069";
const daysLeft=m=>Math.ceil((m.expiry-now())/DAY);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const initials=n=>n.trim().split(/\s+/)[0][0];
const vibrate=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;

/* ================= weekly programs (one per member) ================= */
const DAYS=[
  {id:"mon",en:"Monday",short:"Mon",ar:"الاثنين"},
  {id:"tue",en:"Tuesday",short:"Tue",ar:"الثلاثاء"},
  {id:"wed",en:"Wednesday",short:"Wed",ar:"الأربعاء"},
  {id:"thu",en:"Thursday",short:"Thu",ar:"الخميس"},
  {id:"fri",en:"Friday",short:"Fri",ar:"الجمعة"},
  {id:"sat",en:"Saturday",short:"Sat",ar:"السبت"},
  {id:"sun",en:"Sunday",short:"Sun",ar:"الأحد"}
];
const dayOf=id=>DAYS.find(d=>d.id===id)||DAYS[0];
const todayId=()=>DAYS[(new Date().getDay()+6)%7].id;
const EX=(name,sets,reps,kg)=>({name,sets,reps,kg:kg||0,done:false});
const emptyWeek=()=>Object.fromEntries(DAYS.map(d=>[d.id,[]]));
const WEEK_TEMPLATES={
  "مبتدئين — 3 أيام":()=>{const w=emptyWeek();
    w.mon=[EX("Squat",3,10,40),EX("Bench Press",3,10,40),EX("Lat Pulldown",3,12,35),EX("Plank",3,40)];
    w.wed=[EX("Leg Press",3,12,80),EX("Shoulder Press",3,10,20),EX("Seated Row",3,12,40),EX("Biceps Curl",2,12,10)];
    w.fri=[EX("Deadlift",3,8,60),EX("Incline Dumbbell",3,10,16),EX("Lat Pulldown",3,12,40),EX("Crunch",3,15)];
    return w},
  "Push / Pull / Legs":()=>{const w=emptyWeek();
    w.mon=[EX("Bench Press",4,8,80),EX("Incline Dumbbell",4,10,28),EX("Shoulder Press",3,10,24),EX("Triceps Pushdown",3,12,30)];
    w.tue=[EX("Deadlift",4,6,120),EX("Pull-Up",4,8),EX("Barbell Row",4,10,60),EX("Biceps Curl",3,12,14)];
    w.wed=[EX("Squat",4,8,90),EX("Leg Press",4,12,160),EX("Romanian Deadlift",3,10,70),EX("Calf Raise",4,15,60)];
    w.fri=[EX("Incline Bench Press",4,8,65),EX("Lateral Raise",4,14,10),EX("Dips",3,12),EX("Triceps Pushdown",3,12,32.5)];
    w.sat=[EX("Lat Pulldown",4,10,65),EX("Seated Row",4,12,60),EX("Face Pull",3,15,25),EX("Hammer Curl",3,12,16)];
    return w},
  "حديد — 5 أيام":()=>{const w=emptyWeek();
    w.mon=[EX("Bench Press",4,8,75),EX("Incline Dumbbell",4,10,26),EX("Cable Fly",3,14,20)];
    w.tue=[EX("Squat",4,8,85),EX("Leg Extension",3,14,50),EX("Calf Raise",4,15,55)];
    w.wed=[EX("Pull-Up",4,8),EX("Barbell Row",4,10,55),EX("Lat Pulldown",3,12,60)];
    w.thu=[EX("Shoulder Press",4,10,24),EX("Lateral Raise",4,14,10),EX("Rear Delt Fly",3,15,12)];
    w.fri=[EX("Deadlift",4,6,115),EX("Biceps Curl",3,12,14),EX("Triceps Pushdown",3,12,30)];
    return w},
  "بوكس + حديد":()=>{const w=emptyWeek();
    w.mon=[EX("Corde à sauter",5,60),EX("Shadow Boxing",4,120),EX("Sac de frappe",6,90),EX("Gainage",3,45)];
    w.tue=[EX("Squat",4,8,70),EX("Bench Press",4,8,65),EX("Seated Row",3,12,50)];
    w.thu=[EX("Shadow Boxing",5,120),EX("Sac de frappe",6,90),EX("Pompes",4,20),EX("Gainage",3,60)];
    w.fri=[EX("Deadlift",4,6,100),EX("Shoulder Press",3,10,22),EX("Pull-Up",3,8)];
    w.sat=[EX("Sparring",6,120),EX("Corde à sauter",5,60),EX("Crunch",3,20)];
    return w}
};
const TEMPLATE_KEYS=Object.keys(WEEK_TEMPLATES);
function seedWeights(t,base){
  return [0,14,28,42,56].map((ago,i)=>({exercise:"Bench Press",kg:base+i*5,date:t-(56-ago)*DAY}))
    .concat([0,21,42].map((ago,i)=>({exercise:"Squat",kg:base+25+i*7.5,date:t-(42-ago)*DAY})));
}

/* ================= demo data ================= */
function seed(){
  const t=now();
  const M=(name,phone,days,plan,frozen)=>({id:Math.random().toString(36).slice(2,9),name,phone,expiry:t+days*DAY,plan:plan||"شهر — حديد + بوكس",frozen:!!frozen,joined:t-(40+Math.floor(Math.random()*160))*DAY});
  const members=[
    M("يوسف العلوي","0612345678",24),M("سفيان بنعمر","0661987654",3),M("أمين الرامي","0670456123",1),
    M("خديجة مرابط","0698765432",18,"شهر — بوكس"),M("حمزة الإدريسي","0611223344",6),
    M("مريم التازي","0655443322",27,"3 شهور — كلشي"),M("عمر الفاسي","0622334455",-4),
    M("ياسين الحمداوي","0633445566",12),M("سلمى بناني","0644556677",5,"شهر — بوكس"),
    M("رضا الشرقاوي","0655667788",31),M("نادية العلمي","0666778899",15),M("كريم الوزاني","0677889900",2),
    M("هشام برادة","0688990011",44,"3 شهور — كلشي"),M("فاطمة الزهراء ناجي","0699001122",9),
    M("أنس الصقلي","0600112233",20,"شهر — حديد",true)
  ];
  members.forEach((m,i)=>{
    m.program=WEEK_TEMPLATES[TEMPLATE_KEYS[i%TEMPLATE_KEYS.length]]();
    m.weights=seedWeights(t,45+(i%6)*7.5);
  });
  const pays=[];members.forEach((m,i)=>{if(i%3!==2)pays.push({id:"p"+i,member:m.name,amount:m.plan.includes("3 شهور")?600:250,date:t-(i*2+1)*DAY,method:i%2?"كاش":"تحويل"})});
  return {
    members,payments:pays,
    checkins:[{name:"يوسف العلوي",time:t-3*36e5},{name:"خديجة مرابط",time:t-2*36e5},{name:"ياسين الحمداوي",time:t-5e6},{name:"مريم التازي",time:t-18e5}],
    prices:[{name:"شهر — حديد",amount:200,per:"/ شهر",feats:["الماكينات والأوزان كاملة","الدوش والخزانة","QR الدخول في التلفون"]},
            {name:"شهر — حديد + بوكس",amount:250,per:"/ شهر",hot:true,feats:["كلشي ديال الحديد","حصص البوكس كاملة","البرنامج وسجل الأوزان","تذكير واتساب قبل التجديد"]},
            {name:"3 شهور — كلشي",amount:600,per:"/ 3 شهور",feats:["حديد + بوكس بلا حدود","توفير 150 درهم","أولوية الحجز في الحصص"]}],
    classes:[{id:"c1",name:"Boxing — مبتدئين",day:"الاثنين والأربعاء",time:"19:00",cap:16,booked:["خديجة مرابط","سلمى بناني","يوسف العلوي","مريم التازي","حمزة الإدريسي","نادية العلمي","كريم الوزاني","رضا الشرقاوي","ياسين الحمداوي"]},
             {id:"c2",name:"Boxing — متقدمين",day:"الثلاثاء والخميس",time:"20:00",cap:12,booked:["يوسف العلوي","حمزة الإدريسي","رضا الشرقاوي","هشام برادة","أمين الرامي","سفيان بنعمر","عمر الفاسي","كريم الوزاني","ياسين الحمداوي","أنس الصقلي","مريم التازي"]},
             {id:"c3",name:"Sparring — السبت",day:"السبت",time:"17:00",cap:10,booked:["حمزة الإدريسي","رضا الشرقاوي","هشام برادة"]}],
    tips:[{title:"قبل التمرين",body:"سخن 8 دقائق قبل ما تهز الثقيل، المفاصل ديالك غادي تشكرك من بعد."},
          {title:"البروتين",body:"حاول توصل لحوالي 1.6 غرام بروتين لكل كيلو من وزنك، موزعة على النهار."},
          {title:"البوكس",body:"القدمين قبل اليدين: الحركة الصحيحة كتجي من الرجلين، ماشي غير من الدراع."},
          {title:"النوم",body:"العضلة كتكبر ونتا ناعس. 7 حتى 8 سوايع نوم جزء من البرنامج، ماشي رفاهية."}],
    me:0
  };
}
let S;
try{S=JSON.parse(localStorage.getItem("starfitness_demo_v1"))||seed()}catch(e){S=seed()}
const save=()=>{try{localStorage.setItem("starfitness_demo_v1",JSON.stringify(S))}catch(e){}};
const me=()=>S.members[S.me]||S.members[0];
/* Upgrade saved demo data: every member gets their own week + weight log.
   The old single list / Bench-only log of the demo member is carried over. */
(function ensureMemberPrograms(){
  let changed=false;
  S.members.forEach((m,i)=>{
    /* Privacy: members are never photographed. Strip any photo field an
       older saved copy may carry; members are shown by initials only. */
    ["photo","photoUrl","image","avatar","picture","img"].forEach(k=>{
      if(k in m){delete m[k];changed=true}
    });
    if(!m.program||typeof m.program!=="object"){m.program=WEEK_TEMPLATES[TEMPLATE_KEYS[i%TEMPLATE_KEYS.length]]();changed=true}
    DAYS.forEach(d=>{if(!Array.isArray(m.program[d.id])){m.program[d.id]=[];changed=true}});
    if(!Array.isArray(m.weights)){m.weights=seedWeights(now(),45+(i%6)*7.5);changed=true}
  });
  if(Array.isArray(S.myProgram)&&S.myProgram.length){
    me().program[todayId()]=S.myProgram.map(e=>({name:e.name,sets:e.sets,reps:e.reps,kg:e.kg||0,done:!!e.done}));
    delete S.myProgram;changed=true;
  }
  if(Array.isArray(S.weights)&&S.weights.length){
    me().weights=S.weights.map(w=>({exercise:w.exercise||"Bench Press",kg:w.kg,date:w.date}));
    delete S.weights;changed=true;
  }
  if(S.readyPrograms){delete S.readyPrograms;changed=true}
  if(changed)save();
})();
const progOf=m=>m.program;
const dayEx=(m,day)=>progOf(m)[day]||[];
const trainingDays=m=>DAYS.filter(d=>dayEx(m,d.id).length).length;
const totalEx=m=>DAYS.reduce((a,d)=>a+dayEx(m,d.id).length,0);
const weightsFor=(m,ex)=>m.weights.filter(w=>w.exercise===ex).sort((a,b)=>a.date-b.date);
const lastWeight=(m,ex)=>{const w=weightsFor(m,ex);return w.length?w[w.length-1]:null};
const exerciseNames=m=>[...new Set(DAYS.flatMap(d=>dayEx(m,d.id).map(e=>e.name)).concat(m.weights.map(w=>w.exercise)))];
function logWeight(m,exercise,kg){
  m.weights.push({exercise,kg,date:now()});
  DAYS.forEach(d=>dayEx(m,d.id).forEach(e=>{if(e.name===exercise)e.kg=kg}));
}

/* ================= music (WebAudio, very low) ================= */
let AC=null,master=null,musicOn=false,chordTimer=null;
const CHORDS=[[220,261.6,329.6],[174.6,220,261.6],[196,246.9,293.7],[164.8,196,246.9]];
let chordIdx=0;
function startMusic(){
  if(AC){AC.resume();return}
  try{
    AC=new (window.AudioContext||window.webkitAudioContext)();
    master=AC.createGain();master.gain.value=0;
    const lp=AC.createBiquadFilter();lp.type="lowpass";lp.frequency.value=900;
    master.connect(lp);lp.connect(AC.destination);
    master.gain.linearRampToValueAtTime(0.055,AC.currentTime+2.5);
    musicOn=true;$("musicBtn").classList.add("playing");
    const playChord=()=>{
      if(!musicOn)return;
      const notes=CHORDS[chordIdx++%CHORDS.length],t=AC.currentTime;
      notes.forEach((f,i)=>{
        const o=AC.createOscillator(),g=AC.createGain();
        o.type=i?"sine":"triangle";o.frequency.value=f;
        g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(i?0.16:0.22,t+1.4);
        g.gain.linearRampToValueAtTime(0,t+4.4);
        o.connect(g);g.connect(master);o.start(t);o.stop(t+4.6);
      });
      const b=AC.createOscillator(),bg=AC.createGain();
      b.type="sine";b.frequency.value=notes[0]/2;
      bg.gain.setValueAtTime(0,t);bg.gain.linearRampToValueAtTime(0.3,t+0.4);bg.gain.linearRampToValueAtTime(0,t+3.8);
      b.connect(bg);bg.connect(master);b.start(t);b.stop(t+4);
      chordTimer=setTimeout(playChord,4200);
    };
    playChord();
  }catch(e){}
}
function toggleMusic(){
  if(!AC){startMusic();toast("الموسيقى خدامة — بصوت ناقص 🎧");return}
  musicOn=!musicOn;
  if(musicOn){AC.resume();master.gain.linearRampToValueAtTime(0.055,AC.currentTime+1);$("musicBtn").classList.add("playing");clearTimeout(chordTimer);chordIdx=0;startMusicResume()}
  else{master.gain.linearRampToValueAtTime(0,AC.currentTime+0.6);$("musicBtn").classList.remove("playing");clearTimeout(chordTimer)}
  vibrate(15);
}
function startMusicResume(){ /* restart chord loop after unmute */
  const ev=new Event("x"); /* loop restarts via timeout chain below */
  clearTimeout(chordTimer);
  const step=()=>{ if(!musicOn)return; const notes=CHORDS[chordIdx++%CHORDS.length],t=AC.currentTime;
    notes.forEach((f,i)=>{const o=AC.createOscillator(),g=AC.createGain();o.type=i?"sine":"triangle";o.frequency.value=f;
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(i?0.16:0.22,t+1.4);g.gain.linearRampToValueAtTime(0,t+4.4);
      o.connect(g);g.connect(master);o.start(t);o.stop(t+4.6)});
    chordTimer=setTimeout(step,4200)};
  step();
}
$("musicBtn").addEventListener("click",e=>{e.stopPropagation();toggleMusic()});
document.addEventListener("pointerdown",function once(){startMusic();document.removeEventListener("pointerdown",once)},{once:false});
function beep(ok){
  if(!AC)return;const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain();
  o.type="sine";o.frequency.setValueAtTime(ok?880:220,t);if(ok)o.frequency.setValueAtTime(1320,t+0.12);
  g.gain.setValueAtTime(0.12,t);g.gain.exponentialRampToValueAtTime(0.001,t+(ok?0.35:0.5));
  o.connect(g);g.connect(AC.destination);o.start(t);o.stop(t+0.55);
}

/* ================= toast / modal / particles ================= */
let toastT;
function toast(msg){$("toastTxt").textContent=msg;$("toast").classList.add("show");clearTimeout(toastT);toastT=setTimeout(()=>$("toast").classList.remove("show"),3200)}
function openModal(html){$("sheet").innerHTML=html;$("modal").classList.add("on")}
function closeModal(){$("modal").classList.remove("on")}
$("modal").addEventListener("click",e=>{if(e.target.id==="modal")closeModal()});
function burst(x,y){
  if(reduced)return;
  for(let i=0;i<26;i++){const p=document.createElement("div");p.className="particle";
    p.style.background=["#e10600","#fff","#ffb300"][i%3];p.style.left=x+"px";p.style.top=y+"px";document.body.appendChild(p);
    const a=Math.random()*Math.PI*2,d=70+Math.random()*130;
    p.animate([{transform:"translate(0,0) rotate(0)",opacity:1},{transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d+90}px) rotate(${Math.random()*540}deg)`,opacity:0}],{duration:850+Math.random()*450,easing:"cubic-bezier(.2,.8,.3,1)"}).onfinish=()=>p.remove()}
}
document.addEventListener("click",e=>{
  const b=e.target.closest(".btn");if(!b)return;
  const r=b.getBoundingClientRect(),s=document.createElement("span");s.className="ripple";
  const d=Math.max(r.width,r.height);s.style.width=s.style.height=d+"px";
  s.style.left=(e.clientX-r.left-d/2)+"px";s.style.top=(e.clientY-r.top-d/2)+"px";
  b.appendChild(s);setTimeout(()=>s.remove(),650);
});

/* ================= intro ================= */
const SLIDES=[
 {img:"assets/images/photo-02.jpg",kick:"STAR FITNESS ★",h:"أكبر صالة<br>في <em>المنطقة</em>",p:"الماكينات كاملين والجو كيشهيك تترينا."},
 {img:"assets/images/photo-03.jpg",kick:"BOXING",h:"بلاصة خاصة<br>بـ<em>البوكس</em>",p:"حصص للمبتدئين والمتقدمين، وحجز بلاصتك من تلفونك."},
 {img:"assets/images/photo-04.jpg",kick:"IRON",h:"القوة كتتبنى<br><em>نهار بنهار</em>",p:"برنامجك، أوزانك، وتقدمك — مسجلين وكيبانو ليك."},
 {img:"assets/images/photo-05.jpg",kick:"COMFORT",h:"دوش وخزانة<br>باش ترجع <em>نقي</em>",p:"تترينا، تدوش، وترجع لدارك مرتاح. وبلا كارط: الدخول بـ QR."}
];
let slideI=0,slideT=null;
$("introSlides").innerHTML=SLIDES.map((s,i)=>`<div class="slide${i===0?" on":""}"><img src="${s.img}" alt=""><div class="cap"><div class="kick">${s.kick}</div><h2>${s.h}</h2><p>${s.p}</p></div></div>`).join("");
$("introBars").innerHTML=SLIDES.map(()=>"<i><b></b></i>").join("");
function showSlide(i){
  slideI=i;
  document.querySelectorAll(".slide").forEach((el,j)=>el.classList.toggle("on",j===i));
  document.querySelectorAll("#introBars i").forEach((el,j)=>{el.className="";void el.offsetWidth;el.className=j<i?"done":j===i?"run":""});
  clearTimeout(slideT);
  if(typeof introPaused!=="undefined"&&introPaused)return;
  if(i<SLIDES.length-1)slideT=setTimeout(()=>showSlide(i+1),9000);
  else slideT=setTimeout(()=>enterSite(mode),10000);
}
let introPaused=false;
function setIntroPause(p){introPaused=p;$("intro").classList.toggle("paused",p);$("introPause").textContent=p?"▶":"⏸";clearTimeout(slideT);if(!p)showSlide(slideI)}
$("introPause").addEventListener("click",e=>{e.stopPropagation();setIntroPause(!introPaused)});
$("intro").addEventListener("pointerenter",e=>{if(e.pointerType==="mouse"&&!introPaused)setIntroPause(true)});
$("intro").addEventListener("pointerleave",e=>{if(e.pointerType==="mouse"&&introPaused)setIntroPause(false)});
function endIntro(){clearTimeout(slideT);window.scrollTo(0,0);$("intro").classList.add("gone");setTimeout(()=>$("intro").remove(),450);vibrate(20)}
$("intro").addEventListener("click",e=>{
  if(e.target.closest(".intro-actions")||e.target.closest("#introPause"))return;
  startMusic();
  if(slideI<SLIDES.length-1)showSlide(slideI+1);else endIntro();
});
showSlide(0);

/* ================= navigation ================= */
const VIEWS=[["home","الرئيسية","⌂"],["member","فضاء العضو","▦"],["door","الباب","◎"],["owner","صاحب الصالة","★"]];
/* Two publishable versions of the same site:
   ?mode=member  -> regular user only (home + member space, no owner/door controls, locked)
   ?mode=owner   -> gym owner (everything, locked)
   no parameter  -> choose on the intro screen, switch anytime from the header */
const lockedMode=["member","owner"].includes(new URLSearchParams(location.search).get("mode"))
  ?new URLSearchParams(location.search).get("mode"):null;
let mode=lockedMode||"member";
const allowedViews=()=>mode==="owner"?VIEWS:VIEWS.filter(v=>v[0]==="home"||v[0]==="member");
function renderNav(){
  const vs=allowedViews();
  $("topNav").innerHTML=vs.map(v=>`<button data-v="${v[0]}" onclick="go('${v[0]}')">${v[1]}</button>`).join("");
  $("bottomNav").innerHTML=vs.map(v=>`<button data-v="${v[0]}" onclick="go('${v[0]}')"><span class="ic">${v[2]}</span>${v[1]}</button>`).join("");
  document.body.dataset.mode=mode;
  const mb=$("modeBtn");
  mb.style.display=lockedMode?"none":"";
  mb.textContent=mode==="owner"?"وضع العضو":"وضع صاحب الصالة ★";
  if(lockedMode){
    const other=lockedMode==="owner"?"enterMember":"enterOwner";
    const el=$(other);if(el)el.remove();
    const keep=$(lockedMode==="owner"?"enterOwner":"enterMember");
    if(keep)keep.textContent="دخول للصالة ★";
  }
}
function applyMode(m,announce){
  mode=m;renderNav();
  const current=document.querySelector(".view.on");
  const cur=current?current.id.replace("view-",""):"home";
  go(allowedViews().some(v=>v[0]===cur)?cur:"home");
  if(announce)toast(m==="owner"?"وضع صاحب الصالة — التحكم كامل عندك ★":"وضع العضو — هكذا كيشوفها العضو العادي 👤");
}
function enterSite(m){applyMode(m,false);endIntro()}
$("modeBtn").addEventListener("click",()=>applyMode(mode==="owner"?"member":"owner",true));
renderNav();
function go(v){
  if(!allowedViews().some(x=>x[0]===v))v="home";
  document.querySelectorAll(".view").forEach(el=>el.classList.toggle("on",el.id==="view-"+v));
  document.querySelectorAll("[data-v]").forEach(b=>b.classList.toggle("on",b.dataset.v===v));
  window.scrollTo({top:0,behavior:reduced?"auto":"smooth"});vibrate(10);
  if(v==="member")renderMember();if(v==="door")renderDoor();if(v==="owner")renderOwner();if(v==="home")renderHome();
  observeReveals();
}

/* ================= home ================= */
$("mq").innerHTML=["STAR FITNESS ★","IRON","BOXING","NO CARD — JUST QR","DISCIPLINE","حديد · بوكس · انضباط"].map(t=>`<span>${t}</span>`).join("");
const SPACES=[
 {img:"assets/images/photo-06.jpg",tag:"الماكينات",h:"صفوف الماكينات",p:"ماكينات لكل عضلة، بلا ما تسنى دورك في وقت الذروة"},
 {img:"assets/images/photo-07.jpg",tag:"الأوزان الحرة",h:"الحديد والأوزان",p:"دمبلز وبارات مرتبين، وبلاصة واسعة للتمرين الحر"},
 {img:"assets/images/photo-08.webp",tag:"Boxing",h:"قاعة البوكس",p:"أكياس، قفازات، ومدرب كيتبعك في كل حصة"},
 {img:"assets/images/photo-09.jpg",tag:"الراحة",h:"الدوش والخزانة",p:"دوش سخون وخزانات، باش ترجع نقي بعد كل حصة"}];
$("spaces").innerHTML=SPACES.map(s=>`<article class="space reveal"><img src="${s.img}" alt="${s.h}" loading="lazy"><div class="cap"><span class="chip red">${s.tag}</span><h3>${s.h}</h3><p>${s.p}</p></div></article>`).join("");
document.querySelectorAll(".space").forEach(card=>{
  card.addEventListener("pointermove",e=>{if(reduced)return;const r=card.getBoundingClientRect();
    card.style.transform=`perspective(900px) rotateY(${((e.clientX-r.left)/r.width-.5)*-7}deg) rotateX(${((e.clientY-r.top)/r.height-.5)*7}deg)`});
  card.addEventListener("pointerleave",()=>card.style.transform="");
});
function countUp(el,target,suffix){
  if(reduced){el.textContent=target+suffix;return}
  const t0=performance.now();
  const step=t=>{const k=Math.min(1,(t-t0)/1600);el.textContent=Math.round(target*(1-Math.pow(1-k,3)))+suffix;if(k<1)requestAnimationFrame(step)};
  requestAnimationFrame(step);
}
function renderHome(){
  const active=S.members.filter(m=>daysLeft(m)>0&&!m.frozen).length;
  $("heroStats").innerHTML=`
    <div class="stat"><b class="num" data-count="${active}">0</b><span>عضو نشيط</span></div>
    <div class="stat"><b class="num" data-count="${S.classes.length}">0</b><span>حصص بوكس في الأسبوع</span></div>
    <div class="stat"><b class="num" data-count="${S.checkins.length}">0</b><span>دخلو اليوم بـ QR</span></div>
    <div class="stat"><b style="font-size:clamp(20px,2.6vw,26px)">6:00–23:00</b><span>مفتوح كل نهار</span></div>`;
  document.querySelectorAll("[data-count]").forEach(el=>countUp(el,+el.dataset.count,""));
  $("priceCards").innerHTML=S.prices.map(p=>`<div class="price reveal in ${p.hot?"hot":""}">${p.hot?'<span class="badge-hot">الأكثر اختياراً ★</span>':""}
    <h3 style="margin:0 0 10px">${esc(p.name)}</h3>
    <div class="amt-row"><span class="amt num">${p.amount}</span><b>درهم</b><span style="color:var(--mut)">${esc(p.per.replace("/ شهر","في الشهر").replace("/ 3 شهور","لـ3 شهور"))}</span></div>
    <ul>${p.feats.map(f=>`<li>${esc(f)}</li>`).join("")}</ul>
    <button class="btn ${p.hot?"":"ghost"}" style="width:100%" onclick="go('member')">بدا بهاد العرض</button></div>`).join("");
  $("homeClasses").innerHTML=S.classes.map(c=>`<div class="row-item"><div class="avatar"><span class="glove">🥊</span></div>
    <div class="grow"><b>${esc(c.name)}</b><span>${esc(c.day)} · <span class="num">${c.time}</span></span></div>
    <span class="chip ${c.booked.length>=c.cap?"red":"green"}"><span class="num">${c.booked.length}/${c.cap}</span> بلاصة</span></div>`).join("");
  $("homeTips").innerHTML=S.tips.slice(0,3).map(t=>`<div class="tip"><b>${esc(t.title)}</b> — ${esc(t.body)}</div>`).join("");
}
let io;
function observeReveals(){
  if(io)io.disconnect();
  io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:0,rootMargin:"160px 0px"});
  setTimeout(()=>document.querySelectorAll(".reveal").forEach(el=>el.classList.add("in")),2600);
  document.querySelectorAll(".reveal:not(.in)").forEach(el=>io.observe(el));
}
addEventListener("scroll",()=>{
  const img=$("heroImg");if(img&&!reduced&&scrollY<innerHeight)img.style.transform=`translateY(${scrollY*.28}px) scale(1.06)`;
},{passive:true});

/* ================= QR (rotating, tied to the clock) =================
   The code is derived from the current 30-second time window
   (…:00–:30, :30–:00), not from a counter that starts when the page
   opens. So it keeps changing while the member is outside the site,
   and the moment they come back in they see the current code. */
const QR_PERIOD=30000;
let curWindow=-1;
const fmtClock=t=>new Date(t).toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit",second:"2-digit",hour12:false});
function drawQR(){
  const c=$("qrCanvas");if(!c)return;const x=c.getContext("2d"),N=29,cell=c.width/N;
  curWindow=Math.floor(Date.now()/QR_PERIOD);
  let h=2166136261;const token=me().id+":"+curWindow;
  for(const ch of token){h^=ch.charCodeAt(0);h=Math.imul(h,16777619)}
  const rnd=()=>{h=Math.imul(h^h>>>15,2246822519);h^=h>>>13;return((h>>>0)%1000)/1000};
  x.fillStyle="#fff";x.fillRect(0,0,c.width,c.height);x.fillStyle="#0a0a0a";
  const finder=(fx,fy)=>{x.fillRect(fx*cell,fy*cell,7*cell,7*cell);x.fillStyle="#fff";x.fillRect((fx+1)*cell,(fy+1)*cell,5*cell,5*cell);x.fillStyle="#0a0a0a";x.fillRect((fx+2)*cell,(fy+2)*cell,3*cell,3*cell)};
  for(let i=0;i<N;i++)for(let j=0;j<N;j++){
    const inF=(i<8&&j<8)||(i>N-9&&j<8)||(i<8&&j>N-9);
    if(!inF&&rnd()>0.52)x.fillRect(i*cell+1,j*cell+1,cell-2,cell-2);
  }
  finder(0,0);finder(N-7,0);finder(0,N-7);
  x.fillStyle="#e10600";const mid=(N/2-2)*cell;x.beginPath();x.roundRect(mid,mid,4*cell,4*cell,14);x.fill();
  x.fillStyle="#fff";x.font=`900 ${2.4*cell}px Cairo`;x.textAlign="center";x.textBaseline="middle";x.fillText("★",c.width/2,c.height/2+2);
}
function tickQR(){
  const t=Date.now(),w=Math.floor(t/QR_PERIOD),remain=QR_PERIOD-(t%QR_PERIOD),secs=Math.ceil(remain/1000);
  const clock=$("qrClock");if(clock)clock.textContent=fmtClock(t);
  const from=$("qrFrom");if(from)from.textContent=fmtClock(w*QR_PERIOD);
  const until=$("qrUntil");if(until)until.textContent=fmtClock((w+1)*QR_PERIOD);
  const bar=$("qrBar");if(bar){bar.style.width=(remain/QR_PERIOD*100)+"%";bar.classList.toggle("urgent",secs<=5)}
  const cnt=$("qrCount");if(cnt)cnt.textContent=secs;
  const cntTop=$("qrCountTop");if(cntTop)cntTop.textContent=secs;
  if(w!==curWindow){
    drawQR();
    const c=$("qrCanvas");
    if(c&&!reduced){c.classList.remove("qr-flash");void c.offsetWidth;c.classList.add("qr-flash")}
  }
}
setInterval(tickQR,200);
tickQR();
/* Coming back to the tab / unlocking the phone: jump straight to the current code. */
document.addEventListener("visibilitychange",()=>{if(!document.hidden)tickQR()});
addEventListener("focus",tickQR);

/* ================= member ================= */
let memberDay=todayId();
let weightEx="Bench Press";
function weekStripHTML(m,selected,handler){
  return DAYS.map(d=>{
    const n=dayEx(m,d.id).length;
    return `<button type="button" role="tab" aria-selected="${selected===d.id}"
      class="day-btn ${selected===d.id?"on":""} ${d.id===todayId()?"today":""} ${n?"":"rest"}"
      onclick="${handler}('${d.id}')" aria-label="${d.en} ${d.ar}">
      <span class="en">${d.short}</span><span class="ar">${d.ar}</span>
      <span class="cnt">${n?n+" تمارين":"راحة"}</span></button>`;
  }).join("");
}
function setMemberDay(day){memberDay=day;renderMyProgram();vibrate(10)}
function renderMyProgram(){
  const m=me(),d=dayOf(memberDay),list=dayEx(m,memberDay);
  $("readyBtns").innerHTML=TEMPLATE_KEYS.map((k,i)=>`<button class="mini-btn" onclick="applyMyTemplate(${i})">برنامج ${esc(k)}</button>`).join("");
  $("memberWeek").innerHTML=weekStripHTML(m,memberDay,"setMemberDay");
  const done=list.filter(e=>e.done).length;
  $("myProgram").innerHTML=`
    <div class="day-head"><b><bdi>${d.en}</bdi> — ${d.ar}</b>
      ${memberDay===todayId()?'<span class="chip red">اليوم</span>':""}
      ${list.length?`<span class="chip ${done===list.length?"green":""}">ساليتي <span class="num">${done}/${list.length}</span></span>`:'<span class="chip">نهار راحة</span>'}
    </div>
    ${list.length?list.map((e,i)=>{
      const last=lastWeight(m,e.name);
      return `<div class="ex-item ${e.done?"done":""}">
        <button class="tick" onclick="toggleEx(${i})" aria-label="ساليت ${esc(e.name)}">✓</button>
        <div class="grow"><b><bdi>${esc(e.name)}</bdi></b>
          <span class="ex-meta">
            <span class="chip"><span class="num">${e.sets}</span> مجموعات</span>
            <span class="chip"><span class="num">${e.reps}</span> تكرارات</span>
            ${e.kg?`<span class="chip amber">الهدف <span class="num">${e.kg} kg</span></span>`:""}
            ${last?`<span class="chip green">آخر وزن <span class="num">${last.kg} kg</span></span>`:""}
          </span></div>
        <button class="del" onclick="delEx(${i})" aria-label="حذف ${esc(e.name)}">✕</button>
        <div class="ex-weight">
          <input id="qw-${i}" type="number" min="1" max="500" step="0.5" inputmode="decimal"
            placeholder="الوزن اللي هزيتي اليوم بالكيلو" aria-label="وزن ${esc(e.name)} بالكيلو"
            onkeydown="if(event.key==='Enter'){event.preventDefault();quickLogWeight(${i})}">
          <button type="button" class="btn sm ghost" onclick="quickLogWeight(${i})">سجل الوزن</button>
        </div>
      </div>`}).join("")
    :`<div class="rest-box"><b>نهار راحة 🌙</b>العضلة كتكبر في الراحة. إلا بغيتي تترينا، زيد تمرين من تحت.</div>`}`;
}
function renderMember(){
  const m=me(),d=daysLeft(m);
  $("memberName").textContent=m.name.split(" ")[0];
  $("daysLeft").textContent=Math.max(0,d);
  $("expiryDate").textContent=fmtD(m.expiry);
  const st=$("subStatus");
  if(m.frozen){st.textContent="الاشتراك مجمد ❄";st.className="chip amber"}
  else if(d>0){st.textContent="الاشتراك خدام ✓";st.className="chip green"}
  else{st.textContent="سالي الاشتراك — جدد باش تدخل";st.className="chip red"}
  $("daysRing").style.strokeDashoffset=327*(1-Math.min(1,Math.max(0,d)/30));
  $("daysRing").style.stroke=d<=5?"#ffb300":"#e10600";
  drawQR();
  renderMyProgram();
  renderWeights();
  $("bookClasses").innerHTML=S.classes.map(c=>{
    const booked=c.booked.includes(m.name),full=c.booked.length>=c.cap;
    return `<div class="row-item"><div class="avatar"><span class="glove">🥊</span></div>
      <div class="grow"><b>${esc(c.name)}</b><span>${esc(c.day)} · <span class="num">${c.time}</span> · <span class="num">${c.booked.length}/${c.cap}</span></span></div>
      ${booked?`<button class="btn sm green" onclick="bookClass('${c.id}')">محجوزة ✓ — إلغاء</button>`
              :full?'<span class="chip red">عمرات</span>'
              :`<button class="btn sm" onclick="bookClass('${c.id}')">احجز بلاصتي</button>`}</div>`}).join("");
  $("memberTips").innerHTML=S.tips.map(t=>`<div class="tip"><b>${esc(t.title)}</b> — ${esc(t.body)}</div>`).join("");
}
function setWeightExercise(name){weightEx=name;renderWeights();vibrate(10)}
function renderWeights(){
  const m=me(),names=exerciseNames(m);
  if(!names.includes(weightEx))weightEx=names[0]||"Bench Press";
  $("wExercise").innerHTML=names.map(n=>`<option value="${esc(n)}" ${n===weightEx?"selected":""}>${esc(n)}</option>`).join("");
  const w=weightsFor(m,weightEx);
  if(!w.length){
    $("weightChart").innerHTML=`<div class="rest-box"><b>ما كاين حتى وزن مسجل</b>سجل أول وزن ديالك في <bdi>${esc(weightEx)}</bdi> وغادي يبدا الرسم ديال التطور من هنا.</div>`;
    $("weightHistory").innerHTML="";return;
  }
  const best=Math.max(...w.map(p=>p.kg)),first=w[0].kg,last=w[w.length-1].kg,diff=last-first;
  const max=best+5,min=Math.min(...w.map(p=>p.kg))-5,W=560,H=170,P=44;
  const X=i=>w.length===1?W/2:P+i*(W-2*P)/(w.length-1),Y=kg=>H-P-(kg-min)/Math.max(1,(max-min))*(H-2*P);
  const pts=w.map((p,i)=>`${X(i)},${Y(p.kg)}`).join(" ");
  $("weightChart").innerHTML=`<svg viewBox="0 0 ${W} ${H}" style="width:100%;direction:ltr" role="img" aria-label="رسم تطور وزن ${esc(weightEx)}">
    ${w.length>1?`<polygon points="${P},${H-P} ${pts} ${X(w.length-1)},${H-P}" fill="rgba(225,6,0,.16)"/>
    <polyline points="${pts}" fill="none" stroke="#ff2a1f" stroke-width="3.5" stroke-linecap="round"/>`:""}
    ${w.map((p,i)=>`<circle cx="${X(i)}" cy="${Y(p.kg)}" r="5" fill="#fff" stroke="#e10600" stroke-width="3"><title>${p.kg} kg — ${fmtD(p.date)}</title></circle>`).join("")}
    <text x="${Math.min(W-8,X(w.length-1)+8)}" y="${Math.max(20,Y(last)-14)}" fill="#fff" font-weight="900" font-size="19" text-anchor="end">${last} kg</text></svg>
    <div class="w-stats">
      <div class="w-stat"><b class="num">${first} kg</b><span>أول وزن</span></div>
      <div class="w-stat"><b class="num">${last} kg</b><span>آخر وزن</span></div>
      <div class="w-stat"><b class="num" style="color:#ffcf5e">${best} kg</b><span>أحسن وزن ★</span></div>
    </div>
    <p style="color:var(--mut);margin:4px 0 0">${diff>0?`زدتي <b class="num" style="color:#5eeaa0">+${diff.toFixed(1)} kg</b> ديال القوة في <bdi>${esc(weightEx)}</bdi> من أول تسجيل 💪`:diff<0?`نقصتي <b class="num">${diff.toFixed(1)} kg</b> على أول تسجيل — راجع النوم والأكل والبرنامج.`:`نفس الوزن ديال أول تسجيل — زيد شوية في الحصة الجاية.`}</p>`;
  $("weightHistory").innerHTML=`<h4 style="margin:16px 0 10px">تاريخ الأوزان — <bdi>${esc(weightEx)}</bdi></h4>`+
    w.slice().reverse().slice(0,8).map(p=>{
      const idx=m.weights.indexOf(p);
      return `<div class="row-item"><div class="grow"><b class="num">${p.kg} kg</b><span><span class="num">${fmtD(p.date)}</span> · <span class="num">${fmtT(p.date)}</span></span></div>
        ${p.kg===best?'<span class="chip amber">الأحسن ★</span>':""}
        <button class="del" onclick="delWeight(${idx})" aria-label="حذف هاد التسجيل">✕</button></div>`;
    }).join("");
}
function delWeight(idx){me().weights.splice(idx,1);save();renderMember();vibrate(20);toast("تحذف تسجيل الوزن")}
function quickLogWeight(i){
  const e=dayEx(me(),memberDay)[i],input=$("qw-"+i),kg=parseFloat(input.value);
  if(!e||!(kg>0)){toast("دخل الوزن بالكيلو أولاً");input.focus();return}
  logWeight(me(),e.name,kg);e.done=true;weightEx=e.name;
  save();renderMember();vibrate([30,40,60]);
  toast("تسجل "+kg+" kg في "+e.name+" 💪");
}
function applyMyTemplate(i){
  const k=TEMPLATE_KEYS[i];
  me().program=WEEK_TEMPLATES[k]();save();renderMember();vibrate([25,40,25]);
  toast("تطبق برنامج "+k+" على الأسبوع ديالك ✓");
}
function toggleEx(i){
  const list=dayEx(me(),memberDay),e=list[i];if(!e)return;
  e.done=!e.done;save();renderMyProgram();vibrate(e.done?[30,40,60]:15);
  if(list.length&&list.every(x=>x.done)){burst(innerWidth/2,innerHeight/2);toast("ساليتي تمارين "+dayOf(memberDay).ar+" كاملين — برافو! ★")}
}
function delEx(i){dayEx(me(),memberDay).splice(i,1);save();renderMember();toast("تحذف التمرين من "+dayOf(memberDay).ar)}
$("addExForm").addEventListener("submit",e=>{e.preventDefault();
  dayEx(me(),memberDay).push(EX($("exName").value.trim(),+$("exSets").value,+$("exReps").value));
  $("exName").value="";save();renderMember();vibrate(25);
  toast("تزاد التمرين في "+dayOf(memberDay).en+" — "+dayOf(memberDay).ar+" ✓")});
$("addWeightForm").addEventListener("submit",e=>{e.preventDefault();
  const kg=parseFloat($("wKg").value);if(!(kg>0))return;
  logWeight(me(),weightEx,kg);$("wKg").value="";save();renderMember();vibrate([30,40,60]);
  toast("تسجل "+kg+" kg في "+weightEx+" — كمل هكذا 💪")});
function bookClass(id){
  const c=S.classes.find(x=>x.id===id),m=me(),i=c.booked.indexOf(m.name);
  if(i>=0){c.booked.splice(i,1);toast("تلغى الحجز ديال "+c.name);vibrate(20)}
  else{c.booked.push(m.name);toast("تحجزات بلاصتك في "+c.name+" 🥊");vibrate([40,50,40,50,90]);burst(innerWidth/2,innerHeight*.6)}
  save();renderMember();
}
function renewMe(){
  const m=me();m.expiry=Math.max(now(),m.expiry)+30*DAY;m.frozen=false;
  S.payments.unshift({id:"p"+now(),member:m.name,amount:250,date:now(),method:"كاش"});
  save();renderMember();vibrate([50,60,50,60,140]);beep(true);burst(innerWidth/2,innerHeight*.45);
  toast("تجدد الاشتراك — QR جديد واجد ★");
}

/* ================= door ================= */
function renderDoor(){
  $("doorMember").innerHTML=S.members.map((m,i)=>`<option value="${i}">${esc(m.name)} — ${m.frozen?"مجمد":daysLeft(m)>0?"باقي "+daysLeft(m)+" نهار":"سالا"}</option>`).join("");
  renderCheckins();
}
function renderCheckins(){
  $("todayCheckins").innerHTML=S.checkins.length?S.checkins.slice(0,8).map(c=>`
    <div class="row-item"><div class="avatar">${initials(c.name)}</div>
    <div class="grow"><b>${esc(c.name)}</b><span>دخل مع <span class="num">${fmtT(c.time)}</span></span></div>
    <span class="chip green">دخل ✓</span></div>`).join(""):'<p style="color:var(--mut)">حتى واحد ما دخل اليوم بعد.</p>';
}
function scanDoor(forceExpired){
  const m=S.members[+$("doorMember").value]||me();
  const ok=!forceExpired&&!m.frozen&&daysLeft(m)>0;
  const box=$("doorResult");
  if(ok){
    S.checkins.unshift({name:m.name,time:now()});save();
    box.className="ok";
    box.innerHTML=`<div class="avatar">${initials(m.name)}</div><div class="big" style="color:#5eeaa0">مرحباً ${esc(m.name.split(" ")[0])} ✓</div>
      <p style="margin:0;color:#cdeedd">${esc(m.plan)} · باقي ليك <b class="num">${daysLeft(m)}</b> نهار · كيسالي <span class="num">${fmtD(m.expiry)}</span></p>
      <p style="color:#8fd8ae;font-weight:800">تمرين مزيان! ★</p>`;
    vibrate([70]);beep(true);burst(innerWidth/2,innerHeight*.4);
  }else{
    box.className="no";
    box.innerHTML=`<div class="avatar" style="background:linear-gradient(140deg,#555,#222)">${initials(m.name)}</div>
      <div class="big" style="color:#ff8a83">${m.frozen&&!forceExpired?"الاشتراك مجمد ❄":"سالي الاشتراك ✕"}</div>
      <p style="margin:0;color:#f3d2d0">${esc(m.name)} · سالا في <span class="num">${fmtD(forceExpired?now()-2*DAY:m.expiry)}</span></p>
      <p style="color:#ffb3ae;font-weight:800">خاص التجديد قبل الدخول — صاحب الصالة يقدر يجدد ليك في الحين.</p>
      <button class="btn" onclick="renewMember('${m.id}');scanDoor(false)">جدد ليه دابا ودخلو</button>`;
    vibrate([90,70,90,70,220]);beep(false);
  }
  renderCheckins();
}
function renewMember(id){
  const m=S.members.find(x=>x.id===id);if(!m)return;
  m.expiry=Math.max(now(),m.expiry)+30*DAY;m.frozen=false;
  S.payments.unshift({id:"p"+now(),member:m.name,amount:m.plan.includes("3 شهور")?600:250,date:now(),method:"كاش"});
  save();vibrate([50,60,140]);toast("تجدد اشتراك "+m.name+" ✓");
}

/* ================= owner ================= */
let ownerTab="alerts";
const OTABS=[["alerts","⚠️ قربو يساليو"],["today","اليوم"],["members","الأعضاء"],["programs","🏋️ برامج الأعضاء"],["payments","الخلاص"],["control","التحكم"]];
function waLink(m){
  const phone="212"+m.phone.replace(/^0/,"").replace(/\D/g,"");
  const txt=`السلام ${m.name.split(" ")[0]}، معاك Star Fitness ★ الاشتراك ديالك ${daysLeft(m)>0?"غادي يسالي بعد "+daysLeft(m)+" نهار":"سالا"} (${fmtD(m.expiry)}). مرحباً بيك تجدد في الصالة ولا جاوبنا هنا.`;
  return `https://wa.me/${phone}?text=${encodeURIComponent(txt)}`;
}
function memberRow(m,actions){
  const d=daysLeft(m);
  const chip=m.frozen?'<span class="chip amber">مجمد ❄</span>':d<0?'<span class="chip red">سالا</span>':d<=7?`<span class="chip amber">باقي <span class="num">${d}</span> نهار</span>`:`<span class="chip green">باقي <span class="num">${d}</span> نهار</span>`;
  return `<div class="row-item"><div class="avatar">${initials(m.name)}</div>
    <div class="grow"><b>${esc(m.name)}</b><span>${esc(m.plan)} · كيسالي <span class="num">${fmtD(m.expiry)}</span><br><span class="num" dir="ltr">${esc(m.phone)}</span></span></div>
    ${chip}${actions||""}</div>`;
}
function renderOwner(){
  const active=S.members.filter(m=>daysLeft(m)>0&&!m.frozen).length;
  const expiring=S.members.filter(m=>!m.frozen&&daysLeft(m)<=7);
  const monthRev=S.payments.filter(p=>now()-p.date<30*DAY).reduce((a,p)=>a+p.amount,0);
  $("kpis").innerHTML=`
    <div class="kpi"><b class="num">${active}</b><span>عضو نشيط</span></div>
    <div class="kpi"><b class="num" style="color:#ffcf5e">${expiring.length}</b><span>قربو يساليو (7 أيام)</span></div>
    <div class="kpi"><b class="num">${monthRev.toLocaleString("fr-FR")} <small style="font-size:15px">درهم</small></b><span>مداخيل آخر 30 نهار</span></div>
    <div class="kpi"><b class="num">${S.checkins.length}</b><span>دخلو اليوم بـ QR</span></div>`;
  $("ownerTabs").innerHTML=OTABS.map(t=>`<button class="${ownerTab===t[0]?"on":""}" onclick="ownerTab='${t[0]}';renderOwner();vibrate(10)">${t[1]}</button>`).join("");
  const B=$("ownerBody");
  if(ownerTab==="alerts"){
    B.innerHTML=`<div class="panel"><h3>قربو يساليو — صيفط ليهم تذكير</h3>
      <p class="hint">ضغطة وحدة كتحل واتساب بميساج واجد فيه الاسم وتاريخ الانتهاء.</p>
      ${expiring.length?expiring.sort((a,b)=>daysLeft(a)-daysLeft(b)).map(m=>memberRow(m,
        `<a class="wa" href="${waLink(m)}" target="_blank" rel="noopener" onclick="vibrate(25)">واتساب 💬</a>
         <button class="mini-btn" onclick="renewMember('${m.id}');renderOwner()">جدد شهر</button>`)).join("")
        :'<p style="color:var(--mut)">حتى واحد ما قرب يسالي. كلشي مزيان ✓</p>'}</div>`;
  }
  else if(ownerTab==="today"){
    const booked=S.classes.flatMap(c=>c.booked.map(n=>({n,c:c.name,time:c.time})));
    B.innerHTML=`<div class="grid g2" style="align-items:start">
      <div class="panel"><h3>دخلو اليوم (${S.checkins.length})</h3><p class="hint">من سكان QR في الباب.</p>
        ${S.checkins.map(c=>`<div class="row-item"><div class="avatar">${initials(c.name)}</div><div class="grow"><b>${esc(c.name)}</b><span><span class="num">${fmtT(c.time)}</span></span></div><span class="chip green">✓</span></div>`).join("")||'<p style="color:var(--mut)">حتى واحد بعد.</p>'}</div>
      <div class="panel"><h3>حجوزات البوكس (${booked.length})</h3><p class="hint">شكون حاجز في كل حصة.</p>
        ${S.classes.map(c=>`<div class="row-item"><div class="avatar"><span class="glove">🥊</span></div><div class="grow"><b>${esc(c.name)}</b><span>${esc(c.day)} · <span class="num">${c.time}</span></span></div><span class="chip ${c.booked.length>=c.cap?"red":"green"}"><span class="num">${c.booked.length}/${c.cap}</span></span></div>`).join("")}</div></div>`;
  }
  else if(ownerTab==="members"){
    B.innerHTML=`<div class="panel"><h3>الأعضاء (${S.members.length})</h3>
      <p class="hint">بحث، تعديل، تجميد، تجديد ولا حذف — كلشي من هنا.</p>
      <div style="display:flex;gap:8px;margin-bottom:16px;flex-wrap:wrap">
        <input id="mSearch" placeholder="قلب بالاسم ولا النمرة…" oninput="filterMembers(this.value)" style="flex:1;min-width:200px">
        <button class="btn sm" onclick="memberForm()">+ عضو جديد</button>
        <button class="mini-btn" onclick="exportCSV('members')">تصدير CSV</button>
      </div><div id="memberList">${S.members.map(m=>memberRow(m,memberActions(m))).join("")}</div></div>`;
  }
  else if(ownerTab==="programs"){
    renderOwnerPrograms(B);
  }
  else if(ownerTab==="payments"){
    B.innerHTML=`<div class="panel"><h3>سجل الخلاص</h3><p class="hint">كل تجديد كيتسجل هنا بوحدو.</p>
      <div style="margin-bottom:16px"><button class="mini-btn" onclick="exportCSV('payments')">تصدير CSV</button></div>
      ${S.payments.slice(0,20).map(p=>`<div class="row-item"><div class="avatar">💵</div>
        <div class="grow"><b>${esc(p.member)}</b><span><span class="num">${fmtD(p.date)}</span> · ${esc(p.method)}</span></div>
        <b class="num" style="color:#5eeaa0">${p.amount} درهم</b></div>`).join("")}</div>`;
  }
  else{
    B.innerHTML=`
    <div class="grid g2" style="align-items:start">
      <div class="panel"><h3>الأثمنة</h3><p class="hint">بدل الثمن هنا وغادي يتبدل في الواجهة عند الأعضاء مباشرة.</p>
        ${S.prices.map((p,i)=>`<div class="field"><label>${esc(p.name)}</label>
          <div class="price-field-row"><input type="number" id="price${i}" value="${p.amount}" min="0"><span>درهم ${esc(p.per.replace("/ شهر","في الشهر").replace("/ 3 شهور","لـ3 شهور"))}</span></div></div>`).join("")}
        <button class="btn sm" onclick="savePrices()">حفظ الأثمنة</button></div>
      <div class="panel"><h3>نصيحة جديدة للأعضاء</h3><p class="hint">كتبان مباشرة في الواجهة وفضاء العضو.</p>
        <div class="field"><label>العنوان</label><input id="tipTitle" placeholder="مثال: الترطيب"></div>
        <div class="field"><label>النصيحة</label><textarea id="tipBody" rows="3" placeholder="اشرب الماء قبل وبعد التمرين…"></textarea></div>
        <button class="btn sm" onclick="addTip()">نشر النصيحة</button>
        <div style="margin-top:16px">${S.tips.map((t,i)=>`<div class="tip"><b>${esc(t.title)}</b> — ${esc(t.body)} <button class="del" style="float:left" onclick="S.tips.splice(${i},1);save();renderOwner();toast('تحذفات النصيحة')">✕</button></div>`).join("")}</div></div>
      <div class="panel"><h3>حصص البوكس</h3><p class="hint">زيد حصة جديدة ولا حذف وحدة — الحجز كيتبدل عند الأعضاء.</p>
        ${S.classes.map((c,i)=>`<div class="row-item"><div class="grow"><b>${esc(c.name)}</b><span>${esc(c.day)} · <span class="num">${c.time}</span> · سعة <span class="num">${c.cap}</span></span></div>
          <button class="mini-btn danger" onclick="S.classes.splice(${i},1);save();renderOwner();toast('تحذفات الحصة')">حذف</button></div>`).join("")}
        <form id="classForm" style="display:grid;gap:8px;margin-top:12px">
          <input id="clName" placeholder="اسم الحصة… مثال: Boxing — صباحي" required>
          <div class="class-form-row">
            <input id="clDay" placeholder="الأيام" required><input id="clTime" type="time" value="18:00" required>
            <input id="clCap" type="number" value="14" min="2" max="60" aria-label="السعة"></div>
          <button class="btn sm" type="submit">زيد الحصة</button></form></div>
      <div class="panel"><h3>البرامج الواجدة والبيانات</h3><p class="hint">برامج أسبوعية واجدة من <bdi>Monday</bdi> حتى <bdi>Sunday</bdi>: العضو يقدر يختار واحد، ونتا تقدر تطبق أي واحد على أي عضو بوحدو من تبويب «برامج الأعضاء».</p>
        ${TEMPLATE_KEYS.map(k=>{const w=WEEK_TEMPLATES[k]();const days=DAYS.filter(d=>w[d.id].length);const n=days.reduce((a,d)=>a+w[d.id].length,0);
          return `<div class="row-item"><div class="grow"><b>${esc(k)}</b><span>${days.map(d=>d.en).join(" · ")}</span></div><span class="chip"><span class="num">${days.length}</span> أيام · <span class="num">${n}</span> تمرين</span></div>`}).join("")}
        <button class="btn sm" style="margin-top:6px" onclick="ownerTab='programs';renderOwner()">بدل برنامج عضو بوحدو 🏋️</button>
        <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:16px">
          <button class="mini-btn" onclick="exportCSV('members')">نسخة الأعضاء CSV</button>
          <button class="mini-btn" onclick="exportCSV('payments')">نسخة الخلاص CSV</button>
          <button class="mini-btn danger" onclick="resetDemo()">إعادة تعيين التجربة</button>
        </div></div>
    </div>`;
    $("classForm").addEventListener("submit",e=>{e.preventDefault();
      S.classes.push({id:"c"+now(),name:$("clName").value.trim(),day:$("clDay").value.trim(),time:$("clTime").value,cap:+$("clCap").value,booked:[]});
      save();renderOwner();vibrate([30,40,60]);toast("تزادت الحصة — بانت عند الأعضاء ✓")});
  }
}
/* ---- coach: edit ONE member's weekly program ---- */
let ownerProgId=null,ownerDay="mon";
const ownerProgMember=()=>S.members.find(m=>m.id===ownerProgId)||S.members[0];
function openMemberProgram(id){ownerProgId=id;ownerDay=todayId();ownerTab="programs";renderOwner();vibrate(15);
  setTimeout(()=>{const el=$("progEditor");if(el)el.scrollIntoView({behavior:reduced?"auto":"smooth",block:"start"})},60)}
function selectProgMember(id){ownerProgId=id;renderOwner();vibrate(10)}
function setOwnerDay(day){ownerDay=day;renderOwner();vibrate(10)}
function renderOwnerPrograms(B){
  if(!S.members.length){B.innerHTML='<div class="panel"><h3>برامج الأعضاء</h3><p class="hint">ما كاين حتى عضو بعد.</p></div>';return}
  const m=ownerProgMember();ownerProgId=m.id;
  const d=dayOf(ownerDay),list=dayEx(m,ownerDay);
  const lastWeights=exerciseNames(m).map(n=>({n,w:lastWeight(m,n)})).filter(x=>x.w)
    .sort((a,b)=>b.w.date-a.w.date).slice(0,6);
  B.innerHTML=`
  <div class="panel">
    <h3>برنامج كل عضو بوحدو 🏋️</h3>
    <p class="hint">اختار العضو، من بعد اختار النهار من <bdi>Monday</bdi> حتى <bdi>Sunday</bdi> وبدل ليه التمارين والمجموعات والتكرارات والوزن المستهدف. التبديل كيبان غير عند هاد العضو في فضاء العضو ديالو، ماشي عند الأعضاء الآخرين.</p>
    <div class="field"><label for="progMemberSelect">العضو</label>
      <select id="progMemberSelect" onchange="selectProgMember(this.value)">
        ${S.members.map(x=>`<option value="${x.id}" ${x.id===m.id?"selected":""}>${esc(x.name)} — ${trainingDays(x)} أيام تدريب · ${totalEx(x)} تمرين</option>`).join("")}
      </select></div>
    <details class="prog-all"><summary>شوف الأعضاء كاملين وبرنامج كل واحد</summary>
    <div class="prog-member-grid">
      ${S.members.map(x=>`<button type="button" class="prog-member ${x.id===m.id?"on":""}" onclick="selectProgMember('${x.id}')">
        <span class="avatar">${initials(x.name)}</span>
        <span class="grow"><b>${esc(x.name)}</b><span>${esc(x.plan)}<br><span class="num">${trainingDays(x)}</span> أيام · <span class="num">${totalEx(x)}</span> تمرين في الأسبوع</span></span>
        ${x.id===m.id?'<span class="chip red">كيتبدل دابا</span>':""}
      </button>`).join("")}
    </div></details>
  </div>
  <div class="panel" id="progEditor">
    <h3>برنامج ${esc(m.name)}</h3>
    <p class="hint">طبق عليه برنامج واجد كامل، ولا قاد ليه كل نهار بوحدو من تحت.</p>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px">
      ${TEMPLATE_KEYS.map((k,i)=>`<button class="mini-btn" onclick="ownerApplyTemplate(${i})">طبق: ${esc(k)}</button>`).join("")}
    </div>
    <div class="week-strip" role="tablist" aria-label="أيام أسبوع العضو">${weekStripHTML(m,ownerDay,"setOwnerDay")}</div>
    <div class="day-head"><b><bdi>${d.en}</bdi> — ${d.ar}</b>
      ${list.length?`<span class="chip"><span class="num">${list.length}</span> تمارين</span>`:'<span class="chip">نهار راحة</span>'}
      ${list.length?`<button class="mini-btn danger" onclick="ownerClearDay()">خليه نهار راحة</button>`:""}
    </div>
    ${list.length?list.map((e,i)=>{
      const last=lastWeight(m,e.name);
      return `<div class="owner-ex">
        <div class="ex-name-field"><label for="oe-name-${i}">اسم التمرين</label>
          <input id="oe-name-${i}" value="${esc(e.name)}"></div>
        <div><label for="oe-sets-${i}">المجموعات</label>
          <input id="oe-sets-${i}" type="number" min="1" max="20" value="${e.sets}"></div>
        <div><label for="oe-reps-${i}">التكرارات</label>
          <input id="oe-reps-${i}" type="number" min="1" max="200" value="${e.reps}"></div>
        <div><label for="oe-kg-${i}">الوزن kg</label>
          <input id="oe-kg-${i}" type="number" min="0" max="500" step="0.5" value="${e.kg||""}" placeholder="—"></div>
        <div class="ex-actions">
          <button class="btn sm" onclick="ownerSaveEx(${i})">حفظ التبديل</button>
          <button class="mini-btn danger" onclick="ownerDelEx(${i})">حذف التمرين</button>
          ${last?`<span class="chip green">آخر وزن سجلو العضو: <span class="num">${last.kg} kg</span> · <span class="num">${fmtD(last.date)}</span></span>`:'<span class="chip">العضو ما سجل حتى وزن في هاد التمرين</span>'}
        </div>
      </div>`}).join("")
    :`<div class="rest-box"><b>نهار راحة عند ${esc(m.name.split(" ")[0])}</b>زيد ليه تمرين من تحت إلا بغيتي هاد النهار يولي نهار تدريب.</div>`}
    <form class="owner-ex-form" onsubmit="return ownerAddEx(event)">
      <input id="oeNewName" placeholder="تمرين جديد لهاد العضو في ${d.ar}…" required aria-label="اسم التمرين الجديد">
      <input id="oeNewSets" type="number" min="1" max="20" value="4" aria-label="المجموعات" title="المجموعات">
      <input id="oeNewReps" type="number" min="1" max="200" value="10" aria-label="التكرارات" title="التكرارات">
      <input id="oeNewKg" type="number" min="0" max="500" step="0.5" placeholder="kg" aria-label="الوزن المستهدف بالكيلو" title="الوزن المستهدف">
      <button class="btn sm" type="submit">زيد التمرين</button>
    </form>
    <p style="color:var(--mut);font-size:13px;margin:8px 0 0">الخانات: اسم التمرين · المجموعات · التكرارات · الوزن المستهدف بالكيلو</p>
  </div>
  <div class="panel">
    <h3>تطور أوزان ${esc(m.name.split(" ")[0])}</h3>
    <p class="hint">آخر وزن سجلو العضو في كل تمرين، باش تعرف واش تزاد ليه الحمل ولا لا.</p>
    ${lastWeights.length?lastWeights.map(x=>{
      const all=weightsFor(m,x.n),best=Math.max(...all.map(w=>w.kg));
      return `<div class="row-item"><div class="grow"><b><bdi>${esc(x.n)}</bdi></b>
        <span>آخر تسجيل <span class="num">${fmtD(x.w.date)}</span> · <span class="num">${all.length}</span> تسجيلات</span></div>
        <span class="chip green">آخر وزن <span class="num">${x.w.kg} kg</span></span>
        <span class="chip amber">الأحسن <span class="num">${best} kg</span></span></div>`}).join("")
    :'<p style="color:var(--mut)">هاد العضو ما سجل حتى وزن بعد.</p>'}
  </div>`;
}
function ownerApplyTemplate(i){
  const m=ownerProgMember(),k=TEMPLATE_KEYS[i];
  m.program=WEEK_TEMPLATES[k]();save();renderOwner();vibrate([30,40,60]);
  toast("تطبق برنامج "+k+" على "+m.name+" بوحدو ✓");
}
function ownerSaveEx(i){
  const m=ownerProgMember(),e=dayEx(m,ownerDay)[i];if(!e)return;
  const name=$("oe-name-"+i).value.trim();if(!name){toast("اسم التمرين ما يقدرش يكون خاوي");return}
  e.name=name;
  e.sets=Math.max(1,+$("oe-sets-"+i).value||e.sets);
  e.reps=Math.max(1,+$("oe-reps-"+i).value||e.reps);
  e.kg=Math.max(0,parseFloat($("oe-kg-"+i).value)||0);
  save();renderOwner();vibrate([30,40,60]);
  toast("تبدل "+e.name+" عند "+m.name+" — غادي يبان ليه في البرنامج ديالو ✓");
}
function ownerDelEx(i){
  const m=ownerProgMember(),e=dayEx(m,ownerDay)[i];
  dayEx(m,ownerDay).splice(i,1);save();renderOwner();vibrate(25);
  toast("تحذف "+(e?e.name:"التمرين")+" من برنامج "+m.name);
}
function ownerClearDay(){
  const m=ownerProgMember();m.program[ownerDay]=[];save();renderOwner();vibrate(25);
  toast(dayOf(ownerDay).ar+" ولا نهار راحة عند "+m.name);
}
function ownerAddEx(ev){
  ev.preventDefault();
  const m=ownerProgMember();
  const name=$("oeNewName").value.trim();if(!name)return false;
  dayEx(m,ownerDay).push(EX(name,+$("oeNewSets").value,+$("oeNewReps").value,parseFloat($("oeNewKg").value)||0));
  save();renderOwner();vibrate([30,40,60]);
  toast("تزاد "+name+" في "+dayOf(ownerDay).en+" عند "+m.name+" بوحدو ✓");
  return false;
}
function memberActions(m){
  return `<div style="display:flex;gap:6px;flex-wrap:wrap">
    <a class="wa" href="${waLink(m)}" target="_blank" rel="noopener">💬</a>
    <button class="mini-btn" onclick="openMemberProgram('${m.id}')">🏋️ البرنامج ديالو</button>
    <button class="mini-btn" onclick="renewMember('${m.id}');renderOwner()">جدد</button>
    <button class="mini-btn" onclick="toggleFreeze('${m.id}')">${m.frozen?"فك التجميد":"تجميد ❄"}</button>
    <button class="mini-btn" onclick="memberForm('${m.id}')">تعديل</button>
    <button class="mini-btn danger" onclick="delMember('${m.id}')">حذف</button></div>`;
}
function filterMembers(q){
  q=q.trim();
  $("memberList").innerHTML=S.members.filter(m=>!q||m.name.includes(q)||m.phone.includes(q))
    .map(m=>memberRow(m,memberActions(m))).join("")||'<p style="color:var(--mut)">ما لقينا حتى عضو بهاد البحث.</p>';
}
function toggleFreeze(id){const m=S.members.find(x=>x.id===id);m.frozen=!m.frozen;save();renderOwner();vibrate(25);
  toast(m.frozen?"تجمد اشتراك "+m.name+" ❄":"تفك تجميد "+m.name+" ✓")}
function delMember(id){
  const m=S.members.find(x=>x.id===id);
  openModal(`<h3>حذف ${esc(m.name)}؟</h3><p style="color:var(--mut)">غادي يتحذف العضو وQR ديالو نهائياً. هاد العملية ما كترجعش.</p>
    <div style="display:flex;gap:10px;margin-top:20px"><button class="btn" style="flex:1" onclick="confirmDel('${id}')">آه، حذف</button>
    <button class="btn ghost" style="flex:1" onclick="closeModal()">لا، خليه</button></div>`);
}
function confirmDel(id){S.members=S.members.filter(x=>x.id!==id);if(S.me>=S.members.length)S.me=0;save();closeModal();renderOwner();vibrate([60,50,60]);toast("تحذف العضو")}
function memberForm(id){
  const m=id?S.members.find(x=>x.id===id):null;
  openModal(`<h3>${m?"تعديل "+esc(m.name):"عضو جديد ★"}</h3>
    <form id="mForm">
      <div class="field"><label>الاسم الكامل</label><input id="fName" required value="${m?esc(m.name):""}" placeholder="مثال: محمد العلوي"></div>
      <div class="field"><label>نمرة واتساب</label><input id="fPhone" required dir="ltr" style="text-align:left" value="${m?esc(m.phone):""}" placeholder="06xxxxxxxx"></div>
      <div class="field"><label>العرض</label><select id="fPlan">${S.prices.map(p=>`<option ${m&&m.plan===p.name?"selected":""}>${esc(p.name)}</option>`).join("")}</select></div>
      ${m?"":'<div class="field"><label>مدة الاشتراك (أيام)</label><input id="fDays" type="number" value="30" min="1" max="365"></div>'}
      <p style="color:var(--mut);font-size:14px;margin:2px 0 16px">🔒 الخصوصية: ما كنطلبوش وما كنخزنوش تصويرة العضو. التسجيل غير بالاسم والنمرة، والدخول بـ QR.</p>
      <button class="btn" style="width:100%" type="submit">${m?"حفظ التعديل":"سجل العضو وصيفط ليه الرابط"}</button>
    </form>`);
  $("mForm").addEventListener("submit",e=>{e.preventDefault();
    if(m){m.name=$("fName").value.trim();m.phone=$("fPhone").value.trim();m.plan=$("fPlan").value;save();closeModal();renderOwner();toast("تعدل العضو ✓")}
    else{
      const nm={id:Math.random().toString(36).slice(2,9),name:$("fName").value.trim(),phone:$("fPhone").value.trim(),
        plan:$("fPlan").value,expiry:now()+ (+$("fDays").value)*DAY,frozen:false,joined:now(),
        program:WEEK_TEMPLATES[TEMPLATE_KEYS[0]](),weights:[]};
      S.members.unshift(nm);
      const price=S.prices.find(p=>p.name===nm.plan);
      S.payments.unshift({id:"p"+now(),member:nm.name,amount:price?price.amount:250,date:now(),method:"كاش"});
      save();closeModal();renderOwner();vibrate([40,50,90]);burst(innerWidth/2,innerHeight*.5);
      openModal(`<h3>تسجل ${esc(nm.name)} ★</h3>
        <p style="color:var(--mut)">دابا صيفط ليه الرابط ديالو في واتساب باش يلقى QR ديالو في تلفونو:</p>
        <a class="wa" style="width:100%;justify-content:center;padding:15px" target="_blank" rel="noopener"
           href="https://wa.me/212${nm.phone.replace(/^0/,"").replace(/\D/g,"")}?text=${encodeURIComponent("مرحباً "+nm.name.split(" ")[0]+"، مرحباً بيك في Star Fitness ★ هادا الرابط ديالك فيه QR الدخول والبرنامج ديالك. الاشتراك ديالك خدام حتى "+fmtD(nm.expiry)+".")}">صيفط في واتساب 💬</a>
        <button class="btn ghost" style="width:100%;margin-top:10px" onclick="closeModal()">ساليت</button>`);
    }});
}
function savePrices(){
  S.prices.forEach((p,i)=>p.amount=Math.max(0,+$("price"+i).value||p.amount));
  save();renderHome();vibrate([30,40,60]);toast("تحفظات الأثمنة — بانت في الواجهة ✓");
}
function addTip(){
  const t=$("tipTitle").value.trim(),b=$("tipBody").value.trim();
  if(!t||!b){toast("عمر العنوان والنصيحة بجوج");return}
  S.tips.unshift({title:t,body:b});save();renderOwner();vibrate([30,40,60]);toast("تنشرات النصيحة عند الأعضاء ✓");
}
function exportCSV(kind){
  let rows;
  if(kind==="members")rows=[["الاسم","الهاتف","العرض","تاريخ الانتهاء","الأيام الباقية","الحالة"],
    ...S.members.map(m=>[m.name,m.phone,m.plan,fmtD(m.expiry),daysLeft(m),m.frozen?"مجمد":daysLeft(m)>0?"نشيط":"سالا"])];
  else rows=[["العضو","المبلغ (درهم)","التاريخ","الطريقة"],...S.payments.map(p=>[p.member,p.amount,fmtD(p.date),p.method])];
  const csv="﻿"+rows.map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(",")).join("\n");
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));
  a.download="star-fitness-"+kind+".csv";a.click();URL.revokeObjectURL(a.href);
  vibrate(25);toast("تنزلات النسخة الاحتياطية CSV");
}
function resetDemo(){
  openModal(`<h3>إعادة تعيين التجربة؟</h3><p style="color:var(--mut)">غادي ترجع البيانات التجريبية كيفما كانت في الأول.</p>
    <div style="display:flex;gap:10px;margin-top:20px"><button class="btn" style="flex:1" onclick="S=seed();save();closeModal();renderOwner();renderHome();toast('رجعات التجربة من الأول ★')">آه، عاود</button>
    <button class="btn ghost" style="flex:1" onclick="closeModal()">لا</button></div>`);
}


/* Isolate Latin tokens and numbers inside Arabic text so punctuation,
   times and prices never detach or reverse. */
(function(){
  const re=/(\d{2}\/\d{2}\/\d{4}|\d{1,2}:\d{2}(?:\s*[–-]\s*\d{1,2}:\d{2})?|\d+\/\d+|QR|CSV|\d+(?:[.,]\d+)?)/g;
  let busy=false;
  function fix(root){
    if(busy)return;busy=true;
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode:n=>{
      if(!n.nodeValue||!re.test(n.nodeValue))return NodeFilter.FILTER_REJECT;
      re.lastIndex=0;
      const p=n.parentElement;
      if(!p||p.closest("script,style,bdi,textarea,input,select,option"))return NodeFilter.FILTER_REJECT;
      return NodeFilter.FILTER_ACCEPT}});
    const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
    nodes.forEach(n=>{
      const frag=document.createDocumentFragment();let last=0,m;re.lastIndex=0;
      while((m=re.exec(n.nodeValue))){
        frag.appendChild(document.createTextNode(n.nodeValue.slice(last,m.index)));
        const b=document.createElement("bdi");b.textContent=m[0];frag.appendChild(b);
        last=m.index+m[0].length;
      }
      frag.appendChild(document.createTextNode(n.nodeValue.slice(last)));
      n.parentNode.replaceChild(frag,n);
    });
    busy=false;
  }
  fix(document.body);
  new MutationObserver(()=>fix(document.body)).observe(document.body,{childList:true,subtree:true,characterData:true});
})();

/* ================= init ================= */
renderHome();observeReveals();
document.querySelectorAll('[data-v="home"]').forEach(b=>b.classList.add("on"));
