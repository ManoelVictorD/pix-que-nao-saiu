# Pix Que Não Saiu: operação na parada do Pix

Na parada do envio, a dúvida é uma só: repagar ou não. A conferência guiada responde no aparelho da pessoa com o extrato desde 29/12/2026, a separação entre fato confirmado e relato, a alternativa por data e o texto pronto para quem recebe. TED não compensa em 31/12/2026 nem em 01/01/2027; contestação do excedente vai em até 80 dias pelo aplicativo do banco.

## Veredito errado é o incidente principal

Veredito que mande repagar com débito confirmado cria o prejuízo que a ferramenta existe para evitar. Reproduza em `npm test`: a suíte trava a regra de nunca repagar sem prova, a janela de contestação de 80 dias e a separação entre fato e relato, com as regras em `src/lib/regras.js` e os fatos em `src/lib/dados.js`. Caso novo de borda entra primeiro como teste falhando, depois como correção.

Texto pronto que prometa crédito ou devolução também é defeito: a ferramenta não confirma pagamento de ninguém. Confira o relatório gerado em `src/lib/relatorio.js` lendo como a pessoa leria, em voz alta se preciso.

## Site no aparelho de quem está com a conta vencendo

É PWA offline com service worker em `public/sw.js`, pensada para
funcionar no balcão, com rede ruim. Correção publicada que não chega
ao aparelho costuma ser cache antigo: confira a versão do service
worker, teste em janela anônima e rode `npm run console-check`.
`npm run build` monta o pacote, `npm run preview` serve na porta 4173
e a conferência inclui desligar a rede depois da primeira visita e
completar uma verificação inteira.

## Saúde, frescor e calendário

Disponibilidade medida pelo `uptime.yml` horário, orçamento de erro
de 1% ao mês, alerta por taxa de queima em `docs/SLO.md`. O frescor
do comunicado do banco e do calendário da virada é cobrado por `npm run check:frescor`:
alerta novo sem incorporação reprova o CI. Em dezembro e janeiro o
tráfego e a urgência sobem juntos; defeito de veredito nessa janela
não espera a próxima rotação.

## Publicar e desfazer

Merge na main dispara o `pages.yml`. Pós-subida, percorra três casos
completos na tela publicada: internet dentro dos 7 dias, defeito em
durável dentro dos 90 e tamanho em canal oficial, conferindo prazo,
documentos e texto de cada um. Rollback de página é republicar o
commit anterior pelo Pages, sem tocar o que está guardado no
aparelho do usuário. Regra corrigida entra para frente, com teste e
registro no CHANGELOG, porque quem já imprimiu o texto errado
precisa achar a versão certa.

## Escalação

Mantenedor: Manoel Victor Duarte. Divergência contra orientação de
Banco entra como issue citando a instituição e a data do comunicado. Relato de
usuário nunca deve trazer nome, CPF ou nota fiscal identificável.
Segurança pelo canal privado do `SECURITY.md`.
