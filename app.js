(()=>{
'use strict';
const $=(s,r=document)=>r.querySelector(s), app=$('#app');
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const KEY='kameo-v1';
let S={xp:0,done:{},days:[],errors:{},mute:false,free:false};
try{Object.assign(S,JSON.parse(localStorage.getItem(KEY))||{})}catch(e){}
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
const day=(d=new Date())=>[d.getFullYear(),d.getMonth()+1,d.getDate()].join('-');
const streak=()=>{let n=0,d=new Date();if(!S.days.includes(day(d)))d.setDate(d.getDate()-1);while(S.days.includes(day(d))){n++;d.setDate(d.getDate()-1)}return n};
const level=x=>Math.floor(x/200)+1;
const ALL=THEMES.flatMap(t=>t.lecons.map(l=>({l,t})));

/* sons synthétisés */
let ac;
function tone(f,at,dur,type='triangle',vol=.16){
 const o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+at;
 o.type=type;o.frequency.setValueAtTime(f,t);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.015);g.gain.exponentialRampToValueAtTime(.001,t+dur);
 o.connect(g).connect(ac.destination);o.start(t);o.stop(t+dur+.05);
}
const SOUNDS={tap:[[520,0,.06]],ok:[[660,0,.12],[880,.09,.22]],ko:[[220,0,.18,'sawtooth',.08],[165,.14,.28,'sawtooth',.08]],hint:[[740,0,.1,'sine'],[555,.08,.2,'sine']],win:[[523,0,.15],[659,.12,.15],[784,.24,.15],[1047,.36,.5]],lvl:[[392,0,.12],[523,.1,.12],[659,.2,.12],[784,.3,.12],[1047,.42,.7],[1319,.5,.7,'sine']]};
function sound(n){if(S.mute)return;try{ac=ac||new(window.AudioContext||window.webkitAudioContext)();ac.resume();SOUNDS[n].forEach(a=>tone(...a))}catch(e){}}
const buzz=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};

/* confettis */
const cv=$('#fx'),cx=cv.getContext('2d');let bits=[],raf;
function confetti(n=120){
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 cv.width=innerWidth;cv.height=innerHeight;
 for(let i=0;i<n;i++)bits.push({x:innerWidth/2,y:innerHeight*.45,vx:(Math.random()-.5)*14,vy:-Math.random()*15-3,r:Math.random()*6,c:['#FFC857','#6C55E0','#7BF0D6','#FF7A93','#12805C'][i%5],life:100+Math.random()*50});
 cancelAnimationFrame(raf);
 (function tick(){cx.clearRect(0,0,cv.width,cv.height);bits=bits.filter(b=>--b.life>0&&b.y<cv.height+20);
  for(const b of bits){b.vy+=.4;b.vx*=.98;b.x+=b.vx;b.y+=b.vy;b.r+=.15;cx.save();cx.translate(b.x,b.y);cx.rotate(b.r);cx.scale(1,Math.cos(b.r*2));cx.fillStyle=b.c;cx.fillRect(-4,-6,8,12);cx.restore()}
  if(bits.length)raf=requestAnimationFrame(tick)})();
}
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,2200)}

/* Kaméo : il prend la couleur du thème */
const SKINS={home:['#A99BFF','#6C55E0','#33257F'],cyber:['#FF8595','#E03A5C','#8C1440'],sql:['#A99BFF','#6C55E0','#33257F'],web:['#FFC46B','#E8871E','#8A4A05'],php:['#48E0C4','#1FA6A6','#0D5C75'],java:['#E9A77B','#B8602F','#6B2E12'],kt:['#E59BFF','#A247D6','#57197F'],it:['#7CB8EA','#2F7FB5','#12425F']};
let uid=0;
function kameo(skin='home',mini){
 const [a,b,c]=SKINS[skin]||SKINS.home,g='g'+(++uid);
 return `<div class="kbox"><svg class="kameo${mini?' mini':''}" viewBox="0 0 270 220" role="img" aria-label="Kaméo le caméléon">
<defs><linearGradient id="${g}" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="${a}"/><stop offset=".55" stop-color="${b}"/><stop offset="1" stop-color="${c}"/></linearGradient></defs>
<path d="M8 188C70 176 160 196 252 172" fill="none" stroke="#7A4A32" stroke-width="13" stroke-linecap="round"/><path d="M30 185q-8-28-28-30q2 28 28 30zM228 178q6 30 30 28q-4-28-30-28z" fill="#5BA55B"/>
<g class="tail"><path d="M82 138C42 132 18 162 34 194C50 222 98 214 94 188C91 170 64 168 62 186C61 196 74 200 78 192" fill="none" stroke="url(#${g})" stroke-width="15" stroke-linecap="round"/></g>
<g class="body"><path class="tongue" d="M236 110q20-4 34 6" fill="none" stroke="#FF5C7A" stroke-width="7" stroke-linecap="round"/>
<path d="M66 150C62 92 108 62 148 74C166 40 196 20 208 30C206 46 210 56 224 66C244 80 254 100 240 112C224 126 200 122 188 130C178 160 150 178 116 176C90 176 70 168 66 150Z" fill="url(#${g})"/>
<path d="M92 160C112 176 158 170 180 134C166 146 120 152 92 160Z" fill="#fff" opacity=".6"/><path d="M188 112q22 8 50-4" fill="none" stroke="#1D1450" stroke-width="4" stroke-linecap="round"/>
<path d="M70 118l-9-9 13-1-6-13 14 4 0-14 12 9 7-13 7 12 11-9 3 13" fill="#FFC857"/><g fill="#FFC857"><circle cx="104" cy="112" r="7"/><circle cx="126" cy="132" r="10"/><circle cx="98" cy="142" r="5"/><circle cx="150" cy="106" r="5"/></g>
<circle cx="192" cy="72" r="30" fill="${a}" stroke="${c}" stroke-width="3"/><circle cx="192" cy="72" r="19" fill="#fff"/><g class="eye"><circle cx="195" cy="73" r="11" fill="#0B2233"/><circle cx="199" cy="68" r="4" fill="#fff"/></g>
<ellipse class="lid" cx="192" cy="72" rx="29" ry="30" fill="${b}"/><circle cx="232" cy="92" r="3" fill="#1D1450"/></g>
<path d="M112 164q-6 18-16 22M112 186l-12 6M112 180l2 12M164 156q2 18 14 24M178 180l-8 11M178 180l10 9" fill="none" stroke="${b}" stroke-width="10" stroke-linecap="round"/></svg></div>`;
}
function mood(m){const k=$('.kameo');if(!k)return;k.classList.remove('happy','sad','party');void k.getBoundingClientRect();k.classList.add(m)}
addEventListener('pointermove',e=>{for(const k of document.querySelectorAll('.kameo')){
 const r=k.getBoundingClientRect(),dx=(e.clientX-r.left-r.width*.7)/innerWidth,dy=(e.clientY-r.top-r.height*.33)/innerHeight;
 const eye=$('.eye',k);if(eye)eye.setAttribute('transform',`translate(${Math.max(-6,Math.min(6,dx*30))} ${Math.max(-6,Math.min(6,dy*30))})`);
 k.style.transform=`rotateY(${Math.max(-16,Math.min(16,dx*40))}deg) rotateX(${Math.max(-10,Math.min(10,-dy*24))}deg)`}});
app.addEventListener('click',e=>{if(e.target.closest('.kameo')){sound('ok');mood('happy')}});

function paint(html){app.innerHTML=html;scrollTo(0,0)}
const on=(s,f)=>{const e=$(s);if(e)e.onclick=f};
function top(){const in_=S.xp%200;return `<header><div class="row"><span class="grow">Niveau ${level(S.xp)}</span><span>Série ${streak()} j</span><span>${S.xp} XP</span><button class="small" id="mute" aria-pressed="${!S.mute}">Son ${S.mute?'coupé':'actif'}</button></div><div class="row"><div class="bar"><i style="width:${in_/2}%"></i></div><small>${in_} / 200</small></div></header>`}
function wireTop(again){on('#mute',()=>{S.mute=!S.mute;save();sound('tap');again()})}

function home(){
 const done=Object.keys(S.done).length, nerr=Object.keys(S.errors).length;
 paint(top()+kameo('home')+`<h1>Prêt à t'entraîner ?</h1><p>${done} leçons réussies sur ${ALL.length}.</p>
 ${done||nerr?`<button class="btn" id="rev">Réviser (${nerr?nerr+' erreurs à revoir':'10 questions au hasard'})</button>`:''}
 ${THEMES.map((t,i)=>{const d=t.lecons.filter(l=>S.done[l.id]).length;return `<button class="theme" data-t="${i}"><span class="badge" style="background:${t.couleur}">${t.code}</span><span class="grow">${esc(t.nom)}<span class="row"><span class="bar"><i style="width:${d/t.lecons.length*100}%;background:${t.couleur}"></i></span><small>${d}/${t.lecons.length}</small></span></span></button>`}).join('')}
 <div class="row"><button class="small grow" id="free" aria-pressed="${S.free}">Mode libre : ${S.free?'oui':'non'}</button><button class="small grow" id="reset">Remettre à zéro</button></div>`);
 wireTop(home);
 app.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{sound('tap');path(THEMES[b.dataset.t])});
 on('#rev',revision);
 on('#free',()=>{S.free=!S.free;save();toast(S.free?'Toutes les leçons sont ouvertes':'Parcours progressif');home()});
 let armed=false;on('#reset',()=>{if(!armed){armed=true;$('#reset').textContent='Touche encore pour effacer';return}S={xp:0,done:{},days:[],errors:{},mute:S.mute,free:false};save();home()});
}

function path(t){
 const first=t.lecons.findIndex(l=>!S.done[l.id]);
 paint(top()+`<button class="small" id="back">Retour aux thèmes</button>${kameo(t.id)}<h1>${esc(t.nom)}</h1><div class="path">${t.lecons.map((l,i)=>{const d=S.done[l.id],n=i===first,open=d||n||S.free;return `<div class="step" style="translate:${Math.round(Math.sin(i*1.3)*60)}px 0"><button class="node ${d?'done':n?'next':''}" data-l="${i}" ${open?'':'disabled'} aria-label="${esc(l.t)}${d?', réussie':open?'':', verrouillée'}">${d?'<svg width="38" height="38" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 13l4.5 4.5L19 7.5" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/></svg>':i+1}</button><span>${esc(l.t)}</span></div>`}).join('')}</div>`);
 wireTop(()=>path(t));on('#back',home);
 app.querySelectorAll('[data-l]').forEach(b=>b.onclick=()=>{sound('tap');course(t,t.lecons[b.dataset.l])});
}

const quit=t=>`<button class="small" id="quit">Quitter</button>`;
function course(t,l){
 paint(quit()+`<small style="color:${t.couleur}">${esc(t.nom)} · cours rapide</small><h1>${esc(l.t)}</h1>${l.c.map(p=>`<p>${esc(p)}</p>`).join('')}<pre>${esc(l.x)}</pre><div class="row">${kameo(t.id,true)}<div class="tip grow"><b>Réflexe de pro :</b> ${esc(l.r)}</div></div><button class="btn" id="go">Passer au quiz</button>`);
 on('#quit',()=>path(t));
 on('#go',()=>{sound('tap');quiz(t,l.q.map((q,i)=>({q,key:l.id+':'+i,skin:t.id})),()=>defi(t,l),()=>path(t))});
}

function quiz(t,list,end,leave){
 const queue=shuffle(list),total=queue.length;let ok=0;
 (function next(){
  if(!queue.length)return end();
  const item=queue.shift(),[q,choices,good]=item.q,opts=shuffle(choices.map((c,i)=>({c,g:good.includes(i)}))),sel=new Set();
  paint(quit()+`<div class="bar"><i style="width:${ok/total*100}%;background:var(--ok)"></i></div>${kameo(item.skin,true)}<h2>${esc(q)}</h2><p style="color:var(--soft)">Une ou plusieurs réponses.</p>${opts.map((o,i)=>`<button class="opt" data-i="${i}" aria-pressed="false">${esc(o.c)}</button>`).join('')}<div id="fb" role="status"></div><button class="btn" id="check" disabled>Vérifier</button>`);
  on('#quit',leave);
  const btns=[...app.querySelectorAll('[data-i]')];
  btns.forEach(b=>b.onclick=()=>{const i=+b.dataset.i;sel.has(i)?sel.delete(i):sel.add(i);b.setAttribute('aria-pressed',sel.has(i));$('#check').disabled=!sel.size;sound('tap')});
  let checked=false;
  on('#check',()=>{
   if(checked)return next();checked=true;
   const win=opts.every((o,i)=>o.g===sel.has(i));
   btns.forEach((b,i)=>{b.disabled=true;if(opts[i].g)b.classList.add('right');else if(sel.has(i))b.classList.add('wrong')});
   if(win){ok++;delete S.errors[item.key]}else{S.errors[item.key]=1;queue.push(item)}
   save();sound(win?'ok':'ko');buzz(win?30:[60,40,60]);mood(win?'happy':'sad');
   $('#fb').innerHTML=`<div class="pop ${win?'good':'bad'}">${win?'Bien joué !':'Pas encore. Les bonnes réponses sont en vert, la question reviendra.'}</div>`;
   const c=$('#check');c.textContent='Continuer';c.classList.toggle('ok',win);
  });
 })();
}

function revision(){
 const byKey={};ALL.forEach(({l,t})=>l.q.forEach((q,i)=>byKey[l.id+':'+i]={q,key:l.id+':'+i,skin:t.id,done:!!S.done[l.id]}));
 let list=Object.keys(S.errors).map(k=>byKey[k]).filter(Boolean);
 if(!list.length)list=Object.values(byKey).filter(x=>x.done);
 if(!list.length)return home();
 quiz(null,shuffle(list).slice(0,10),()=>finish(15,'Révision terminée',home),home);
}

function finish(xp,title,after){
 const before=level(S.xp);S.xp+=xp;if(!S.days.includes(day()))S.days.push(day());save();
 const up=level(S.xp)>before;
 paint(top()+kameo('home')+`<h1 class="pop">${up?'Niveau '+level(S.xp)+' !':title}</h1><div class="good">+${xp} XP${up?'. Ta barre est pleine, bien joué.':''}</div><button class="btn" id="go">Continuer</button>`);
 wireTop(()=>{});on('#mute',null);
 sound(up?'lvl':'win');buzz([40,40,90]);mood('party');confetti(up?220:110);
 on('#go',after);
}

/* défis */
const strip=s=>s.replace(/\/\*[\s\S]*?\*\/|(^|\s)\/\/.*$/gm,'$1').replace(/<!--[\s\S]*?-->/g,'');
let sqlP;
function loadSQL(){return sqlP=sqlP||new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.10.3/sql-asm.js';s.onload=()=>window.initSqlJs().then(res,rej);s.onerror=()=>{sqlP=null;rej(new Error('Le moteur SQL ne charge pas. Vérifie ta connexion.'))};document.head.appendChild(s)})}
async function runSQL(d,code){
 const SQL=await loadSQL(),db=new SQL.Database();
 try{db.run(d.setup);const r=db.exec(code);return d.check?db.exec(d.check):r}finally{db.close()}
}
const table=r=>r.length?r.map(x=>x.columns.join(' | ')+'\n'+x.values.map(v=>v.join(' | ')).join('\n')).join('\n\n'):'Aucune ligne renvoyée.';
const WORKER=`onmessage=e=>{const[code,tests]=e.data;postMessage(tests.map(([x])=>{try{return{v:JSON.stringify(new Function(code+'\\nreturn '+x)())}}catch(err){return{e:String(err.message||err)}}}))}`;
function direct(code,tests){return tests.map(([x])=>{try{return{v:JSON.stringify(new Function(code+'\nreturn '+x)())}}catch(e){return{e:String(e.message||e)}}})}
function runJS(code,tests){return new Promise(res=>{let w;try{w=new Worker(URL.createObjectURL(new Blob([WORKER],{type:'text/javascript'})))}catch(e){return res(direct(code,tests))}
 const to=setTimeout(()=>{w.terminate();res(tests.map(()=>({e:'Temps dépassé : boucle infinie ?'})))},2000);
 w.onmessage=e=>{clearTimeout(to);w.terminate();res(e.data)};w.onerror=()=>{clearTimeout(to);w.terminate();res(direct(code,tests))};w.postMessage([code,tests])})}

function reward(t,l,xp){
 const first=!S.done[l.id];S.done[l.id]=1;
 finish(first?20+xp:5,'Leçon réussie',()=>path(t));
}
function defi(t,l){
 const d=l.d;
 if(d.k==='talk')return talk(t,l);
 if(d.k==='pick')return pick(t,l);
 let hints=0,shown=false;
 const value=()=>shown?0:50-hints*10;
 const lang=d.k==='sql'?'SQL':d.k==='js'?'JavaScript':d.lang;
 paint(quit()+`<div class="row"><span class="grow">Défi ${esc(lang)}</span><span class="tip" id="gain">Gain : 50 XP</span></div>${kameo(t.id,true)}<h2>${esc(d.e)}</h2>
 ${d.k==='js'?`<div class="card mono">${d.tests.map(([x,w])=>`<div>${esc(x)} → ${esc(JSON.stringify(w))}</div>`).join('')}</div>`:''}
 ${d.k==='code'&&lang!=='HTML'&&lang!=='CSS'?`<p class="tip">Ici le code est relu par des règles, il n'est pas exécuté.</p>`:''}
 <label for="code">Ton code</label><textarea id="code" spellcheck="false" autocapitalize="off" autocomplete="off">${esc(d.start)}</textarea>
 <div class="row" id="keys">${['{','}','(',')',';',"'",'"','$','=','->','<','>','[',']'].map(k=>`<button class="small" data-k="${esc(k)}">${esc(k)}</button>`).join('')}</div>
 <div id="out" role="status"></div><div id="hints" style="display:flex;flex-direction:column;gap:8px"></div>
 <div class="row"><button class="grow" id="hint">Indice (−10 XP)</button><button class="btn grow" id="run" style="width:auto">${d.k==='code'?'Vérifier':'Exécuter'}</button></div><div id="after"></div>`);
 on('#quit',()=>path(t));
 const ta=$('#code');
 app.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>{ta.setRangeText(b.dataset.k,ta.selectionStart,ta.selectionEnd,'end');ta.focus()});
 ta.oninput=()=>{$('#after').innerHTML=''};
 on('#hint',()=>{
  sound('hint');
  if(hints<3){$('#hints').insertAdjacentHTML('beforeend',`<div class="tip pop">${esc(d.h[hints])}</div>`);hints++;if(hints===3)$('#hint').textContent='Voir la solution (0 XP de défi)'}
  else{shown=true;$('#hints').insertAdjacentHTML('beforeend',`<pre class="pop">${esc(d.sol)}</pre>`);$('#hint').disabled=true}
  $('#gain').textContent=`Gain : ${value()} XP`;
 });
 on('#run',async()=>{
  const code=ta.value,out=$('#out'),btn=$('#run');btn.disabled=true;let win=false,html='';
  try{
   if(d.k==='sql'){
    const mine=await runSQL(d,code),ref=await runSQL(d,d.sol);
    win=JSON.stringify(mine.map(x=>x.values))===JSON.stringify(ref.map(x=>x.values));
    html=`<pre>${esc(table(mine))}</pre><div class="${win?'good':'bad'}">${win?'Résultat conforme.':'Le résultat diffère de l\'attendu. Relis l\'énoncé.'}</div>`;
   }else if(d.k==='js'){
    const r=await runJS(code,d.tests);
    const lines=r.map((x,i)=>{const ok=x.v===JSON.stringify(d.tests[i][1]);return{ok,txt:`${d.tests[i][0]} → ${x.e||x.v}`}});
    win=lines.every(x=>x.ok);
    html=`<div class="card mono">${lines.map(x=>`<div style="color:var(--${x.ok?'ok':'ko'})">${x.ok?'Réussi':'Raté'} : ${esc(x.txt)}</div>`).join('')}</div>`;
   }else{
    const c=strip(code),miss=[...d.must.filter(([r])=>!r.test(c)),...d.ban.filter(([r])=>r.test(c))];
    win=!miss.length;
    html=win?`<div class="good">Tout y est. Compare avec une solution possible :</div><pre>${esc(d.sol)}</pre>`:`<div class="bad">Il reste ${miss.length} point${miss.length>1?'s':''}. Premier : ${esc(miss[0][1])}.</div>`;
   }
  }catch(e){html=`<div class="bad mono">${esc(e.message)}</div>`}
  if(!out.isConnected)return;
  btn.disabled=false;out.innerHTML=html;sound(win?'ok':'ko');mood(win?'happy':'sad');buzz(win?30:[60,40,60]);
  $('#after').innerHTML=win?'<button class="btn ok pop" id="valid">Valider le défi</button>':'';
  on('#valid',()=>reward(t,l,value()));
 });
}

const WHO={payet:['Mme Payet, cabinet comptable','payet.svg','payet-inquiete.svg'],hoarau:['M. Hoarau, commerçant','hoarau.svg'],sarah:['Sarah, cheffe d\'équipe','sarah.svg']};
function talk(t,l){
 const d=l.d,[name,img,sad]=WHO[d.who];let i=0,errors=0,typing;
 paint(quit()+`<div class="row"><span class="grow">Cas client</span><span id="step"></span></div><div class="bubble" id="bubble" aria-live="polite"></div><img class="who" id="who" src="${img}" alt="${esc(name)}"><p style="text-align:center">${esc(name)}</p><div id="answers" style="display:flex;flex-direction:column;gap:12px"></div>`);
 on('#quit',()=>{clearInterval(typing);path(t)});
 const say=text=>{clearInterval(typing);const b=$('#bubble');if(!b)return;let n=0;typing=setInterval(()=>{if(!b.isConnected)return clearInterval(typing);b.textContent=text.slice(0,n+=2);if(n>=text.length)clearInterval(typing)},22)};
 (function step(){
  if(i>=d.steps.length){$('#step').textContent='Résolu';say(d.end);sound('ok');$('#answers').innerHTML='<button class="btn ok" id="valid">Clore le ticket</button>';return on('#valid',()=>reward(t,l,Math.max(20,50-errors*10)))}
  const [q,good,b1,r1,b2,r2]=d.steps[i],opts=shuffle([[good,''],[b1,r1],[b2,r2]]);
  $('#step').textContent=`${i+1} / ${d.steps.length}`;say(q);
  $('#answers').innerHTML=opts.map((o,n)=>`<button class="opt" data-a="${n}">${esc(o[0])}</button>`).join('');
  app.querySelectorAll('[data-a]').forEach(b=>b.onclick=()=>{
   const [,reply]=opts[b.dataset.a],w=$('#who');
   if(reply){errors++;b.classList.add('wrong');b.disabled=true;say(reply);sound('ko');buzz([60,40,60]);if(sad)w.src=sad;w.classList.remove('sad');void w.offsetWidth;w.classList.add('sad')}
   else{w.src=img;w.classList.remove('sad');sound('ok');i++;step()}
  });
 })();
}
function pick(t,l){
 const d=l.d;let sel=new Set(),att=-1,hints=0;
 paint(quit()+`<div class="row"><span class="grow">Analyse de journaux</span><span class="tip" id="gain">Gain : 50 XP</span></div>${kameo(t.id,true)}<h2>${esc(d.e)}</h2>${d.lines.map((x,i)=>`<button class="opt mono" data-i="${i}" aria-pressed="false">${esc(x[0])}</button>`).join('')}<h2>${esc(d.ask)}</h2><div class="row">${d.opts.map((o,i)=>`<button class="opt grow" style="width:auto" data-o="${i}" aria-pressed="false">${esc(o)}</button>`).join('')}</div><div id="out" role="status"></div><div id="hints"></div><div class="row"><button class="grow" id="hint">Indice (−10 XP)</button><button class="btn grow" style="width:auto" id="run">Analyser</button></div>`);
 on('#quit',()=>path(t));
 app.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{const i=+b.dataset.i;sel.has(i)?sel.delete(i):sel.add(i);b.setAttribute('aria-pressed',sel.has(i));sound('tap')});
 app.querySelectorAll('[data-o]').forEach(b=>b.onclick=()=>{att=+b.dataset.o;app.querySelectorAll('[data-o]').forEach(x=>x.setAttribute('aria-pressed',x===b));sound('tap')});
 on('#hint',()=>{$('#hints').insertAdjacentHTML('beforeend',`<div class="tip pop">${esc(d.h[hints++])}</div>`);sound('hint');$('#gain').textContent=`Gain : ${50-hints*10} XP`;if(hints>=3)$('#hint').disabled=true});
 on('#run',()=>{
  const win=att===d.good&&d.lines.every((x,i)=>x[1]===sel.has(i));
  $('#out').innerHTML=`<div class="${win?'good':'bad'} pop">${esc(win?d.why:'Pas encore. Vérifie les lignes choisies et le type d\'attaque.')}</div>`;
  sound(win?'ok':'ko');mood(win?'happy':'sad');
  if(win){const b=$('#run');b.textContent='Valider';b.classList.add('ok');b.onclick=()=>reward(t,l,50-hints*10)}
 });
}
home();
if('serviceWorker' in navigator && document.documentElement.dataset.pwa){navigator.serviceWorker.register('sw.js').catch(()=>{})}
})();
