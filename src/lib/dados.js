// dados.js: fatos, fontes e datas do Pix Que Não Saiu.
// Recorte declarado: parada do Pix no BRB noticiada em 30/12/2026 e
// virada de ano sem compensação de TED em 01/01/2027 e 01/01/2027.
// O que a fonte não publica fica como não publicado, nunca zero.

export const FRESCOR = { atualizadoEm: '2027-01-01', validoAte: '2027-01-31' };
export const PRAZOS = { contestacaoDias: 80 };
export const REGRAS = {
  parada: { fonte: 'Comunicado ao mercado do BRB repercutido por Correio Braziliense e Poder360 em 30/12/2026: ocorrência de segurança interna ligada ao Pix, envio suspenso e recebimento voltando aos poucos, com contas e saldos íntegros segundo o banco', dataFonte: '2026-12-30' },
  ted: { fonte: 'Calendário da virada repercutido em 30/12/2026: TED não compensa em 31/12/2026 nem em 01/01/2027, então alternativa por TED só entra no próximo dia útil', dataFonte: '2026-12-30' },
  extrato: { fonte: 'Orientação de conferência do caso: extrato desde 29/12/2026 separa débito confirmado, crédito confirmado e relato sem prova, antes de qualquer novo pagamento', dataFonte: '2026-12-30' },
  contestacao: { fonte: 'Caminho de contestação do Pix no aplicativo do próprio banco, pelo extrato da transação, com janela de até 80 dias citada no MVP validado em 01/01/2027: quanto antes, maior a chance de bloqueio cautelar', dataFonte: '2026-12-31' },
  relato: { fonte: 'Distinção do MVP validado em 01/01/2027: o que o banco confirmou em comunicado vale como fato; relato de rede social vale como relato, nunca como prova de débito ou de crédito', dataFonte: '2026-12-31' },
};
export const OPCOES = {
  canal: ['quem-pagou','quem-recebeu','conta-vencendo'],
  motivo: ['debito-sem-credito','sem-debito','debito-duplicado'],
  tipoProduto: ['comprovante-com-id','comprovante-sem-id','sem-comprovante'],
  nota: ['banco-confirmou','banco-sem-resposta','relato-rede-social'],
  embalagem: ['vence-hoje','vence-depois','sem-vencimento'],
  promessa: ['outro-banco','ted-ou-boleto','nenhuma'],
  situacao: ['ainda-nao','ja-repaguei','liberei-mercadoria'],
};
export const ROTULOS_OPCAO = {
  canal: { 'quem-pagou':'Eu paguei e o valor não chegou', 'quem-recebeu':'Eu deveria receber e não caiu', 'conta-vencendo':'Tenho conta vencendo na virada' },
  motivo: { 'debito-sem-credito':'Saiu da minha conta e não chegou', 'sem-debito':'Não saiu nada da minha conta', 'debito-duplicado':'Saiu duas vezes ou em dobro' },
  tipoProduto: { 'comprovante-com-id':'Comprovante com identificador da transação', 'comprovante-sem-id':'Comprovante sem identificador visível', 'sem-comprovante':'Sem comprovante, só a tela de erro' },
  nota: { 'banco-confirmou':'O banco confirmou a suspensão do envio', 'banco-sem-resposta':'O banco ainda não respondeu o meu caso', 'relato-rede-social':'Só vi relato em rede social' },
  embalagem: { 'vence-hoje':'Vence hoje ou já venceu', 'vence-depois':'Vence nos próximos dias', 'sem-vencimento':'Sem vencimento apertando' },
  promessa: { 'outro-banco':'Tenho conta em outro banco', 'ted-ou-boleto':'Posso usar TED ou boleto', nenhuma:'Nenhuma alternativa agora' },
  situacao: { 'ainda-nao':'Ainda não paguei de novo', 'ja-repaguei':'Já paguei de novo', 'liberei-mercadoria':'Já liberei a mercadoria ou o serviço' },
};
