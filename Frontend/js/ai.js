/* EduHub AI tutor: chat widget, full page, practice quiz and smart search. Talks to /api/ai/* */
const AIH={
  esc:s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),
  md(t){ // tiny, safe markdown: ```code```, `inline`, **bold**, line breaks
    const parts=String(t).split(/```/);
    return parts.map((p,i)=>{
      if(i%2){const body=p.replace(/^[a-zA-Z#+]*\n/,'');return`<pre><code>${AIH.esc(body.trim())}</code></pre>`}
      return AIH.esc(p).replace(/`([^`]+)`/g,'<code>$1</code>').replace(/\*\*([^*]+)\*\*/g,'<b>$1</b>').replace(/\n/g,'<br>')}).join('')
  }
};
const AI_PROMPTS=['What is dependency injection in ASP.NET Core?','Explain async/await in C#','Difference between INNER JOIN and LEFT JOIN','How does git rebase differ from merge?','What is a REST API?','Explain Big-O of binary search'];

/** Builds a chat UI inside `box`. opts: {courseId, big}. */
function chatBox(box,opts={}){
  const hist=[];
  box.innerHTML=`<div class="chat"><div class="chat-h"><span class="bot">🤖</span><div>EduHub AI Tutor<small id="eng">Programming questions only</small></div></div>
  <div class="msgs"></div><div class="sugg">${AI_PROMPTS.slice(0,opts.big?6:3).map(p=>`<button type="button">${AIH.esc(p)}</button>`).join('')}</div>
  <form class="chat-f"><input name="q" placeholder="Ask a programming question…" autocomplete="off" maxlength="2000" required><button class="btn p sm">Send</button></form></div>`;
  const msgs=box.querySelector('.msgs'),form=box.querySelector('form');
  const add=(cls,html)=>{const d=document.createElement('div');d.className='m '+cls;d.innerHTML=html;msgs.appendChild(d);msgs.scrollTop=msgs.scrollHeight;return d};
  add('a',`Hi! 👋 I'm your programming tutor. Ask me about C#, ASP.NET, JavaScript, SQL, Git, algorithms… I can't help with topics outside programming.`);
  async function send(text){
    add('u',AIH.esc(text));const wait=add('a','<span class="dots"><span></span><span></span><span></span></span>');
    try{
      const r=await api('/api/ai/chat',{method:'POST',body:{message:text,history:hist.slice(-8),courseId:opts.courseId||null}});
      wait.remove();
      const sg=(r.suggestedCourses||[]).length?`<div class="sg">${r.suggestedCourses.map(c=>`<a href="#/course/${c.courseId}">📘 ${AIH.esc(c.title)}</a>`).join('')}</div>`:'';
      add('a'+(r.onTopic?'':' off'),AIH.md(r.reply)+sg);
      box.querySelector('#eng').textContent=r.engine=='gemini'?'Powered by Gemini':'Offline tutor (add a Gemini key for open answers)';
      hist.push({role:'user',content:text},{role:'assistant',content:r.reply});
    }catch(e){wait.remove();add('a off',AIH.esc(e.message))}
  }
  form.onsubmit=e=>{e.preventDefault();const q=form.q.value.trim();if(!q)return;form.q.value='';send(q)};
  box.querySelectorAll('.sugg button').forEach(b=>b.onclick=()=>send(b.textContent));
}

/** Floating widget (bottom-right). */
function aiWidget(courseId){
  const p=document.getElementById('aip');
  p.dataset.course=courseId||'';
  if(!p.dataset.ready||p.dataset.built!==String(courseId||'')){chatBox(p,{courseId});p.dataset.ready=1;p.dataset.built=String(courseId||'')}
  return p;
}

/** Full AI page with 3 tools. */
function aiPage(){
  const tabs=[['chat','💬 Tutor chat'],['quiz','📝 Practice quiz'],['find','🔎 Smart course finder']];
  let cur=Q.get('tab')||'chat';
  const draw=()=>{
    app.innerHTML=`<div class="wrap"><h1 class="ph">AI Tutor</h1><p class="count">Ask programming questions, test yourself, or describe what you want to learn and get matching courses.</p>
    <div class="tabs">${tabs.map(([k,l])=>`<button data-t="${k}" class="${k==cur?'on':''}">${l}</button>`).join('')}</div><div id="tab"></div></div>`;
    app.querySelectorAll('[data-t]').forEach(b=>b.onclick=()=>{cur=b.dataset.t;draw()});
    const t=document.getElementById('tab');
    if(cur=='chat')chatBox(t,{big:true});
    if(cur=='quiz')practice(t);
    if(cur=='find')finder(t);
  };draw();
}
function practice(t){
  t.innerHTML=`<form class="form" id="pq"><label>Topic to practise<input name="t" required minlength="3" placeholder="e.g. SQL joins, async/await, Git branching" maxlength="300"></label><label>Questions<select name="n"><option>3</option><option selected>5</option><option>8</option><option>10</option></select></label>${S.token?'<button class="btn p">Generate quiz</button>':'<a class="btn p" href="#/login?next=/ai">Sign in to practise</a>'}</form><div id="qz"></div>`;
  const f=document.getElementById('pq');
  f.onsubmit=async e=>{e.preventDefault();const z=document.getElementById('qz');z.innerHTML='<p class="load">Writing your questions…</p>';
    try{const r=await api('/api/ai/practice-quiz',{method:'POST',body:{topicsOrObjectives:f.t.value,questionCount:+f.n.value}});renderQuiz(z,r)}catch(x){z.innerHTML='';toast(x.message,1)}};
}
function renderQuiz(z,r){
  z.innerHTML=`<h2 class="sh">${AIH.esc(r.title)} <small>(${r.engine=='gemini'?'Gemini':'offline'})</small></h2>`+r.questions.map((q,i)=>`<div class="quiz-q" data-i="${i}"><b>${i+1}. ${AIH.esc(q.text)}</b>${q.options.map((o,k)=>`<label class="o"><input type="radio" name="q${i}" value="${k}"> ${AIH.esc(o.text)}</label>`).join('')}<small class="ex" hidden>${AIH.esc(q.explanation||'')}</small></div>`).join('')+`<button class="btn p" id="chk">Check answers</button> <span id="sc"></span>`;
  document.getElementById('chk').onclick=()=>{let ok=0;r.questions.forEach((q,i)=>{const box=z.querySelector(`[data-i="${i}"]`),sel=box.querySelector('input:checked');
    box.querySelectorAll('label.o').forEach((l,k)=>{l.classList.remove('good','wrong');if(q.options[k].isCorrect)l.classList.add('good');else if(sel&&+sel.value==k)l.classList.add('wrong')});
    if(sel&&q.options[+sel.value].isCorrect)ok++;box.querySelector('.ex').hidden=false});
    document.getElementById('sc').innerHTML=`<b>Score: ${ok} / ${r.questions.length}</b>`};
}
function finder(t){
  t.innerHTML=`<form class="form" id="fs"><label>What do you want to learn?<input name="q" required placeholder="e.g. build a secure web api, start with data analysis, make mobile apps" maxlength="200"></label><button class="btn p">Find courses</button></form><div id="fr"></div>`;
  const f=document.getElementById('fs');
  f.onsubmit=async e=>{e.preventDefault();const z=document.getElementById('fr');z.innerHTML='<p class="load">Searching…</p>';
    try{const r=await api('/api/ai/semantic-search?query='+encodeURIComponent(f.q.value)+'&limit=8');
      z.innerHTML=r.length?`<h2 class="sh">Best matches</h2><ul class="rows">${r.map(c=>`<li><a href="#/course/${c.courseId}">${tile(c.courseId,c.title)}<span class="rt"><b>${AIH.esc(c.title)}</b><small>${AIH.esc((c.description||'').slice(0,110))}</small></span><span class="pill">${Math.round(c.relevanceScore*100)}% match</span></a></li>`).join('')}</ul>`:'<p class="count">No close matches. Try different words.</p>'}catch(x){z.innerHTML='';toast(x.message,1)}};
}
