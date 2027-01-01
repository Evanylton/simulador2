/* Análise comercial: somente apresentação do resultado detalhado do motor. */
const commercialDialog=$("commercial-dialog");
const escCommercial=x=>String(x).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const signedMoney=v=>v>0?"+ "+brl(v):v<0?"− "+brl(-v):brl(0);
const tone=v=>v>0?"positive":v<0?"negative":"neutral";
const pct=n=>new Intl.NumberFormat("pt-BR",{minimumFractionDigits:2,maximumFractionDigits:2}).format(n)+"%";
const commercialRow=(label,val,cls="")=>`<div class="commercial-row ${cls}"><span>${escCommercial(label)}</span><strong>${escCommercial(val)}</strong></div>`;
const adjustRow=(label,v)=>commercialRow(label,signedMoney(v),tone(v));
const commercialCard=(title,content,cls="")=>`<section class="commercial-card ${cls}"><h3>${escCommercial(title)}</h3>${content}</section>`;
function openCommercial(){
 const snap=S.commercialSnapshot;
 if(S.step!==RESULT||!snap||snap.geracao!==S.geracao||snap.r.s!=="ok"||commercialDialog.open)return;
 const {a,r}=snap,d=r.comercial;
 const details=resumo(a).slice(3).map(([k,v])=>commercialRow(k,v)).join("");
 const device=`<section class="commercial-device">${imageHTML(a,false)}<div><h3>${escCommercial(nome(a.modelo))}</h3><p>${escCommercial(armFmt(a.arm)+" · "+corLabel(a.cor))}</p>${details}</div></section>`;
 const base=commercialCard("Formação do valor-base",commercialRow("Preço de venda à vista",brl(d.venda))+adjustRow("Margem comercial cadastrada",-d.margem)+adjustRow("Reserva de garantia e acessórios",-d.reserva)+commercialRow("Valor-base líquido",brl(d.base),"commercial-total"));
 const adjustments=commercialCard("Ajustes da avaliação",d.ajustes.map(x=>adjustRow(x.descricao,x.valor)).join("")+adjustRow("Total de descontos (ajustes)",d.descontos)+adjustRow("Total de valorizações",d.valorizacoes)+commercialRow("Valor final da avaliação",brl(r.valor),"commercial-total"));
 const metrics=`<div class="commercial-metrics"><div><span>Valor de recebimento</span><strong>${brl(r.valor)}</strong></div><div><span>Preço de revenda sugerido</span><strong>${brl(d.venda)}</strong></div></div>`;
 const profitability=commercialCard("Rentabilidade potencial",metrics+commercialRow("Diferença bruta",brl(d.diferenca),tone(d.diferenca))+commercialRow("Margem bruta potencial",pct(d.margemPotencial),tone(d.margemPotencial))+(d.margemPotencial<=0?'<p class="commercial-warning">Margem potencial não positiva. O valor de avaliação foi mantido.</p>':"")+'<p class="commercial-note">Não representa lucro líquido. Impostos, taxas, despesas e eventuais custos de garantia não estão deduzidos.</p>');
 const preparation=d.trocar?commercialCard("Preparação estimada",commercialRow("Custo estimado de troca da bateria",brl(d.preparacao))+commercialRow("Custo total após preparação",brl(d.total))+commercialRow("Resultado após preparação",brl(d.apos),tone(d.apos))+commercialRow("Margem estimada após preparação",pct(d.margemApos),tone(d.margemApos))+'<p class="commercial-note">A troca é estimada uma vez, a partir do valor de recebimento. A reserva não é despesa realizada.</p>'):"";
 $("commercial-content").innerHTML=device+`<div class="commercial-grid"><div>${base}${adjustments}</div><div>${profitability}${preparation}<p class="commercial-note commercial-reference">O preço de revenda é o valor de referência à vista da planilha para o aparelho preparado; os ajustes de recebimento não alteram esse preço.</p></div></div>`;
 commercialDialog.showModal();$("commercial-content").scrollTop=0;$("commercial-close").focus({preventScroll:true});
}
function closeCommercial(){if(commercialDialog.open)commercialDialog.close()}
commercialDialog.addEventListener("close",()=>{$("commercial-content").replaceChildren();$("commercial-open")?.focus({preventScroll:true})});
