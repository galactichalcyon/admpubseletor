// Critérios na ordem da planilha. b=1: quanto maior, melhor (benefício); b=0: quanto menor, melhor (custo).
const CR=[
 {k:"e",n:"ENADE",b:1,f:v=>String(v).replace(".",",")},
 {k:"r",n:"Candidato-vaga",b:0,f:v=>v.toLocaleString("pt-BR",{maximumFractionDigits:2})},
 {k:"v",n:"Vagas",b:1,f:v=>String(v)},
 {k:"k",n:"Custo de vida",b:0,f:v=>"R$ "+v.toLocaleString("pt-BR")},
 {k:"t",n:"Tempo do curso",b:1,f:v=>v+(v===1?" ano":" anos")}
];
const PRESETS={swing:P.SWING,roc:P.ROC,igual:[20,20,20,20,20]};
const S={m:"soma",preset:"swing",w:[...P.SWING],q:"",uf:"",n:30};
const $=s=>document.querySelector(s);
const esc=s=>String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const pct=(v,d=1)=>(v*100).toLocaleString("pt-BR",{minimumFractionDigits:d,maximumFractionDigits:d});

// Estatísticas das colunas (máximo, mínimo e raiz da soma dos quadrados), como na aba 01_Problema.
const col=c=>D.map(x=>x[c.k]);
const ST=CR.map(c=>{const a=col(c);return{mx:Math.max(...a),mn:Math.min(...a),nm:Math.sqrt(a.reduce((s,x)=>s+x*x,0))}});

// Nota normalizada mín.–máx. (0 a 1), com inversão para critérios de custo (aba 02).
const norm=(x,j)=>{const c=CR[j],s=ST[j];return c.b?(x[c.k]-s.mn)/(s.mx-s.mn):(s.mx-x[c.k])/(s.mx-s.mn)};

function ranks(sc,empate){
 // Soma Ponderada: desempata pela ordem da lista (RANK + COUNTIF da planilha). TOPSIS: empatados dividem a posição (RANK da planilha).
 if(empate)return sc.map(s=>1+sc.filter(x=>x>s).length);
 const o=sc.map((s,i)=>i).sort((a,b)=>sc[b]-sc[a]||a-b),r=Array(sc.length);
 o.forEach((i,p)=>r[i]=p+1);return r;
}
function calc(){
 const tot=S.w.reduce((a,b)=>a+b,0);
 if(!tot)return null;
 const w=S.w.map(x=>x/tot);
 // Método 1: Soma Ponderada
 const N=D.map(x=>CR.map((c,j)=>norm(x,j)));
 const soma=N.map(n=>n.reduce((a,v,j)=>a+v*w[j],0));
 // Método 2: TOPSIS. Normalização vetorial; nos critérios de custo usa 1 − x/‖x‖, como na planilha.
 const V=D.map(x=>CR.map((c,j)=>(c.b?x[c.k]/ST[j].nm:1-x[c.k]/ST[j].nm)*w[j]));
 const Ap=CR.map((c,j)=>Math.max(...V.map(v=>v[j]))),Am=CR.map((c,j)=>Math.min(...V.map(v=>v[j])));
 // Fórmula da planilha (aba 03, B69:B92): em D+ o último termo (tempo de existência) usa (F + A+), com sinal de mais.
 // Para o TOPSIS padrão, troque FORMULA_PLANILHA por false.
 const FORMULA_PLANILHA=true;
 const dist=(v,ref,pl)=>Math.sqrt(v.reduce((a,x,j)=>a+((pl&&j===4)?(x+ref[j]):(x-ref[j]))**2,0));
 const top=V.map(v=>{const dp=dist(v,Ap,FORMULA_PLANILHA),dm=dist(v,Am,false);return dp+dm?dm/(dp+dm):0});
 return{w,N,soma,top,rs:ranks(soma),rt:ranks(top,true)};
}

function render(){
 const R=calc(),el=$("#list");
 document.querySelectorAll(".sl").forEach((s,j)=>{
  const t=S.w.reduce((a,b)=>a+b,0);
  s.querySelector("output").textContent=t?pct(S.w[j]/t,1)+"%":"–";
 });
 if(!R){el.innerHTML='<p class="note">Defina um peso maior que zero para pelo menos um critério.</p>';$("#more").hidden=true;return}
 const sc=S.m==="soma"?R.soma:R.top,rk=S.m==="soma"?R.rs:R.rt,ro=S.m==="soma"?R.rt:R.rs;
 const q=S.q.trim().toLowerCase();
 const idx=D.map((x,i)=>i).filter(i=>{const x=D[i];
  return(!S.uf||x.u===S.uf)&&(!q||(x.i+" "+x.n+" "+x.c).toLowerCase().includes(q))}).sort((a,b)=>rk[a]-rk[b]);
 el.innerHTML=idx.slice(0,S.n).map(i=>{const x=D[i];
  const turno=x.d?` <span class="tag">${x.d===1?"1ª":"2ª"} alternativa (integral/noturno)</span>`:"";
  const facts=CR.map(c=>`<span>${c.n}: <b>${c.f(x[c.k])}</b></span>`).join("");
  const bars=CR.map((c,j)=>`<div class="bar">${c.n}<i><b style="width:${Math.round(R.N[i][j]*100)}%"></b></i></div>`).join("");
  return `<article class="card${rk[i]===1?" top":""}"><div class="rk">${rk[i]}º</div><div><div class="ttl">${esc(x.i)} – ${esc(x.n)}</div><div class="meta">${esc(x.c)} – ${x.u}</div></div><div class="sc">${pct(sc[i])}</div><div class="tags"><span class="tag${rk[i]===1?" g":""}">${rk[i]===1?"Recomendada":"Posição "+rk[i]}</span><span class="tag">${S.m==="soma"?"TOPSIS":"Soma Ponderada"}: ${ro[i]}º</span>${turno}</div><div class="facts">${facts}</div><div class="bars">${bars}</div></article>`}).join("")||'<p class="note">Nenhum curso encontrado com esses filtros.</p>';
 $("#more").hidden=idx.length<=S.n;
 $("#count").textContent=idx.length+" de "+D.length+" cursos";
}

function setPreset(p){S.preset=p;if(PRESETS[p]){S.w=[...PRESETS[p]];document.querySelectorAll(".sl input").forEach((i,j)=>i.value=S.w[j])}
 document.querySelectorAll("[data-p]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.p===p));S.n=30;render()}
document.querySelectorAll("[data-m]").forEach(b=>b.onclick=()=>{S.m=b.dataset.m;document.querySelectorAll("[data-m]").forEach(c=>c.setAttribute("aria-pressed",c===b));S.n=30;render()});
document.querySelectorAll("[data-p]").forEach(b=>b.onclick=()=>setPreset(b.dataset.p));
document.querySelectorAll(".sl input").forEach((i,j)=>{i.value=S.w[j];i.oninput=()=>{S.w[j]=+i.value;S.preset="custom";document.querySelectorAll("[data-p]").forEach(b=>b.setAttribute("aria-pressed",b.dataset.p==="custom"));S.n=30;render()}});
const ufs=[...new Set(D.map(x=>x.u))].sort();ufs.forEach(u=>$("#uf").add(new Option(u,u)));
$("#uf").onchange=e=>{S.uf=e.target.value;S.n=30;render()};
$("#q").oninput=e=>{S.q=e.target.value;S.n=30;render()};
$("#more").onclick=()=>{S.n+=30;render()};
render();
