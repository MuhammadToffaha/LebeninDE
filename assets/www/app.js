'use strict';
const N=window.Leben||null,$=s=>document.querySelector(s),V=$('#v');
const DEF={sq:false,sa:false,rate:.9,ar:true,shuf:true,dark:null,z:1};
let S={ok:{},bad:{},star:{},ex:[],pos:{},cfg:{}};
try{const r=localStorage.getItem('leben');if(r)S=Object.assign(S,JSON.parse(r))}catch(e){}
S.cfg=Object.assign({},DEF,S.cfg);
const save=()=>{try{localStorage.setItem('leben',JSON.stringify(S))}catch(e){}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const P={home:'<path d="M4 11 12 4l8 7v9h-5v-6H9v6H4z"/>',card:'<rect x="3" y="7" width="14" height="13" rx="2"/><path d="M7 4h12a2 2 0 0 1 2 2v11"/>',quiz:'<path d="M9 6h12M9 12h12M9 18h12M3 6l1.5 1.5L7 5M3 12l1.500 1.5L7 11M3 18l1.500 1.500L7 17"/>',exam:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6"/>',list:'<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',gear:'<path d="M4 7h10M18 7h2M4 17h2M10 17h10"/><circle cx="16" cy="7" r="2"/><circle cx="8" cy="17" r="2"/>',snd:'<path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.500 8.500a5 5 0 0 1 0 7M19 6a9 9 0 0 1 0 12"/>',star:'<path class="st" d="m12 3 2.700 5.700 6.300.8-4.600 4.300 1.200 6.200L12 17l-5.600 3 1.200-6.200L3 9.500l6.300-.8z"/>',x:'<path d="M6 6l12 12M18 6 6 18"/>',play:'<path d="M7 4v16l13-8z"/>',stop:'<rect x="6" y="6" width="12" height="12" rx="1"/>'};
const ic=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${P[k]}</svg>`;
let tt;const toast=m=>{const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>t.classList.remove('on'),2800)};

/* sound */
const say4=s=>s.replace(/…|\.\.\./g,'.').replace(/\//g,', ').replace(/(\d)=/g,'$1: ').replace(/z\.B\./g,'zum Beispiel').replace(/["„“]/g,'').replace(/\bbzw\./g,'beziehungsweise');
let tk=0,cb=null;
const Snd={stop(){tk++;cb=null;try{N?N.stop():speechSynthesis.cancel()}catch(e){}},
 say(t,done){Snd.stop();const id=++tk;cb=done||null;t=say4(t);
  if(N){N.speak(t,S.cfg.rate,String(id));return}
  if(!window.speechSynthesis){toast('الصوت غير متاح هنا');return}
  const u=new SpeechSynthesisUtterance(t);u.lang='de-DE';u.rate=S.cfg.rate;const v=speechSynthesis.getVoices().find(v=>/^de/i.test(v.lang));if(v)u.voice=v;u.onend=()=>Snd.done(String(id));speechSynthesis.speak(u)},
 done(id){if(+id!==tk)return;const f=cb;cb=null;f&&f()},
 err(m){cb=null;auto=false;toast(m);if(cur==='cards')cards()}};
const qtext=q=>q.q,atext=q=>q.o[q.c];

/* scopes */
const SECS=SEC.map((x,i)=>{const set=new Set(x.q),les=[];for(let k=0;k<x.q.length;k+=10)les.push(x.q.slice(k,k+10));if(les.length>1&&les[les.length-1].length<5){const l=les.pop();les[les.length-1]=les[les.length-1].concat(l)}return{id:'s'+i,n:x.a,d:x.d,f:q=>set.has(q.i),les:les.map((l,k)=>({id:`s${i}.${k}`,n:`${x.a}، درس ${k+1}`,ids:l,f:q=>l.includes(q.i)}))}});
const SC={all:{n:'كل الأسئلة',f:()=>true},bad:{n:'أخطائي',f:q=>S.bad[q.i]},star:{n:'المحفوظة',f:q=>S.star[q.i]},neu:{n:'لم أتقنها بعد',f:q=>!S.ok[q.i]}};SECS.forEach(x=>{SC[x.id]=x;SC[x.id+'b']={n:'أخطاء: '+x.n,f:q=>x.f(q)&&S.bad[q.i]};x.les.forEach(l=>SC[l.id]=l)});
const num=i=>i>300?'NRW '+(i-300):i;
const know=(q,y)=>{if(y){S.ok[q.i]=1;delete S.bad[q.i]}else{S.bad[q.i]=1;delete S.ok[q.i]}save()};
const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};

let sec=0,R=null,cur='home',scope='all',L=[],ix=0,show=false,auto=false,pick=null,ord=null,T=null,E=null,term='';
function nav(){const t=[['home','الرئيسية','home'],['cards','بطاقات','card'],['quiz','تدريب','quiz'],['exam','امتحان','exam'],['list','بحث','list']];
 $('#nav').innerHTML=t.map(x=>`<button data-a="go:${x[0]}" class="${(cur===x[0]||(cur==='sec'&&x[0]==='home'))?'on':''}">${ic(x[2])}${x[1]}</button>`).join('');$('#nav').style.display=(E&&!E.done&&cur==='exam')?'none':''}
function go(p){Snd.stop();auto=false;keep(false);cur=p;pick=null;show=false;if(p==='cards'||p==='quiz')load(scope);({home,cards,quiz,exam,list,cfg,sec:secV})[p]();nav();V.scrollTop=0}
const keep=b=>{try{N&&N.keepOn(b)}catch(e){}};
function load(s){scope=s;L=Q.filter(SC[s].f);ix=Math.min(S.pos[cur+s]||0,Math.max(0,L.length-1));pick=null;ord=null;show=false;R={n:0,ok:0}}
const spk=(k,l)=>`<button class="ib" data-a="${k}" aria-label="${l}">${ic('snd')}</button>`;
const starB=q=>`<button class="ib ${S.star[q.i]?'on':''}" data-a="star:${q.i}" aria-label="حفظ السؤال">${ic('star')}</button>`;
const qBody=q=>`<div class="de"><mark>${esc(q.k)}</mark><p class="q">${esc(q.q)}</p></div>${q.m?`<img class="im" alt="" src="img/${q.m}.webp">`:''}${S.cfg.ar?`<div class="ar">${esc(q.aq)}</div>`:''}`;
const ansB=q=>`<div class="ans"><div class="de">${esc(q.o[q.c])}</div>${S.cfg.ar?`<div class="a2">${esc(q.aa)}</div>`:''}</div>`;

function home(){const k=Q.filter(q=>S.ok[q.i]).length,b=Object.keys(S.bad).length,st=Object.keys(S.star).length,e=S.ex[S.ex.length-1];
 V.innerHTML=`<div class="top"><h1 dir="ltr" style="text-align:right">Leben in DE</h1><button class="ib" data-a="go:cfg" aria-label="الإعدادات">${ic('gear')}</button></div>
 <section class="card"><div class="big">${k} <span class="s" style="font-weight:400">من 310 أتقنتها</span></div><div class="bar" style="margin:14px 0 16px"><i style="width:${k/3.1}%"></i></div>
 <button class="b p" data-a="start:cards:neu" ${k===310?'disabled':''}>${k?'كمّل المراجعة':'ابدأ المراجعة'}</button>
 <div class="row"><button class="b no" data-a="start:quiz:bad" ${b?'':'disabled'}>أخطائي (${b})</button><button class="b" data-a="start:cards:star" ${st?'':'disabled'}>المحفوظة (${st})</button></div></section>
 ${e?`<p class="s" style="margin:14px 4px 0">آخر امتحان: ${e.s} من 33، ${e.s>=17?'ناجح':'لم تنجح بعد'}</p>`:''}
 <h2>الأقسام</h2><div class="set">${SECS.map((r,i)=>{const a=Q.filter(r.f),o=a.filter(q=>S.ok[q.i]).length;return`<button class="card" data-a="sec:${i}"><span><b>${i+1}. ${r.n}</b><br><span class="s" dir="ltr">${r.d}</span></span><span class="s">${o===a.length?'<b style="color:var(--ok)">مكتمل</b>':`${o} من ${a.length}`}</span><span class="bar"><i style="width:${o/a.length*100}%"></i></span></button>`}).join('')}</div>`}
function secV(){const x=SECS[sec],a=Q.filter(x.f),o=a.filter(q=>S.ok[q.i]).length,b=a.filter(q=>S.bad[q.i]).length;
 V.innerHTML=`<div class="top"><div><h1>${x.n}</h1><span class="s" dir="ltr">${x.d}</span></div><button class="ib" data-a="go:home" aria-label="رجوع للأقسام">${ic('x')}</button></div>
 <div class="s" style="margin-bottom:8px">أتقنت ${o} من ${a.length}</div><div class="bar"><i style="width:${o/a.length*100}%"></i></div>
 <h2>الدروس</h2><div style="display:grid;gap:12px">${x.les.map((l,k)=>{const c=l.ids.filter(i=>S.ok[i]).length;return`<section class="card"><div class="hd" style="margin:0 0 4px"><span class="n">درس ${k+1}</span><span class="s">${c===l.ids.length?'<b style="color:var(--ok)">مكتمل</b>':`${c} من ${l.ids.length}`}</span></div><div class="de s">${l.ids.slice(0,3).map(i=>esc(Q[i-1].k)).join(' · ')} …</div><div class="row"><button class="b p" data-a="fresh:cards:${l.id}">احفظ</button><button class="b" data-a="fresh:quiz:${l.id}">اختبر نفسك</button></div></section>`}).join('')}</div>
 ${x.les.length>1?`<h2>القسم كله</h2><div class="row" style="margin-top:0"><button class="b" data-a="fresh:cards:${x.id}">راجع الكل</button><button class="b" data-a="fresh:quiz:${x.id}">اختبار القسم</button></div>`:''}<div class="row"><button class="b no" data-a="fresh:quiz:${x.id}b" ${b?'':'disabled'}>أخطاء القسم (${b})</button></div>`}
function doneV(){Snd.stop();S.pos[cur+scope]=0;save();const m=/^s(\d+)(?:\.(\d+))?/.exec(scope),x=m&&SECS[m[1]],nx=x&&m[2]!=null&&x.les[+m[2]+1],qz=cur==='quiz';
 V.innerHTML=`<h1>${esc(SC[scope].n)}</h1><section class="card" style="margin-top:16px;text-align:center">${qz?`<div class="big" style="color:var(${R.ok>=R.n*.8?'--ok':'--no'})">${R.ok} من ${R.n}</div><p>${R.ok===R.n?'كل إجاباتك صحيحة':R.ok>=R.n*.8?'ممتاز، راجع أخطاءك مرة':'راجع البطاقات ثم أعد الاختبار'}</p>`:'<p style="font-weight:700;margin-top:0">خلصت البطاقات. اختبر نفسك فيها الآن.</p>'}
 <button class="b p" data-a="fresh:${qz&&nx?'cards:'+nx.id:'quiz:'+scope}">${qz&&nx?'الدرس التالي':qz?'أعد الاختبار':'اختبر نفسك'}</button><div class="row">${qz&&nx?`<button class="b" data-a="fresh:quiz:${scope}">أعد الاختبار</button>`:`<button class="b" data-a="fresh:cards:${scope}">راجع البطاقات</button>`}</div><div class="row"><button class="b" data-a="${x?'sec:'+m[1]:'go:home'}">${x?'رجوع للقسم':'الرئيسية'}</button></div></section>`;V.scrollTop=0}

const seg=()=>/^s\d/.test(scope)?`<div class="seg"><button data-a="sec:${parseInt(scope.slice(1))}">${esc(SC[scope].n)}</button></div>`:`<div class="seg">${['all','neu','bad','star'].map(s=>`<button data-a="scope:${s}" class="${scope===s?'on':''}">${SC[s].n}</button>`).join('')}<button data-a="go:home">الأقسام</button></div>`;
const empty=()=>`<div class="card" style="text-align:center"><b>${scope==='bad'?'لا توجد أخطاء':scope==='star'?'لم تحفظ أسئلة بعد':'أتقنت كل الأسئلة'}</b><p class="s">${scope==='star'?'اضغط النجمة على أي سؤال ليظهر هنا.':'اختر مجموعة أخرى من فوق.'}</p></div>`;

function cards(){const q=L[ix];if(!q){V.innerHTML=seg()+empty();return}
 V.innerHTML=(auto?'':seg())+`<div class="hd"><span class="n">سؤال ${num(q.i)} <span class="s">(${ix+1} من ${L.length})</span></span><button class="ib ${auto?'on':''}" data-a="auto" aria-label="${auto?'إيقاف الاستماع':'استماع متواصل'}">${ic(auto?'stop':'play')}</button>${spk('sq','اسمع السؤال')}${starB(q)}</div>
 <div class="card">${qBody(q)}${show?ansB(q):''}</div>
 ${auto?'<p class="s" style="text-align:center">استماع متواصل: السؤال ثم الإجابة ثم التالي</p>':show?`<div class="row"><button class="b" data-a="sa">${ic('snd')} اسمع الإجابة</button></div><div class="row"><button class="b no" data-a="know:0">لسه</button><button class="b ok" data-a="know:1">عارفها</button></div>`:`<div class="row"><button class="b p" data-a="show">أظهر الإجابة</button></div>`}
 <div class="row"><button class="b" data-a="mv:-1" ${ix?'':'disabled'}>السابق</button><button class="b" data-a="mv:1" ${ix<L.length-1?'':'disabled'}>التالي</button></div>`}
function heard(){const q=L[ix];if(q&&S.cfg.sq&&!auto)Snd.say(qtext(q))}
function move(d){Snd.stop();ix=Math.max(0,Math.min(L.length-1,ix+d));S.pos[cur+scope]=ix;save();show=false;pick=null;ord=null;cur==='cards'?cards():quiz();V.scrollTop=0;heard()}
function autoRun(){const q=L[ix];if(!auto||!q)return;show=false;cards();V.scrollTop=0;Snd.say(qtext(q),()=>{if(!auto)return;setTimeout(()=>{if(!auto)return;show=true;cards();const c=$('.ans');c&&c.scrollIntoView({block:'nearest'});Snd.say(atext(q),()=>setTimeout(()=>{if(!auto)return;if(ix<L.length-1){ix++;S.pos[cur+scope]=ix;save();autoRun()}else{auto=false;keep(false);cards()}},1400))},900)})}

function quiz(){const q=L[ix];if(!q){V.innerHTML=seg()+empty();return}
 if(!ord)ord=S.cfg.shuf&&!q.m?shuf([0,1,2,3]):[0,1,2,3];
 V.innerHTML=(pick===null?seg():'')+`<div class="hd"><span class="n">سؤال ${num(q.i)} <span class="s">(${ix+1} من ${L.length})</span></span>${spk('sq','اسمع السؤال')}${starB(q)}</div><div class="card">${qBody(q)}</div>
 ${ord.map(j=>`<button class="o ${pick===null?'':j===q.c?'r':j===pick?'w':''}" data-a="pick:${j}" ${pick===null?'':'disabled'}>${esc(q.o[j])}</button>`).join('')}
 ${pick===null?'':`<div class="row"><button class="b" data-a="sa">${ic('snd')} الإجابة</button><button class="b p" id="nx" data-a="qn">${ix<L.length-1?'التالي':'إنهاء'}</button></div>${S.cfg.ar?`<p class="ar" style="text-align:center">${esc(q.aa)}</p>`:''}`}
 ${pick===null?`<div class="row"><button class="b" data-a="mv:-1" ${ix?'':'disabled'}>السابق</button><button class="b" data-a="mv:1" ${ix<L.length-1?'':'disabled'}>تخطّي</button></div>`:''}`}

function exam(){clearInterval(T);
 if(!E){V.innerHTML=`<h1>امتحان تجريبي</h1><section class="card" style="margin-top:16px"><p style="margin:0 0 6px"><b>33 سؤالًا في 60 دقيقة</b></p><p class="s" style="margin:0 0 16px">30 سؤالًا عامًا و3 عن ولاية NRW. النجاح من 17 إجابة صحيحة، مثل الامتحان الحقيقي. الترجمة مخفية أثناء الامتحان.</p><button class="b p" data-a="exs">ابدأ الامتحان</button></section>
 ${S.ex.length?`<h2>نتائجك</h2><div class="card">${S.ex.slice(-10).reverse().map(e=>`<div class="sw"><span>${new Date(e.t).toLocaleDateString('de-DE')}</span><b style="color:var(${e.s>=17?'--ok':'--no'})">${e.s} من 33</b></div>`).join('')}</div>`:''}`;return}
 if(E.done){const w=E.q.map((q,i)=>[q,E.a[i]]).filter(x=>x[1]!==x[0].c);V.innerHTML=`<h1>${E.s>=17?'ناجح':'لم تنجح هذه المرة'}</h1><section class="card" style="margin-top:16px"><div class="big" style="color:var(${E.s>=17?'--ok':'--no'})">${E.s} من 33</div><p class="s">النجاح من 17. ${w.length?'الأخطاء أضيفت إلى «أخطائي».':'إجابات كاملة.'}</p><button class="b p" data-a="exn">رجوع للامتحانات</button></section>${w.length?`<h2>راجع أخطاءك</h2>${w.map(([q,a])=>`<div class="card" style="margin-bottom:12px"><div class="hd"><span class="n">سؤال ${num(q.i)}</span></div>${qBody(q)}${a!=null?`<div class="o w">${esc(q.o[a])}</div>`:'<p class="s">لم تُجب</p>'}${ansB(q)}</div>`).join('')}`:''}`;return}
 const q=E.q[E.i],left=()=>Math.max(0,E.end-Date.now()),f=()=>{const s=Math.ceil(left()/1000);return (s/60|0)+':'+String(s%60).padStart(2,'0')};
 V.innerHTML=`<div class="hd"><span class="n">سؤال ${E.i+1} من 33</span><b id="tm" dir="ltr">${f()}</b>${spk('sq','اسمع السؤال')}<button class="ib" data-a="exq" aria-label="خروج">${ic('x')}</button></div><div class="card"><div class="de"><p class="q" style="margin:0">${esc(q.q)}</p></div>${q.m?`<img class="im" alt="" src="img/${q.m}.webp">`:''}</div>
 ${q.o.map((o,j)=>`<button class="o ${E.a[E.i]===j?'sel':''}" data-a="exa:${j}">${E.a[E.i]===j?'● ':'○ '}${esc(o)}</button>`).join('')}
 <div class="row"><button class="b" data-a="exm:-1" ${E.i?'':'disabled'}>السابق</button>${E.i<32?`<button class="b p" data-a="exm:1">التالي</button>`:`<button class="b p" data-a="exf">سلّم الامتحان</button>`}</div>
 <div class="dots">${E.q.map((_,i)=>`<button data-a="exj:${i}" class="${E.a[i]!=null?'d':''} ${i===E.i?'c':''}">${i+1}</button>`).join('')}</div>${E.i<32?`<div class="row"><button class="b" data-a="exf">سلّم الامتحان</button></div>`:''}`;
 T=setInterval(()=>{if(!left()){finish();return}const t=$('#tm');if(t)t.textContent=f()},1000)}
function finish(){clearInterval(T);Snd.stop();E.done=true;E.s=E.q.filter((q,i)=>E.a[i]===q.c).length;E.q.forEach((q,i)=>know(q,E.a[i]===q.c));S.ex.push({t:Date.now(),s:E.s});save();exam();nav();V.scrollTop=0}

function rows(){const t=term.trim().toLowerCase();const r=Q.filter(q=>!t||String(num(q.i)).toLowerCase()===t||(t.length>1&&!/^\d+$/.test(t)&&(q.k+q.q+q.o[q.c]+q.aq+q.aa).toLowerCase().includes(t)));
 return r.length?r.map(q=>`<div class="li"><span class="no">${q.i>300?'N'+(q.i-300):q.i}</span><div><div class="de"><mark>${esc(q.k)}</mark><div class="g">${esc(q.o[q.c])}</div></div>${S.cfg.ar?`<div class="s">${esc(q.aa)}</div>`:''}</div><button class="ib" data-a="ls:${q.i}" aria-label="اسمع السؤال والإجابة">${ic('snd')}</button></div>`).join(''):'<p class="s" style="text-align:center">لا توجد نتائج. جرّب كلمة أخرى أو رقم السؤال.</p>'}
function list(){V.innerHTML=`<input id="f" type="search" placeholder="كلمة ألمانية أو عربية أو رقم" aria-label="بحث" value="${esc(term)}"><div id="r">${rows()}</div>`;$('#f').oninput=e=>{term=e.target.value;$('#r').innerHTML=rows()}}

function cfg(){const c=S.cfg,sw=(k,t,s)=>`<button class="sw" role="switch" aria-checked="${!!c[k]}" data-a="tg:${k}"><span>${t}${s?`<br><span class="s">${s}</span>`:''}</span><span class="t ${c[k]?'on':''}"></span></button>`;
 V.innerHTML=`<div class="top"><h1>الإعدادات</h1><button class="ib" data-a="go:home" aria-label="إغلاق">${ic('x')}</button></div>
 <h2>الصوت</h2><div class="card" style="padding:4px 18px">${sw('sq','نطق السؤال تلقائيًا','عند فتح كل سؤال')}${sw('sa','نطق الإجابة تلقائيًا','عند ظهور الإجابة الصحيحة')}</div>
 <p class="s" style="margin:14px 4px 8px">سرعة الصوت</p><div class="seg">${[[.7,'بطيء'],[.9,'متوسط'],[1.05,'عادي']].map(r=>`<button data-a="rate:${r[0]}" class="${c.rate===r[0]?'on':''}">${r[1]}</button>`).join('')}<button data-a="test">جرّب الصوت</button></div>
 ${N?'<button class="b" data-a="tts">تثبيت الصوت الألماني</button>':''}
 <h2>العرض</h2><div class="card" style="padding:4px 18px">${sw('ar','الترجمة العربية')}${sw('dark','الوضع الليلي')}${sw('shuf','خلط ترتيب الإجابات','في التدريب فقط')}</div>
 <p class="s" style="margin:14px 4px 8px">حجم الخط</p><div class="seg">${[[.9,'صغير'],[1,'عادي'],[1.18,'كبير'],[1.36,'كبير جدًا']].map(r=>`<button data-a="z:${r[0]}" class="${c.z===r[0]?'on':''}">${r[1]}</button>`).join('')}</div>
 <h2>التقدم</h2><button class="b no" data-a="reset">${resetAsk?'اضغط مرة ثانية لمسح كل التقدم':'مسح التقدم'}</button>
 ${N&&N.update()?`<button class="b p" style="margin-top:12px" data-a="upd">تحديث إلى ${N.update()}</button>`:''}<p class="s" style="text-align:center;margin:26px 0 0">الأسئلة من كتالوج BAMF، نسخة 07.05.2025. التطبيق غير رسمي.</p>
 <p class="s" dir="ltr" style="text-align:center;margin:10px 0 0">Version ${N?N.version():'1.0.1'}<br>Designed by Muhammad Toffaha</p>`}
let resetAsk=false;
function look(){const c=S.cfg;if(c.dark===null)c.dark=matchMedia('(prefers-color-scheme:dark)').matches;document.documentElement.classList.toggle('dark',c.dark);document.documentElement.style.setProperty('--z',c.z);try{N&&N.bars(c.dark)}catch(e){}}

const A={go,scope(s){Snd.stop();load(s);cur==='cards'?cards():quiz();heard()},sec(i){sec=+i;go('sec')},fresh(p,s){S.pos[p+s]=0;scope=s;go(p);heard()},start(p,s){scope=s;go(p);heard()},
 sq(){Snd.say(qtext(cur==='exam'?E.q[E.i]:L[ix]))},sa(){Snd.say(atext(L[ix]))},
 star(i){S.star[i]?delete S.star[i]:S.star[i]=1;save();cur==='cards'?cards():quiz()},
 show(){show=true;cards();$('.ans').scrollIntoView({block:'nearest'});S.cfg.sa&&Snd.say(atext(L[ix]))},
 know(y){know(L[ix],+y);if(ix<L.length-1)move(1);else doneV()},
 mv(d){move(+d)},auto(){auto=!auto;keep(auto);if(auto)autoRun();else{Snd.stop();cards()}},
 pick(j){pick=+j;const q=L[ix];R.n++;if(pick===q.c)R.ok++;know(q,pick===q.c);quiz();$('#nx').scrollIntoView({block:'nearest'});S.cfg.sa&&Snd.say(atext(q))},
 qn(){if(ix<L.length-1)move(1);else doneV()},
 exs(){E={q:shuf(Q.filter(q=>q.i<301)).slice(0,30).concat(shuf(Q.filter(q=>q.i>300)).slice(0,3)),a:[],i:0,end:Date.now()+36e5};exam();nav();V.scrollTop=0},
 exa(j){E.a[E.i]=+j;const s=V.scrollTop;exam();V.scrollTop=s},exm(d){Snd.stop();E.i+=+d;exam();V.scrollTop=0},exj(i){Snd.stop();E.i=+i;exam();V.scrollTop=0},
 exf(){const m=33-E.a.filter(x=>x!=null).length;if(m&&!E.sure){E.sure=1;toast(`باقي ${m} بلا إجابة. اضغط مرة ثانية للتسليم`);setTimeout(()=>{if(E)E.sure=0},3000);return}finish()},
 exq(){if(!E.quit){E.quit=1;toast('اضغط مرة ثانية للخروج من الامتحان');setTimeout(()=>{if(E)E.quit=0},3000);return}clearInterval(T);Snd.stop();E=null;exam();nav()},exn(){E=null;exam();nav();V.scrollTop=0},
 ls(i){const q=Q[i-1];Snd.say(qtext(q),()=>setTimeout(()=>Snd.say(atext(q)),500))},
 tg(k){S.cfg[k]=!S.cfg[k];save();look();cfg()},rate(r){S.cfg.rate=+r;save();cfg();A.test()},z(z){S.cfg.z=+z;save();look();cfg()},test(){Snd.say('Einigkeit und Recht und Freiheit')},tts(){N.installVoice()},upd(){N.installUpdate()},
 reset(){if(!resetAsk){resetAsk=true;cfg();setTimeout(()=>{resetAsk=false;cur==='cfg'&&cfg()},4000);return}resetAsk=false;S.ok={};S.bad={};S.star={};S.ex=[];S.pos={};save();cfg();toast('تم مسح التقدم')}};
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||b.disabled)return;const [f,...a]=b.dataset.a.split(':');A[f](...a)});
window.App={back(){if(E&&!E.done&&cur==='exam'){A.exq();return true}if((cur==='cards'||cur==='quiz')&&/^s\d/.test(scope)){A.sec(parseInt(scope.slice(1)));return true}if(cur!=='home'){go('home');return true}return false},pause(){if(auto){auto=false;keep(false);Snd.stop();cur==='cards'&&cards()}else Snd.stop()},ttsDone:Snd.done,ttsErr:Snd.err};
look();go('home');
