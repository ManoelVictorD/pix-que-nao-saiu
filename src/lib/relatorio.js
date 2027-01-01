// relatorio.js - resumo em texto puro da conferência, para copiar,
// imprimir ou guardar. Texto puro de propósito: cola em qualquer
// lugar sem carregar formatação nem script.

import { FRESCOR, ROTULOS_OPCAO } from './dados.js';
import { formatarData } from './regras.js';

const NIVEL = { grave: 'ESCALE', impeditivo: 'NÃO COBRE', atencao: 'CONFERIR', ok: 'A SEU FAVOR' };

export function montarRelatorio(entrada, resultado) {
  if (!resultado?.ok) return '';
  const linhas = [
    'PIX QUE NÃO SAIU: resumo da conferência',
    `Veredito: ${resultado.rotulo}`,
    `Quem recebe: ${entrada.produto || 'não informado'}`,
    `Valor: ${entrada.loja || 'não informado'}`,
    `Seu lado do caso: ${ROTULOS_OPCAO.canal[entrada.canal]}`,
    `O que o extrato mostra: ${ROTULOS_OPCAO.motivo[entrada.motivo]}`,
    `Comprovante: ${ROTULOS_OPCAO.tipoProduto[entrada.tipoProduto]}`,
    `Data da tentativa: ${formatarData(entrada.dataBase)} (${resultado.prazo.decorridos} dia(s) decorridos)`,
    `Regra que vale: ${resultado.prazo.rotulo}${resultado.prazo.limiteMin ? `, limite em ${formatarData(resultado.prazo.limiteMin)}` : ''}`,
    `O que o banco confirmou: ${ROTULOS_OPCAO.nota[entrada.nota]}`,
    `Vencimento: ${ROTULOS_OPCAO.embalagem[entrada.embalagem]}`,
    `Alternativa: ${ROTULOS_OPCAO.promessa[entrada.promessa]}`,
    `Você já repagou ou liberou: ${ROTULOS_OPCAO.situacao[entrada.situacao]}`,
    '',
    'Regra por regra:',
  ];
  for (const s of resultado.sinais) {
    linhas.push(`- [${NIVEL[s.nivel]}] ${s.titulo}: ${s.detalhe} [${s.fonte}; conferido em ${formatarData(s.dataFonte)}]`);
  }
  linhas.push('', 'Lista de conferência agora:');
  for (const item of resultado.listaConferencia) linhas.push(`- ${item}`);
  linhas.push('', 'Texto pronto para quem recebe:', resultado.textoPronto);
  linhas.push('', 'Roteiro:');
  resultado.roteiro.forEach((passo, i) => linhas.push(`${i + 1}. ${passo}`));
  if (resultado.blocoEscalada) {
    linhas.push('', 'Já repagou: como contestar o excedente:');
    for (const p of resultado.blocoEscalada) linhas.push(`- ${p.titulo}: ${p.detalhe}`);
  }
  linhas.push(
    '',
    'Alertas:',
    ...resultado.alertas.map((a) => `- ${a}`),
    '',
    `Ferramenta educativa, sem vínculo com BRB, Banco Central ou qualquer banco. Nunca pede senha ou CPF. Fatos conferidos em ${formatarData(FRESCOR.atualizadoEm)}, com comunicado do BRB de 30/12/2026.`,
  );
  return linhas.join('\n');
}
