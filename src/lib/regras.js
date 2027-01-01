// regras.js: o motor de decisão do Pix Que Não Saiu.
//
// Funções puras, sem DOM e sem rede: a entrada é o que a pessoa sabe
// do próprio caso (lado do caso, extrato desde 29/12/2026,
// comprovante, data da tentativa, fato contra relato, vencimento,
// alternativa e se já repagou) e a saída é a decisão regra por
// regra, a janela de contestação, a lista de conferência, o roteiro
// e o texto pronto para quem recebe, cada item com a fonte. Nada
// aqui decide pelo banco: quem confirma débito e crédito é o
// extrato da pessoa e o banco dela.

import { REGRAS, OPCOES, PRAZOS } from './dados.js';

export const ROTULOS_VEREDITO = {
  'dentro-do-prazo': 'NÃO PAGUE DE NOVO: SEM PROVA DO CRÉDITO, REPETIR É O RISCO',
  'promessa-da-loja': 'JÁ REPAGOU: CONTESTE E PEÇA A DEVOLUÇÃO DO EXCEDENTE',
  'acordo-com-a-loja': 'LIBEROU SEM CRÉDITO CONFIRMADO: REGISTRE E COBRE A PROVA',
  'confira-o-prazo': 'AGUARDE E CONFIRA O EXTRATO DESDE 29/12 ANTES DE REPAGAR',
  'prazo-vencido': 'SEM DÉBITO CONFIRMADO: PAGUE UMA VEZ, PELO CANAL QUE FUNCIONA',
};

// Data ISO válida de verdade (AAAA-MM-DD, dia existente no calendário,
// ano plausível). Data inventada por arquivo importado vira erro
// legível, nunca prazo absurdo.
export function dataValida(iso) {
  if (typeof iso !== 'string') return false;
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return false;
  const ano = Number(m[1]);
  const mes = Number(m[2]);
  const dia = Number(m[3]);
  if (ano < 2000 || ano > 2100 || mes < 1 || mes > 12 || dia < 1 || dia > 31) return false;
  const d = new Date(Date.UTC(ano, mes - 1, dia));
  return d.getUTCFullYear() === ano && d.getUTCMonth() === mes - 1 && d.getUTCDate() === dia;
}

// Dias entre duas datas ISO (AAAA-MM-DD), sem fuso: só o calendário.
export function diasEntre(deISO, ateISO) {
  if (!dataValida(deISO) || !dataValida(ateISO)) return null;
  const de = Date.parse(`${deISO}T00:00:00Z`);
  const ate = Date.parse(`${ateISO}T00:00:00Z`);
  return Math.round((ate - de) / 86400000);
}

// Soma dias corridos a uma data ISO. O dia do recebimento não entra
// na conta: recebimento em 19/12 mais 7 dias corridos limita em 26/12.
export function somarDias(iso, dias) {
  if (!dataValida(iso) || !Number.isInteger(dias)) return null;
  const d = new Date(Date.parse(`${iso}T00:00:00Z`) + dias * 86400000);
  return d.toISOString().slice(0, 10);
}

export function formatarData(iso) {
  if (!dataValida(iso)) return '';
  return iso.split('-').reverse().join('/');
}

// O prazo que vale para o caso, com limite mínimo e máximo quando o
// tipo do produto é incerto. Sem prazo legal (canal oficial, tamanho
// ou cor), dias vem null e quem manda é a promessa ou o acordo.
export function prazoAplicavel(entrada) {
  if (entrada.situacao === 'ja-repaguei') {
    return { tipo:'contestacao', diasMin:PRAZOS.contestacaoDias, diasMax:PRAZOS.contestacaoDias,
      limiteMin:somarDias(entrada.dataBase,PRAZOS.contestacaoDias), limiteMax:somarDias(entrada.dataBase,PRAZOS.contestacaoDias),
      rotulo:'contestação do Pix no aplicativo do banco em até 80 dias da transação: quanto antes, maior a chance de bloqueio cautelar' };
  }
  return { tipo:'conferencia-extrato', diasMin:null, diasMax:null, limiteMin:null, limiteMax:null,
    rotulo:'conferência do extrato desde 29/12/2026 antes de repagar: TED não compensa em 31/12/2026 nem em 01/01/2027' };
}
export function validarEntrada(entrada) {
  const erros=[];
  if (!entrada || typeof entrada!=='object') return ['Preencha a conferência para ver o resultado.'];
  if (!OPCOES.canal.includes(entrada.canal)) erros.push('Conte o seu lado do caso: pagou, deveria receber ou tem conta vencendo.');
  if (!OPCOES.motivo.includes(entrada.motivo)) erros.push('Conte o que o extrato mostra: saiu sem chegar, não saiu ou saiu em dobro.');
  if (!OPCOES.tipoProduto.includes(entrada.tipoProduto)) erros.push('Conte se você tem comprovante e se ele traz o identificador da transação.');
  if (!dataValida(entrada.dataBase)) erros.push('Informe a data da tentativa de pagamento, por exemplo 30/12/2026.');
  if (!OPCOES.nota.includes(entrada.nota)) erros.push('Conte o que o banco confirmou, ou se é só relato de rede social.');
  if (!OPCOES.embalagem.includes(entrada.embalagem)) erros.push('Conte se há vencimento apertando e quando.');
  if (!OPCOES.promessa.includes(entrada.promessa)) erros.push('Conte qual alternativa você tem: outro banco, TED ou boleto, ou nenhuma.');
  if (!OPCOES.situacao.includes(entrada.situacao)) erros.push('Conte se você já pagou de novo ou já liberou a mercadoria.');
  if (typeof entrada.produto!=='string'||entrada.produto.length>60) erros.push('O nome de quem recebe deve ter até 60 caracteres.');
  if (typeof entrada.loja!=='string'||entrada.loja.length>60) erros.push('O valor deve ter até 60 caracteres.');
  return erros;
}
function sinal(id,nivel,titulo,detalhe,regra){return{id,nivel,titulo,detalhe,fonte:regra.fonte,dataFonte:regra.dataFonte};}
export function avaliar(entrada, hojeISO='2027-01-01') {
  const erros=validarEntrada(entrada); if(erros.length) return {ok:false,erros};
  if (dataValida(hojeISO)&&diasEntre(entrada.dataBase,hojeISO)<0) return {ok:false,erros:['A data da tentativa está no futuro. Confira a data e tente de novo.']};
  const prazo=prazoAplicavel(entrada); const decorridos=diasEntre(entrada.dataBase,hojeISO);
  const restantesMin=prazo.limiteMin?diasEntre(hojeISO,prazo.limiteMin):null;
  const restantesMax=prazo.limiteMax?diasEntre(hojeISO,prazo.limiteMax):null;
  const sinais=[]; let pontos=0;
  if (entrada.motivo==='debito-sem-credito'){pontos+=4;sinais.push(sinal('extrato','grave','Débito confirmado sem crédito confirmado: não repague','Se o valor saiu da sua conta e quem recebe não confirma o crédito, pagar de novo cria o segundo débito que ninguém devolve sozinho. A regra é nunca repagar sem prova do destino do primeiro valor.',REGRAS.extrato));}
  else if (entrada.motivo==='debito-duplicado'){pontos+=5;sinais.push(sinal('extrato','grave','Débito em dobro no extrato: conteste o excedente','Dois débitos do mesmo pagamento pedem contestação do excedente no aplicativo do banco, com os dois lançamentos do extrato como prova.',REGRAS.contestacao));}
  else sinais.push(sinal('extrato','ok','Sem débito no extrato: o dinheiro não saiu','Sem lançamento de saída desde 29/12/2026, não há pagamento perdido para recuperar. O pagamento ainda precisa ser feito uma única vez, por canal que funciona.',REGRAS.extrato));
  if (entrada.tipoProduto==='comprovante-com-id') sinais.push(sinal('prova','ok','Comprovante com identificador é a sua prova principal','Guarde o identificador da transação: é ele que o banco usa para rastrear se o valor saiu, onde parou e se chegou.',REGRAS.extrato));
  else if (entrada.tipoProduto==='comprovante-sem-id'){pontos+=2;sinais.push(sinal('prova','atencao','Comprovante sem identificador prova pouco','Tela de sucesso sem identificador não rastreia nada. Peça o identificador ao banco ou confira o lançamento completo no extrato.',REGRAS.extrato));}
  else {pontos+=3;sinais.push(sinal('prova','atencao','Sem comprovante, só o extrato decide','Tela de erro não diz se debitou. Quem decide é o extrato desde 29/12/2026: débito presente ou ausente.',REGRAS.extrato));}
  if (entrada.nota==='banco-confirmou') sinais.push(sinal('banco','ok','O banco confirmou a suspensão do envio','Fato confirmado em comunicado de 30/12/2026: ocorrência de segurança interna ligada ao Pix, envio suspenso, recebimento voltando aos poucos e saldos íntegros segundo o banco.',REGRAS.parada));
  else if (entrada.nota==='banco-sem-resposta'){pontos+=2;sinais.push(sinal('banco','atencao','Banco sem resposta no seu caso: registre o protocolo','Abra atendimento pelos canais oficiais do banco, anote protocolo, data e hora. Sem registro, a contestação depois fica sem âncora.',REGRAS.relato));}
  else {pontos+=2;sinais.push(sinal('banco','atencao','Relato de rede social não é prova do seu caso','Relato vale como relato. O que o banco confirmou em comunicado é fato; o seu débito e o crédito de quem recebe só o extrato e o identificador provam.',REGRAS.relato));}
  if (entrada.embalagem==='vence-hoje'){pontos+=2;sinais.push(sinal('vencimento','atencao','Vencimento hoje não autoriza pagar duas vezes','Conta vencendo pede alternativa datada, não repetição no escuro: outro banco, boleto com data ou acordo registrado com quem recebe, sempre com prova do primeiro débito.',REGRAS.ted));}
  else if (entrada.embalagem==='vence-depois') sinais.push(sinal('vencimento','atencao','Vencimento próximo: use a janela para conferir','Com dias de folga, confira o extrato e o retorno do banco antes de qualquer novo pagamento.',REGRAS.extrato));
  if (entrada.promessa==='outro-banco') sinais.push(sinal('alternativa','ok','Outro banco é a alternativa imediata, com uma condição','Pagar por outro banco só depois de provar que o primeiro valor não debitou ou de registrar por escrito com quem recebe que o excedente volta se os dois créditos caírem.',REGRAS.ted));
  else if (entrada.promessa==='ted-ou-boleto'){pontos+=1;sinais.push(sinal('alternativa','atencao','TED não compensa em 31/12 nem em 01/01','Na virada, TED só entra no próximo dia útil. Boleto pago na virada também compensa depois: avise quem recebe com a data real de compensação.',REGRAS.ted));}
  else {pontos+=1;sinais.push(sinal('alternativa','atencao','Sem alternativa agora: documente e negocie a data','Sem outro canal, o caminho é prova mais acordo: extrato, identificador, protocolo do banco e nova data combinada por escrito com quem recebe.',REGRAS.relato));}
  if (entrada.canal==='quem-recebeu'){pontos+=2;sinais.push(sinal('recebimento','atencao','Quem recebe só libera com crédito confirmado','Comprovante de quem pagou não é crédito na sua conta. Libere mercadoria ou serviço só com o valor no seu extrato, ou registre a liberação como crédito a receber com prazo.',REGRAS.parada));}
  if (entrada.essencial===true){pontos+=2;sinais.push(sinal('essencial','grave','Conta essencial vencendo: priorize o acordo registrado','Energia, água, aluguel e folha não esperam a fila do banco. Mostre o débito e o protocolo a quem recebe e feche por escrito a suspensão de multa até a compensação.',REGRAS.ted));}
  if (entrada.defeitoOculto===true){pontos+=3;sinais.push(sinal('saldo','grave','Saldo menor sem crédito confirmado: trate como débito','Saldo que caiu sem lançamento claro e sem crédito do outro lado entra na mesma regra: não repague, peça o extrato detalhado e o identificador ao banco.',REGRAS.extrato));}
  if (entrada.situacao==='ja-repaguei') sinais.push(sinal('situacao','grave','Já repagou: conteste o excedente agora','Se os dois valores chegarem, um deles é excedente. Conteste no aplicativo do banco pelo extrato, dentro da janela de até 80 dias, e peça a devolução por escrito a quem recebeu em dobro.',REGRAS.contestacao));
  else if (entrada.situacao==='liberei-mercadoria') sinais.push(sinal('situacao','grave','Mercadoria liberada sem crédito: vire credor documentado','Registre valor, data, identificador e conversa com quem pagou. Sem crédito no extrato, o que existe é uma dívida a receber, não um Pix a caminho.',REGRAS.extrato));
  else sinais.push(sinal('situacao','ok','Ainda não repagou: você está a tempo de não dobrar o prejuízo','Mantenha a regra: nenhum segundo pagamento sem prova do destino do primeiro valor.',REGRAS.extrato));
  const graves=sinais.filter(s=>s.nivel==='grave').length, atencoes=sinais.filter(s=>s.nivel==='atencao').length;
  const impeditivos=0, cumpridos=sinais.filter(s=>s.nivel==='ok').length;
  let veredito;
  if (entrada.situacao==='ja-repaguei') veredito='promessa-da-loja';
  else if (entrada.situacao==='liberei-mercadoria') veredito='acordo-com-a-loja';
  else if (entrada.motivo==='sem-debito'&&entrada.defeitoOculto!==true) veredito='prazo-vencido';
  else if (pontos>=6) veredito='dentro-do-prazo';
  else veredito='confira-o-prazo';
  const listaConferencia=['Abrir o extrato desde 29/12/2026 e marcar cada débito do pagamento','Guardar comprovante com identificador da transação e prints com data e hora','Não repagar sem prova do destino do primeiro valor','Registrar protocolo no banco pelos canais oficiais, sem passar senha a ninguém','Combinar por escrito com quem recebe: nova data, alternativa e devolução do excedente se cair em dobro','Se repagou ou debitou em dobro, contestar no aplicativo do banco dentro de até 80 dias'];
  const roteiro=['Pare: nenhum segundo pagamento sem prova do primeiro débito e do crédito.','Confira o extrato desde 29/12/2026: saiu, não saiu ou saiu em dobro.','Separe fato de relato: comunicado do banco é fato, rede social é relato.','Escolha a alternativa pela data: outro banco agora, TED só no próximo dia útil, boleto com compensação depois da virada.','Registre protocolo no banco e acordo por escrito com quem recebe.','Se já repagou, conteste o excedente no aplicativo do banco e guarde o protocolo.'];
  const alertas=['Ferramenta educativa, sem vínculo com BRB, Banco Central ou qualquer banco. Ela não consulta a sua conta e não confirma crédito de ninguém.','Nunca informe senha ou código de confirmação. Nenhum banco pede isso para destravar Pix parado.','Comprovante de quem pagou não é crédito de quem recebe: só o extrato de quem recebe confirma.'];
  const blocoEscalada=entrada.situacao==='ja-repaguei'?[
    {titulo:'Conteste o excedente no aplicativo do banco',detalhe:'No extrato, abra a transação repetida e conteste dentro da janela de até 80 dias, pedindo o bloqueio cautelar do valor em dobro.',fonte:REGRAS.contestacao.fonte,dataFonte:REGRAS.contestacao.dataFonte},
    {titulo:'Peça a devolução por escrito',detalhe:'Avise quem recebeu em dobro com valor, datas e identificadores, e guarde a resposta.',fonte:REGRAS.contestacao.fonte,dataFonte:REGRAS.contestacao.dataFonte},
    {titulo:'Guarde a prova completa',detalhe:'Extrato desde 29/12/2026, comprovantes com identificador, protocolos do banco e o acordo com quem recebe.',fonte:REGRAS.extrato.fonte,dataFonte:REGRAS.extrato.dataFonte}]:null;
  const destino=entrada.produto||'quem deveria receber';
  const textoPronto=`Sobre o Pix${entrada.loja?` de ${entrada.loja}`:''} para ${destino}: o envio foi suspenso no banco em 30/12/2026 por ocorrência de segurança, segundo comunicado do BRB, e TED não compensa em 31/12 nem em 01/01. Antes de pagar de novo, vou conferir o extrato desde 29/12 e o identificador da transação, para não pagar duas vezes. Se os dois créditos caírem, o excedente volta.`;
  return {ok:true,veredito,rotulo:ROTULOS_VEREDITO[veredito],sinais,cumpridos,atencoes,impeditivos,graves,pontos,
    prazo:{tipo:prazo.tipo,rotulo:prazo.rotulo,diasMin:prazo.diasMin,diasMax:prazo.diasMax,limiteMin:prazo.limiteMin,limiteMax:prazo.limiteMax,decorridos,restantesMin,restantesMax,vencido:restantesMax!==null&&restantesMax<0},
    listaConferencia,roteiro,alertas,blocoEscalada,textoPronto};
}
