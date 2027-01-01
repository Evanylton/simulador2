"""Importa a planilha consolidada (abas de entrada, sem depender de fórmulas em cache)."""
import argparse, json, math
from decimal import Decimal
from pathlib import Path
import openpyxl

def dinheiro(v, nonneg=False):
    if isinstance(v,bool) or not isinstance(v,(int,float)) or not math.isfinite(v):
        raise ValueError(f'Valor monetário inválido: {v!r}')
    d=Decimal(str(v))
    if d != d.quantize(Decimal('0.01')) or (nonneg and d<0):
        raise ValueError(f'Valor monetário inválido: {v!r}')
    return int(d) if d==int(d) else float(d)
def importar(path):
    w=openpyxl.load_workbook(path,data_only=True)
    def rows(s): return [r[1:] for r in list(w[s].values)[7:] if r[1] is not None]
    def modelo(s):
        if not isinstance(s,str) or not s.startswith('iPhone '): raise ValueError(f'Modelo inválido: {s}')
        return s[7:]
    def put(d,k,v):
        if k in d: raise ValueError(f'Chave duplicada: {k}')
        d[k]=v
    regras={r[0]:r[1] for r in rows('Regras')}
    reserva=dinheiro(regras['Reserva de garantia e acessórios'],True)
    minimo=regras['Saúde mínima sem troca na MyFix (%)']
    if type(minimo)!=int or not 0<=minimo<=100: raise ValueError('Limite MyFix inválido')
    conf=dict(versao=2,bateria=dict(neutroMin=minimo,originalLimites=[95,88,84],originalPorModelo={}),conservacaoPorGeracao={},cor={},acessorios={},reserva=reserva,precos={})
    bat={}
    for m,c,*_ in rows('Modelos'):
        if c is not None: put(bat,modelo(m),dinheiro(c,True))
    for m,*r in rows('Bateria_Original'):
        put(conf['bateria']['originalPorModelo'],modelo(m),dict(zip(['de95a100','de88a94','de84a87','ate83'],map(dinheiro,r[:4]))))
    for g,p,a,*_ in rows('Conservacao'):
        put(conf['conservacaoPorGeracao'],str(g),dict(primeira=dinheiro(p,True),adicional=dinheiro(a,True)))
    for g,s,n,o,cs,cn,*_ in rows('Acessorios'):
        if o not in ('Sim','Não') or (o=='Sim' and n!=0): raise ValueError(f'Caixa inválida: {g}')
        put(conf['acessorios'],str(g),dict(caixa=dict(obrigatoria=o=='Sim',sim=dinheiro(s),nao=dinheiro(n)),cabo=dict(sim=dinheiro(cs),nao=dinheiro(cn))))
    for m,c,d,*_ in rows('Cores'):
        put(conf['cor'].setdefault(modelo(m),{}),c,dinheiro(d,True))
    pend=[]
    for m,g,v,mg,*_ in rows('Precos'):
        m=modelo(m)
        if type(g)!=int or g<=0: raise ValueError(f'Capacidade inválida: {m} {g}')
        if v is None or mg is None:
            pend.append(f'{m} {g}');continue
        v,mg=dinheiro(v,True),dinheiro(mg,True)
        if round((v-mg-reserva)*100)<=0: raise ValueError(f'Base não positiva: {m} {g}')
        put(conf['precos'].setdefault(m,{}),str(g),dict(venda=v,margem=mg))
    return conf,bat,pend
def main():
    p=argparse.ArgumentParser();p.add_argument('planilha');p.add_argument('--saida',type=Path,default=Path(__file__).resolve().parents[1]/'data/avaliacao-comercial.js');a=p.parse_args()
    conf,bat,pend=importar(a.planilha)
    js=lambda v:json.dumps(v,ensure_ascii=False,indent=2)
    out='/* Gerado pela planilha consolidada. Dados de uso interno. */\nconst CONFIG='+js(conf)+';\nCONFIG.whatsapp=WHATSAPP;\nconst BAT='+js(bat)+';\n'
    out+='// BASE derivado dos mesmos preços, margens e reserva, em centavos.\nconst BASE=Object.fromEntries(Object.entries(CONFIG.precos).map(([m,gs])=>[m,Object.fromEntries(Object.entries(gs).map(([g,p])=>[g,(Math.round(p.venda*100)-Math.round(p.margem*100)-Math.round(CONFIG.reserva*100))/100]))]));\n'
    a.saida.write_text(out,encoding='utf-8');print(f'{sum(map(len,conf["precos"].values()))} combinações cadastradas; {len(pend)} pendentes: '+', '.join(pend))
if __name__=='__main__': main()
