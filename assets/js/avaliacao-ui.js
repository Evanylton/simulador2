/* INTERFACE DA AVALIAÇÃO: etapas, resultado, imagem e compartilhamento. */
/* ============ INTERFACE ============ */
const currency=new Intl.NumberFormat("pt-BR",{style:"currency",currency:"BRL"});
const brl=n=>currency.format(n);
const NEW=()=>({modelo:null,arm:null,cor:null,saude:"",orig:null,func:null,defeitos:[],fezReparo:null,pecas:[],tela:null,traseira:null,laterais:null,caixa:null,cabo:null});
const S={step:0,from:0,anim:true,dir:1,completed:new Set(),expanded:false,batteryHelp:false,blob:null,geracao:0,a:NEW()};
const DEF=["Face ID","Câmeras","Tela e toque","Áudio e microfone","Carregamento","Botões","Conectividade","Outros problemas"];
const REPAIRS=["Tela","Traseira","Placa lógica","Face ID","Câmeras","Conector de carga","Outros componentes"];
const ORIG={orig:"Original Apple",myfix:"Substituída pela My Fix",outra:"Substituída em outra assistência"};
const lista=x=>x.length>1?x.slice(0,-1).join(", ")+" e "+x[x.length-1]:x[0];
const marcas=a=>[["tela",a.tela],["traseira",a.traseira],["laterais",a.laterais]].filter(x=>x[1]==="fortes").map(x=>x[0]);
const $=id=>document.getElementById(id);
const nome=m=>"iPhone "+m;
const corLabel=c=>c==="(PRODUCT)RED"?"Vermelho":c;
function imageFallback(el){const fallback=el.dataset.fallback;if(fallback&&el.getAttribute("src")!==fallback){el.src=fallback;return}el.onerror=null;el.style.visibility="hidden";el.removeAttribute("src")}
function imageHTML(a,dimensions=true){
 const path=imgOf(a.modelo,a.cor),fallback=imgOf(a.modelo);
 return path?`<img class="ph" src="${path}" data-fallback="${fallback||""}" onerror="imageFallback(this)" alt="${nome(a.modelo)}" ${dimensions?'width="100" height="100"':""}>`:phone(a.cor||(CORES[a.modelo]||[])[0],/Pro|Air/.test(a.modelo));
}
function loadPhoneImage(path){if(!path)return Promise.resolve(null);return new Promise(z=>{const i=new Image();i.crossOrigin="anonymous";i.onload=()=>z(i);i.onerror=()=>z(null);i.src=path})}

const armFmt=g=>+g>=1024?(+g/1024)+" TB":g+" GB";
const temPreco=(m,g)=>!!parametrosComerciais(m,g);
const temAvaliacao=m=>(CAPACIDADES[m]||[]).some(g=>temPreco(m,g));
function phone(c,pro){const f=H[c]||"#d2d2d7",l=pro?'<circle cx="19" cy="17" r="4.5"/><circle cx="31" cy="17" r="4.5"/><circle cx="25" cy="28" r="4.5"/>':'<circle cx="19" cy="17" r="4.5"/><circle cx="31" cy="26" r="4.5"/>';
 return `<svg class="ph" viewBox="0 0 50 96"><rect x="1" y="1" width="48" height="94" rx="10" fill="${f}" stroke="#8e8e93" stroke-opacity=".5"/><rect x="11" y="9" width="28" height="${pro?26:24}" rx="7" fill="#000" fill-opacity=".14"/><g fill="#1d1d1f" fill-opacity=".75" transform="translate(0,-2)">${l}</g></svg>`}
function opt(k,v,label,sub,ico){const on=Array.isArray(S.a[k])?S.a[k].includes(v):String(S.a[k])===String(v);return `<button type="button" class="o${on?" on":""}" data-choice="${k}:${v}" aria-pressed="${on}" onclick="pick('${k}','${v}')">${ico||""}<span class="ot"><b>${label}</b>${sub?`<small>${sub}</small>`:""}</span></button>`}
const chev='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>';
const RESULT=4;
const TITLES=["Seu iPhone","Condição técnica","Conservação","Acessórios"];
const modelDone=a=>!!(a.modelo&&a.arm&&temPreco(a.modelo,a.arm));
const batteryValid=v=>/^[0-9]{1,3}$/.test(String(v))&&Number(v)<=100;
const batteryDone=a=>!!a.orig&&batteryValid(a.saude);
const funcDone=a=>a.func==="sim"||(a.func==="nao"&&a.defeitos.length>0);
const repairDone=a=>a.fezReparo==="nao"||(a.fezReparo==="sim"&&a.pecas.length>0);
const manualTech=a=>a.func==="nao"||a.fezReparo==="sim";
const manualLooks=a=>[a.tela,a.traseira,a.laterais].includes("reparo");
const boxRequired=a=>configuracaoComercial()?.acessorios?.[geracaoModelo(a.modelo)]?.caixa?.obrigatoria===true;
const boxDenied=a=>boxRequired(a)&&a.caixa==="nao";
const DONE=[a=>modelDone(a)&&(CORES[a.modelo]||[]).includes(a.cor),a=>batteryDone(a)&&funcDone(a)&&repairDone(a),a=>manualLooks(a)||!!(a.tela&&a.traseira&&a.laterais),a=>boxDenied(a)||!!(a.caixa&&a.cabo)];
const reduced=()=>typeof matchMedia==="function"&&matchMedia("(prefers-reduced-motion: reduce)").matches;
const isManualStep=(n,a=S.a)=>(n===1&&manualTech(a))||(n===2&&manualLooks(a));
const validCompleted=n=>S.completed.has(n)&&DONE[n](S.a)&&Array.from({length:n},(_,i)=>i).every(i=>S.completed.has(i)&&DONE[i](S.a)&&!isManualStep(i));
function stepper(){
 const labels=["Aparelho","Condição técnica","Conservação","Acessórios"];
 return '<ol class="steps" aria-label="Etapas da avaliação">'+labels.map((label,i)=>{
  const current=i===S.step,done=!current&&validCompleted(i),clickable=done;
  return `<li class="step-node ${current?"current":done?"done":"pending"}"><button type="button" ${clickable?`onclick="reviewStep(${i})"`:"disabled"} ${current?'aria-current="step"':""} aria-label="Etapa ${i+1}: ${label}${done?", concluída":current?", atual":", pendente"}"><span class="step-circle">${done?"✓":i+1}</span><span class="step-label">${label}</span></button></li>`
 }).join("")+'</ol>';
}
function reviewStep(n){if(n!==S.step&&validCompleted(n))go(n,true)}
function go(n,review=false){
 if(!Number.isInteger(n)||n<0||n>RESULT)return;
 if(n>S.step&&!review&&!DONE[S.step]?.(S.a))return;
 if(n===RESULT){S.from=S.step;S.when=new Date()}
 S.dir=n<S.step?-1:1;S.geracao++;S.blob=null;S.step=n;S.anim=true;
 draw();scrollTo(0,0);
 const title=$("app").querySelector("h1");if(title){title.tabIndex=-1;title.focus({preventScroll:true})}
}
function cfm(){const a=S.a,s=S.step;if(!DONE[s]?.(a))return;
 S.completed.add(s);
 if(isManualStep(s,a))return go(RESULT);go(s+1)}
const resetIcon='<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11a8 8 0 1 1 2.4 6M4 5v6h6"/></svg>';
const resetControl=()=>`<button type="button" class="nav-reset" onclick="requestReset(this)">${resetIcon}<span>Reiniciar avaliação</span></button>`;
let resetTrigger=null;
function reset(){S.a=NEW();S.completed.clear();S.expanded=false;S.batteryHelp=false;S.when=null;S.from=0;go(0)}
function requestReset(trigger){
 if(!Object.values(S.a).some(v=>Array.isArray(v)?v.length>0:v!==null&&v!=="")){reset();return}
 const d=$("reset-dialog");if(d.open)return;resetTrigger=trigger||document.activeElement;d.showModal();$("reset-cancel").focus();
}
function cancelReset(){const d=$("reset-dialog");if(d.open)d.close();if(resetTrigger?.isConnected)resetTrigger.focus({preventScroll:true});resetTrigger=null}
function confirmReset(){const d=$("reset-dialog");if(d.open)d.close();resetTrigger=null;reset()}

function voltar(){if(S.step>0)go(S.step===RESULT?S.from:S.step-1)}
function pick(k,v){const a=S.a;
 if(k==="modelo"&&!temAvaliacao(v)||k==="arm"&&!temPreco(a.modelo,v)||k==="cor"&&!(CORES[a.modelo]||[]).includes(v))return;
 if(k==="defeitos"||k==="pecas"){if(!(k==="defeitos"?DEF:REPAIRS).includes(v))return;a[k]=a[k].includes(v)?a[k].filter(x=>x!==v):[...a[k],v]}
 else {
  if(String(a[k])===String(v))return;
  if(k==="modelo"&&a.modelo!==v){
   // Outro aparelho exige uma avaliação independente, mesmo que algumas opções coincidam.
   Object.assign(a,NEW());S.completed.clear();S.expanded=false;S.batteryHelp=false;S.blob=null;S.when=null;S.geracao++;
  }
  a[k]=v;if(k==="func"&&v==="sim")a.defeitos=[];if(k==="fezReparo"&&v==="nao")a.pecas=[];
 }
 S.completed.delete(S.step);
 draw();
}
function navigation(){const ready=!!DONE[S.step]?.(S.a),manual=isManualStep(S.step);
 return `<div class="wizard-nav"><button type="button" class="nav-back" onclick="voltar()" ${S.step===0?"disabled":""}>‹ Voltar</button>${resetControl()}<button type="button" class="nav-next" onclick="cfm()" ${ready?"":"disabled"}>${S.step===3||manual?"Ver avaliação":"Continuar"} <span aria-hidden="true">›</span></button></div>`}
function summaryRows(a){const r=[];
 if(a.arm)r.push(["Armazenamento",armFmt(a.arm)]);
 if(a.cor)r.push(["Cor",corLabel(a.cor)]);
 if(batteryValid(a.saude))r.push(["Saúde da bateria",Number(a.saude)+"%"]);
 if(a.orig)r.push(["Procedência da bateria",a.orig==="myfix"?"Substituída na MyFix":ORIG[a.orig]]);
 if(a.func)r.push(["Funcionamento",a.func==="sim"?"Tudo funciona normalmente":a.defeitos.length?lista(a.defeitos):"Com problemas"]);
 if(a.fezReparo)r.push(["Histórico de reparos",a.fezReparo==="nao"?"Sem reparos":a.pecas.length?lista(a.pecas):"Com reparos"]);
 const partes=[["Tela",a.tela],["Traseira",a.traseira],["Laterais",a.laterais]].filter(x=>x[1]);
 if(partes.length)r.push(["Conservação",partes.map(([label,v])=>label+": "+(v==="ok"?"bom estado":v==="fortes"?"marcas fortes":"requer reparo")).join(" · ")]);
 if(a.caixa||a.cabo)r.push(["Acessórios",[a.caixa?"Caixa: "+(a.caixa==="sim"?"sim":"não"):"",a.cabo?"Cabo: "+(a.cabo==="sim"?"sim":"não"):""].filter(Boolean).join(" · ")]);
 return r;
}
function toggleSummary(){S.expanded=!S.expanded;const card=$("summary-card");if(!card)return;card.classList.toggle("expanded",S.expanded);const b=$("summary-toggle");b.setAttribute("aria-expanded",String(S.expanded));const d=$("summary-details");d.toggleAttribute("inert",!S.expanded&&!matchMedia("(min-width: 900px)").matches)}
function preview(){const a=S.a;if(!a.modelo)return"";
 const pic=imageHTML(a);
 const meta=[a.arm?armFmt(a.arm):"",corLabel(a.cor)||""].filter(Boolean).join(" · "),rows=summaryRows(a);
 return `<aside id="summary-card" class="pv summary-card${S.expanded?" expanded":""}"><div class="summary-head">${pic}<div class="summary-meta"><small>Avaliação em andamento</small><h2>${nome(a.modelo)}</h2>${meta?`<p>${meta}</p>`:""}</div><button id="summary-toggle" type="button" aria-controls="summary-details" aria-expanded="${S.expanded}" aria-label="Expandir ou recolher resumo" onclick="toggleSummary()">${chev}</button></div><div id="summary-details" class="summary-details"><div class="summary-inner"><dl>${rows.map(([k,v])=>`<div data-summary="${k}"><dt>${k}</dt><dd>${v}</dd></div>`).join("")}</dl></div></div></aside>`}
function modelButton(){const a=S.a;return `<button id="model-picker" class="model-picker" type="button" aria-haspopup="dialog" onclick="openModels()"><span>${a.modelo?nome(a.modelo):"Selecione o modelo"}</span><span aria-hidden="true">›</span></button>`}
const normalizar=t=>String(t).normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLowerCase().trim();
function modelsHTML(query=""){const q=normalizar(query),terms=q.split(/\s+/).filter(Boolean),groups=new Map();
 for(const m of LISTA){if(!terms.every(t=>normalizar(nome(m)).includes(t)))continue;const gen=m.split(" ")[0];if(!groups.has(gen))groups.set(gen,[]);groups.get(gen).push(m)}
 if(!groups.size)return '<p class="model-empty">Nenhum modelo encontrado.</p>';
 return [...groups].map(([gen,models])=>`<section class="model-generation"><h3>Linha ${gen}</h3>${models.map(m=>{const available=temAvaliacao(m),selected=m===S.a.modelo,im=imgOf(m),caps=(CAPACIDADES[m]||[]).filter(g=>temPreco(m,g));return `<button type="button" class="model-row${selected?" chosen":""}" ${available?`onclick="selectModel('${m}')"`:"disabled"} aria-pressed="${selected}">${im?`<img src="${im}" onerror="imageFallback(this)" alt="" width="48" height="48" loading="lazy">`:""}<span><b>${nome(m)}</b><small>${available?caps.map(armFmt).join(" · "):"Indisponível para avaliação no momento"}</small></span>${selected?'<span class="model-selected" aria-label="Selecionado">✓</span>':""}</button>`}).join("")}</section>`).join("");
}
function openModels(){const d=$("model-dialog"),search=$("model-search");search.value="";$("model-list").innerHTML=modelsHTML();d.classList.remove("closing");d.showModal();document.body.classList.add("model-open");$("model-close").focus()}
function filterModels(){const list=$("model-list");list.innerHTML=modelsHTML($("model-search").value);list.scrollTop=0}
function closeModels(){const d=$("model-dialog");if(!d.open||d.classList.contains("closing"))return;
 if(reduced()){d.close();return}d.classList.add("closing");setTimeout(()=>{if(d.open)d.close()},180)}
function selectModel(m){if(!temAvaliacao(m))return;pick("modelo",m);closeModels()}
const OKL="Excelente ou com pequenas marcas de uso";
const questionCheck=valid=>valid?'<span class="qcheck" role="img" aria-label="Respondida">✓</span>':"";
const part=(t,k,items)=>`<section class="question conservation" data-group="${k}"><div class="question-title">${t}${questionCheck(items.some(e=>e[0]===S.a[k]))}</div><div class="conservation-options">${items.map(e=>opt(k,e[0],e[0]==="ok"?"Bom estado":e[0]==="fortes"?"Marcas fortes":"Danificada",e[1])).join("")}</div></section>`;
const group=(key,label,valid,body)=>`<section class="question" data-group="${key}"><div class="question-title">${label}${questionCheck(valid)}</div>${body}</section>`;
const cores=()=>`<div class="cols">${(CORES[S.a.modelo]||[]).map(c=>`<button class="cc${S.a.cor===c?" on":""}" data-choice="cor:${c}" aria-pressed="${S.a.cor===c}" onclick="pick('cor','${c}')"><span class="dot" style="background:${colorHex(S.a.modelo,c)}"></span><small>${corLabel(c)}</small></button>`).join("")}</div>`;
const escapeAttr=v=>String(v).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const batteryError=v=>v!==""&&!batteryValid(v);
function batteryField(){
 const raw=S.a.saude,invalid=batteryError(raw);
 return `<div class="battery-input-wrap${invalid?" invalid":""}"><input id="battery-capacity" aria-label="Saúde da bateria" aria-describedby="battery-error" aria-invalid="${invalid}" type="text" inputmode="numeric" pattern="[0-9]{1,3}" autocomplete="off" placeholder="Ex.: 87" value="${escapeAttr(raw)}" oninput="updateBattery(this.value)"><span aria-hidden="true">%</span></div>
 <p id="battery-error" class="battery-error" role="status" ${invalid?"":"hidden"}>Informe um número inteiro entre 0 e 100.</p>
 <details class="battery-help" ${S.batteryHelp?"open":""} ontoggle="S.batteryHelp=this.open"><summary>Como consultar a saúde da bateria?</summary><p>No iPhone, acesse Ajustes → Bateria → Saúde da Bateria e consulte a capacidade máxima.</p></details>`;
}
function updateBattery(value){
 if(S.step!==1)return;
 const raw=String(value);
 if(raw!==S.a.saude){S.a.saude=raw;S.completed.delete(1)}
 const valid=batteryValid(raw),invalid=batteryError(raw),input=$("battery-capacity");
 if(input){input.setAttribute("aria-invalid",String(invalid));input.parentElement.classList.toggle("invalid",invalid)}
 const error=$("battery-error");if(error)error.hidden=!invalid;
 const title=$("app").querySelector('[data-group="saude"] .question-title');
 if(title){const check=title.querySelector(".qcheck");if(valid&&!check)title.insertAdjacentHTML("beforeend",questionCheck(true).replace('class="qcheck"','class="qcheck check-in"'));else if(!valid&&check)check.remove()}
 const next=$("app").querySelector(".nav-next");if(next)next.disabled=!DONE[1](S.a);
 $("wizard-steps").innerHTML=stepper();
 // Atualiza apenas os dados do resumo, sem recriar o input nem fechar o teclado.
 const dl=$("app").querySelector("#summary-details dl");if(dl)dl.innerHTML=summaryRows(S.a).map(([k,v])=>`<div data-summary="${k}"><dt>${k}</dt><dd>${v}</dd></div>`).join("");
}
const smallIcon=kind=>`<svg class="question-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round">${({info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v5M12 8h.01"/>',box:'<path d="m3 7 9-4 9 4v10l-9 4-9-4zM3 7l9 4 9-4M12 11v10M7.5 5l9 4"/>',cable:'<path d="M7 3v4m4-4v4M6 7h6v3a3 3 0 0 1-6 0zm3 6v3a4 4 0 0 0 8 0v-3m-2 0h4v-4h-4z"/>',analysis:'<rect x="4" y="3" width="11" height="18" rx="2"/><path d="M8 17h3"/><circle cx="16.5" cy="12" r="4"/><path d="m19.4 15 2.6 3"/>'})[kind]}</svg>`;
const boxNotice='Para a linha iPhone 18, a caixa original é obrigatória para o recebimento do aparelho.';
const detailNotice='Será necessária uma análise mais detalhada do aparelho para definir seu valor de avaliação.';
const notice=t=>`<div class="context-notice" role="note">${smallIcon("info")}<span>${t}</span></div>`;
const panel=(label,body)=>`<section class="question-surface tech-panel" aria-label="${label}">${body}</section>`;
const STEPS=[
()=>{const a=S.a;return `<h1>Identifique seu iPhone</h1><p class="sub">Preencha as informações do aparelho para consultar o valor de avaliação.</p>
<div class="question-surface">${group("modelo","Modelo",!!a.modelo,modelButton()+(boxRequired(a)?notice(boxNotice):""))}
${a.modelo?group("armazenamento","Armazenamento",modelDone(a),`<div class="storage-grid">${(CAPACIDADES[a.modelo]||[]).map(g=>temPreco(a.modelo,g)?opt("arm",g,armFmt(g)):`<button class="o storage-off" disabled><span class="ot"><b>${armFmt(g)}</b><small>Indisponível</small></span></button>`).join("")}</div>`):""}
${a.modelo?group("cor","Cor do aparelho",!!a.cor,cores()):""}</div>`},
()=>{const a=S.a,lst=(k,items)=>`<div class="multi-options">${items.map(d=>opt(k,d,d)).join("")}</div>`;
 return `<h1>Condição técnica</h1><p class="sub">Informe as condições técnicas do aparelho.</p><div class="technical tech-panels">
 ${panel("Bateria",`<h2 class="tech-heading">Bateria</h2>${group("saude","Saúde da bateria",batteryValid(a.saude),batteryField())}
 ${group("orig","Condição da bateria",!!a.orig,`<div class="choice-list three">${opt("orig","orig","Original Apple")}${opt("orig","myfix","Substituída na MyFix")}${opt("orig","outra","Substituída em outra assistência")}</div>`)}`)}
 ${panel("Funcionamento",group("func","Funcionamento",funcDone(a),`<p class="question-prompt">O aparelho apresenta alguma falha?</p><div class="choice-list">${opt("func","sim","Não, tudo funciona normalmente.")}${opt("func","nao","Sim, apresenta falhas.")}</div>${a.func==="nao"?`<h2 data-group="defeitos">Quais funções apresentam problemas?</h2>${lst("defeitos",DEF)}`:""}`))}
 ${panel("Histórico de reparos",group("reparos","Histórico de reparos",repairDone(a),`<p class="question-prompt">Além da bateria, alguma peça já foi reparada ou substituída?</p><div class="segments">${opt("fezReparo","nao","Não.")}${opt("fezReparo","sim","Sim.")}</div>${a.fezReparo==="sim"?`<h2 data-group="pecas">Quais componentes foram reparados ou substituídos?</h2>${lst("pecas",REPAIRS)}`:""}`))}
 ${manualTech(a)?notice(detailNotice):""}</div>`},
()=>`<h1>Estado de conservação</h1><p class="sub">Selecione a condição que melhor representa cada parte do aparelho.</p><div class="question-surface">${part("Tela","tela",[["ok",OKL],["fortes","Marcas fortes e muito aparentes"],["reparo","Trincada, quebrada ou com manchas"]])}${part("Traseira e área da câmera","traseira",[["ok",OKL],["fortes","Marcas fortes e muito aparentes"],["reparo","Trincada ou quebrada"]])}${part("Laterais","laterais",[["ok",OKL],["fortes","Marcas fortes ou pequenos amassados estéticos"],["reparo","Dano estrutural ou que exige reparo"]])}</div>`,
()=>`<h1>Acessórios originais</h1><div class="question-surface">${group("caixa",smallIcon("box")+" Caixa original",!!S.a.caixa,`<p class="question-prompt">Possui a caixa original do aparelho?</p>${boxRequired(S.a)?notice(boxNotice):""}<div class="segments">${opt("caixa","sim","Sim, possuo.")}${opt("caixa","nao","Não possuo.")}</div>`)}${group("cabo",smallIcon("cable")+" Cabo original",!!S.a.cabo,`<p class="question-prompt">Possui o cabo original do aparelho?</p><div class="segments">${opt("cabo","sim","Sim, possuo.")}${opt("cabo","nao","Não possuo.")}</div>`)}</div>`];
const quando=d=>{d=d||new Date();const z=n=>String(n).padStart(2,"0");return z(d.getDate())+"/"+z(d.getMonth()+1)+"/"+d.getFullYear()+" às "+z(d.getHours())+":"+z(d.getMinutes())};
function fatores(a,r){const m=marcas(a),acc=a.caixa==="sim"&&a.cabo==="sim"?"Caixa e cabo originais":a.caixa==="sim"?"Caixa original, sem cabo original":a.cabo==="sim"?"Cabo original, sem caixa original":"Sem caixa e sem cabo originais";
 return [a.orig==="outra"?"Bateria substituída em outra assistência":a.orig==="orig"?(r.bat>0?"Bateria original Apple com valorização":r.bat<0?"Bateria original Apple com ajuste pela saúde":"Bateria original Apple, sem ajuste pela saúde"):r.bat<0?"Bateria com saúde baixa":"Bateria substituída na My Fix, sem ajuste pela saúde",m.length?"Marcas de uso forte ou aparente: "+lista(m):"Aparelho em bom estado de conservação",acc]}
// gera a imagem (PNG) do resultado, desenhada em canvas, sem bibliotecas externas
async function makeImg(){
 const a={...S.a},when=S.when,r=avaliar(a);if(!["ok","presencial","inelegivel"].includes(r.s))return null;
 if(r.s!=="ok")return makeNonFinancialImg(a,when,r);
 const F='-apple-system,"SF Pro Display","Segoe UI",Roboto,Helvetica,Arial,sans-serif';
 const W=1080,M=40,P=56,CW=W-2*M,TW=CW-2*P;
 const c=document.createElement("canvas");c.width=CW;c.height=3200;const x=c.getContext("2d");x.textBaseline="top";
 const rr=(X,Y,w,h,R,fill,st)=>{x.beginPath();if(x.roundRect)x.roundRect(X,Y,w,h,R);else x.rect(X,Y,w,h);if(fill){x.fillStyle=fill;x.fill()}if(st){x.strokeStyle=st;x.lineWidth=3;x.stroke()}};
 const wr=(t,w)=>{const ls=[];let l="";for(const q of String(t).split(" ")){const n=l?l+" "+q:q;if(l&&x.measureText(n).width>w){ls.push(l);l=q}else l=n}ls.push(l);return ls};
 let y=P;
 const T=(t,sz,wt,col,al,lh)=>{x.font=wt+" "+sz+"px "+F;x.fillStyle=col;x.textAlign=al;const px=al==="center"?CW/2:P;for(const l of wr(t,TW)){x.fillText(l,px,y);y+=lh}};
 T("MYFIX",34,800,"#1d1d1f","center",80);
 const im=imgOf(a.modelo,a.cor),fallback=imgOf(a.modelo);let img=await loadPhoneImage(im);
 if(!img&&fallback!==im)img=await loadPhoneImage(fallback);
 const ph=300;
 if(img){const w=img.width/img.height*ph;x.drawImage(img,(CW-w)/2,y,w,ph)}
 else{const s=ph/96,X=(CW-50*s)/2,pro=/Pro|Air/.test(a.modelo);
  rr(X+s,y+s,48*s,94*s,10*s,H[a.cor]||"#d2d2d7","rgba(142,142,147,.6)");
  rr(X+11*s,y+9*s,28*s,(pro?26:24)*s,7*s,"rgba(0,0,0,.14)");
  x.fillStyle="rgba(29,29,31,.75)";for(const [cx,cy] of pro?[[19,15],[31,15],[25,26]]:[[19,15],[31,24]]){x.beginPath();x.arc(X+cx*s,y+cy*s,4.5*s,0,7);x.fill()}}
 y+=ph+12;
 y+=24;
 if(r.s==="ok"){
 T("Valor da avaliação",36,500,"#6e6e73","center",52);y+=4;
 T(brl(r.valor),124,800,"#1d1d1f","center",140);y+=6;
 T("Valor estimado para recebimento do aparelho.",28,400,"#6e6e73","center",42);y+=6;
 }
 T("*Avaliação realizada em "+quando(when),24,400,"#8a8a8f","center",36);y+=20;
 for(const [k,v] of (r.s==="ok"?resumo(a):[["Modelo",nome(a.modelo)],...summaryRows(a)])){x.font="500 30px "+F;const ls=wr(v,560);
  x.font="400 28px "+F;x.fillStyle="#6e6e73";x.textAlign="left";x.fillText(k,P,y+20);
  x.font="500 30px "+F;x.fillStyle="#1d1d1f";x.textAlign="right";ls.forEach((l,i)=>x.fillText(l,CW-P,y+20+i*40));
  y+=ls.length*40+40;x.fillStyle="#e3e3e8";x.fillRect(P,y-1,TW,2)}
 y+=34;const factors=r.s==="ok"?fatores(a,r):r.s==="presencial"?manualReasons(a):[];if(factors.length){x.font="400 29px "+F;const fl=factors.map(f=>wr(f,TW-90)),bh=34+54+fl.reduce((t,l)=>t+l.length*40+8,0)+22;
 rr(P,y,TW,bh,28,"#f5f5f7");let yy=y+34;x.textAlign="left";x.font="700 30px "+F;x.fillStyle="#1d1d1f";x.fillText(r.s==="ok"?"Fatores considerados":"Motivo do encaminhamento",P+36,yy);yy+=54;
 x.font="400 29px "+F;fl.forEach(ls=>{ls.forEach((l,i)=>{if(!i){x.fillStyle="#0a74da";x.beginPath();x.arc(P+44,yy+17,6,0,7);x.fill()}x.fillStyle="#1d1d1f";x.fillText(l,P+70,yy);yy+=40});yy+=8});
 y+=bh+36;}
 if(r.s==="ok")T("Valor estimado com base nas informações fornecidas. Esta avaliação pode ter reajuste e está sujeita à conferência do aparelho pela My Fix.",24,400,"#8a8a8f","center",34);y+=14;
 T("MyFix · Assú/RN",26,600,"#6e6e73","center",38);
 const ch=y+30,o=document.createElement("canvas");o.width=W;o.height=ch+2*M;const g=o.getContext("2d");
 g.fillStyle="#F5F5F7";g.fillRect(0,0,W,o.height);g.fillStyle="#fff";g.beginPath();if(g.roundRect)g.roundRect(M,M,CW,ch,56);else g.rect(M,M,CW,ch);g.fill();g.drawImage(c,0,0,CW,ch,M,M,CW,ch);
 return new Promise(z=>o.toBlob(z,"image/png"))}
// Resultado sem valor: composição própria, sem modificar o PNG financeiro.
async function makeNonFinancialImg(a,when,r){
 const d=nonFinancial(a,r),W=1080,M=40,CW=W-2*M,P=56,TW=CW-2*P,F='-apple-system,"SF Pro Display","Segoe UI",Roboto,Helvetica,Arial,sans-serif';
 const measure=document.createElement("canvas").getContext("2d");
 const ops=[];let y=P;
 const font=(sz,wt)=>wt+" "+sz+"px "+F;
 function wrap(text,width,sz,wt){measure.font=font(sz,wt);let lines=[],line="";for(const word of String(text).split(" ")){const next=line?line+" "+word:word;if(line&&measure.measureText(next).width>width){lines.push(line);line=word}else line=next}if(line)lines.push(line);return lines;}
 function line(text,sz,wt,col,align,px,py){ops.push(x=>{x.font=font(sz,wt);x.fillStyle=col;x.textAlign=align;x.fillText(text,px,py)})}
 function text(t,sz,wt,col,align="center",width=TW,px=align==="center"?CW/2:P,lh=Math.ceil(sz*1.35)){for(const l of wrap(t,width,sz,wt)){line(l,sz,wt,col,align,px,y);y+=lh}}
 function rect(px,py,w,h,radius,fill){ops.push(x=>{x.fillStyle=fill;x.beginPath();if(x.roundRect)x.roundRect(px,py,w,h,radius);else x.rect(px,py,w,h);x.fill()})}
 text("MYFIX",34,800,"#1d1d1f");y+=24;
 const pillY=y;rect(P,pillY,TW,68,20,d.noBox?"#f5f5f7":"#fff5e0");
 // Small hand-drawn icon equivalent to the UI outline.
 ops.push(x=>{x.save();x.translate(P+28,pillY+18);x.strokeStyle="#8a5b12";x.lineWidth=3;x.lineJoin="round";x.lineCap="round";x.beginPath();if(d.noBox){x.moveTo(0,8);x.lineTo(16,0);x.lineTo(32,8);x.lineTo(32,25);x.lineTo(16,33);x.lineTo(0,25);x.closePath();x.moveTo(0,8);x.lineTo(16,16);x.lineTo(32,8);x.moveTo(16,16);x.lineTo(16,33)}else{if(x.roundRect)x.roundRect(0,0,20,32,4);else x.rect(0,0,20,32);x.moveTo(8,26);x.lineTo(13,26);x.moveTo(28,18);x.arc(22,18,6,0,Math.PI*2);x.moveTo(26,22);x.lineTo(33,29)}x.stroke();x.restore()});
 line(d.status,30,700,"#805611","left",P+82,y+14);y+=92;
 const im=imgOf(a.modelo,a.cor),fallback=imgOf(a.modelo);let img=await loadPhoneImage(im);if(!img&&fallback!==im)img=await loadPhoneImage(fallback);
 if(img){const ph=275,w=img.width/img.height*ph,py=y;ops.push(x=>x.drawImage(img,(CW-w)/2,py,w,ph));y+=ph+26;}
 text(d.title,47,700,"#1d1d1f");y+=12;
 text(d.description,29,400,"#6e6e73");y+=14;
 text("*Avaliação realizada em "+quando(when),24,400,"#6e6e73");y+=24;
 text("Resumo do aparelho",31,700,"#1d1d1f","left");y+=6;
 for(const [k,v] of d.rows){const left=wrap(k,280,27,400),right=wrap(v,TW-316,28,500),py=y+15;left.forEach((l,i)=>line(l,27,400,"#6e6e73","left",P,py+i*39));right.forEach((l,i)=>line(l,28,500,"#1d1d1f","right",CW-P,py+i*39));y+=Math.max(left.length,right.length)*39+30;rect(P,y,TW,2,0,"#e3e3e8");}
 if(d.reasons.length){y+=26;const reasonLines=d.reasons.map(t=>wrap(t,TW-100,28,400));const boxH=95+reasonLines.reduce((h,ls)=>h+ls.length*39+9,0);rect(P,y,TW,boxH,24,"#fff5e0");y+=29;line("Motivos do encaminhamento",30,700,"#1d1d1f","left",P+28,y);y+=52;for(const ls of reasonLines){line("•",28,700,"#8a5b12","left",P+30,y);for(const l of ls){line(l,28,400,"#1d1d1f","left",P+59,y);y+=39}y+=9}y+=14;}
 y+=24;text(d.orientation,28,400,"#6e6e73");y+=28;text("MyFix · Assú/RN",26,600,"#6e6e73");
 const h=y+P,o=document.createElement("canvas");o.width=W;o.height=h+M*2;const x=o.getContext("2d");x.textBaseline="top";x.fillStyle="#F5F5F7";x.fillRect(0,0,W,o.height);x.translate(M,M);x.fillStyle="#fff";x.beginPath();if(x.roundRect)x.roundRect(0,0,CW,h,56);else x.rect(0,0,CW,h);x.fill();for(const op of ops)op(x);
 return new Promise(z=>o.toBlob(z,"image/png"));
}
// Pré-renderiza o PNG para permitir compartilhamento nativo durante o gesto do usuário.
const shareable=r=>["ok","presencial","inelegivel"].includes(r.s);
function prep(){
 S.blob=null;const id=S.geracao,r=avaliar(S.a);if(!shareable(r))return;
 makeImg().then(b=>{if(id===S.geracao&&S.step===RESULT){S.blob=b;setImageReady(!!b);if(!b)statusImg("Não foi possível gerar a imagem. Volte e confirme a avaliação novamente.");}}).catch(()=>{if(id===S.geracao)statusImg("Não foi possível gerar a imagem. Volte e confirme a avaliação novamente.")});
}
function statusImg(text){const e=$("sm");if(e)e.textContent=text}
function setImageReady(ready){for(const k of ["share-result","save-result"]){const e=$(k);if(e)e.disabled=!ready}}
function downloadImg(b){const l=document.createElement("a"),url=URL.createObjectURL(b);l.href=url;l.download="avaliacao-myfix.png";document.body.appendChild(l);l.click();l.remove();setTimeout(()=>URL.revokeObjectURL(url),60000)}
function saveImg(){if(S.step!==RESULT||!S.blob||!shareable(avaliar(S.a)))return;downloadImg(S.blob);statusImg("Imagem da avaliação disponibilizada para download.")}
async function shareImg(){
 const id=S.geracao,b=S.blob;if(S.step!==RESULT||!b||!shareable(avaliar(S.a)))return;
 const f=new File([b],"avaliacao-myfix.png",{type:"image/png"});
 if(navigator.canShare&&navigator.canShare({files:[f]})){try{await navigator.share({files:[f],text:"Avaliação de iPhone · MyFix"});return}catch(e){if(e?.name==="AbortError")return}}
 if(id!==S.geracao)return;
 downloadImg(b);statusImg("Imagem disponibilizada para download. Abra o WhatsApp ou outro aplicativo e anexe a imagem à conversa do cliente.");
}
function resultActions(){return `<button id="share-result" class="cta" type="button" onclick="shareImg()" disabled>Compartilhar avaliação</button><button id="save-result" class="cta alt" type="button" onclick="saveImg()" disabled>Salvar imagem da avaliação</button><p class="nt" id="sm" role="status" style="margin-top:10px"></p>`}
function resumo(a=S.a){const m=marcas(a);return [["Modelo",nome(a.modelo)],["Armazenamento",armFmt(a.arm)],["Cor",corLabel(a.cor)],["Saúde da bateria",Number(a.saude)+"%"],["Procedência da bateria",ORIG[a.orig]],["Conservação",m.length?"Marcas de uso forte ou aparente: "+lista(m):"Bom estado"],["Caixa e cabo","Caixa: "+(a.caixa==="sim"?"sim":"não")+" · Cabo: "+(a.cabo==="sim"?"sim":"não")]]}
// Mesmo padrão de linhas do resultado financeiro, com os dados efetivamente preenchidos.
function resultRows(rows){return rows.map(([k,v])=>`<div><span>${k}</span><b>${v}</b></div>`).join("")}
function manualReasons(a){
 const problems={"Face ID":"Falha no Face ID","Câmeras":"Falha nas câmeras","Tela e toque":"Falha na tela ou no toque","Áudio e microfone":"Falha no áudio ou microfone","Carregamento":"Falha no carregamento","Botões":"Falha nos botões","Conectividade":"Falha na conectividade","Outros problemas":"Outros problemas de funcionamento"};
 const repairs={"Tela":"Histórico de reparo na tela","Traseira":"Histórico de reparo na traseira","Placa lógica":"Histórico de reparo na placa lógica","Face ID":"Histórico de reparo no Face ID","Câmeras":"Histórico de reparo nas câmeras","Conector de carga":"Histórico de reparo no conector de carga","Outros componentes":"Histórico de reparo em outros componentes"};
 const reasons=[];
 if(a.func==="nao")for(const d of a.defeitos)if(problems[d])reasons.push(problems[d]);
 if(a.fezReparo==="sim")for(const d of a.pecas)if(repairs[d])reasons.push(repairs[d]);
 if(a.tela==="reparo")reasons.push("Danos na tela");
 if(a.traseira==="reparo")reasons.push("Danos na traseira");
 if(a.laterais==="reparo")reasons.push("Danos estruturais nas laterais");
 return reasons;
}
function nonFinancial(a,r){
 const noBox=r.s==="inelegivel";
 const rows=[...(a.modelo?[["Modelo",nome(a.modelo)]]:[]),...summaryRows(a).filter(([k])=>k!=="Acessórios").map(([k,v])=>[k==="Procedência da bateria"?"Condição da bateria":k,v])];
 if(a.caixa)rows.push(["Caixa original",a.caixa==="sim"?"Possui":"Não possui"]);
 if(a.cabo)rows.push(["Cabo original",a.cabo==="sim"?"Possui":"Não possui"]);
 const reasons=noBox?[]:manualReasons(a);
 return {noBox,icon:noBox?"box":"analysis",status:noBox?"Recebimento não disponível":"Análise complementar",
 title:noBox?"Não recebemos iPhones da linha 18 sem a caixa original.":"Seu aparelho precisa de uma avaliação especializada.",
 description:noBox?"Para os aparelhos dessa geração, a apresentação da caixa original é um requisito da política de recebimento da MyFix.":"Identificamos condições que precisam ser analisadas pela nossa equipe antes de definirmos o valor de recebimento.",
 orientation:noBox?"Caso tenha a caixa original, você poderá realizar uma nova avaliação.":"A avaliação complementar não implica necessariamente a recusa do aparelho.",rows,reasons};
}
function resultadoNaoFinanceiro(an,a,r){
 const d=nonFinancial(a,r);
 return `<div class="res res-presencial res-nonfinancial${d.noBox?" res-nobox":""}${an}"><div class="result-status">${smallIcon(d.icon)}<span>${d.status}</span></div>${a.modelo?imageHTML(a,false):""}<h1>${d.title}</h1><p class="sub">${d.description}</p><p class="nt result-date">*Avaliação realizada em ${quando(S.when)}</p>
 ${d.rows.length?`<section class="manual-summary" aria-labelledby="manual-summary-title"><h2 id="manual-summary-title">Resumo do aparelho</h2><div class="sm">${resultRows(d.rows)}</div></section>`:""}${d.reasons.length?`<section class="manual-reasons fl" aria-labelledby="manual-reasons-title"><h2 id="manual-reasons-title">Motivos do encaminhamento</h2><ul>${d.reasons.map(reason=>`<li>${reason}</li>`).join("")}</ul></section>`:""}<p class="result-orientation">${d.orientation}</p>${resultActions()}<button type="button" class="rs" onclick="requestReset(this)">Nova avaliação</button></div>`;
}
function resultado(an){
 const r=avaliar(S.a),a=S.a;
 S.commercialSnapshot=r.s==="ok"?{geracao:S.geracao,a:{...a},r}:null;
 if(r.s==="erro")return `<div class="res${an}"><h1>Avaliação indisponível</h1><p class="sub">${r.msg}</p></div>`;
 if(r.s==="presencial"||r.s==="inelegivel")return resultadoNaoFinanceiro(an,a,r);
 const f=fatores(a,r);
 const pic=imageHTML(a,false);
 return `<div class="res${an}">${pic}<div class="sub" style="margin:0">Valor da avaliação</div><div class="val">${brl(r.valor)}</div><p class="sub" style="margin:0;font-size:14px">Valor estimado para recebimento do aparelho.</p><p class="nt" style="margin:8px 0 0">*Avaliação realizada em ${quando(S.when)}</p><div class="sm">${resultRows(resumo())}</div><div class="fl"><b>Fatores considerados</b>${f.map(x=>`<div>${x}</div>`).join("")}</div>${resultActions()}<button id="commercial-open" class="commercial-open" type="button" onclick="openCommercial()"><svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3v18h18M7 16l4-5 4 2 5-7"/><path d="M16 6h4v4"/></svg>Análise comercial e revenda<span aria-hidden="true">›</span></button><p class="nt">Valor estimado com base nas informações fornecidas. Esta avaliação pode ter reajuste e está sujeita à conferência das condições físicas e funcionais do aparelho pela My Fix.</p><button class="rs" onclick="requestReset(this)">Nova avaliação</button></div>`}
// Atualiza os componentes sem repetir a animação de entrada a cada resposta.
function draw(){
 const app=$("app"),enter=S.anim,an=enter?(S.dir<0?" anim back-in":" anim"):"",result=S.step===RESULT;
 const oldGroups=new Map([...app.querySelectorAll("[data-group]")].map(el=>[el.dataset.group,!!el.querySelector(".qcheck")]));
 const oldSelected=new Set([...app.querySelectorAll("[data-choice].on")].map(el=>el.dataset.choice));
 const oldSummary=new Set([...app.querySelectorAll("[data-summary]")].map(el=>el.dataset.summary));
 const oldPic=app.querySelector(".pv img.ph"),active=document.activeElement?.dataset?.choice;
 S.anim=false;
 $("simulador").setAttribute("data-mode",result?"result":"questions");document.body.classList.toggle("wizard-active",!result);
 $("wizard-steps").innerHTML=result?"":stepper();
 app.innerHTML=result?`<div class="result-controls"><button class="bk" onclick="voltar()">‹ Voltar</button>${resetControl()}</div>`+resultado(an):`<div class="wizard-layout${S.a.modelo?" has-summary":""}">${preview()}<div class="wizard-main"><div class="step-body stage-${S.step}${an}">${STEPS[S.step]()}</div>${navigation()}</div></div>`;
 const pic=app.querySelector(".pv img.ph");
 if(pic&&oldPic&&pic.getAttribute("src")===oldPic.getAttribute("src")){oldPic.classList.remove("image-in");pic.replaceWith(oldPic)}else if(pic){if(pic.complete&&pic.naturalWidth)pic.classList.add("image-in");else pic.addEventListener("load",()=>pic.classList.add("image-in"),{once:true})}
 if(!enter){
  for(const el of app.querySelectorAll("[data-group]")){const key=el.dataset.group;if(!oldGroups.has(key))el.classList.add("group-in");else if(!oldGroups.get(key)&&el.querySelector(".qcheck"))el.querySelector(".qcheck").classList.add("check-in")}
  for(const el of app.querySelectorAll("[data-choice].on"))if(!oldSelected.has(el.dataset.choice))el.classList.add("select-in");
  if(active){const el=[...app.querySelectorAll("[data-choice]")].find(el=>el.dataset.choice===active);if(el)el.focus({preventScroll:true})}
 }
 for(const el of app.querySelectorAll("[data-summary]"))if(!oldSummary.has(el.dataset.summary))el.classList.add("group-in");
 const details=$("summary-details");if(details)details.toggleAttribute("inert",!S.expanded&&!matchMedia("(min-width: 900px)").matches);
 const progress=(S.step+1)/(RESULT+1)*100;
 $("pg").style.width=progress+"%";$("pt").textContent=result?"Resultado":`Etapa ${S.step+1} de ${RESULT} · ${TITLES[S.step]}`; $("pg").parentElement.setAttribute("aria-valuenow",String(progress));
 if(result&&enter){prep();animateValue()}
}
function animateValue(){
 const el=$("app").querySelector(".val");if(!el)return;
 el.classList.add("value-in");
 if(reduced()||typeof requestAnimationFrame!=="function")return;
 const value=avaliar(S.a).valor,gen=S.geracao,duration=260;
 // A amostra animada é decorativa e parte próxima do valor para evitar oscilar dígitos.
 const visual=document.createElement("span");visual.setAttribute("aria-hidden","true");visual.className="value-visual";visual.textContent=el.textContent;
 const accessible=document.createElement("span");accessible.className="sr-only";accessible.textContent=el.textContent;
 el.replaceChildren(visual,accessible);
 const start=performance.now(),initial=Math.max(0,value-Math.min(value,value*.06));
 function tick(now){if(gen!==S.geracao||!el.isConnected)return;const t=Math.min(1,(now-start)/duration);visual.textContent=brl(Math.round((initial+(value-initial)*(1-(1-t)**3))*100)/100);if(t<1)requestAnimationFrame(tick);else visual.textContent=brl(value)}
 requestAnimationFrame(tick)
}
const resetDialog=$("reset-dialog");
resetDialog.addEventListener("cancel",e=>{e.preventDefault();cancelReset()});
const modelDialog=$("model-dialog");
modelDialog.addEventListener("cancel",e=>{e.preventDefault();closeModels()});
modelDialog.addEventListener("click",e=>{if(e.target===modelDialog){const r=modelDialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)closeModels()}});
modelDialog.addEventListener("close",()=>{modelDialog.classList.remove("closing");document.body.classList.remove("model-open");$("model-picker")?.focus({preventScroll:true})});
const summaryMedia=matchMedia("(min-width: 900px)");const updateSummaryMedia=()=>{const d=$("summary-details");if(d)d.toggleAttribute("inert",!S.expanded&&!summaryMedia.matches)};
if(summaryMedia.addEventListener)summaryMedia.addEventListener("change",updateSummaryMedia);else summaryMedia.addListener(updateSummaryMedia);
function institutionalFooter(){
 const footer=$("simulator-footer");if(!footer)return;
 footer.innerHTML=`<div class="institutional-top"><span>© <strong>MyFix</strong> ${new Date().getFullYear()}</span></div><p>${ENDERECO.join(" · ")}</p><p>CNPJ: 43.273.842/0001-20</p>`;
}
institutionalFooter();
draw();
