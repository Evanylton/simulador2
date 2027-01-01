# Simulador interno MyFix

Projeto independente, sem autenticação implementada. **Não publique em GitHub
Pages público, mesmo em repositório privado.** Noindex é apenas uma indicação
a buscadores; não impede acesso. Todos os dados de um site estático são
legíveis por quem consegue abrir seus arquivos.

## Testar localmente (um computador)
Com Python 3 instalado, abra o terminal nesta pasta:
    python -m http.server 8000 --bind 127.0.0.1
Abra http://127.0.0.1:8000/ no navegador. No Windows, se necessário, use py
em vez de python. Para parar, pressione Ctrl+C. Não exponha a porta à rede.
O uso de file:// pode bloquear acesso a imagens no canvas; use o servidor local.

## Manutenção
- data/avaliacao-comercial.js: parâmetros vigentes, confidenciais.
- data/avaliacao-modelos.js: modelos, capacidades, cores e imagens.
- assets/js/avaliacao-motor.js: motor de cálculo preservado.
- assets/js/avaliacao-ui.js: interface e exportação PNG.
- assets/img/avaliacao/: imagens locais.

Compartilhar avaliação usa compartilhamento nativo de arquivo PNG quando
disponível; no computador ou navegador sem esse suporte, baixa a imagem
para ser anexada manualmente à conversa do cliente. Salvar imagem gera
download separado. A avaliação presencial e a recusa por caixa obrigatória
podem ser compartilhadas sem atribuir valor monetário.

## Acesso remoto
O projeto pode ficar em um repositório PRIVADO separado (sem ativar Pages).
Para disponibilizar o site remotamente, use hospedagem com autenticação
real aplicada à totalidade dos arquivos, inclusive JavaScript, imagens e
dados. Verifique que URLs alternativas e o servidor de origem não permitem
contornar o login. Defina usuários autorizados e HTTPS antes da publicação.
Não coloque senhas no JavaScript. A configuração depende de autorização
e escolha de hospedagem. Mesmo com autenticação, um membro autorizado pode
inspecionar o JavaScript; ocultar parâmetros também da equipe exige backend.

## Simulador Loja 2.0 — experimental
Na conclusão de uma avaliação financeira, selecione **Análise comercial e revenda**.
A janela usa o resultado já calculado e fecha sem reiniciar as respostas. Não
é oferecida nos encaminhamentos especializados, nas recusas ou nos erros.
A imagem destinada ao cliente conserva o formato anterior.

### Atualizar dados comerciais
1. Edite a planilha consolidada de regras completas, mantendo os nomes das abas e colunas.
2. Instale Python 3 e a dependência: `py -m pip install openpyxl` (Windows;
   em macOS/Linux, use `python3 -m pip install openpyxl`).
3. Na raiz deste projeto, execute:
   `py tools/importar_planilha.py "C:\\caminho\\MyFix_Base_Avaliacao_Regras_Completas.xlsx"`.
   Em macOS/Linux, substitua `py` por `python3`.
4. O script atualiza somente `data/avaliacao-comercial.js`, lendo os campos de
   entrada, não as fórmulas armazenadas em cache. Combinações com preço ou margem
   ausente ficam desabilitadas. Regras comerciais inválidas impedem a importação.
   O cadastro de modelos e capacidades deve continuar consistente com a planilha;
   não adicione modelos apenas na planilha sem atualizar o cadastro e as imagens.
5. Confira os resultados localmente antes de disponibilizar qualquer atualização.
   Para comparar o motor com a versão anterior, use Node.js e execute
   `node tools/testar_motor.cjs CAMINHO_DA_VERSAO_ORIGINAL`. Esse teste exige
   os dados originais de 29/12/2026 e foi concebido para a entrega inicial;
   após alterar preços/regras, diferenças esperadas devem ser avaliadas à parte.

Os valores de margem, reserva e revenda estão expressos no cadastro comercial;
o valor-base é derivado em centavos. A planilha é a única fonte de entrada.
A faixa original de 0–83% e o limite MyFix determinam a estimativa de troca;
a bateria de outra assistência sempre é tratada como troca prevista. A
preparação estimada não incorpora despesas de garantia, impostos ou reparos
sem custos cadastrados. Nenhuma política de precificação foi acrescentada.

### Novo repositório (sem publicação automática)
Crie outro repositório, preferencialmente privado e sem Pages público, e copie
os arquivos do ZIP completo (com `index.html` na raiz). Não faça commit no
repositório do simulador em produção ou no catálogo. Para acesso remoto,
provisione autenticação real que cubra também os arquivos estáticos, ou
migre os cálculos e dados comerciais para um backend protegido antes de
expor o site. O GitHub Pages público não oferece essa confidencialidade.

## Relatório de entrega — 01/01/2027

**Fontes:** MyFix_Simulador_Completo(7).zip e MyFix_Base_Avaliacao_Regras_Completas(2).xlsx,
ambos de 29/12/2026 e os mais recentes encontrados na Biblioteca para este projeto.
A aba Exportar da planilha era exatamente igual ao JS comercial original.
Foram cadastrados 69 pares modelo/capacidade; 8 continuaram pendentes por ausência
de preço ou margem (18 Pro Max 512/1024/2048; 18 Pro 256/512/1024/2048; 12 64 GB).
Não foi aplicada fidelidade de R$ 150, pois não existe nessa versão-base nem na
planilha de regras utilizada. Se houver uma versão posterior, deve ser comparada
antes de migrar suas regras. Nenhuma regra foi inventada.

**Validação:** 240.738 cenários comparados com o motor anterior, 238.918 financeiros
e 1.820 não financeiros/erros, sem divergências de status, valor final ou ajuste
de bateria. Foram percorridas todas as capacidades e cores cadastradas, três
procedências, os limites das faixas de saúde (0, 83, 84, 87, 88, 94, 95, 100),
oito combinações de conservação e quatro combinações de acessórios. Conferidos
totais, margens, reserva, custos de preparação e os parâmetros da planilha.
Menor margem bruta potencial na base vigente: 5,49%. Simulação isolada com
margem cadastrada e reserva iguais a zero produziu -6,82%, preservando o valor
de recebimento, sem alterar os dados entregues.

**Interface:** fluxo completo em Chromium automatizado nas larguras 1440, 768,
390 e 320 px; janela modal aberta e fechada por Escape e pelo botão, respostas
e blob mantidos, sem overflow horizontal e sem botão nos resultados presencial
e inelegível. O PNG financeiro de um caso foi comparado byte a byte com o
original, com o mesmo horário e dados: idêntico. A função de compartilhamento
continua intacta, e o botão habilitou após produzir a imagem. O envio real pelo
WhatsApp e Safari/iOS em dispositivo físico não foram testados.

**Exemplo conferido:** iPhone 13, 128 GB, Estelar, original Apple 83%, bom estado,
caixa e cabo originais: revenda R$ 2.200; margem cadastrada R$ 400; reserva
R$ 100; base R$ 1.700; bateria -R$ 200; caixa +R$ 50; cabo +R$ 50;
recebimento R$ 1.600; diferença bruta R$ 600 (27,27%); custo estimado de
troca R$ 200; total preparado R$ 1.800; resultado R$ 400 (18,18%).
As margens são potenciais, não lucro líquido.

**Arquivos modificados:** index.html, README.md, data/avaliacao-comercial.js,
assets/js/avaliacao-motor.js, assets/js/avaliacao-ui.js.
**Novos:** assets/css/comercial.css, assets/js/comercial.js,
tools/importar_planilha.py, tools/testar_motor.cjs.
**Exclusões:** nenhuma. Todas as imagens e demais arquivos foram preservados.
A imagem por cor continua seguindo o cadastro da versão-base, com fallback
quando alguma imagem específica não estiver cadastrada.
