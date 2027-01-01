# Modelo de ameacas: Pix Que Não Saiu

## Ativos
Codigo publico, integridade da demo, confianca de quem usa a ferramenta e dados que a pessoa digita no proprio aparelho (nunca enviados).

## Ameacas e prevencoes
- Injecao e XSS: sem innerHTML com dado externo, saida sempre via textContent, CSP `default-src 'self'` sem unsafe-inline, testes adversarios no CI.
- Vazamento de dado pessoal: processamento local, sem rede para terceiros, sem analytics, privacidade documentada em PRIVACY.md.
- Dependencia comprometida: lockfile, Dependabot, Socket, secret scanning com push protection, Actions fixadas por SHA.
- Conteudo falso ou vencido: fonte e data em cada fato, frescor ate 31/01/2027 com gate que falha ao vencer, recorte declarado e valor nao publicado como null, nunca zero inventado.
- Abuso do servico quando houver servidor: limite de tamanho, rate limit, validacao estrita e erro visivel sem eco de entrada.
- Copia/clone malicioso do repo: tripwire A49 abaixo, plantado identico no README, nunca acessado pela equipe.

Tripwire de deteccao (A49): https://canarytokens.com/articles/0iqw50j3ocz10j8dpjsfcpgz2/submit.aspx

## Catalogo de ameacas A57 a A64 e matriz de testes A65

Cobertura declarada por catalogo e por superficie, sem declarar cobertura
absoluta. Superficie real: pagina estatica local que confere sinais do
falso Pix parado, sem cadastro, sem conta e sem envio de dado. Probabilidade
baixa nao exclui ameaca da matriz.

| Item | Leitura neste produto | Prevencao, deteccao e evidencia |
|---|---|---|
| A57 cobertura por catalogo | OWASP Top 10 e ASVS L1 para pagina estatica; STRIDE sobre formulario, importacao e link citado | Ameacas acima, testes estaticos e adversarios em `tests/`, SAST e secret scan no CI |
| A58 ASVS por risco | L1 aplicavel, sem login, pagamento ou dado em servidor; subir de nivel se um dia houver conta | CSP restritiva, sem innerHTML, validacao de entrada e de arquivo importado |
| A59 LLM, agente e MCP | N/A por superficie inexistente: nenhum modelo ou agente decide o veredito | Regras deterministicas com fonte BRB e MEMP datadas, sem chave de API no cliente |
| A60 KEV cruzado com inventario | Dependencias npm sao o componente conhecido vulneravel | Lockfile, Dependabot, auditoria de dependencias e SBOM no CI |
| A61 SLSA e proveniencia | Release e o site estatico publicado pelo workflow de Pages | Actions com SHA pinado e `actions.lock`, Scorecard e atestacao no CI |
| A62 superficies cloud, IoT, mobile e desktop | So web e PWA instalavel; sem nuvem propria, firmware ou app nativo | Service worker so do casco, manifesto e icones conferidos no gate visual |
| A63 humano e engenharia social | E o centro do produto: promessa de Pix parado com taxa, urgencia e link fora de gov.br | Veredito sinal a sinal, texto pronto para alertar a equipe, nunca pede senha ou dado bancario |
| A64 deteccao e resposta exercitada | Incidente aqui e fonte vencida, programa que abriu de verdade ou pagina fora do ar | Frescor ate 31/01/2027 com gate diario, uptime e runbook em `docs/RUNBOOK.md` |

Matriz de testes por camada (A65) em `docs/MATRIZ-TESTES.md`: unidade,
componente e UI, estatica e seguranca, frescor, fuzz, coverage com
threshold, mutacao, console silencioso, acessibilidade, regressao visual
em 3 viewports, performance, teclado, dependencias e offline PWA, cada
camada com evidencia executavel e N/A nomeado por superficie inexistente.

## Fora de escopo
Nao confirma se um programa futuro abriu depois da data de conferencia; para isso, so canais oficiais gov.br e BRB. Nao recupera dinheiro ja enviado: nesse caso, conteste no aplicativo do proprio banco o quanto antes.
