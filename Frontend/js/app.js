/* ---------- Config ---------- */
const sameOrigin=['5145','7145'].includes(location.port)||location.protocol==='https:';
const API=(localStorage.getItem('eduhub_api')||window.EDUHUB_API||(sameOrigin?location.origin:'http://localhost:5145')).replace(/\/$/,'');

/* ---------- Helpers ---------- */
const $=s=>document.querySelector(s),app=$('#app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>n>0?'$'+Number(n).toFixed(2):'Free';
const dur=s=>{const m=Math.max(1,Math.round(s/60));return m>=60?Math.floor(m/60)+' h '+(m%60)+' min':m+' min'};
const fd=d=>new Date(d).toLocaleDateString(undefined,{dateStyle:'medium'});
const flat=a=>a.flatMap(c=>[c,...(c.subCategories||[])]);
const pl=(n,w)=>n+' '+w+(n==1?'':'s');
const stars=n=>'<span class="star">'+'★'.repeat(Math.round(n))+'☆'.repeat(5-Math.round(n))+'</span>';
const hues=['#6C7CFF','#FF8FB1','#3CD3BC','#9A7BFF','#FFB347','#5BB8FF'];
const grads=[['#8E9BFF','#C3B4FF'],['#FFA3C0','#FFD0A6'],['#58DCC8','#8ED3FF'],['#B49BFF','#FFB3D6'],['#FFC470','#FF9FA8'],['#7CCBFF','#9FA9FF']];
const tile=(id,t)=>`<span class="tile" style="background:${hues[id%6]}">${esc((t||'?')[0])}</span>`;
const LOGO=`<svg viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="lg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#6C7CFF"/><stop offset="1" stop-color="#FF8FB1"/></linearGradient></defs><rect width="64" height="64" rx="19" fill="url(#lg)"/><path d="M32 14 8 26l24 12 24-12z" fill="#fff"/><path d="M17 34v10c9 8 21 8 30 0V34l-15 7.500z" fill="#FFE08A"/><circle cx="52" cy="30" r="3.500" fill="#FFE08A"/><path d="M52 30v13" stroke="#FFE08A" stroke-width="2.500" stroke-linecap="round"/></svg>`;
const cover=(id,t)=>{const [a,b]=grads[id%6],k=id%4,w='rgba(255,255,255,.34)',
 sh=[`<circle cx="160" cy="34" r="64" fill="${w}"/><circle cx="46" cy="112" r="40" fill="#FFE08A" opacity=".9"/><rect x="92" y="62" width="54" height="54" rx="12" fill="#fff" opacity=".85" transform="rotate(14 119 89)"/>`,
 `<path d="M0 88Q50 38 100 88T200 88V130H0Z" fill="${w}"/><circle cx="150" cy="36" r="24" fill="#FFE08A"/><path d="M0 110Q50 70 100 110T200 110V130H0Z" fill="#fff" opacity=".4"/>`,
 `<rect x="112" y="-14" width="64" height="170" rx="14" fill="${w}" transform="rotate(20 144 70)"/><circle cx="52" cy="86" r="30" fill="#fff" opacity=".85"/><circle cx="52" cy="86" r="14" fill="${a}"/>`,
 `${[0,1,2,3,4].map(i=>`<rect x="${88+i*22}" y="${96-i*14}" width="15" height="${40+i*14}" rx="5" fill="#fff" opacity="${.45+i*.12}"/>`).join('')}<circle cx="40" cy="38" r="22" fill="#FFE08A"/>`][k];
 return `<span class="cover" style="background:linear-gradient(135deg,${a},${b})"><svg viewBox="0 0 200 125" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${sh}</svg><b>${esc((t||'?')[0])}</b></span>`};
const TRACK_ICON={'Web Development':['🌐','#E3E8FF'],'Mobile Development':['📱','#FFE6EF'],'Data Science & AI':['🧠','#E6F6F2'],'Databases & SQL':['🗄️','#FFF1D2'],'DevOps & Cloud':['☁️','#DFF1FF'],'Cybersecurity':['🛡️','#FFE3E3'],'Programming Fundamentals':['🧩','#F0E6FF'],'Software Engineering':['🛠️','#E4F4E8'],'Frontend':['🎨','#FFE6EF'],'Backend':['⚙️','#E3E8FF']};
const ticon=n=>TRACK_ICON[n]||['📚','#EEF0FF'];
const stat=(l,v)=>`<div class="stat"><span>${l}</span><b ${typeof v=='number'?`data-n="${v}"`:''}>${v}</b></div>`;
function countUp(){if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;document.querySelectorAll('[data-n]').forEach(el=>{const n=+el.dataset.n,t0=performance.now(),f=t=>{const p=Math.min(1,(t-t0)/900);el.textContent=Math.round(n*(1-Math.pow(1-p,3)));if(p<1)requestAnimationFrame(f)};requestAnimationFrame(f)})}
const hd=(t,s)=>`<h1 class="ph">${t}</h1><p class="count">${s}</p>`;
const S={get token(){return localStorage.getItem('eh_t')},get user(){try{return JSON.parse(localStorage.getItem('eh_u'))}catch{return null}}};
const cart={get(){try{return JSON.parse(localStorage.getItem('eh_c'))||[]}catch{return[]}},set(a){localStorage.setItem('eh_c',JSON.stringify(a));renderNav()}};
let tm,sliderTimer,Q=new URLSearchParams();

function toast(m,bad){const t=$('#toast');t.textContent=m;t.className='show'+(bad?' bad':'');clearTimeout(toast.t);toast.t=setTimeout(()=>t.className='',4500)}

async function api(path,{method='GET',body,raw}={}){
  const h={},form=body instanceof FormData;if(body&&!form)h['Content-Type']='application/json';if(S.token)h.Authorization='Bearer '+S.token;
  let r;try{r=await fetch(API+path,{method,headers:h,body:body?(form?body:JSON.stringify(body)):undefined})}
  catch{throw new Error('Can’t reach the API at '+(API||location.origin)+'. Make sure the EduHub.Api project is running.')}
  if(r.status===401&&S.token)logout(true);
  if(!r.ok){let p={};try{p=await r.json()}catch{}
    throw new Error(p.errors?Object.values(p.errors).flat().join(' '):(p.detail||p.title||'Something went wrong ('+r.status+').'))}
  if(raw)return r;return r.status===204?null:r.json()}
const abs=u=>!u?'':/^https?:/.test(u)?u:API+u;
async function download(path,name){const r=await api(path,{raw:1}),a=document.createElement('a');a.href=URL.createObjectURL(await r.blob());a.download=name;document.body.appendChild(a);a.click();a.remove()}
function setSession(r){localStorage.setItem('eh_t',r.accessToken);localStorage.setItem('eh_u',JSON.stringify(r.user))}
function logout(expired){localStorage.removeItem('eh_t');localStorage.removeItem('eh_u');toast(expired?'Your session expired. Sign in again.':'Signed out.');location.hash='/login';renderNav()}

function renderNav(){
  const u=S.user,n=cart.get().length,path=(location.hash.slice(1)||'/').split('?')[0];
  const on=p=>path.startsWith(p)?'on':'';
  $('#nav').innerHTML=`<div class="nav-in"><a class="logo" href="#/">${LOGO}<span>Edu<em>Hub</em></span></a>
  <div class="links"><a class="nl hide ${path=='/'?'on':''}" href="#/">Home</a><a class="nl hide ${on('/courses')}" href="#/courses">Courses</a><a class="nl hide ${on('/tracks')}" href="#/tracks">Tracks</a><a class="nl hide ${on('/ai')}" href="#/ai">✨ AI Tutor</a></div>
  <span class="sp"></span>
  <button class="ib" id="apis" title="API address: ${esc(API||location.origin)}" aria-label="API settings">⚙</button>
  <a class="ib" href="#/cart" title="Cart" aria-label="Cart">🛒${n?`<b>${n}</b>`:''}</a>
  ${u?`<div class="menu" id="um"><button class="ib" id="ub" aria-label="Account">${u.avatarUrl?`<img class="av" src="${esc(abs(u.avatarUrl))}" alt="">`:`<span class="av">${esc(u.fullName[0])}</span>`}</button><div><a href="#/dashboard">My dashboard</a><a href="#/profile">Profile</a><button id="lo">Sign out</button></div></div>`:`<a class="nl" href="#/login">Sign in</a><a class="btn p sm" href="#/register">Join free</a>`}
  <button class="ib burger" id="bg" aria-label="Menu">☰</button></div>`;
  $('#bg').onclick=()=>$('#nav').classList.toggle('open');
  $('#apis').onclick=()=>{const v=prompt('API base URL (leave empty for same origin)',localStorage.getItem('eduhub_api')||API);if(v!==null){v?localStorage.setItem('eduhub_api',v.trim()):localStorage.removeItem('eduhub_api');location.reload()}};
  if(u){$('#ub').onclick=e=>{e.stopPropagation();$('#um').classList.toggle('open')};$('#lo').onclick=()=>logout()}
}
document.addEventListener('click',e=>{const m=$('#um');if(m&&!m.contains(e.target))m.classList.remove('open')});
$('#flogo').innerHTML=LOGO+'<span>Edu<em>Hub</em></span>';

/* ---------- Shared pieces ---------- */
const cardHtml=(c,i)=>`<a class="card" style="--i:${i}" href="#/course/${c.id}">${cover(c.id,c.title)}<span class="cb"><small>${esc(c.categoryName)}</small><b>${esc(c.title)}</b><span class="cm">${pl(c.totalLessons,'lesson')} · ${dur(c.totalDurationSeconds)}</span><span class="pr ${c.price>0?'':'free'}">${money(c.price)}</span></span></a>`;
const rows=a=>a.length?`<div class="grid">${a.map(cardHtml).join('')}</div>`:`<div class="empty"><h2>No courses found</h2><p class="count">Try a different search or clear the filters.</p></div>`;
const trackCard=t=>{const [ic,bg]=ticon(t.name);return`<a class="track" href="#/courses?cat=${t.id}"><span class="ic" style="background:${bg}">${ic}</span><b>${esc(t.name)}</b><span>${esc(t.description||'')}</span><em>${pl(t.count||0,'course')} →</em></a>`};
async function allCourses(){let page=1,items=[],r;do{r=await api(`/api/courses?pageNumber=${page}&pageSize=50&sortBy=newest`);items=items.concat(r.items);page++}while(r.hasNextPage&&page<10);return items}
function withCounts(cats,courses){const by={};courses.forEach(c=>by[c.categoryName]=(by[c.categoryName]||0)+1);return cats.map(c=>({...c,count:(by[c.name]||0)+(c.subCategories||[]).reduce((a,s)=>a+(by[s.name]||0),0)}))}

function reviewsHtml(r){
  if(!r||!r.totalReviews)return`<h2 class="sh">Reviews</h2><p class="count">No reviews yet. Students who take the course can leave the first one.</p>`;
  const b=r.breakdown,bars=[[5,b.fiveStarPercentage],[4,b.fourStarPercentage],[3,b.threeStarPercentage],[2,b.twoStarPercentage],[1,b.oneStarPercentage]];
  return`<h2 class="sh">Reviews</h2><div class="rv-top"><div class="avg">${r.averageRating.toFixed(1)}<small>${stars(r.averageRating)} from ${r.totalReviews}</small></div><div class="bars">${bars.map(([k,p])=>`<div><span>${k}</span><i><u style="width:${p}%"></u></i><span>${Math.round(p)}%</span></div>`).join('')}</div></div>`+
  r.items.map(i=>`<blockquote><p>${esc(i.comment)}</p><footer>${stars(i.rating)} ${esc(i.studentName)}</footer>${i.instructorReply?`<p class="reply"><b>Instructor reply:</b> ${esc(i.instructorReply)}</p>`:''}</blockquote>`).join('');
}

/* ---------- Hero slider ---------- */
const art=(kind)=>({
 code:`<svg viewBox="0 0 420 300" aria-hidden="true"><rect x="40" y="30" width="330" height="210" rx="24" fill="#fff"/><rect x="40" y="30" width="330" height="40" rx="24" fill="#DCE2FF"/><circle cx="68" cy="50" r="7" fill="#FF8FB1"/><circle cx="90" cy="50" r="7" fill="#FFD36B"/><circle cx="112" cy="50" r="7" fill="#3CD3BC"/><rect x="66" y="92" width="110" height="12" rx="6" fill="#6C7CFF"/><rect x="66" y="116" width="200" height="12" rx="6" fill="#C3CBF5"/><rect x="90" y="140" width="150" height="12" rx="6" fill="#FF8FB1"/><rect x="90" y="164" width="180" height="12" rx="6" fill="#C3CBF5"/><rect x="66" y="188" width="90" height="12" rx="6" fill="#3CD3BC"/><g><circle cx="350" cy="222" r="38" fill="#FFD36B"/><text x="350" y="234" font-size="34" text-anchor="middle" font-weight="700" fill="#27345E">{ }</text></g></svg>`,
 ai:`<svg viewBox="0 0 420 300" aria-hidden="true"><rect x="60" y="40" width="240" height="64" rx="22" fill="#fff"/><rect x="82" y="64" width="150" height="10" rx="5" fill="#C3CBF5"/><rect x="82" y="82" width="100" height="10" rx="5" fill="#DDE2FA"/><rect x="130" y="130" width="230" height="84" rx="22" fill="#6C7CFF"/><rect x="152" y="154" width="170" height="10" rx="5" fill="#fff" opacity=".9"/><rect x="152" y="174" width="120" height="10" rx="5" fill="#fff" opacity=".6"/><circle cx="90" cy="236" r="34" fill="#FF8FB1"/><text x="90" y="247" font-size="32" text-anchor="middle">🤖</text><circle cx="360" cy="50" r="14" fill="#FFD36B"/><circle cx="330" cy="260" r="9" fill="#3CD3BC"/></svg>`,
 path:`<svg viewBox="0 0 420 300" aria-hidden="true"><path d="M40 240C120 240 110 150 200 150S290 70 380 70" fill="none" stroke="#fff" stroke-width="14" stroke-linecap="round"/><path d="M40 240C120 240 110 150 200 150S290 70 380 70" fill="none" stroke="#FF8FB1" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 14"/><circle cx="40" cy="240" r="22" fill="#3CD3BC"/><circle cx="200" cy="150" r="22" fill="#FFD36B"/><circle cx="380" cy="70" r="26" fill="#6C7CFF"/><text x="380" y="80" font-size="26" text-anchor="middle">🏆</text><text x="200" y="160" font-size="22" text-anchor="middle">📘</text><text x="40" y="249" font-size="20" text-anchor="middle">🚀</text></svg>`,
 cert:`<svg viewBox="0 0 420 300" aria-hidden="true"><rect x="60" y="50" width="300" height="200" rx="18" fill="#fff"/><rect x="76" y="66" width="268" height="168" rx="12" fill="none" stroke="#FFD36B" stroke-width="3"/><rect x="130" y="100" width="160" height="12" rx="6" fill="#6C7CFF"/><rect x="110" y="128" width="200" height="10" rx="5" fill="#C3CBF5"/><rect x="150" y="150" width="120" height="10" rx="5" fill="#DDE2FA"/><circle cx="210" cy="200" r="24" fill="#FF8FB1"/><path d="M200 222l-8 26 18-9 18 9-8-26z" fill="#FF6F9B"/><text x="210" y="208" font-size="22" text-anchor="middle">⭐</text></svg>`})[kind];
const SLIDES=[
 {c:'s1',tag:'🚀 New: 26 hands-on courses',h:'Learn to code. Build your future.',p:'From your first line of code to deploying real apps — structured courses with a free preview lesson.',a:['Browse courses','#/courses','p'],b:['Explore tracks','#/tracks',''],art:'code'},
 {c:'s2',tag:'✨ AI Tutor',h:'Meet your personal programming tutor',p:'Ask about C#, SQL, Git, JavaScript… get clear answers, practice quizzes and course suggestions. Programming only — no noise.',a:['Ask the AI tutor','#/ai','p'],b:['Practice quiz','#/ai?tab=quiz',''],art:'ai'},
 {c:'s3',tag:'🧭 Learning tracks',h:'Pick a track and follow the path',p:'Web, mobile, data & AI, databases, DevOps, security… each track groups the best courses in order.',a:['See all tracks','#/tracks','p'],b:['Find with AI','#/ai?tab=find',''],art:'path'},
 {c:'s4',tag:'🏅 Verified certificates',h:'Finish a course. Earn a certificate.',p:'Download your certificate as a PDF — anyone can verify it online with a single link.',a:['Start learning','#/register','p'],b:['Verify a certificate','#/verify',''],art:'cert'}];
function startSlider(){
  const h=$('#hero');
  h.innerHTML=`<div class="slider"><div class="sl-vp"><div class="sl-tr" id="str">${SLIDES.map(s=>`<div class="slide ${s.c}"><div><span class="tag">${s.tag}</span><h1>${s.h}</h1><p>${s.p}</p><a class="btn ${s.a[2]}" href="${s.a[1]}">${s.a[0]}</a> <a class="btn" href="${s.b[1]}">${s.b[0]}</a></div>${art(s.art)}</div>`).join('')}</div></div>
  <button class="sl-ar l" aria-label="Previous slide" id="sp">‹</button><button class="sl-ar r" aria-label="Next slide" id="sn">›</button><div class="sl-dots">${SLIDES.map((_,i)=>`<button aria-label="Slide ${i+1}" data-i="${i}"></button>`).join('')}</div></div>`;
  let i=0;const go=n=>{i=(n+SLIDES.length)%SLIDES.length;$('#str').style.transform=`translateX(-${i*100}%)`;h.querySelectorAll('.sl-dots button').forEach((b,k)=>b.classList.toggle('on',k==i))};
  const auto=()=>{clearInterval(sliderTimer);sliderTimer=setInterval(()=>go(i+1),5500)};
  $('#sp').onclick=()=>{go(i-1);auto()};$('#sn').onclick=()=>{go(i+1);auto()};h.querySelectorAll('.sl-dots button').forEach(b=>b.onclick=()=>{go(+b.dataset.i);auto()});
  h.onmouseenter=()=>clearInterval(sliderTimer);h.onmouseleave=auto;go(0);auto();
}
function stopSlider(){clearInterval(sliderTimer);$('#hero').innerHTML=''}

/* ---------- Public pages ---------- */
async function home(){
  const [cats,courses]=await Promise.all([api('/api/categories'),allCourses()]);
  const tr=withCounts(cats,courses),free=courses.filter(c=>c.price<=0).slice(0,4),latest=courses.slice(0,8);
  startSlider();
  app.innerHTML=`<div class="wrap"><div class="stats">${stat('Courses',courses.length)}${stat('Learning tracks',tr.length)}${stat('Free courses',courses.filter(c=>c.price<=0).length)}${stat('AI tutor','24/7')}</div>
  <div class="sec-h"><div><h2>Explore learning tracks</h2><p>Follow a path that matches your goal.</p></div><a href="#/tracks">All tracks →</a></div><div class="tracks">${tr.slice(0,8).map(trackCard).join('')}</div>
  <div class="sec-h"><div><h2>Newest courses</h2><p>Fresh from our instructors.</p></div><a href="#/courses">See the full catalog →</a></div>${rows(latest)}
  <div class="ai-band"><div><span class="pill">✨ AI Tutor</span><h2 style="margin-top:10px">Stuck on a concept? Ask the AI.</h2><p>It answers programming questions, builds practice quizzes and recommends the right course for your goal. Anything outside programming? It politely declines.</p><a class="btn p" href="#/ai">Open the AI tutor</a></div><div id="homechat"></div></div>
  ${free.length?`<div class="sec-h"><div><h2>Start for free</h2><p>No payment needed — begin today.</p></div></div>${rows(free)}`:''}
  <div class="sec-h"><div><h2>How it works</h2></div></div><ol class="steps"><li><b>Find a course</b><span>Search, browse tracks, or ask the AI.</span></li><li><b>Watch lesson one free</b><span>Sign in and preview before you buy.</span></li><li><b>Learn with AI help</b><span>Summaries, practice quizzes and a tutor.</span></li><li><b>Get certified</b><span>Complete every lesson and download your PDF certificate.</span></li></ol>
  <div class="teach"><div><h2>Know something worth teaching?</h2><p>Build a course, upload videos & resources, and keep 80% of every sale.</p></div><a class="btn p" href="#/register">Become an instructor</a></div></div>`;
  chatBox($('#homechat'),{});
}

async function tracks(){
  const [cats,courses]=await Promise.all([api('/api/categories'),allCourses()]);
  const tr=withCounts(cats,courses);
  app.innerHTML=`<div class="wrap">${hd('Learning tracks','Choose a path and master it course by course.')}${tr.map(t=>{const [ic,bg]=ticon(t.name),mine=courses.filter(c=>c.categoryName==t.name||(t.subCategories||[]).some(s=>s.name==c.categoryName)).slice(0,4);
    return`<div class="sec-h"><div><h2><span style="background:${bg};padding:4px 10px;border-radius:12px;margin-right:8px">${ic}</span>${esc(t.name)}</h2><p>${esc(t.description||'')}</p></div><a href="#/courses?cat=${t.id}">All ${t.count} →</a></div>${rows(mine)}`}).join('')}</div>`;
}

async function catalog(){
  const tops=await api('/api/categories'),cats=flat(tops),q=Q.get('q')||'',cat=Q.get('cat')||'',sort=Q.get('sort')||'newest',pg=+Q.get('p')||1;
  const p=new URLSearchParams({pageNumber:pg,pageSize:12,sortBy:sort});if(q)p.set('searchTerm',q);if(cat)p.set('categoryId',cat);
  const r=await api('/api/courses?'+p);
  app.innerHTML=`<div class="wrap"><h1 class="ph">Courses</h1>
  <div class="chips" style="margin-bottom:14px"><a href="#/courses" class="${cat?'':'on'}">All</a>${tops.map(c=>`<a href="#/courses?cat=${c.id}" class="${c.id==cat?'on':''}">${ticon(c.name)[0]} ${esc(c.name)}</a>`).join('')}</div>
  <form id="f" class="filters"><input name="q" value="${esc(q)}" placeholder="Search by title or topic" aria-label="Search"><select name="cat" aria-label="Track"><option value="">All tracks</option>${cats.map(c=>`<option value="${c.id}" ${c.id==cat?'selected':''}>${esc(c.name)}</option>`).join('')}</select><select name="sort" aria-label="Sort by">${[['newest','Newest'],['price_asc','Price, low to high'],['price_desc','Price, high to low'],['title','Title, A to Z']].map(([v,l])=>`<option value="${v}" ${v==sort?'selected':''}>${l}</option>`).join('')}</select></form>
  <p class="count">${r.totalCount} course${r.totalCount==1?'':'s'}${q?` for “${esc(q)}”`:''} ${q?`· <a href="#/ai?tab=find">Try the AI finder</a>`:''}</p>${rows(r.items)}
  ${r.totalPages>1?`<nav class="pager"><button class="btn sm" data-p="${pg-1}" ${r.hasPreviousPage?'':'disabled'}>Previous</button><span>Page ${pg} of ${r.totalPages}</span><button class="btn sm" data-p="${pg+1}" ${r.hasNextPage?'':'disabled'}>Next</button></nav>`:''}</div>`;
  const go=o=>{const n=new URLSearchParams({q,cat,sort,p:1,...o});[...n].forEach(([k,v])=>{if(!v)n.delete(k)});location.hash='/courses?'+n};
  const f=$('#f');f.onchange=f.onsubmit=e=>{e.preventDefault();go({q:f.q.value,cat:f.cat.value,sort:f.sort.value})};
  app.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>go({p:b.dataset.p}));
}

async function course(id){
  const [c,rv]=await Promise.all([api('/api/courses/'+id),api(`/api/courses/${id}/reviews`).catch(()=>null)]);
  const n=c.sections.reduce((a,s)=>a+s.lessons.length,0),secs=c.sections.reduce((a,s)=>a+s.lessons.reduce((x,l)=>x+l.durationSeconds,0),0),inCart=cart.get().some(x=>x.id==c.id);
  app.innerHTML=`<section class="chead"><div class="wrap"><p class="crumb"><a href="#/courses?cat=${c.categoryId}">← ${esc(c.categoryName)}</a></p><h1>${esc(c.title)}</h1><p class="desc">${esc(c.description||'')}</p><p class="meta">${pl(c.sections.length,'section')} · ${pl(n,'lesson')} · ${dur(secs)} of video</p></div></section><div class="wrap two"><article>
  <h2 class="sh" style="margin-top:0">What’s inside</h2>
  ${c.sections.map((s,i)=>`<details class="sec" ${i==0?'open':''}><summary>${esc(s.title)}<small>${pl(s.lessons.length,'lesson')}</small></summary><ol>${s.lessons.map(l=>`<li><span>▶ ${esc(l.title)}</span><small>${dur(l.durationSeconds)}</small></li>`).join('')}</ol></details>`).join('')}
  ${reviewsHtml(rv)}
  ${S.token?`<form class="form" id="rf" style="margin-top:14px"><b>Leave a review</b><label>Rating<select name="rating">${[5,4,3,2,1].map(k=>`<option value="${k}">${'★'.repeat(k)}</option>`).join('')}</select></label><label>Comment<textarea name="comment" rows="3" required maxlength="2000"></textarea></label><button class="btn p sm">Post review</button></form>`:''}</article>
  <aside class="buy">${cover(c.id,c.title)}<div class="price ${c.price>0?'':'free'}" style="margin-top:16px">${money(c.price)}</div><button class="btn p wide" id="add">${inCart?'View cart':c.price>0?'Add to cart':'Enroll for free'}</button><a class="btn wide" href="#/learn/${c.id}">▶ Preview the first lesson</a><button class="btn wide" id="askai">✨ Ask AI about this course</button><p class="fine">The first lesson of every course is free once you’re signed in.</p></aside></div>`;
  $('#add').onclick=()=>{if(!inCart)cart.set([...cart.get(),{id:c.id,title:c.title,price:c.price}]);location.hash='/cart'};
  $('#askai').onclick=()=>openAi(c.id);
  const rf=$('#rf');if(rf)rf.onsubmit=async e=>{e.preventDefault();try{await api(`/api/courses/${id}/reviews`,{method:'POST',body:{rating:+rf.rating.value,comment:rf.comment.value}});toast('Thanks for your review!');course(id)}catch(x){toast(x.message,1)}};
}

function auth(mode){
  const reg=mode=='register';
  app.innerHTML=`<div class="wrap authg"><aside class="apanel"><h2>${reg?'Learn it, or teach it.':'Pick up where you left off.'}</h2><p>${reg?'One account works for both.':'Your courses, progress and certificates are waiting.'}</p><ul>${reg?'<li>Students preview the first lesson of every course free.</li><li>Instructors keep 80% of every sale.</li><li>Certificates can be verified by anyone.</li>':'<li>Continue any lesson from the same spot.</li><li>Download certificates and invoices.</li><li>Practise with the AI tutor.</li>'}</ul></aside><div><h1 class="ph">${reg?'Create your account':'Welcome back'}</h1><form id="af" class="form">${reg?'<label>Full name<input name="fullName" required minlength="2" autocomplete="name"></label>':''}<label>Email<input name="email" type="email" required autocomplete="email"></label><label>Password<input name="password" type="password" required minlength="8" autocomplete="${reg?'new-password':'current-password'}">${reg?'<small>At least 8 characters, with an uppercase letter, a lowercase letter and a number.</small>':''}</label>
  ${reg?'<fieldset><legend>I want to</legend><label class="opt"><input type="radio" name="role" value="Student" checked> Learn</label><label class="opt"><input type="radio" name="role" value="Instructor"> Teach</label></fieldset>':''}<button class="btn p wide">${reg?'Create account':'Sign in'}</button></form>
  <p class="fine">${reg?'Already have an account? <a href="#/login">Sign in</a>':'New here? <a href="#/register">Create an account</a> · <a href="#/forgot">Forgot password?</a>'}</p>${reg?'':`<div class="panel" style="margin-top:14px"><b>Demo accounts</b><p class="fine" style="margin:6px 0">Click to fill the form:</p><div class="chips"><button type="button" data-d="student@eduhub.local|Student@12345">Student</button><button type="button" data-d="instructor@eduhub.local|Instructor@12345">Instructor</button><button type="button" data-d="admin@eduhub.local|Admin@12345">Admin</button></div></div>`}</div></div>`;
  app.querySelectorAll('[data-d]').forEach(b=>b.onclick=()=>{const [e,p]=b.dataset.d.split('|');$('#af').email.value=e;$('#af').password.value=p});
  $('#af').onsubmit=async e=>{e.preventDefault();try{const r=await api('/api/auth/'+mode,{method:'POST',body:Object.fromEntries(new FormData(e.target))});
    setSession(r);toast('Signed in as '+r.user.fullName);location.hash=Q.get('next')||'/dashboard'}catch(x){toast(x.message,1)}};
}
function forgot(){
  app.innerHTML=`<div class="wrap narrow"><h1 class="ph">Forgot your password?</h1><form id="ff" class="form"><label>Email<input name="email" type="email" required></label><button class="btn p wide">Send reset link</button></form><div id="fo"></div></div>`;
  $('#ff').onsubmit=async e=>{e.preventDefault();try{const em=e.target.email.value,r=await api('/api/auth/forgot-password',{method:'POST',body:{email:em}});
    $('#fo').innerHTML=`<div class="panel" style="margin-top:14px"><p>${esc(r.message)}</p>${r.devToken?`<p class="fine">Development mode: no email server is configured, so continue here:</p><a class="btn p" href="#/reset-password?email=${encodeURIComponent(em)}&token=${encodeURIComponent(r.devToken)}">Choose a new password</a>`:'<p class="fine">Check your inbox.</p>'}</div>`}catch(x){toast(x.message,1)}};
}
function resetPwd(){
  app.innerHTML=`<div class="wrap narrow"><h1 class="ph">Choose a new password</h1><form id="rf" class="form"><label>Email<input name="email" type="email" required value="${esc(Q.get('email')||'')}"></label><label>New password<input name="newPassword" type="password" required minlength="8"><small>At least 8 characters with upper, lower case and a number.</small></label><input type="hidden" name="token" value="${esc(Q.get('token')||'')}"><button class="btn p wide">Reset password</button></form></div>`;
  $('#rf').onsubmit=async e=>{e.preventDefault();try{await api('/api/auth/reset-password',{method:'POST',body:Object.fromEntries(new FormData(e.target))});toast('Password updated. Sign in.');location.hash='/login'}catch(x){toast(x.message,1)}};
}

async function profile(){
  if(!S.token){location.hash='/login?next=/profile';return}
  const u=await api('/api/auth/me');localStorage.setItem('eh_u',JSON.stringify({...S.user,...u}));renderNav();
  app.innerHTML=`<div class="wrap">${hd('My profile','Manage your public details.')}<div class="prof"><div class="panel" style="text-align:center">${u.avatarUrl?`<img class="bigav" src="${esc(abs(u.avatarUrl))}" alt="">`:`<div class="bigav">${esc(u.fullName[0])}</div>`}<label class="btn sm" style="cursor:pointer">Change photo<input id="avf" type="file" accept="image/png,image/jpeg,image/webp" hidden></label><p class="fine">JPG, PNG or WebP, up to 2 MB.</p><span class="pill">${esc(u.role)}</span></div>
  <form class="form" id="pf"><label>Full name<input name="fullName" required minlength="2" value="${esc(u.fullName)}"></label><label>Email<input value="${esc(u.email)}" disabled></label><label>Bio<textarea name="bio" rows="4" maxlength="2000">${esc(u.bio||'')}</textarea></label><button class="btn p">Save profile</button> <button type="button" class="btn" id="conf">Send email confirmation</button></form></div></div>`;
  $('#pf').onsubmit=async e=>{e.preventDefault();try{const r=await api('/api/auth/profile',{method:'PUT',body:{fullName:e.target.fullName.value,bio:e.target.bio.value}});localStorage.setItem('eh_u',JSON.stringify({...S.user,...r}));toast('Profile saved.');renderNav()}catch(x){toast(x.message,1)}};
  $('#avf').onchange=async e=>{const f=e.target.files[0];if(!f)return;const fd=new FormData();fd.append('file',f);try{const r=await api('/api/auth/avatar',{method:'POST',body:fd});localStorage.setItem('eh_u',JSON.stringify({...S.user,...r}));toast('Photo updated.');profile()}catch(x){toast(x.message,1)}};
  $('#conf').onclick=async()=>{try{const r=await api('/api/auth/send-confirmation',{method:'POST'});if(r.devToken){await api('/api/auth/confirm-email',{method:'POST',body:{userId:r.userId,token:r.devToken}});toast('Email confirmed (development mode).')}else toast(r.message)}catch(x){toast(x.message,1)}};
}

function cartPage(){
  const items=cart.get(),sub=items.reduce((a,i)=>a+i.price,0);
  app.innerHTML=`<div class="wrap two"><section><h1 class="ph">Your cart</h1>${items.length?`<ul class="rows">${items.map(i=>`<li><div class="row">${tile(i.id,i.title)}<span class="rt"><b>${esc(i.title)}</b></span><span class="act"><span class="pr">${money(i.price)}</span><button class="lnk" data-rm="${i.id}">Remove</button></span></div></li>`).join('')}</ul>`:`<div class="empty"><h2>Your cart is empty</h2><p class="count"><a href="#/courses">Find a course</a> to get started.</p></div>`}</section>
  ${items.length?`<aside class="buy"><div class="line"><span>Subtotal</span><b>${money(sub)}</b></div><input id="cp" placeholder="Coupon code (try WELCOME10)" aria-label="Coupon code"><button class="btn p wide" id="co">${sub>0?'Check out':'Enroll'}</button><p class="fine">Discounts are applied before you pay. Card payments are handled by Stripe (demo mode enrolls immediately in development).</p></aside>`:''}</div>`;
  app.querySelectorAll('[data-rm]').forEach(b=>b.onclick=()=>{cart.set(cart.get().filter(x=>x.id!=b.dataset.rm));cartPage()});
  const co=$('#co');if(co)co.onclick=async()=>{
    if(!S.token){toast('Sign in to check out.');return location.hash='/login?next=/cart'}
    co.disabled=true;
    try{const r=await api('/api/checkout/create-session',{method:'POST',body:{courseIds:items.map(i=>i.id),coupon:$('#cp').value.trim()||null}});
      if(r.checkoutUrl)location.href=r.checkoutUrl;else{cart.set([]);toast('You’re enrolled. Happy learning!');location.hash='/dashboard'}}
    catch(x){toast(x.message,1);co.disabled=false}};
}
function success(){cart.set([]);app.innerHTML=`<div class="wrap narrow"><div class="empty"><h1 class="ph">Payment received 🎉</h1><p>Stripe is confirming your order. Your courses appear in your dashboard within a few seconds.</p><a class="btn p" href="#/dashboard">Go to my learning</a></div></div>`}
function verifyForm(){
  app.innerHTML=`<div class="wrap narrow"><h1 class="ph">Verify a certificate</h1><form id="vf" class="form"><label>Certificate ID<input name="g" required pattern="[0-9a-fA-F\\-]{36}" placeholder="3fa85f64-5717-4562-b3fc-2c963f66afa6"></label><button class="btn p wide">Check certificate</button></form></div>`;
  $('#vf').onsubmit=e=>{e.preventDefault();location.hash='/verify/'+e.target.g.value.trim()};
}
async function verify(g){
  let r;try{r=await api('/api/certificates/verify/'+g)}catch(e){r={isValid:false,message:e.message}}
  app.innerHTML=`<div class="wrap narrow"><h1 class="ph">Certificate check</h1><div class="seal ${r.isValid?'ok':'bad'}"><b>${r.isValid?'✅ Authentic':'❌ Not found'}</b><p>${esc(r.message)}</p>${r.isValid?`<dl><dt>Awarded to</dt><dd>${esc(r.studentName)}</dd><dt>Course</dt><dd>${esc(r.courseTitle)}</dd><dt>Issued</dt><dd>${fd(r.issuedDate)}</dd><dt>Fingerprint</dt><dd class="hash">${esc(r.verificationHash)}</dd></dl>`:''}</div></div>`;
}

/* ---------- Course player ---------- */
async function learn(cid,lid){
  if(!S.token){location.hash='/login?next=/learn/'+cid;return}
  const c=await api('/api/courses/'+cid),all=c.sections.flatMap(s=>s.lessons);
  if(!all.length)throw new Error('This course doesn’t have any lessons yet.');
  const cur=all.find(l=>l.lessonId==lid)||all[0];
  let done=[],st=null,err='';
  try{done=(await api(`/api/courses/${cid}/my-progress`)).completedLessonIds}catch{}
  try{st=await api(`/api/lessons/${cur.lessonId}/stream`)}catch(e){err=e.message}
  const isDone=done.includes(cur.lessonId),idx=all.indexOf(cur),next=all[idx+1];
  app.innerHTML=`<div class="learn"><div class="stage">${st?`<video id="v" controls controlsList="nodownload" src="${esc(st.streamUrl)}"></video>`:`<div class="dark"><h2>This lesson is locked 🔒</h2><p>${esc(err)}</p><a class="btn p" href="#/course/${cid}">Back to the course</a></div>`}
  <div class="stage-t"><h1>${esc(cur.title)}</h1><span class="act"><button class="btn" id="mk">${isDone?'✓ Completed':'Mark as complete'}</button>${next?`<a class="btn p" href="#/learn/${cid}/${next.lessonId}">Next lesson →</a>`:''}</span></div>
  <div class="tabs"><button data-t="ai" class="on">✨ AI summary</button><button data-t="res">📎 Resources</button><button data-t="ask">💬 Ask the tutor</button></div><div class="panel" id="lt"></div></div>
  <nav class="toc" aria-label="Lessons"><a class="back" href="#/course/${cid}">← ${esc(c.title)}</a>${c.sections.map(s=>`<h3>${esc(s.title)}</h3><ol>${s.lessons.map(l=>`<li><a href="#/learn/${cid}/${l.lessonId}" class="${l.lessonId==cur.lessonId?'on':''}"><i class="ck ${done.includes(l.lessonId)?'d':''}"></i>${esc(l.title)}<small>${dur(l.durationSeconds)}</small></a></li>`).join('')}</ol>`).join('')}</nav></div>`;
  if(st){const ms=new Date(st.expiresAtUtc)-Date.now()-300000;
    if(ms>0)tm=setTimeout(async()=>{try{const n=await api(`/api/lessons/${cur.lessonId}/stream`),v=$('#v'),t=v.currentTime,p=v.paused;v.src=n.streamUrl;v.currentTime=t;if(!p)v.play()}catch{}},ms)}
  $('#mk').onclick=async()=>{try{const r=await api(`/api/lessons/${cur.lessonId}/complete`,{method:isDone?'DELETE':'POST'});
    toast(r&&r.courseCompletedNow?'🎉 Course complete! Your certificate is ready in your dashboard.':isDone?'Marked as not complete.':'Marked as complete.');learn(cid,cur.lessonId)}catch(x){toast(x.message,1)}};
  const tab=async k=>{app.querySelectorAll('.tabs [data-t]').forEach(b=>b.classList.toggle('on',b.dataset.t==k));const p=$('#lt');
    if(k=='ai'){p.innerHTML=`<p class="count">Get a quick summary, key takeaways and practice ideas for this lesson.</p><button class="btn p sm" id="sm">✨ Summarize this lesson</button><div id="so"></div>`;
      $('#sm').onclick=async()=>{$('#so').innerHTML='<p class="load">Thinking…</p>';try{const r=await api('/api/ai/summarize-lesson',{method:'POST',body:{lessonId:cur.lessonId}});
        $('#so').innerHTML=`<h3 class="sh">Summary</h3><p>${esc(r.summary)}</p><h3 class="sh">Key takeaways</h3><ul>${r.keyTakeaways.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><h3 class="sh">Try this</h3><ul>${r.actionItems.map(x=>`<li>${esc(x)}</li>`).join('')}</ul><small>${r.engine=='gemini'?'Generated by Gemini':'Generated offline'}</small>`}catch(x){$('#so').innerHTML='';toast(x.message,1)}}}
    if(k=='res'){p.innerHTML='<p class="load">Loading…</p>';try{const a=await api(`/api/lessons/${cur.lessonId}/attachments`);
      p.innerHTML=a.length?`<ul class="rows">${a.map(f=>`<li><div class="row"><span class="tile" style="background:var(--brand)">📄</span><span class="rt"><b>${esc(f.fileName)}</b><small>${(f.fileSizeBytes/1024).toFixed(0)} KB</small></span><button class="btn sm" data-dl="${f.attachmentId}">Download</button></div></li>`).join('')}</ul>`:'<p class="count">No downloadable resources for this lesson.</p>';
      p.querySelectorAll('[data-dl]').forEach(b=>b.onclick=async()=>{try{const r=await api('/api/lessons/attachments/'+b.dataset.dl+'/download');window.open(abs(r.downloadUrl),'_blank')}catch(x){toast(x.message,1)}})}catch(x){p.innerHTML=`<p class="count">${esc(x.message)}</p>`}}
    if(k=='ask'){p.innerHTML='<div id="lc"></div>';chatBox($('#lc'),{courseId:+cid})}};
  app.querySelectorAll('.tabs [data-t]').forEach(b=>b.onclick=()=>tab(b.dataset.t));tab('ai');
}

/* ---------- Dashboards ---------- */
const dashboard=async()=>{const u=S.user;if(!u){location.hash='/login?next=/dashboard';return}return({Instructor:instructor,Admin:admin}[u.role]||student)(u)};

async function student(u){
  const [orders,certs]=await Promise.all([api('/api/orders/my-orders'),api('/api/certificates/my-certificates')]);
  const owned=[...new Map(orders.flatMap(o=>o.items).map(i=>[i.courseId,i])).values()];
  const pg=await Promise.all(owned.map(i=>api(`/api/courses/${i.courseId}/my-progress`).catch(()=>null)));
  const dn=pg.filter(x=>x&&x.isCompleted).length;
  app.innerHTML=`<div class="wrap">${hd('Hello, '+esc(u.fullName.split(' ')[0])+' 👋','Pick up where you left off.')}<div class="tiles"><div class="tl t1"><span>My courses</span><b data-n="${owned.length}">${owned.length}</b></div><div class="tl t2"><span>In progress</span><b data-n="${owned.length-dn}">${owned.length-dn}</b></div><div class="tl t3"><span>Completed</span><b data-n="${dn}">${dn}</b></div><div class="tl t4"><span>Certificates</span><b data-n="${certs.length}">${certs.length}</b></div></div>
  <h2 class="sh">My courses</h2>${owned.length?`<div class="grid">${owned.map((i,k)=>{const p=pg[k]?pg[k].progressPercentage:0;return`<a class="card" style="--i:${k}" href="#/learn/${i.courseId}">${cover(i.courseId,i.courseTitle)}<span class="cb"><b>${esc(i.courseTitle)}</b><span class="bar"><u style="width:${p}%"></u></span><span class="cm">${Math.round(p)}% complete</span></span></a>`}).join('')}</div>`:`<div class="panel"><p class="count">Courses you enroll in show up here. <a href="#/courses">Browse the catalog</a> or <a href="#/ai?tab=find">ask the AI what to learn</a>.</p></div>`}
  <h2 class="sh">Certificates</h2>${certs.length?`<ul class="rows">${certs.map(c=>`<li><div class="row"><span class="tile" style="background:var(--mint)">🏅</span><span class="rt"><b>${esc(c.courseTitle)}</b><small>Issued ${fd(c.issuedDate)}</small></span><span class="act"><button class="btn sm p" data-cert="${c.certificateId}">Download PDF</button><a class="btn sm" href="#/verify/${c.certificateGuid}">Verify</a></span></div></li>`).join('')}</ul>`:'<p class="count">Finish every lesson in a course and your certificate appears here.</p>'}
  <h2 class="sh">Orders</h2>${orders.length?`<div class="scroll"><table class="tbl"><tr><th>Invoice</th><th>Date</th><th>Courses</th><th>Total</th><th>Status</th><th></th></tr>${orders.map(o=>`<tr><td>${esc(o.invoiceNumber)}</td><td>${fd(o.createdAt)}</td><td>${o.items.map(i=>esc(i.courseTitle)).join(', ')}</td><td>${money(o.totalAmount)}</td><td>${esc(o.paymentStatus)}</td><td><button class="btn sm" data-rc="${o.orderId}" data-inv="${esc(o.invoiceNumber)}">Receipt PDF</button></td></tr>`).join('')}</table></div>`:'<p class="count">No orders yet.</p>'}</div>`;
  app.querySelectorAll('[data-cert]').forEach(b=>b.onclick=()=>download(`/api/certificates/${b.dataset.cert}/download`,'EduHub-Certificate.pdf').catch(x=>toast(x.message,1)));
  app.querySelectorAll('[data-rc]').forEach(b=>b.onclick=()=>download(`/api/orders/${b.dataset.rc}/receipt`,b.dataset.inv+'.pdf').catch(x=>toast(x.message,1)));
}

async function instructor(u){
  const [cs,er,cats]=await Promise.all([api('/api/instructor/courses'),api('/api/instructor/earnings'),api('/api/categories')]);
  app.innerHTML=`<div class="wrap">${hd('Teaching studio','You keep '+Math.round(er.instructorShareRate*100)+'% of every sale.')}
  <div class="stats">${stat('Gross sales',money(er.totalGrossRevenue))}${stat('Your earnings',money(er.totalNetEarnings))}${stat('Sales',er.totalSalesCount)}${stat('Students',er.totalStudentsEnrolled)}</div>
  <h2 class="sh">Your courses</h2>${cs.length?`<ul class="rows">${cs.map(c=>`<li><div class="row">${tile(c.id,c.title)}<span class="rt"><b>${esc(c.title)}</b><small>${pl(c.totalSections,'section')} · ${pl(c.totalLessons,'lesson')} · ${money(c.price)}</small></span><span class="act"><span class="pill ${c.status}">${c.status.replace(/([A-Z])/g,' $1').trim()}</span><a class="btn sm" href="#/studio/${c.id}">${c.status=='Draft'?'Edit curriculum':'Open'}</a>${c.status=='Draft'?`<button class="btn sm" data-sub="${c.id}">Submit for review</button>`:''}${c.status=='Published'?`<a class="btn sm" href="#/course/${c.id}">View</a>`:''}</span></div></li>`).join('')}</ul>`:'<p class="count">You haven’t created a course yet.</p>'}
  <details class="newc"><summary class="btn p">＋ New course</summary><form id="nc" class="form" style="margin-top:12px"><label>Title<input name="title" required minlength="3"></label><label>Description<textarea name="description" rows="4"></textarea></label><label>Price in USD<input name="price" type="number" min="0" max="10000" step="0.01" value="0" required></label><label>Track<select name="categoryId" required>${flat(cats).map(c=>`<option value="${c.id}">${esc(c.name)}</option>`).join('')}</select></label><button class="btn p">Create course</button></form></details></div>`;
  $('#nc').onsubmit=async e=>{e.preventDefault();const b=Object.fromEntries(new FormData(e.target));b.price=+b.price;b.categoryId=+b.categoryId;
    try{await api('/api/instructor/courses',{method:'POST',body:b});toast('Course created.');instructor(u)}catch(x){toast(x.message,1)}};
  app.querySelectorAll('[data-sub]').forEach(b=>b.onclick=async()=>{try{await api(`/api/instructor/courses/${b.dataset.sub}/submit-for-review`,{method:'POST'});toast('Submitted for review.');instructor(u)}catch(x){toast(x.message,1)}});
}

async function admin(u){
  const [a,p]=await Promise.all([api('/api/admin/analytics/overview'),api('/api/admin/courses/pending')]);
  app.innerHTML=`<div class="wrap">${hd('Platform overview','Revenue, people and what’s waiting for review.')}
  <div class="stats">${stat('Gross revenue',money(a.totalGrossRevenue))}${stat('Platform profit',money(a.platformNetProfit))}${stat('Instructor payouts',money(a.totalInstructorPayouts))}${stat('Enrollments',a.totalEnrollments)}</div>
  <div class="stats">${stat('Users',a.users.totalUsers)}${stat('Instructors',a.users.instructorsCount)}${stat('Published courses',a.courses.publishedCount)}${stat('Awaiting review',a.courses.pendingApprovalCount)}</div>
  <div class="shr"><h2 class="sh">Review queue</h2><button class="btn sm" id="csv">Export transactions (CSV)</button></div>
  ${p.length?`<ul class="rows">${p.map(c=>`<li><div class="row">${tile(c.courseId,c.title)}<span class="rt"><b>${esc(c.title)}</b><small>By ${esc(c.instructorName)} · ${pl(c.sectionsCount,'section')} · ${pl(c.lessonsCount,'lesson')} · ${money(c.price)}</small></span><span class="act"><button class="btn sm p" data-ap="${c.courseId}">Approve</button><button class="btn sm" data-rj="${c.courseId}">Send back</button></span></div></li>`).join('')}</ul>`:'<p class="count">The queue is clear.</p>'}
  <h2 class="sh">Top sellers</h2>${a.topSellingCourses.length?`<ul class="rows">${a.topSellingCourses.map(c=>`<li><div class="row">${tile(c.courseId,c.title)}<span class="rt"><b>${esc(c.title)}</b><small>${c.salesCount} sales</small></span><span class="pr">${money(c.totalRevenue)}</span></div></li>`).join('')}</ul>`:'<p class="count">No sales yet.</p>'}</div>`;
  const act=(sel,fn)=>app.querySelectorAll(sel).forEach(b=>b.onclick=async()=>{try{await fn(b);admin(u)}catch(x){toast(x.message,1)}});
  act('[data-ap]',async b=>{await api(`/api/admin/courses/${b.dataset.ap}/approve`,{method:'POST'});toast('Approved.')});
  act('[data-rj]',async b=>{const reason=prompt('What should the instructor fix?');if(!reason)throw new Error('Add a reason so the instructor knows what to change.');
    await api(`/api/admin/courses/${b.dataset.rj}/reject`,{method:'POST',body:{reason}});toast('Sent back.')});
  $('#csv').onclick=()=>download('/api/admin/exports/transactions.csv','transactions.csv').catch(x=>toast(x.message,1));
}

/* ---------- Instructor curriculum editor ---------- */
const VID={get(){try{return JSON.parse(localStorage.getItem('eh_v'))||{}}catch{return{}}},set(id,v){const m=VID.get();m[id]=v;localStorage.setItem('eh_v',JSON.stringify(m))}};
const lessonForm=(l,sid)=>`<form class="form lf" data-k="${l?'edit':'add'}" ${l?`data-lid="${l.lessonId}"`:`data-sec="${sid}"`}><label>Lesson title<input name="title" required maxlength="200" value="${esc(l?l.title:'')}"></label><label>Video (URL or uploaded file)<input name="video" placeholder="https://… or upload below" value="${esc(l?VID.get()[l.lessonId]||'':'')}"></label><label class="btn sm" style="cursor:pointer">⬆ Upload video<input type="file" accept="video/mp4,video/webm,video/quicktime" data-vu hidden></label><label>Length in minutes<input name="min" type="number" min="0" max="1440" value="${l?Math.round(l.durationSeconds/60):0}"></label><button class="btn p sm">${l?'Save lesson':'Add lesson'}</button></form>`;

async function studio(id){
  if(!S.token){location.hash='/login?next=/studio/'+id;return}
  const c=await api('/api/instructor/courses/'+id),lock=c.status!='Draft',lab=c.status.replace(/([A-Z])/g,' $1').trim();
  const by=(a,b)=>a.displayOrder-b.displayOrder,secs=[...c.sections].sort(by).map(s=>({...s,lessons:[...s.lessons].sort(by)}));
  const go=async(fn,msg)=>{try{await fn();toast(msg);studio(id)}catch(x){toast(x.message,1)}};
  const mv=(a,i,d)=>{const r=a.map(x=>x);[r[i],r[i+d]]=[r[i+d],r[i]];return r.map((x,k)=>({id:x,displayOrder:k+1}))};
  const ctl=(act,i,n)=>`<button class="lnk" data-a="${act}:-1" ${i==0?'disabled':''}>↑</button><button class="lnk" data-a="${act}:1" ${i==n-1?'disabled':''}>↓</button>`;
  app.innerHTML=`<div class="wrap"><p class="crumb"><a href="#/dashboard">← Teaching</a></p><div class="shr"><h1 class="ph">${esc(c.title)}</h1><span class="pill ${c.status}">${lab}</span></div>
  <p class="count">${lock?'This course is '+lab.toLowerCase()+', so its curriculum is locked.':'Build the curriculum, add resources, then submit it for review. A course needs at least one section with one lesson.'}</p>
  ${lock?'':'<p><button class="btn p" data-a="sub">Submit for review</button></p>'}
  ${secs.map((s,i)=>`<section class="blk"><div class="blk-h"><h2>${esc(s.title)}</h2>${lock?'':`<span class="act">${ctl('sm:'+i,i,secs.length)}<button class="lnk" data-a="sr:${s.sectionId}:${i}">Rename</button><button class="lnk" data-a="sd:${s.sectionId}">Delete</button><button class="btn sm" data-aiq="${s.sectionId}" data-st="${esc(s.title)}">✨ AI quiz</button></span>`}</div><div class="aiq" id="aiq${s.sectionId}"></div>
  <ol>${s.lessons.map((l,j)=>`<li class="lrow"><div class="lh"><span>${esc(l.title)}</span><small>${dur(l.durationSeconds)}</small>${lock?'':`<span class="act">${ctl('lm:'+i+':'+j,j,s.lessons.length)}<button class="lnk" data-a="ld:${l.lessonId}">Delete</button></span>`}</div>${lock?'':`<details><summary class="lnk">Edit lesson & resources</summary>${lessonForm(l)}<div class="panel" style="margin-top:10px"><b>📎 Resources</b><div data-res="${l.lessonId}"><small>Loading…</small></div><label class="btn sm" style="cursor:pointer;margin-top:8px">⬆ Upload resource (PDF, ZIP, …)<input type="file" data-ru="${l.lessonId}" hidden></label></div></details>`}</li>`).join('')||'<li class="lrow count">No lessons in this section yet.</li>'}</ol>
  ${lock?'':`<details><summary class="btn sm">＋ Add lesson</summary>${lessonForm(null,s.sectionId)}</details>`}</section>`).join('')||'<p class="count">No sections yet. Add the first one below.</p>'}
  ${lock?'':'<form class="form lf" data-k="sec" style="margin-top:32px"><label>New section title<input name="title" required maxlength="200"></label><button class="btn p sm">Add section</button></form>'}</div>`;
  const loadRes=async lid=>{const box=app.querySelector(`[data-res="${lid}"]`);if(!box)return;try{const a=await api(`/api/lessons/${lid}/attachments`);
    box.innerHTML=a.length?a.map(f=>`<div class="lh"><span>${esc(f.fileName)}</span><small>${(f.fileSizeBytes/1024).toFixed(0)} KB</small><button class="lnk" data-rd="${f.attachmentId}" data-l="${lid}">Remove</button></div>`).join(''):'<small>No resources yet.</small>'}catch(x){box.innerHTML='<small>'+esc(x.message)+'</small>'}};
  app.querySelectorAll('[data-res]').forEach(b=>loadRes(b.dataset.res));
  app.onclick=e=>{const rd=e.target.closest('[data-rd]');if(rd){api('/api/instructor/lessons/attachments/'+rd.dataset.rd,{method:'DELETE'}).then(()=>loadRes(rd.dataset.l)).catch(x=>toast(x.message,1));return}
    const q=e.target.closest('[data-aiq]');if(q)return aiQuiz(q.dataset.aiq,q.dataset.st);
    const b=e.target.closest('[data-a]');if(!b)return;const[a,x,y,z]=b.dataset.a.split(':');
    if(a=='sub')go(()=>api(`/api/instructor/courses/${id}/submit-for-review`,{method:'POST'}),'Submitted for review.');
    if(a=='sm')go(()=>api(`/api/instructor/courses/${id}/sections/reorder`,{method:'PUT',body:mv(secs.map(s=>s.sectionId),+x,+y)}),'Order saved.');
    if(a=='lm'){const s=secs[+x];go(()=>api(`/api/instructor/sections/${s.sectionId}/lessons/reorder`,{method:'PUT',body:mv(s.lessons.map(l=>l.lessonId),+y,+z)}),'Order saved.')}
    if(a=='sr'){const t=prompt('Section title',secs[+y].title);if(t&&t.trim())go(()=>api('/api/instructor/sections/'+x,{method:'PUT',body:{title:t.trim()}}),'Section renamed.')}
    if(a=='sd'&&confirm('Delete this section and all its lessons?'))go(()=>api('/api/instructor/sections/'+x,{method:'DELETE'}),'Deleted.');
    if(a=='ld'&&confirm('Delete this lesson?'))go(()=>api('/api/instructor/lessons/'+x,{method:'DELETE'}),'Deleted.');
  };
  app.onchange=async e=>{const t=e.target;
    if(t.matches('[data-vu]')&&t.files[0]){const fd=new FormData();fd.append('file',t.files[0]);toast('Uploading video…');try{const r=await api('/api/instructor/media/video',{method:'POST',body:fd});t.closest('form').video.value=r.url;toast('Video uploaded. Save the lesson to use it.')}catch(x){toast(x.message,1)}}
    if(t.matches('[data-ru]')&&t.files[0]){const fd=new FormData();fd.append('file',t.files[0]);try{await api(`/api/instructor/lessons/${t.dataset.ru}/attachments`,{method:'POST',body:fd});toast('Resource uploaded.');loadRes(t.dataset.ru)}catch(x){toast(x.message,1)}t.value=''}};
  app.onsubmit=e=>{e.preventDefault();const f=e.target,d=Object.fromEntries(new FormData(f)),k=f.dataset.k;
    if(!k)return;
    if(k=='sec')return go(()=>api(`/api/instructor/courses/${id}/sections`,{method:'POST',body:{title:d.title}}),'Section added.');
    const body={title:d.title,videoBlobUrl:(d.video||'').trim()||null,durationSeconds:Math.round(+d.min*60)};
    if(k=='add')return go(async()=>{const l=await api(`/api/instructor/sections/${f.dataset.sec}/lessons`,{method:'POST',body});VID.set(l.lessonId,l.videoBlobUrl)},'Lesson added.');
    go(async()=>{const l=await api('/api/instructor/lessons/'+f.dataset.lid,{method:'PUT',body});VID.set(l.lessonId,l.videoBlobUrl)},'Lesson saved.')};
}
async function aiQuiz(sectionId,title){
  const box=$('#aiq'+sectionId);const topics=prompt('Topics or learning objectives for the quiz:',title);if(!topics)return;
  box.innerHTML='<p class="load">✨ Writing questions…</p>';
  try{const r=await api('/api/ai/generate-quiz',{method:'POST',body:{sectionId:+sectionId,topicsOrObjectives:topics,questionCount:5}});
    box.innerHTML=`<div class="panel"><b>${esc(r.title)}</b> <small>(${r.engine})</small>${r.questions.map((q,i)=>`<div class="quiz-q"><b>${i+1}. ${esc(q.text)}</b>${q.options.map(o=>`<div class="${o.isCorrect?'good':''}" style="padding:4px 10px;border-radius:8px">${o.isCorrect?'✓':'○'} ${esc(o.text)}</div>`).join('')}<small>${esc(q.explanation)}</small></div>`).join('')}<button class="btn p sm" id="sv${sectionId}">Save as section quiz</button> <button class="btn sm" id="dc${sectionId}">Discard</button></div>`;
    $('#dc'+sectionId).onclick=()=>box.innerHTML='';
    $('#sv'+sectionId).onclick=async()=>{try{const qz=await api(`/api/instructor/sections/${sectionId}/quizzes`,{method:'POST',body:{title:r.title,passingScorePercentage:70}});
      for(const q of r.questions)await api(`/api/instructor/quizzes/${qz.quizId}/questions`,{method:'POST',body:{text:q.text,questionType:'SingleChoice',explanation:q.explanation||null,options:q.options.map(o=>({text:o.text,isCorrect:o.isCorrect}))}});
      toast('Quiz saved to the section.');box.innerHTML=''}catch(x){toast(x.message,1)}};
  }catch(x){box.innerHTML='';toast(x.message,1)}
}

/* ---------- AI widget + chrome ---------- */
function openAi(courseId){const p=aiWidget(courseId);p.classList.add('open');document.body.classList.add('aiopen')}
$('#fab').onclick=()=>{const p=$('#aip');if(p.classList.contains('open')){p.classList.remove('open');document.body.classList.remove('aiopen')}else openAi()};
const topBtn=$('#top');addEventListener('scroll',()=>topBtn.classList.toggle('show',scrollY>380));topBtn.onclick=()=>scrollTo({top:0,behavior:'smooth'});

/* ---------- Router ---------- */
const routes=[[/^\/?$/,home],[/^\/courses$/,catalog],[/^\/tracks$/,tracks],[/^\/ai$/,aiPage],[/^\/course\/(\d+)$/,course],[/^\/login$/,()=>auth('login')],[/^\/register$/,()=>auth('register')],[/^\/forgot$/,forgot],[/^\/reset-password$/,resetPwd],[/^\/profile$/,profile],[/^\/cart$/,cartPage],[/^\/success$/,success],[/^\/dashboard$/,dashboard],[/^\/learn\/(\d+)(?:\/(\d+))?$/,learn],[/^\/studio\/(\d+)$/,studio],[/^\/verify$/,verifyForm],[/^\/verify\/([0-9a-f-]{36})$/i,verify]];
async function route(){
  clearTimeout(tm);app.onclick=app.onchange=app.onsubmit=null;$('#nav').classList.remove('open');
  const [path,qs]=(location.hash.slice(1)||'/').split('?');Q=new URLSearchParams(qs||'');
  renderNav();if(path!=='/')stopSlider();
  for(const[re,fn]of routes){const m=path.match(re);if(!m)continue;
    app.innerHTML='<p class="load">Loading…</p>';
    try{await fn(...m.slice(1))}catch(e){app.innerHTML=`<div class="wrap"><div class="empty"><h2>That page didn’t load</h2><p>${esc(e.message)}</p><p><a href="#/">Back to the home page</a></p></div></div>`}
    scrollTo(0,0);countUp();return}
  app.innerHTML='<div class="wrap"><div class="empty"><h1 class="ph">Page not found</h1><p><a href="#/">Back to the home page</a></p></div></div>';
}
addEventListener('hashchange',route);route();
