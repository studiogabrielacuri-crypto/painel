{
const C=window.PAINEL;
const sb=supabase.createClient(C.SUPABASE_URL,C.SUPABASE_ANON_KEY);
const root=document.getElementById('root');
const $=id=>document.getElementById(id);

/* datas (sempre no fuso do aparelho) */
let T;
const today=()=>{T=new Date();T.setHours(0,0,0,0)};today();
const iso=n=>{const d=new Date(T);d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
const parse=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
const M=['jan','fev','mar','abr','mai','jun','jul','ago','set','out','nov','dez'];
const W=['domingo','segunda','terça','quarta','quinta','sexta','sábado'];
const day=s=>{const d=parse(s.slice(0,10));return d.getDate()+' '+M[d.getMonth()]};
const fmt=s=>{if(!s)return['','sem data'];const n=Math.round((parse(s)-T)/864e5);if(n<0)return['late','atrasada'];if(n===0)return['hoje','hoje'];if(n===1)return['','amanhã'];return['',day(s)]};
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const localDay=ts=>{const d=new Date(ts);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};

const F={vida:{n:'Vida',c:'var(--vida)',s:['Faculdade','Inglês','Compromissos','Arquivos']},dz:{n:'DZIGUAL',c:'var(--dz)',s:['Social','HARA','Marca & Branding','Arquivos']},curi:{n:'Estudio Curi',c:'var(--curi)',s:['Social media','Clientes','Agentes','Arquivos']}};
const V=[['home','Início','var(--ink)'],['vida','Vida','var(--vida)'],['dz','DZIGUAL','var(--dz)'],['curi','Estudio Curi','var(--curi)'],['arq','Arquivados','#b9b9bf']];
const agents=[['P','Pesquisa','Busca referências, tendências e ideias de projetos.'],['D','Design','Cria o protótipo visual dos posts.'],['R','Redação','Escreve legendas e textos dos posts.'],['A','Artigos','Pautas e rascunhos para o Substack.'],['↗','Publicação','Publica o que você aprovou.']];
const VERSOS=[
 ['O Senhor é o meu pastor; de nada terei falta.','Salmos 23:1'],
 ['Tudo posso naquele que me fortalece.','Filipenses 4:13'],
 ['Consagre ao Senhor tudo o que você faz, e os seus planos serão bem-sucedidos.','Provérbios 16:3'],
 ['Entregue o seu caminho ao Senhor; confie nele, e ele agirá.','Salmos 37:5'],
 ['A tua palavra é lâmpada que ilumina os meus passos e luz que clareia o meu caminho.','Salmos 119:105'],
 ['Busquem, pois, em primeiro lugar o Reino de Deus e a sua justiça, e todas essas coisas lhes serão acrescentadas.','Mateus 6:33'],
 ['Seja forte e corajoso! Não se apavore nem desanime, pois o Senhor, o seu Deus, estará com você por onde você andar.','Josué 1:9']
];
const ic={
 up:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 11v8a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1v-7a1 1 0 0 1 1-1h3a4 4 0 0 0 4-4V6a2 2 0 0 1 4 0v5h3a2 2 0 0 1 2 2l-1 5a2 3 0 0 1-2 2h-7a3 3 0 0 1-3-3"/></svg>',
 dn:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M7 13V5a1 1 0 0 0-1-1H4a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h3a4 4 0 0 1 4 4v1a2 2 0 0 0 4 0v-5h3a2 2 0 0 0 2-2l-1-5a2 3 0 0 0-2-2h-7a3 3 0 0 0-3 3"/></svg>',
 bell:'<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M10 5a2 2 0 1 1 4 0a7 7 0 0 1 4 6v3a4 4 0 0 0 2 3H4a4 4 0 0 0 2-3v-3a7 7 0 0 1 4-6M9 17v1a3 3 0 0 0 6 0v-1"/></svg>'
};

const st={v:'home',sub:{vida:0,dz:0,curi:0},user:null,tasks:[],folders:[],ra:'',radar:[],verse:null,push:false,openId:null};

/* entrada */
const login=()=>{
 root.innerHTML=`<main class="login"><form id="lf"><h1>painel</h1><p class="sub" style="margin:0 0 8px">Entre para ver suas demandas.</p><input id="le" type="email" autocomplete="username" placeholder="Seu e-mail" aria-label="E-mail" required><input id="lp" type="password" autocomplete="current-password" placeholder="Sua senha" aria-label="Senha" required><button class="btn">Entrar</button><p class="err" id="lerr"></p></form></main>`;
 $('lf').onsubmit=async e=>{e.preventDefault();$('lerr').textContent='';const{error}=await sb.auth.signInWithPassword({email:$('le').value.trim(),password:$('lp').value});if(error){$('lerr').textContent='E-mail ou senha incorretos.';return}boot()};
};
const boot=async()=>{
 const{data:{session}}=await sb.auth.getSession();
 if(!session)return login();
 st.user=session.user;
 root.innerHTML='<div class="app"><nav id="nav" aria-label="Seções"></nav><main id="main"><h1>Bom dia</h1><p class="sub">Carregando…</p></main></div>';
 bind();
 if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
 await load();
};

const load=async()=>{
 today();
 const[t,f,p,r,v]=await Promise.all([
  sb.from('tasks').select('*'),
  sb.from('folders').select('*').order('created_at'),
  sb.from('profile').select('ra').maybeSingle(),
  sb.from('radar_items').select('*').order('day',{ascending:false}).order('position').limit(5),
  sb.from('verses').select('*').eq('day',iso(0)).maybeSingle()
 ]);
 if(t.error){$('main').innerHTML=`<h1>Ops</h1><p class="sub">Não foi possível carregar seus dados. Confira a internet e tente de novo.</p>`;return}
 st.tasks=t.data;st.folders=f.data||[];st.ra=p.data?.ra||'';st.radar=r.data||[];st.verse=v.data||null;
 st.push=await hasPush();
 draw();
};

/* telas */
const chips=a=>a?.length?`<div class="chips">${a.map(x=>`<button class="chip" data-a="file" data-p="${esc(x.path)}">${esc(x.name)}</button>`).join('')}</div>`:'';
const item=t=>{const[c,l]=fmt(t.due);return`<li class="it${st.openId===t.id?' open':''}" data-id="${t.id}"><button class="ck" data-a="ck" aria-label="Concluir e arquivar"></button><div><button class="tt" data-a="op"><span>${esc(t.title)}</span><span class="ar">▶</span></button>${st.v==='home'?`<div class="tag"><i style="background:${F[t.front].c}"></i>${F[t.front].n} · ${esc(t.section)}</div>`:''}${t.remind&&t.due?`<div class="bell">${ic.bell}avisa ${t.remind==='antes'?'1 dia antes e no dia':'no dia'}, às 8h</div>`:''}<div class="ds">${esc(t.description||'Sem descrição.').replace(/\n/g,'<br>')}${chips(t.attachments)}<button class="del" data-a="del">Excluir tarefa</button></div></div><span class="dt ${c}">${l}</span></li>`};
const open=a=>a.filter(t=>!t.done).sort((x,y)=>(x.due||'9').localeCompare(y.due||'9')||x.created_at.localeCompare(y.created_at));

const verse=()=>{if(st.verse)return[st.verse.text,st.verse.ref];const n=Math.floor((T-new Date(T.getFullYear(),0,0))/864e5);return VERSOS[n%VERSOS.length]};

const home=()=>{
 const td=open(st.tasks.filter(t=>t.due&&t.due<=iso(0)));const[vt,vr]=verse();
 return`<div class="top"><h1>Bom dia</h1>${st.push?`<span class="pill on">${ic.bell} Avisos ativos</span>`:`<button class="pill" data-a="push">${ic.bell} Ativar avisos</button>`}</div><p class="sub">${W[T.getDay()]}, ${T.getDate()} de ${M[T.getMonth()]} · ${td.length} ${td.length===1?'demanda':'demandas'} para hoje</p>
 <div class="grid">
 <section class="card verse"><h2>Versículo do dia</h2><q>“${esc(vt)}”</q><p>${esc(vr)} · NVI</p></section>
 <section class="card"><h2>Demandas de hoje<span class="c">${Object.keys(F).map(k=>`<span style="color:${F[k].c}">●</span>`).join(' ')}</span></h2><ul>${td.map(item).join('')||'<li class="empty"><b>Tudo feito por hoje</b>O que você concluiu está em Arquivados.</li>'}</ul></section>
 <section class="card"><h2>Radar de tendências</h2>${st.radar.length?`<ul class="radar">${st.radar.map((r,i)=>`<li class="rr${r.feedback<0?' no':''}" data-r="${r.id}"><a href="${esc(r.url)}" target="_blank" rel="noopener"><span class="n">0${i+1}</span><span><b>${esc(r.title)}</b><small>${esc(r.source)}</small></span><span class="go">↗</span></a><div class="fb"><button data-a="fb" data-v="1" aria-pressed="${r.feedback>0}" aria-label="Gostei">${ic.up}</button><button data-a="fb" data-v="-1" aria-pressed="${r.feedback<0}" aria-label="Não gostei">${ic.dn}</button></div></li>`).join('')}</ul><p class="note">Seu joinha ensina o agente o que trazer amanhã.</p>`:'<div class="empty"><b>Radar em preparação</b>Quando o agente de tendências for ligado, 5 notícias aparecem aqui todo dia.</div>'}</section>
 </div>`};

const list=(f,s)=>`<section class="card"><ul>${open(st.tasks.filter(t=>t.front===f&&t.section===s)).map(item).join('')||'<li class="empty"><b>Tudo em dia</b>Adicione uma tarefa abaixo.</li>'}</ul>
 <form class="add" id="add" data-f="${f}" data-s="${esc(s)}">
 <input class="full" id="nt" placeholder="Nova tarefa em ${esc(s)}" aria-label="Nova tarefa" required>
 <textarea class="full" id="nx" placeholder="Descrição, detalhes, links…" aria-label="Descrição"></textarea>
 <div><span class="lbl">Prazo</span><input id="nd" type="date"></div>
 <div><span class="lbl">Aviso no celular</span><select id="nr"><option value="dia">No dia, às 8h</option><option value="antes">1 dia antes e no dia</option><option value="">Não avisar</option></select></div>
 <label class="up full">＋ Anexar arquivo <span class="pend" id="np"></span><input type="file" multiple id="na"></label>
 <button class="btn full">Adicionar tarefa</button>
 </form></section>`;

const fileView=f=>`<div class="files">${st.folders.filter(x=>x.front===f).map(x=>`<section class="card fl" data-fo="${x.id}"><h3>${esc(x.title)}</h3><p>${esc(x.description||'Sem detalhamento.')}</p>${chips(x.attachments)}<label class="up">＋ Subir arquivo<input type="file" multiple data-fi="${x.id}"></label></section>`).join('')}<section class="card fl" style="border-style:dashed"><h3>Nova pasta</h3><p>Título, detalhamento e espaço para PDFs, imagens e outros arquivos.</p><button class="btn" data-a="nf">Criar pasta</button></section></div>`;

const area=f=>{
 const a=F[f],s=a.s[st.sub[f]];let body;
 if(s==='Arquivos')body=fileView(f);
 else if(s==='Agentes')body=`<div class="agents">${agents.map(g=>`<section class="card ag"><span class="ic">${g[0]}</span><h3>${g[1]}</h3><p>${g[2]}</p><span class="soon">em breve</span></section>`).join('')}</div><section class="card empty"><b>Caixa dos agentes</b>Quando um agente for ligado, as entregas aparecem aqui para você aprovar, guardar ou descartar.</section>`;
 else if(s==='Clientes')body=`<section class="card empty"><b>Seu primeiro cliente</b>Esta área será desenhada junto quando você fechar o primeiro projeto.</section>`;
 else body=(s==='Faculdade'?`<section class="card ra" style="margin-bottom:16px"><div><div class="lb">Seu RA</div><div class="v" id="rav">${esc(st.ra||'— — — —')}</div></div><input id="rain" placeholder="Digite seu RA" aria-label="RA" style="background:var(--bg);border:1px solid var(--ln);border-radius:12px;padding:10px 14px;font-size:16px;min-height:44px;max-width:180px" value="${esc(st.ra)}"><button class="btn" data-a="cp">Copiar</button></section>`:'')+list(f,s);
 return`<h1 style="display:flex;align-items:center;gap:14px"><span style="width:12px;height:12px;border-radius:50%;background:${a.c}"></span>${a.n}</h1><p class="sub">${st.tasks.filter(t=>t.front===f&&!t.done).length} pendentes</p><div class="seg" role="tablist">${a.s.map((x,i)=>`<button role="tab" aria-selected="${i===st.sub[f]}" class="${i===st.sub[f]?'on':''}" data-a="sub" data-i="${i}">${esc(x)}</button>`).join('')}</div>${body}`};

const arq=()=>{
 const d=st.tasks.filter(t=>t.done).sort((x,y)=>(y.done_at||'').localeCompare(x.done_at||''));
 return`<h1>Arquivados</h1><p class="sub">${d.length} concluídas · tudo que você marcou como feito</p><section class="card arq"><ul>${d.map(t=>`<li class="it" data-id="${t.id}"><div><span>${esc(t.title)}</span><div class="tag"><i style="background:${F[t.front].c}"></i>${F[t.front].n} · ${esc(t.section)}${t.done_at?' · concluída '+(localDay(t.done_at)===iso(0)?'hoje':'em '+day(localDay(t.done_at))):''}</div></div><button class="btn" data-a="rs">Restaurar</button></li>`).join('')||'<li class="empty"><b>Nada arquivado ainda</b>Ao marcar uma tarefa como feita, ela vem para cá.</li>'}</ul></section>`};

const draw=()=>{
 $('nav').innerHTML='<div class="logo"><i></i>painel</div>'+V.map(v=>`<button class="nb${st.v===v[0]?' on':''}" data-v="${v[0]}" style="${st.v===v[0]?'color:'+v[2]:''}"><span class="d" style="color:${v[2]}"></span>${v[1]}</button>`).join('')+'<button class="out" data-v="sair">Sair</button>';
 $('main').innerHTML=st.v==='home'?home():st.v==='arq'?arq():area(st.v);
};

/* ações */
const upload=async(files,prefix)=>{
 const out=[];
 for(const f of files){
  const path=`${st.user.id}/${prefix}/${crypto.randomUUID()}-${f.name.replace(/[^\w.-]+/g,'_')}`;
  const{error}=await sb.storage.from('arquivos').upload(path,f);
  if(error){alert('Não foi possível subir '+f.name+'.');continue}
  out.push({name:f.name,path});
 }
 return out;
};
let tm;
const toast=(msg,undo)=>{document.querySelector('.toast')?.remove();const el=document.createElement('div');el.className='toast';el.innerHTML=`<span>${esc(msg)}</span>${undo?'<button>Desfazer</button>':''}`;if(undo)el.querySelector('button').onclick=()=>{el.remove();undo()};document.body.appendChild(el);clearTimeout(tm);tm=setTimeout(()=>el.remove(),4000)};
const setDone=async(t,done)=>{t.done=done;t.done_at=done?new Date().toISOString():null;draw();const{error}=await sb.from('tasks').update({done,done_at:t.done_at}).eq('id',t.id);if(error){toast('Não foi salvo. Tente de novo.');load()}};

const b64u=s=>{const p='='.repeat((4-s.length%4)%4),b=atob((s+p).replace(/-/g,'+').replace(/_/g,'/'));return Uint8Array.from(b,c=>c.charCodeAt(0))};
const hasPush=async()=>{try{if(!('serviceWorker' in navigator)||!('PushManager' in window)||Notification.permission!=='granted')return false;const r=await navigator.serviceWorker.getRegistration();return!!(await r?.pushManager.getSubscription())}catch{return false}};
const enablePush=async()=>{
 if(!('serviceWorker' in navigator)||!('PushManager' in window)){alert('Para receber avisos no iPhone, abra o painel pelo ícone na Tela de Início: no Safari, toque em Compartilhar e depois em Adicionar à Tela de Início.');return}
 const perm=await Notification.requestPermission();
 if(perm!=='granted'){alert('Os avisos estão bloqueados. Libere em Ajustes > Notificações > Painel.');return}
 try{
  const reg=await navigator.serviceWorker.register('sw.js');await navigator.serviceWorker.ready;
  const sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:b64u(C.VAPID_PUBLIC_KEY)});
  const j=sub.toJSON();
  const{error}=await sb.from('push_subscriptions').upsert({endpoint:j.endpoint,p256dh:j.keys.p256dh,auth:j.keys.auth},{onConflict:'endpoint'});
  if(error)throw error;
  st.push=true;draw();toast('Avisos ativados neste aparelho');
 }catch(e){alert('Não foi possível ativar os avisos agora. Tente de novo em instantes.')}
};

let raT;
const bind=()=>{
 $('nav').addEventListener('click',async e=>{const b=e.target.closest('[data-v]');if(!b)return;if(b.dataset.v==='sair'){await sb.auth.signOut();return login()}st.v=b.dataset.v;st.openId=null;draw();scrollTo(0,0)});
 $('main').addEventListener('click',async e=>{
  const b=e.target.closest('[data-a]');if(!b)return;
  const a=b.dataset.a,li=b.closest('.it'),t=li&&st.tasks.find(x=>x.id===li.dataset.id);
  if(a==='ck'){li.style.opacity='.3';setTimeout(()=>{setDone(t,true);toast('Arquivado',()=>setDone(t,false))},200)}
  else if(a==='rs')setDone(t,false);
  else if(a==='op'){li.classList.toggle('open');st.openId=li.classList.contains('open')?t.id:null}
  else if(a==='del'){if(!confirm('Excluir esta tarefa? Os anexos dela também serão apagados.'))return;const paths=(t.attachments||[]).map(x=>x.path);st.tasks=st.tasks.filter(x=>x!==t);draw();if(paths.length)await sb.storage.from('arquivos').remove(paths);await sb.from('tasks').delete().eq('id',t.id)}
  else if(a==='sub'){st.sub[st.v]=+b.dataset.i;draw()}
  else if(a==='fb'){const r=st.radar.find(x=>x.id===b.closest('[data-r]').dataset.r),v=+b.dataset.v;r.feedback=r.feedback===v?0:v;draw();await sb.from('radar_items').update({feedback:r.feedback}).eq('id',r.id)}
  else if(a==='cp'&&st.ra){navigator.clipboard?.writeText(st.ra);b.textContent='Copiado'}
  else if(a==='push')enablePush();
  else if(a==='file'){const w=window.open('','_blank');const{data,error}=await sb.storage.from('arquivos').createSignedUrl(b.dataset.p,3600);if(error){w?.close();alert('Não foi possível abrir o arquivo.');return}if(w)w.location=data.signedUrl;else location.href=data.signedUrl}
  else if(a==='nf'){const title=prompt('Título da pasta');if(!title)return;const description=prompt('Detalhamento (opcional)')||'';const{data,error}=await sb.from('folders').insert({front:st.v,title,description}).select().single();if(error){alert('Não foi possível criar a pasta.');return}st.folders.push(data);draw()}
 });
 $('main').addEventListener('input',e=>{if(e.target.id!=='rain')return;st.ra=e.target.value;$('rav').textContent=st.ra||'— — — —';clearTimeout(raT);raT=setTimeout(async()=>{const{error}=await sb.from('profile').upsert({user_id:st.user.id,ra:st.ra});if(error)toast('O RA não foi salvo. Tente de novo.')},600)});
 $('main').addEventListener('change',async e=>{
  const x=e.target;
  if(x.id==='na'){$('np').textContent=[...x.files].map(f=>f.name).join(', ');return}
  const fo=x.dataset.fi&&st.folders.find(f=>f.id===x.dataset.fi);if(!fo||!x.files.length)return;
  const card=x.closest('.fl');card.classList.add('busy');
  const add=await upload([...x.files],'pastas/'+fo.id);
  fo.attachments=[...(fo.attachments||[]),...add];
  await sb.from('folders').update({attachments:fo.attachments}).eq('id',fo.id);draw();
 });
 $('main').addEventListener('submit',async e=>{
  e.preventDefault();const fm=e.target,title=$('nt').value.trim();if(!title)return;
  fm.classList.add('busy');
  const attachments=await upload([...$('na').files],'tarefas');
  const due=$('nd').value||null;
  const{data,error}=await sb.from('tasks').insert({front:fm.dataset.f,section:fm.dataset.s,title,description:$('nx').value.trim(),due,remind:due?$('nr').value:'',attachments}).select().single();
  if(error){fm.classList.remove('busy');alert('Não foi possível salvar a tarefa.');return}
  st.tasks.push(data);draw();toast('Tarefa adicionada');
 });
};

document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'&&st.user&&$('main'))load()});
boot();
}
