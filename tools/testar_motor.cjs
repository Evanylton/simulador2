const fs=require('fs'),vm=require('vm'),path=require('path'),assert=require('assert/strict');
const base=process.argv[2],next=path.resolve(__dirname,'..');
if(!base)throw Error('Informe a pasta do simulador original extraído');
function load(dir){const c=vm.createContext({ROOT:'./'});for(const f of ['data/loja.js','data/avaliacao-comercial.js','data/avaliacao-modelos.js','assets/js/avaliacao-motor.js'])vm.runInContext(fs.readFileSync(path.join(dir,f),'utf8'),c);return c;}
const o=load(base),n=load(next);
const evaluate=(ctx,a)=>{ctx.input=a;return vm.runInContext('avaliar(input)',ctx)};
const normalize=x=>JSON.parse(JSON.stringify(x));
for(const key of ['BASE','BAT','CONFIG.bateria','CONFIG.acessorios','CONFIG.cor','CONFIG.conservacaoPorGeracao'])assert.deepEqual(normalize(vm.runInContext(key,n)),normalize(vm.runInContext(key,o)),key);
let count=0,ok=0,pending=0,special=0,min=Infinity,example;
const {modelos,capacidades,cores}=vm.runInContext('({modelos:LISTA,capacidades:CAPACIDADES,cores:CORES})',n);
function eq(a){let old=evaluate(o,a),r=evaluate(n,a);assert.equal(r.s,old.s);count++;if(r.s!=='ok'){special++;return r}ok++;assert.equal(r.valor,old.valor);assert.equal(r.bat,old.bat);let d=r.comercial,c=x=>Math.round(x*100);assert.equal(c(d.venda)-c(d.margem)-c(d.reserva),c(d.base));assert.equal(c(d.base)+d.ajustes.reduce((s,x)=>s+c(x.valor),0),c(r.valor));assert.equal(c(d.descontos),d.ajustes.reduce((s,x)=>s+Math.min(0,c(x.valor)),0));assert.equal(c(d.valorizacoes),d.ajustes.reduce((s,x)=>s+Math.max(0,c(x.valor)),0));assert.equal(c(d.diferenca),c(d.venda)-c(r.valor));assert.equal(d.margemPotencial,d.diferenca/d.venda*100);min=Math.min(min,d.margemPotencial);if(d.trocar){assert.equal(c(d.total),c(r.valor)+c(d.preparacao));assert.equal(c(d.apos),c(d.venda)-c(d.total));assert.equal(d.margemApos,d.apos/d.venda*100)}else assert.equal(d.preparacao,null);return r}
for(const modelo of modelos)for(const arm of capacidades[modelo]){
 const a={modelo,arm,cor:cores[modelo][0],orig:'orig',saude:'100',tela:'ok',traseira:'ok',laterais:'ok',caixa:'sim',cabo:'sim',defeitos:[],pecas:[]};
 if(eq(a).s==='erro'){pending++;continue}
 eq({...a,defeitos:['Face ID']});eq({...a,pecas:['Tela']});eq({...a,tela:'reparo'});eq({...a,saude:'101'});
 for(const cor of cores[modelo])for(const orig of ['orig','myfix','outra'])for(const saude of ['0','83','84','87','88','94','95','100'])for(let mask=0;mask<8;mask++)for(const caixa of ['sim','nao'])for(const cabo of ['sim','nao'])eq({...a,cor,orig,saude,tela:mask&1?'fortes':'ok',traseira:mask&2?'fortes':'ok',laterais:mask&4?'fortes':'ok',caixa,cabo});
}
const a={modelo:'13',arm:128,cor:'Estelar',orig:'orig',saude:'83',tela:'ok',traseira:'ok',laterais:'ok',caixa:'sim',cabo:'sim',defeitos:[],pecas:[]};
example=eq(a);assert.equal(example.valor,1600);
n.input={...a,saude:'100'};const synthetic=vm.runInContext('(()=>{const C=structuredCloneShim(CONFIG);C.precos["13"]["128"].margem=0;C.reserva=0;return avaliar(input,C)})()',Object.assign(n,{structuredCloneShim:x=>JSON.parse(JSON.stringify(x))}));
assert(synthetic.comercial.margemPotencial<0);assert.equal(synthetic.valor,synthetic.comercial.venda+150);
console.log(JSON.stringify({count,ok,pending,special,minMargin:min,example,synthetic},null,2));
