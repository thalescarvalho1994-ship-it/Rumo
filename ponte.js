/* ===== Ponte de comando: radar do dia, "Onde estudar", semana, Rota e Mais ===== */
const CORH={MAN:'#FF4D5E',NAR:'#2EE87A',LEG:'#FFD23F',ING:'#A3B3C7',REV:'#FF5FB0',AN:'#3D8BFF',MET:'#19D3E6',COM:'#FF8A3D',CG:'#A26BFF'};
const cor=s=>CORH[s.disc]||'#FF5FB0';
const calmo=()=>document.body.classList.contains('calm')||matchMedia('(prefers-reduced-motion:reduce)').matches;
try{if(localStorage.getItem('rumo.calmo')==='1')document.body.classList.add('calm');}catch(e){}
const alvoRotulo=s=>s.tipo==='bloco'?`${s.unidade}.${s.n}`:s.tipo==='ingles'?'Inglês':/^SIM/.test(s.id)?s.id.split('@')[0]:/^RES/.test(s.id)?'Reposição':'Revisão';
const fracS=s=>done(s)?1:s.horas?Math.min(1,feitoH(s)/s.horas):0;

/* ---------- radar ---------- */
const R={itens:[],sel:null,rot:0,tl:1,tlg:1,sw:0,raf:0,last:0,hit:[],lock:1,flash:null,feitos:null,dia:null};
const angR=i=>-1.05+i*(Math.PI*2/Math.max(4,R.itens.length)),radR=i=>[.58,.7,.5,.74,.62,.54,.68,.46][i%8];
function radarHTML(itens,vazio){R.itens=itens;
  if(!itens.some(s=>s.id===R.sel))R.sel=(itens.find(s=>!done(s))||itens[0])?.id||null;
  return `<div class="radarbox"><p>Radar do dia<small>${itens.length?'toque num alvo, arraste para girar':esc(vazio)}</small></p><button class="rbtn" data-act="r3d" aria-label="Alternar 3D e 2D">${R.tlg?'2D':'3D'}</button><canvas id="radar" role="img" aria-label="Radar com ${itens.length} sessões do dia"></canvas></div><div id="alvo">${alvoHTML()}</div>`;}
const selS=()=>R.itens.find(s=>s.id===R.sel);
function alvoHTML(){const s=selS();if(!s)return'';const st=statusOf(s),c=st==='concluido';
  return `<div class="alvo" style="--c:${cor(s)}"><b class="cod">${esc(codigoSess(s))}</b><h3>${esc(titulo(s))}</h3><div class="am">${hfmt(s.horas)} ${pill(st,s)}</div>
  <button class="onde" data-act="onde" data-id="${esc(s.id)}">${ic('book-open')}<span><b>Onde estudar</b><small>${s.tipo==='ingles'?'aula e vocabulário':'livro, páginas e reposição'}</small></span>${ic('chevron-right')}</button>
  ${(s.partes||[]).map((p,i)=>{const f=parteFeita(s,p.k);return `<button class="apart ${f?'ok':''}" role="checkbox" aria-checked="${f}" data-act="tpart" data-id="${esc(s.id)}" data-p="${esc(p.k)}"><i>${f?ic('check'):''}</i><span>${esc(p.t)}</span></button>`;}).join('')}
  <div class="aacts"><button class="btn" data-act="ptempo" data-id="${esc(s.id)}">${ic('play')}Iniciar tempo</button><button class="btn go" data-act="toggle" data-id="${esc(s.id)}">${ic('check')}${c?'Reabrir':'Concluir'}</button></div>
  ${['bloco','revisao'].includes(s.tipo)?`<button class="repor" data-act="recup" data-id="${esc(s.id)}" aria-pressed="${aRecuperar(s)}">${QSVG}<span>${aRecuperar(s)?`Recuperar em ${quandoRecupera(s)}<small>toque para tirar</small>`:`Fiz, mas preciso recuperar<small>entra em ${quandoRecupera(s)}</small>`}</span></button>`:''}
  <button class="mais" data-act="open" data-id="${esc(s.id)}">Notas e detalhes da sessão</button></div>`;}
function radarPinta(){const c=document.getElementById('radar');if(!c||!c.clientWidth)return;const r=Math.min(2,devicePixelRatio||1),w=c.clientWidth,h=c.clientHeight;if(c.width!==Math.round(w*r)){c.width=w*r;c.height=h*r}const x=c.getContext('2d');x.setTransform(r,0,0,r,0,0);x.clearRect(0,0,w,h);
  const tl=R.tl,Rr=Math.max(40,Math.min(w/2-34,h/2-14-(1-tl)*34)),cx=w/2,cy=h/2+20,ky=1-.4*tl;
  const P=(a,k,z=0)=>{const A=a+R.rot,X=Math.sin(A)*Rr*k,Y=-Math.cos(A)*Rr*k,s=1+tl*Y/Rr*.14;return[cx+X*s,cy+Y*ky*s-z*tl,s]};
  const ring=(k,z=0)=>{x.beginPath();for(let i=0;i<=90;i++){const q=P(i/90*6.2832,k,z);i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1])}};
  const ln=(a,b)=>{x.beginPath();x.moveTo(a[0],a[1]);x.lineTo(b[0],b[1]);x.stroke()};x.lineWidth=1;
  if(tl>.05){ring(1.07,-20);x.fillStyle='#020812';x.fill();x.strokeStyle='#14335c';x.stroke();for(let i=0;i<36;i++){x.strokeStyle='#12305a';ln(P(i/36*6.2832,1.07),P(i/36*6.2832,1.07,-20))}}
  ring(1.07);const g=x.createRadialGradient(cx,cy,0,cx,cy,Rr);g.addColorStop(0,'#0A3566');g.addColorStop(1,'#041326');x.fillStyle=g;x.fill();x.strokeStyle='#00C2FF';x.lineWidth=1.5;x.stroke();x.lineWidth=1;
  [.25,.5,.75,1].forEach(k=>{ring(k);x.strokeStyle='rgba(0,194,255,.28)';x.stroke()});
  for(let i=0;i<12;i++){x.strokeStyle='rgba(0,194,255,.16)';ln(P(i*.5236,0),P(i*.5236,1))}
  for(let i=0;i<120;i++){x.strokeStyle=i%10?'rgba(141,169,204,.45)':'#EAF4FF';ln(P(i/120*6.2832,1),P(i/120*6.2832,i%10?1.03:1.06))}
  x.font="500 10px 'Chakra Petch',sans-serif";x.textAlign='center';x.fillStyle='#8DA9CC';for(let i=0;i<12;i++){const q=P(i*.5236,1.15);x.fillText(String(i*30).padStart(3,'0'),q[0],q[1]+3)}
  for(let i=0;i<40;i++){x.beginPath();let q=P(0,0);x.moveTo(q[0],q[1]);for(const o of[i,i+1]){q=P(R.sw-o*.03,1);x.lineTo(q[0],q[1])}x.fillStyle=`rgba(0,194,255,${.3*(1-i/40)**2})`;x.fill()}
  x.strokeStyle='#8BE4FF';ln(P(R.sw,0),P(R.sw,1));
  const L=R.itens;x.setLineDash([5,5]);x.strokeStyle='rgba(234,244,255,.55)';x.beginPath();let q=P(0,0);x.moveTo(q[0],q[1]);L.forEach((t,i)=>{q=P(angR(i),radR(i));x.lineTo(q[0],q[1])});x.stroke();x.setLineDash([]);
  q=P(0,0);x.save();x.translate(q[0],q[1]);x.fillStyle='#39FF88';x.shadowColor='#39FF88';x.shadowBlur=12;x.beginPath();x.moveTo(0,-13);x.lineTo(7,-2);x.lineTo(7,11);x.lineTo(-7,11);x.lineTo(-7,-2);x.fill();x.restore();
  R.hit=[];L.map((s,i)=>({s,i,b:P(angR(i),radR(i))})).sort((a,b)=>a.b[1]-b.b[1]).forEach(({s,i,b})=>{const col=cor(s),z=22+Math.min(3,s.horas)*20,top=P(angR(i),radR(i),z),sc=b[2],sel=s.id===R.sel,ok=done(s),f=fracS(s),rec=aRecuperar(s);
    x.fillStyle='rgba(0,0,0,.45)';x.beginPath();x.ellipse(b[0],b[1],11*sc,11*ky*sc,0,0,7);x.fill();x.strokeStyle=col;x.lineWidth=2;ln(b,top);x.lineWidth=1;
    const y=tl>.05?top[1]:b[1],px=tl>.05?top[0]:b[0],n=(sel?13:9)*sc;
    x.beginPath();x.moveTo(px,y-n);x.lineTo(px+n,y);x.lineTo(px,y+n);x.lineTo(px-n,y);x.closePath();x.fillStyle=rec?'#FFD166':ok?'#39FF88':col;x.fill();
    if(ok&&!rec){x.strokeStyle='#03170B';x.lineWidth=2.5;x.beginPath();x.moveTo(px-5,y);x.lineTo(px-1,y+4);x.lineTo(px+6,y-4);x.stroke();x.lineWidth=1}
    else if(f&&!ok){x.strokeStyle='#39FF88';x.lineWidth=3;x.beginPath();x.arc(px,y,n+4,-1.57,-1.57+f*6.283);x.stroke();x.lineWidth=1}
    if(sel){const e=n+9+(1-R.lock)*22;x.strokeStyle='#fff';x.lineWidth=2;[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,k])=>{x.beginPath();x.moveTo(px+a*e,y+k*(e-7));x.lineTo(px+a*e,y+k*e);x.lineTo(px+a*(e-7),y+k*e);x.stroke()});x.lineWidth=1}
    const lab=alvoRotulo(s);x.font="600 12px 'Chakra Petch',sans-serif";const lw=x.measureText(lab).width+12,ly=y-n-(sel?30:22);x.fillStyle='rgba(3,12,26,.85)';x.fillRect(px-lw/2,ly,lw,17);x.fillStyle=sel?'#fff':col;x.fillText(lab,px,ly+12.5);R.hit.push([px,y,s.id])});
  if(R.flash){const i=L.findIndex(s=>s.id===R.flash.id),k=(performance.now()-R.flash.t)/900;if(i>=0&&k<1){const q=P(angR(i),radR(i));x.strokeStyle=`rgba(57,255,136,${1-k})`;x.lineWidth=3;x.beginPath();x.ellipse(q[0],q[1],10+k*70,(10+k*70)*ky,0,0,7);x.stroke()}else R.flash=null}}
function radarGira(ms=30000){cancelAnimationFrame(R.raf);if(calmo()){R.tl=R.tlg;R.lock=1;R.flash=null;radarPinta();return}const end=performance.now()+ms;R.fim=end;(function f(n){if(n-R.last>30){const dt=Math.min(60,n-R.last);R.last=n;R.sw=(R.sw+dt*.0019)%6.2832;R.tl+=(R.tlg-R.tl)*.18;R.lock+=(1-R.lock)*.2;radarPinta()}if(n<end&&tab==='hoje'&&!document.hidden)R.raf=requestAnimationFrame(f);else{R.tl=R.tlg;R.lock=1;radarPinta()}})(performance.now())}
function radarEscolhe(id){R.sel=id;R.lock=0;const a=document.getElementById('alvo');if(a){a.innerHTML=alvoHTML();icons();}radarGira();}
function radarMonta(soft){const c=document.getElementById('radar');if(!c)return;
  const dia=ui.dia||todayISO(),feitos=new Set(R.itens.filter(done).map(s=>s.id));
  let novo=null;if(R.feitos&&R.dia===dia)novo=[...feitos].find(id=>!R.feitos.has(id))||null;R.feitos=feitos;R.dia=dia;
  let s0=null,m=0;c.onpointerdown=e=>{s0=e.clientX;m=0};c.onpointermove=e=>{if(s0==null)return;const dx=e.clientX-s0;m+=Math.abs(dx);R.rot+=dx*.008;s0=e.clientX;radarPinta()};c.onpointercancel=()=>s0=null;
  c.onpointerup=e=>{s0=null;if(m>8){radarGira();return}const b=c.getBoundingClientRect(),h=R.hit.map(h=>[Math.hypot(h[0]-e.clientX+b.left,h[1]-e.clientY+b.top),h[2]]).sort((a,b)=>a[0]-b[0])[0];if(h&&h[0]<46)radarEscolhe(h[1]);else radarGira()};
  radarPinta();
  if(novo){R.flash={id:novo,t:performance.now()};navigator.vibrate&&navigator.vibrate(15);radarGira();
    if(novo===R.sel){const p=R.itens.find(s=>!done(s));if(p)setTimeout(()=>radarEscolhe(p.id),900);}}
  else if(!soft)radarGira();else if(R.fim>performance.now())radarGira(R.fim-performance.now());}

/* ---------- onde estudar ---------- */
const diaCurto=x=>{const d=new Date(x+'T12:00:00');return d.toLocaleDateString('pt-BR',{weekday:'short'}).replace('.','')+' '+ddmm(x)};
/* fim de semana em que um item marcado deve ser recuperado */
function quandoRecupera(s){const h=todayISO(),base=aRecuperar(s)?(recRec(s).dia||h):h;let sab=addDays(base,(6-dow(base)+7)%7||7);if(addDays(sab,1)<h)sab=addDays(h,dow(h)===0?-1:(6-dow(h)+7)%7);return `${diaCurto(sab)} ou ${diaCurto(addDays(sab,1))}`;}
function paraRecuperar(recs){return recs.length?`<div class="sec"><h2 style="color:var(--warn)">Para recuperar (${recs.length})</h2></div><div class="list">${recs.map(s=>`<p class="quando">${quandoRecupera(s)}</p>${recCard(s)}`).join('')}</div>`:'';}
function paginas(ref){const m=String(ref).match(/PDF\s*(\d+\s*[–-]\s*\d+|\d+)(\s*\(p\.[^)]*\))?/);return m?`<div class="pgs"><small>páginas do PDF</small><b>${m[1]}</b>${m[2]?`<small>no livro ${esc(m[2].replace(/[()]/g,'').trim())}</small>`:''}</div>`:'<div class="pgs sem"><small>o plano ainda não informa as páginas</small></div>';}
const livro=ref=>String(ref).replace(/,?\s*PDF\s*\d+(\s*[–-]\s*\d+)?(\s*\([^)]*\))*/,'');
function sheetOnde(id){const s=sessoes().find(x=>x.id===id);if(!s)return;const all=sessoes(),u=s.unidade?unidade(s.unidade):null;
  let h=`<span class="mono" style="font-size:13px;font-weight:600;color:var(--${s.disc}-t)">${esc(codigoSess(s))}</span><h3 id="sheetTitle">${esc(titulo(s))}</h3>`;
  const P=s.partes||[];
  if(s.tipo==='ingles'){h+=`<div class="osec"><h4>O que estudar</h4><p>${esc(s.objetivo||s.ref||'')}</p>${(s.roteiro||[]).length?`<ul>${s.roteiro.map(r=>`<li>${esc(r)}</li>`).join('')}</ul>`:''}${s.objetivo?`<p class="obk">${esc(s.ref||'')}</p>`:''}</div>`;}
  else if(P.length)h+=P.map((p,i)=>{const ref=p.ref||s.ref||'';return `<div class="osec" style="--c:${cor(s)}"><h4>${P.length>1?`Parte ${i+1} · `:''}${esc(p.t)}</h4><p class="obk">${esc(livro(ref))}</p>${s.tipo==='bloco'?paginas(ref):''}<small>${esc(p.nota||p.min+' min')}</small></div>`;}).join('');
  else h+=`<div class="osec" style="--c:${cor(s)}"><h4>${s.tipo==='bloco'?'Material':'O que fazer'}</h4><p class="obk">${esc(s.tipo==='bloco'?livro(s.ref):s.rev30||s.ref||'')}</p>${s.tipo==='bloco'?paginas(s.ref):''}</div>`;
  if(s.tipo==='rev30')h+=(s.revUnidades||[]).map(c=>{const x=unidade(c);return x?`<div class="osec"><h4>${c} · ${esc(x.titulo)}</h4>${x.sessoes.map(q=>`<p class="obk">${esc(q.ref)}</p>`).join('')}</div>`:'';}).join('');
  if(s.tipo==='bloco'||s.tipo==='revisao'){const r=aRecuperar(s),volta=u?[...new Set(all.filter(x=>x.tipo==='rev30'&&(x.revUnidades||[]).includes(u.codigo)&&x.data>=s.data&&x.data>=todayISO()).map(x=>x.data))].sort():[];
    h+=`<div class="osec rp"><h4>Reposição por dificuldade</h4><p>${r?`Marcada. Recuperar em <b>${quandoRecupera(s)}</b>.`:`Se marcar agora, entra em <b>${quandoRecupera(s)}</b>. Conta como feita e vai para a lista “Para recuperar”.`}</p><div class="btns">${r?`<button class="btn" data-act="recok" data-id="${esc(id)}">${ic('check')}Recuperação feita</button>`:''}<button class="btn" data-act="recup" data-id="${esc(id)}">${QSVG} ${r?'Tirar da recuperação':'Fiz, mas preciso recuperar'}</button></div>${volta.length?`<p class="obk">Também volta na revisão de 30 min: <b>${volta.map(diaCurto).join(', ')}</b></p>`:''}</div>`;}
  h+=`<div class="btns" style="margin-top:10px"><button class="btn block" data-act="open" data-id="${esc(id)}">${ic('file-text')}Notas e detalhes da sessão</button></div>`;
  openSheet(h);ui.notaCode=id;ui.onde=id;ui.recSheet=false;icons();}

/* ---------- carga da semana: grade matéria × dia ---------- */
function semanaBarras(lista){if(!lista.length)return'';const dias=[...new Set(lista.map(s=>s.data))].sort(),atual=ui.dia||todayISO(),ks=[...new Set(lista.map(s=>s.disc))],t=horas(lista),falta=t.total-t.feito;
  const num=v=>String(Math.round(v*10)/10).replace('.',',')+'h';
  const estado=l=>{const p=horas(l);return p.total-p.feito<.01};
  const cab=dias.map(d=>`<button class="gdia ${d===atual?'cur':''}" data-act="irdia" data-v="${d}" aria-label="Abrir ${diaCurto(d)}">${diaCurto(d).split(' ')[0]}<br><b>${+d.slice(8)}</b></button>`).join('');
  const linhas=ks.map(k=>`<span class="gk" style="--c:${CORH[k]||'#FF5FB0'}">${esc(k)}</span>`+dias.map(d=>{const l=lista.filter(s=>s.data===d&&s.disc===k);if(!l.length)return'<span class="gcel vazia"></span>';const p=horas(l),ok=estado(l);
    return `<button class="gcel ${ok?'ok':''}" style="--c:${cor(l[0])}" data-act="irdia" data-v="${d}" aria-label="${esc(k)} ${diaCurto(d)}: ${num(p.feito)} de ${num(p.total)} feitas">${num(p.total)}</button>`}).join('')).join('');
  const totais='<span class="gt">total</span>'+dias.map(d=>{const l=lista.filter(s=>s.data===d),ok=estado(l);return `<span class="gtot ${ok?'ok':''}">${ok?'✓':''}${num(horas(l).total)}</span>`}).join('');
  return `<div class="wgrade"><div class="ghead"><span><b>${num(t.feito)}</b> de ${num(t.total)}</span><em class="${falta<.01?'ok':''}">${falta<.01?'✓ semana cumprida':'faltam '+num(falta)}</em></div>
  <div class="ggrid" style="grid-template-columns:34px repeat(${dias.length},minmax(0,1fr))"><span></span>${cab}${linhas}${totais}</div><small>cheio = feito · tracejado = falta</small></div>`;}

/* ---------- Rota ---------- */
let rotaApi=null,rotaCarregando=false;
/* matérias de um ciclo: sessões carregadas (com progresso) + calendário para o que vem depois */
function cicloMaterias(i){const c=(C.plano?.ciclos||[])[i];if(!c)return null;const off=offset(),fimMes=C.plano.meta?.fimMes||'9999',T=C.plano.titulosUnidades||{},U={},vistos=new Set(),aulas=new Set();
  const soma=(cod,chave,feita,data,ref)=>{if(vistos.has(chave))return;vistos.add(chave);const u=U[cod]||(U[cod]={cod,titulo:T[cod]||unidade(cod)?.titulo||cod,total:0,feitas:0,sessoes:[]});u.total++;if(feita)u.feitas++;const n=+chave.split('.').pop();u.sessoes.push({n,feita,data:ddmm(data),ord:data,ref:ref||unidade(cod)?.sessoes?.find(x=>x.n===n)?.ref||''});};
  sessoes().filter(s=>s.dataOrig>=addDays(c.ini,off)&&s.dataOrig<=addDays(c.fim,off)).forEach(s=>{if(s.tipo==='bloco')soma(s.unidade,s.unidade+'.'+s.n,done(s),s.data,s.ref);else if(s.tipo==='ingles'&&s.aula&&!String(s.aula.cod).includes('◆'))aulas.add(s.aula.cod);});
  let sim='';Object.entries(C.plano.calendario||{}).filter(([d])=>d>=c.ini&&d<=c.fim).sort().forEach(([d,e])=>{if(e.k==='sim')sim=ddmm(addDays(d,off));if(d<=fimMes)return;(e.i||[]).forEach(x=>{const k=x.split('~')[0];soma(k.replace(/\.\d+$/,''),k,false,addDays(d,off))});if(e.e)aulas.add(e.e);});
  const nomes=C.plano.disciplinas||[],g={};Object.values(U).forEach(u=>u.sessoes.sort((a,b)=>a.ord<b.ord?-1:1));Object.values(U).forEach(u=>(g[u.cod.split('-')[0]]||(g[u.cod.split('-')[0]]=[])).push(u));
  const materias=Object.keys(g).sort((a,b)=>(nomes.find(d=>d.codigo===a)?.ordem||99)-(nomes.find(d=>d.codigo===b)?.ordem||99)).map(k=>({cod:k,nome:discNome(k),cor:CORH[k]||'#FF5FB0',unidades:g[k].sort((a,b)=>a.cod<b.cod?-1:1)}));
  const l=[...aulas].sort();return{materias,sim,ingles:l.length?{n:l.length,de:l[0],ate:l[l.length-1]}:null};}
function rotaDados(){const cs=C.plano?.ciclos||[],h=todayISO(),all=sessoes();let a=cs.findIndex(c=>h<=addDays(c.fim,offset()));if(a<0)a=cs.length-1;
  const c=cs[a],ini=addDays(c.ini,offset()),fim=addDays(c.fim,offset()),l=all.filter(s=>s.dataOrig>=ini&&s.dataOrig<=fim),p=horas(l);
  return{atual:a,materias:cicloMaterias,frac:p.total?p.feito/p.total:0,feito:p.feito,total:p.total,ciclos:cs.map((c,i)=>{const x=all.filter(s=>s.dataOrig>=addDays(c.ini,offset())&&s.dataOrig<=addDays(c.fim,offset()));return{datas:`${ddmm(addDays(c.ini,offset()))} a ${ddmm(addDays(c.fim,offset()))}`,farol:'SIM-'+String(i+1).padStart(2,'0'),feito:c.fim<=(C.plano.meta?.fimMes||'')&&x.length>0&&x.every(done)}})};}
async function rotaMostra(){const box=document.getElementById('rotaView'),on=tab==='rota'&&ready&&!!C.plano;box.hidden=tab!=='rota';scroller().hidden=tab==='rota';
  document.getElementById('rotaTop').innerHTML=tab==='rota'?menuBtn()+menuPop():'';
  if(!on){rotaApi&&rotaApi.hide();return}
  if(rotaApi){rotaApi.update(rotaDados());if(!rotaApi.visivel){rotaApi.visivel=true;rotaApi.show()}return}
  if(rotaCarregando)return;rotaCarregando=true;
  try{const m=await import('./rota3d.js');rotaApi=await m.iniciaRota(box,rotaDados());if(tab==='rota'){rotaApi.visivel=true;rotaApi.show()}}
  catch(e){console.warn(e);document.getElementById('fb').textContent='Não foi possível abrir a Rota agora.';box.classList.add('flatmode')}
  rotaCarregando=false;}
function ponteDepois(soft){rotaMostra();if(tab!=='rota'&&rotaApi)rotaApi.visivel=false;if(tab==='hoje')radarMonta(soft);else{cancelAnimationFrame(R.raf);R.feitos=null}}
window.addEventListener('resize',()=>{radarPinta();rotaApi&&tab==='rota'&&rotaApi.resize()});

/* ---------- ações próprias ---------- */
document.addEventListener('click',async e=>{const t=e.target.closest('[data-act]');if(!t)return;const a=t.dataset.act,id=t.dataset.id,v=t.dataset.v;
  if(a==='r3d'){R.tlg=R.tlg?0:1;t.textContent=R.tlg?'2D':'3D';radarGira();}
  if(a==='onde')sheetOnde(id);
  if(a==='ptempo'){const s=sessoes().find(x=>x.id===id);if(!s)return;if(!done(s))await usave('blocos',{status:{[id]:{s:'andamento',em:new Date().toISOString()}}});if(timer().estado==='rodando')await usave('timer',{tarefa:id});else await startTimer(id);toast('Cronômetro ligado a esta sessão');}
  if(a==='irdia'){ui.dia=v===todayISO()?null:v;toTop();render();}
  if(a==='calmo'){const on=document.body.classList.toggle('calm');try{localStorage.setItem('rumo.calmo',on?'1':'0')}catch(err){}t.setAttribute('aria-pressed',on);t.textContent=on?'Animações reduzidas: ligado':'Reduzir animações';render(true);}
});
