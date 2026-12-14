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

const F={vida:{n:'Vida',c:'var(--vida)',s:['Faculdade','Compromissos','Ideias','Arquivos']},dz:{n:'DZIGUAL',c:'var(--dz)',s:['Social','Clientes','Marca & Branding','Arquivos']},curi:{n:'Estudio Curi',c:'var(--curi)',s:[]}};
const V=[['home','Início','var(--ink)'],['vida','Vida','var(--vida)'],['dz','DZIGUAL','var(--dz)'],['curi','Estudio Curi','var(--curi)'],['arq','Arquivados','#b9b9bf']];
const MF=['janeiro','fevereiro','março','abril','maio','junho','julho','agosto','setembro','outubro','novembro','dezembro'];
const KINDS=['Conteúdo','Artigo','Insight','Momento'];
const AREAS=['Social media','Branding','Design','Marketing','Conteúdo','Estratégia'];
const pad=n=>String(n).padStart(2,'0');
const host=u=>{try{return new URL(u).hostname.replace(/^www\./,'')}catch{return''}};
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

const st={v:'home',sub:{vida:0,dz:0,curi:0},user:null,tasks:[],folders:[],clients:[],ideas:[],ra:'',verse:null,push:false,openId:null,cal:null,calSel:null,cli:null,ik:'Todas'};
const secName=t=>t.section.startsWith('cli:')?(st.clients.find(c=>'cli:'+c.id===t.section)?.name||'Cliente'):t.section;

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
 const[t,f,p,v,c,i]=await Promise.all([
  sb.from('tasks').select('*'),
  sb.from('folders').select('*').order('created_at'),
  sb.from('profile').select('ra').maybeSingle(),
  sb.from('verses').select('*').eq('day',iso(0)).maybeSingle(),
  sb.from('clients').select('*').order('created_at'),
  sb.from('ideas').select('*').order('created_at',{ascending:false})
 ]);
 if(t.error){$('main').innerHTML=`<h1>Ops</h1><p class="sub">Não foi possível carregar seus dados. Confira a internet e tente de novo.</p>`;return}
 st.tasks=t.data;st.folders=f.data||[];st.ra=p.data?.ra||'';st.verse=v.data||null;st.clients=c.data||[];st.ideas=i.data||[];
 st.push=await hasPush();
 draw();
};

/* telas */
const chips=a=>a?.length?`<div class="chips">${a.map(x=>`<button class="chip" data-a="file" data-p="${esc(x.path)}">${esc(x.name)}</button>`).join('')}</div>`:'';
const item=t=>{const[c,l]=fmt(t.due);return`<li class="it${st.openId===t.id?' open':''}" data-id="${t.id}"><button class="ck" data-a="ck" aria-label="Concluir e arquivar"></button><div><button class="tt" data-a="op"><span>${esc(t.title)}</span><span class="ar">▶</span></button>${st.v==='home'?`<div class="tag"><i style="background:${F[t.front].c}"></i>${F[t.front].n} · ${esc(secName(t))}</div>`:''}${t.remind&&t.due?`<div class="bell">${ic.bell}avisa ${t.remind==='antes'?'1 dia antes e no dia':'no dia'}, às 8h</div>`:''}<div class="ds">${esc(t.description||'Sem descrição.').replace(/\n/g,'<br>')}${chips(t.attachments)}<button class="del" data-a="del">Excluir tarefa</button></div></div><span class="dt ${c}">${l}</span></li>`};
const open=a=>a.filter(t=>!t.done).sort((x,y)=>(x.due||'9').localeCompare(y.due||'9')||x.created_at.localeCompare(y.created_at));

const verse=()=>{if(st.verse)return[st.verse.text,st.verse.ref];const n=Math.floor((T-new Date(T.getFullYear(),0,0))/864e5);return VERSOS[n%VERSOS.length]};

const home=()=>{
 const td=open(st.tasks.filter(t=>t.due&&t.due<=iso(0)));const[vt,vr]=verse();
 return`<div class="top"><h1>Bom dia</h1>${st.push?`<span class="pill on">${ic.bell} Avisos ativos</span>`:`<button class="pill" data-a="push">${ic.bell} Ativar avisos</button>`}</div><p class="sub">${W[T.getDay()]}, ${T.getDate()} de ${M[T.getMonth()]} · ${td.length} ${td.length===1?'demanda':'demandas'} para hoje</p>
 <div class="grid">
 <section class="card verse"><h2>Versículo do dia</h2><q>“${esc(vt)}”</q><p>${esc(vr)} · NVI</p></section>
 <section class="card"><h2>Demandas de hoje<span class="c">${Object.keys(F).map(k=>`<span style="color:${F[k].c}">●</span>`).join(' ')}</span></h2><ul>${td.map(item).join('')||'<li class="empty"><b>Tudo feito por hoje</b>O que você concluiu está em Arquivados.</li>'}</ul></section>
 ${cal()}
 </div>`};

/* calendário mensal com pins das entregas */
const cal=()=>{
 const c=st.cal||(st.cal={y:T.getFullYear(),m:T.getMonth()});
 const off=new Date(c.y,c.m,1).getDay(),n=new Date(c.y,c.m+1,0).getDate(),pre=c.y+'-'+pad(c.m+1)+'-';
 const by={};st.tasks.filter(t=>t.due&&!t.done&&t.due.startsWith(pre)).forEach(t=>(by[t.due]??=[]).push(t));
 const tot=Object.values(by).flat().length;
 let cells='<span></span>'.repeat(off);
 for(let d=1;d<=n;d++){const k=pre+pad(d),ts=by[k]||[];cells+=`<button class="cd${k===iso(0)?' td':''}${k===st.calSel?' sel':''}${k<iso(0)?' past':''}" data-a="cd" data-d="${k}" aria-label="${d} de ${MF[c.m]}${ts.length?', '+ts.length+' entregas':''}"><span>${d}</span><i>${ts.slice(0,4).map(t=>`<b style="background:${F[t.front].c}"></b>`).join('')}</i></button>`}
 const sel=st.calSel&&st.calSel.startsWith(pre)?open(st.tasks.filter(t=>t.due===st.calSel)):null;
 return`<section class="card calc"><h2>Calendário<span class="c">${tot} ${tot===1?'entrega':'entregas'} no mês</span></h2>
 <div class="ch"><button class="cm" data-a="cm" data-d="-1" aria-label="Mês anterior">‹</button><b>${MF[c.m]} <span>${c.y}</span></b><button class="cm" data-a="cm" data-d="1" aria-label="Próximo mês">›</button></div>
 <div class="cg">${['D','S','T','Q','Q','S','S'].map(x=>`<span class="wd">${x}</span>`).join('')}${cells}</div>
 <div class="leg">${Object.keys(F).map(k=>`<span><i style="background:${F[k].c}"></i>${F[k].n}</span>`).join('')}</div>
 ${sel?`<div class="cday"><h3>${day(st.calSel)}</h3><ul>${sel.map(item).join('')||'<li class="empty" style="padding:16px">Nada para entregar neste dia.</li>'}</ul></div>`:'<p class="note">Toque num dia para ver o que vence.</p>'}</section>`};

/* ideias e insights (cards, sem check) */
const ideasView=()=>{
 const l=st.ideas.filter(i=>st.ik==='Todas'||i.kind===st.ik);
 return`<div class="seg mini">${['Todas',...KINDS].map(k=>`<button class="${st.ik===k?'on':''}" data-a="ik" data-k="${k}">${k}</button>`).join('')}</div>
 <form class="add card" id="if" style="margin:0 0 16px">
 <input class="full" id="it" placeholder="Título da ideia" aria-label="Título" required>
 <input id="iu" type="url" inputmode="url" placeholder="Link (Instagram, Substack…)" aria-label="Link">
 <select id="ik" aria-label="Tipo">${KINDS.map(k=>`<option${st.ik===k?' selected':''}>${k}</option>`).join('')}</select>
 <textarea class="full" id="in" placeholder="Por que salvou? (opcional)" aria-label="Nota"></textarea>
 <button class="btn full">Salvar ideia</button></form>
 <div class="ideas">${l.map(i=>`<article class="card idea" data-i="${i.id}"><div class="ik">${esc(i.kind)}<button class="x" data-a="ix" aria-label="Excluir ideia">×</button></div><h3>${i.url?`<a href="${esc(i.url)}" target="_blank" rel="noopener">${esc(i.title)}</a>`:esc(i.title)}</h3>${i.note?`<p>${esc(i.note).replace(/\n/g,'<br>')}</p>`:''}<div class="im">${i.url?`<a href="${esc(i.url)}" target="_blank" rel="noopener">${esc(host(i.url))} ↗</a>`:'<span>sem link</span>'}<span>${day(localDay(i.created_at))}</span></div></article>`).join('')||'<section class="card empty" style="grid-column:1/-1"><b>Nenhuma ideia ainda</b>Viu algo no Instagram ou no Substack? Salve aqui.</section>'}</div>`};

/* clientes da DZIGUAL */
const clientsView=f=>{
 const c=st.clients.find(x=>x.id===st.cli);
 if(c)return`<section class="card cli-h"><button class="btn" data-a="cb">‹ Clientes</button><div><h3>${esc(c.name)}</h3><p>${esc([c.area,c.role].filter(Boolean).join(' · ')||'Defina sua área e função')}</p></div><button class="btn" data-a="ce">Editar</button></section>`+list(f,'cli:'+c.id,c.name);
 return`<div class="files">${st.clients.map(x=>{const n=st.tasks.filter(t=>t.section==='cli:'+x.id&&!t.done).length;return`<button class="card cli" data-a="co" data-c="${x.id}"><h3>${esc(x.name)}</h3><span class="area">${esc(x.area||'sem área')}</span><p>${esc(x.role||'Toque para definir sua função')}</p><span class="cnt">${n} ${n===1?'pendente':'pendentes'} ›</span></button>`}).join('')}
 <form class="card add cf" id="cf"><h3 class="full" style="font-weight:400;font-size:15px;margin:0">Novo cliente</h3>
 <input class="full" id="cn" placeholder="Nome do cliente" aria-label="Nome do cliente" required>
 <input class="full" id="ca" list="areas" placeholder="Minha área (ex.: Social media)" aria-label="Minha área"><datalist id="areas">${AREAS.map(a=>`<option value="${a}">`).join('')}</datalist>
 <input class="full" id="cr" placeholder="Minha função (ex.: criação e calendário)" aria-label="Minha função">
 <button class="btn full">Adicionar cliente</button></form></div>`};

const list=(f,s,label=s)=>`<section class="card"><ul>${open(st.tasks.filter(t=>t.front===f&&t.section===s)).map(item).join('')||'<li class="empty"><b>Tudo em dia</b>Adicione uma tarefa abaixo.</li>'}</ul>
 <form class="add" id="add" data-f="${f}" data-s="${esc(s)}">
 <input class="full" id="nt" placeholder="Nova tarefa em ${esc(label)}" aria-label="Nova tarefa" required>
 <textarea class="full" id="nx" placeholder="Descrição, detalhes, links…" aria-label="Descrição"></textarea>
 <div><span class="lbl">Prazo</span><input id="nd" type="date"></div>
 <div><span class="lbl">Aviso no celular</span><select id="nr"><option value="dia">No dia, às 8h</option><option value="antes">1 dia antes e no dia</option><option value="">Não avisar</option></select></div>
 <label class="up full">＋ Anexar arquivo <span class="pend" id="np"></span><input type="file" multiple id="na"></label>
 <button class="btn full">Adicionar tarefa</button>
 </form></section>`;

const fileView=f=>`<div class="files">${st.folders.filter(x=>x.front===f).map(x=>`<section class="card fl" data-fo="${x.id}"><h3>${esc(x.title)}</h3><p>${esc(x.description||'Sem detalhamento.')}</p>${chips(x.attachments)}<label class="up">＋ Subir arquivo<input type="file" multiple data-fi="${x.id}"></label></section>`).join('')}<section class="card fl" style="border-style:dashed"><h3>Nova pasta</h3><p>Título, detalhamento e espaço para PDFs, imagens e outros arquivos.</p><button class="btn" data-a="nf">Criar pasta</button></section></div>`;

const area=f=>{
 const a=F[f],s=a.s[st.sub[f]];let body;
 if(!a.s.length)return`<h1 style="display:flex;align-items:center;gap:14px"><span style="width:12px;height:12px;border-radius:50%;background:${a.c}"></span>${a.n}</h1><p class="sub">Em construção</p><section class="card soonc"><span class="soon">em breve</span><b>O Estudio Curi está sendo desenhado</b><p>Esta área vai ser construída junto, com calma. Por enquanto, nada aqui.</p></section>`;
 if(s==='Arquivos')body=fileView(f);
 else if(s==='Clientes')body=clientsView(f);
 else if(s==='Ideias')body=ideasView();
 else body=(s==='Faculdade'?`<section class="card ra" style="margin-bottom:16px"><div><div class="lb">Seu RA</div><div class="v" id="rav">${esc(st.ra||'— — — —')}</div></div><input id="rain" placeholder="Digite seu RA" aria-label="RA" style="background:var(--bg);border:1px solid var(--ln);border-radius:12px;padding:10px 14px;font-size:16px;min-height:44px;max-width:180px" value="${esc(st.ra)}"><button class="btn" data-a="cp">Copiar</button></section>`:'')+list(f,s);
 return`<h1 style="display:flex;align-items:center;gap:14px"><span style="width:12px;height:12px;border-radius:50%;background:${a.c}"></span>${a.n}</h1><p class="sub">${st.tasks.filter(t=>t.front===f&&!t.done).length} pendentes</p><div class="seg" role="tablist">${a.s.map((x,i)=>`<button role="tab" aria-selected="${i===st.sub[f]}" class="${i===st.sub[f]?'on':''}" data-a="sub" data-i="${i}">${esc(x)}</button>`).join('')}</div>${body}`};

const arq=()=>{
 const d=st.tasks.filter(t=>t.done).sort((x,y)=>(y.done_at||'').localeCompare(x.done_at||''));
 return`<h1>Arquivados</h1><p class="sub">${d.length} concluídas · tudo que você marcou como feito</p><section class="card arq"><ul>${d.map(t=>`<li class="it" data-id="${t.id}"><div><span>${esc(t.title)}</span><div class="tag"><i style="background:${F[t.front].c}"></i>${F[t.front].n} · ${esc(secName(t))}${t.done_at?' · concluída '+(localDay(t.done_at)===iso(0)?'hoje':'em '+day(localDay(t.done_at))):''}</div></div><button class="btn" data-a="rs">Restaurar</button></li>`).join('')||'<li class="empty"><b>Nada arquivado ainda</b>Ao marcar uma tarefa como feita, ela vem para cá.</li>'}</ul></section>`};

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
  else if(a==='sub'){st.sub[st.v]=+b.dataset.i;st.cli=null;draw()}
  else if(a==='cm'){const c=st.cal,d=new Date(c.y,c.m+ +b.dataset.d,1);st.cal={y:d.getFullYear(),m:d.getMonth()};st.calSel=null;draw()}
  else if(a==='cd'){st.calSel=st.calSel===b.dataset.d?null:b.dataset.d;draw()}
  else if(a==='ik'){st.ik=b.dataset.k;draw()}
  else if(a==='ix'){const id=b.closest('[data-i]').dataset.i;if(!confirm('Excluir esta ideia?'))return;st.ideas=st.ideas.filter(x=>x.id!==id);draw();const{error}=await sb.from('ideas').delete().eq('id',id);if(error){toast('Não foi excluída. Tente de novo.');load()}}
  else if(a==='co'){st.cli=b.dataset.c;draw();scrollTo(0,0)}
  else if(a==='cb'){st.cli=null;draw()}
  else if(a==='ce'){const c=st.clients.find(x=>x.id===st.cli);const name=prompt('Nome do cliente',c.name);if(name===null)return;const area=prompt('Minha área',c.area||'');if(area===null)return;const role=prompt('Minha função',c.role||'');if(role===null)return;
   if(!name.trim()&&confirm('Nome vazio: excluir o cliente '+c.name+'? As tarefas dele vão para Arquivados.')){const ts=st.tasks.filter(t=>t.section==='cli:'+c.id&&!t.done);for(const t of ts)await setDone(t,true);await sb.from('clients').delete().eq('id',c.id);st.clients=st.clients.filter(x=>x!==c);st.cli=null;draw();return}
   Object.assign(c,{name:name.trim()||c.name,area:area.trim(),role:role.trim()});draw();const{error}=await sb.from('clients').update({name:c.name,area:c.area,role:c.role}).eq('id',c.id);if(error)toast('Não foi salvo. Tente de novo.')}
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
  e.preventDefault();const fm=e.target;
  if(fm.id==='if'){const title=$('it').value.trim();if(!title)return;fm.classList.add('busy');
   let url=$('iu').value.trim();if(url&&!/^https?:\/\//i.test(url))url='https://'+url;
   const{data,error}=await sb.from('ideas').insert({title,url,kind:$('ik').value,note:$('in').value.trim()}).select().single();
   if(error){fm.classList.remove('busy');alert('Não foi possível salvar a ideia.');return}
   st.ideas.unshift(data);draw();toast('Ideia salva');return}
  if(fm.id==='cf'){const name=$('cn').value.trim();if(!name)return;fm.classList.add('busy');
   const{data,error}=await sb.from('clients').insert({front:st.v,name,area:$('ca').value.trim(),role:$('cr').value.trim()}).select().single();
   if(error){fm.classList.remove('busy');alert('Não foi possível criar o cliente.');return}
   st.clients.push(data);st.cli=data.id;draw();toast('Cliente adicionado');return}
  const title=$('nt').value.trim();if(!title)return;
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
