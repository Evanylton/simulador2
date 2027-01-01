/* MOTOR DE AVALIAÇÃO: regras v2, valores-base líquidos e parâmetros da planilha. */
const configuracaoComercial=()=>typeof CONFIG==="undefined"?null:CONFIG;
const valorComercial=v=>Number.isFinite(v)&&Number.isSafeInteger(Math.round(v*100))&&Math.abs(v*100-Math.round(v*100))<1e-6;
const valorNaoNegativo=v=>valorComercial(v)&&v>=0;
const geracaoModelo=m=>String(m||"").split(" ")[0];

// Falha fechada: não habilita uma capacidade se o cadastro necessário estiver incompleto.
function parametrosComerciais(m,g,C=configuracaoComercial()){
 if(C?.versao!==2||typeof BASE==="undefined"||typeof BAT==="undefined"||!LISTA.includes(m)||!(CAPACIDADES[m]||[]).includes(Number(g)))return null;
 const gen=geracaoModelo(m),preco=C.precos?.[m]?.[g],reserva=C.reserva,custo=BAT?.[m],bateria=C.bateria;
 const venda=preco?.venda,margem=preco?.margem;
 if(!valorNaoNegativo(venda)||venda<=0||!valorNaoNegativo(margem)||!valorNaoNegativo(reserva))return null;
 const base=(Math.round(venda*100)-Math.round(margem*100)-Math.round(reserva*100))/100;
 const limites=bateria?.originalLimites,original=bateria?.originalPorModelo?.[m];
 const conservacao=C.conservacaoPorGeracao?.[gen],cores=C.cor?.[m],acc=C.acessorios?.[gen];
 const faixas=["de95a100","de88a94","de84a87","ate83"];
 if(!valorNaoNegativo(base)||base<=0||!valorNaoNegativo(custo)
 ||!Array.isArray(limites)||limites.length!==3||!limites.every(n=>Number.isInteger(n)&&n>=1&&n<=100)||!(limites[0]>limites[1]&&limites[1]>limites[2])
 ||!Number.isInteger(bateria?.neutroMin)||bateria.neutroMin<0||bateria.neutroMin>100
 ||!original||!faixas.every(k=>Object.prototype.hasOwnProperty.call(original,k)&&valorComercial(original[k]))
 ||!valorNaoNegativo(conservacao?.primeira)||!valorNaoNegativo(conservacao?.adicional)
 ||!cores||!CORES[m]?.length||!CORES[m].every(c=>Object.prototype.hasOwnProperty.call(cores,c)&&valorNaoNegativo(cores[c]))
 ||typeof acc?.caixa?.obrigatoria!=="boolean"||!valorComercial(acc.caixa.sim)||!valorComercial(acc.caixa.nao)
 ||(acc.caixa.obrigatoria&&acc.caixa.nao!==0)
 ||!valorComercial(acc?.cabo?.sim)||!valorComercial(acc?.cabo?.nao))return null;
 return {base,venda,margem,reserva,custo,limites,original,neutroMin:bateria.neutroMin,conservacao,cores,acc};
}

// @core-start
function avaliar(a,C=configuracaoComercial()){
 const p=parametrosComerciais(a?.modelo,a?.arm,C);
 if(!p)return{s:"erro",msg:"Avaliação indisponível para este modelo/armazenamento. Parâmetros comerciais ausentes ou inválidos."};
 const {base,venda,margem,reserva,custo,limites,original,neutroMin,conservacao,cores,acc}=p;
 if(acc.caixa.obrigatoria&&a.caixa==="nao")return{s:"inelegivel",motivo:"caixa_obrigatoria"};
 if(a.defeitos?.length||a.pecas?.length||[a.tela,a.traseira,a.laterais].includes("reparo"))return{s:"presencial"};
 if(!["orig","myfix","outra"].includes(a.orig)||!/^[0-9]{1,3}$/.test(String(a.saude))||Number(a.saude)>100||!["sim","nao"].includes(a.caixa)||!["sim","nao"].includes(a.cabo)||![a.tela,a.traseira,a.laterais].every(x=>["ok","fortes"].includes(x))||!(CORES[a.modelo]||[]).includes(a.cor))return{s:"erro",msg:"Respostas inválidas ou incompletas."};
 const h=Number(a.saude);
 let bat;
 if(a.orig==="outra")bat=-custo;
 else if(a.orig==="myfix")bat=h<neutroMin?-custo:0;
 else{
  const faixa=h>=limites[0]?"de95a100":h>=limites[1]?"de88a94":h>=limites[2]?"de84a87":"ate83";
  bat=original[faixa];
 }
 // A trilha registra os próprios valores usados na soma, sem motor paralelo.
 const ajustes=[];
 const add=(id,descricao,valor)=>ajustes.push({id,descricao,valor:valor===0?0:valor});
 const saudeLabel=a.orig==="orig"?"Bateria original Apple":a.orig==="myfix"?"Bateria substituída na MyFix":"Saúde informada (ajuste por procedência)";
 add("saude",saudeLabel+" • "+h+"%",a.orig==="outra"?0:bat);
 add("procedencia",a.orig==="outra"?"Bateria substituída em outra assistência":a.orig==="orig"?"Procedência: original Apple":"Procedência: substituída na MyFix",a.orig==="outra"?bat:0);
 let nM=0;
 for(const [id,label] of [["tela","Tela"],["traseira","Traseira"],["laterais","Laterais"]]){
  const forte=a[id]==="fortes";
  add(id,label+": "+(forte?"marcas fortes ou aparentes":"bom estado"),forte?-(nM++?conservacao.adicional:conservacao.primeira):0);
 }
 add("cor","Cor: "+(a.cor==="(PRODUCT)RED"?"Vermelho":a.cor),-cores[a.cor]);
 add("caixa",a.caixa==="sim"?"Possui caixa original":"Ausência da caixa original",acc.caixa[a.caixa]);
 add("cabo",a.cabo==="sim"?"Possui cabo original":"Ausência do cabo original",acc.cabo[a.cabo]);
 const cents=v=>Math.round(v*100);
 const descontos=ajustes.reduce((s,x)=>s+Math.min(0,cents(x.valor)),0);
 const valorizacoes=ajustes.reduce((s,x)=>s+Math.max(0,cents(x.valor)),0);
 const centavos=cents(base)+descontos+valorizacoes;
 if(!Number.isSafeInteger(centavos))return{s:"erro",msg:"Parâmetro comercial inválido."};
 if(centavos<=0)return{s:"presencial"};
 const valor=centavos/100,diferenca=(cents(venda)-centavos)/100;
 // Troca prevista pelas condições de bateria vigentes; não é custo já realizado.
 const trocar=a.orig==="outra"||(a.orig==="myfix"&&h<neutroMin)||(a.orig==="orig"&&h<limites[2]);
 const preparacao=trocar?custo:null;
 const total=trocar?(centavos+cents(custo))/100:null;
 const apos=trocar?(cents(venda)-centavos-cents(custo))/100:null;
 return{s:"ok",valor,bat:bat===0?0:bat,comercial:{
  venda,margem,reserva,base,ajustes,descontos:descontos/100,valorizacoes:valorizacoes/100,
  diferenca,margemPotencial:diferenca/venda*100,trocar,preparacao,total,apos,
  margemApos:trocar?apos/venda*100:null
 }};
}
// @core-end
