# Auditoria de nascimento - AUD-01 a AUD-09 (baseline A98-A106)

Gate de nascimento do lote 22/12/2026 (aprovado em 20/12/2026 16:40, row 3883). Vereditos sobre a árvore do commit de nascimento; o SHA exato é registrado no fechamento do lote (push novo invalida o veredito afetado, A78). Auditor que reprova corrige e re-verifica na mesma passada.

## AUD-01 Design/personalidade - PASSA

Identidade atribuída: folha de extrato roxa com trilho lateral, datas-parada retangulares de data sem rotação, formulário em linhas de lançamento e veredito como lançamento destacado. O modelo do mesmo tipo era cartaz verde com lancamento pendurada e datas-parada circulares; aqui a estrutura é extrato, sem cordão, sem rotação e sem data-parada circular. Diferenciação estrutural, não troca de cor. Detector de semelhança A140-A145 medido na verificação local do lote, score no log; varredura de sinais de padrão de IA sem reprovação. Descritor versionado em `docs/DESCRITOR-INTERFACE.md`. Paleta Armadaine ausente por trava em teste; nenhum logo de banco imitado. Resíduo do modelo conferido por grep: só a lista de termos proibidos do teste estático cita o modelo.

## AUD-02 Layout visual - PASSA

Screenshots desktop 1440x900, tablet 768x1024 e mobile 390x844 (resultado do exemplo; baselines em `tests/visual/`, geradas no ambiente do CI e olhadas uma a um antes de adotar): zero sobreposição, zero corte de texto/botão, zero overflow horizontal (reprovado por script), lancamento-veredito legível nos três, selos de regra sem encostar no título, lancamento sem invadir o texto. Matriz A149 de 8 larguras (320 a 1920px) e 2 paisagens coberta pelo gate executável nos 3 viewports e pela folha de contato do nascimento, com rolagem até o fim, overflow zero e alvo de toque de 44px ou mais por construção e teste. Português conferido no render, sem travessão em nenhum material.

## AUD-03 UX/navegação/responsivo - PASSA

Tarefa principal executada: responder a trilha (canal, motivo, tipo, data, nota, embalagem, promessa, situação, produto/loja) até o lancamento-veredito do veredito com prazo, regra por regra, lista de conferência, texto pronto, roteiro e salvar/abrir salvo (console-check percorre exemplo, salvar, abrir). Exemplo em um toque. Erro de preenchimento volta com lista legível, sem beco sem saída. Mobile não é desktop encolhido: lancamento e texto empilham, campos duplos viram uma coluna, datas-parada refluem, alvos de 44px ou mais.

## AUD-04 Acessibilidade/performance visual - PASSA

Axe-core no Chromium real, 3 viewports x tela inicial e resultado, zero violação critical/serious e nenhuma regra desligada (contraste incluído). Rótulos/`fieldset`+`legend` em todos os campos, `aria-live` no resultado, foco visível, toque de 44px ou mais, `prefers-reduced-motion` respeitado (sem animação). Performance dentro dos tetos do gate: JS+CSS gzip até 15 KB, HTML gzip até 6 KB, CLS até 0,1, carregamento até 3 s, `scripts/performance-budget.mjs` a cada push.

## AUD-05 Front-end - PASSA

Estado derivado do núcleo puro `avaliar()`; salvos relidos do storage a cada renderização. Zero `innerHTML` (trava + teste), zero `fetch` (nenhum dado sai do aparelho, travado em teste), zero mensagem de console no fluxo completo (A39), arquivos de UI abaixo de 520 linhas. Erro de storage/clipboard/importação degrada com mensagem, sem tela branca. 112 testes verdes, coverage linhas 100 / branches 100 / funções 100 / statements 100 com thresholds ratchet.

## AUD-06 Back-end - N/A por superfície inexistente

Sem servidor, API, banco, login ou pagamento: PWA estático 100% local. A validação que existiria no servidor vive no núcleo puro com testes adversariais e fuzz de 4000 iterações.

## AUD-07 Full-stack - N/A por superfície inexistente

Sem integração cliente-servidor. O contrato interno (JSON de exportação) é validado na importação com round-trip testado e descarte de campo estranho, inclusive senha.

## AUD-08 Arsenal/referências - PASSA

Cadeia referência, decisão e evidência em `docs/ARSENAL-2026-12-22.md`: folha de extrato para a identidade; referências criativas nomeadas de 20/12 com adotado/adaptado/rejeitado por decisão em `docs/DESIGN.md`; tokens para `:root`; axe/Playwright/Stryker para os gates; comunicado do BRB e calendário da virada para regras com fonte e data. Sem bolha temática: o produto é decisão de pagamento para pessoa comum, fora do eixo IA Aplicada/LGPD/Cybersecurity como vitrine.

## AUD-09 Cético independente - PASSA

Refutação tentada sobre a evidência bruta: caso completo não marca vencido; canal oficial sem promessa marca acordo, nunca direito inventado; promessa marca cobre a promessa; não sei no tipo entre 31 e 90 dias marca confira, nunca dentro por chute; data impossível ou futura vira erro legível; dia 26 confere como último dia, dia 27 venceu; recusa de direito claro gera escalada; crédito oferecido não apaga o direito; XSS em produto e rótulo salvo vira texto; importação gigante recusada antes de ler; parâmetro de URL forjado ignorado; canário A49 plantado em 22/12/2026 e conferido por leitura de arquivo (URL nunca acessada). Nenhuma ressalva restante no nascimento.
