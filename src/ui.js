// ui.js - construção do DOM do resultado e dos salvos.
// Só createElement + textContent: nenhum innerHTML, nenhum dado do
// usuário vira marcação (baseline A9; payload <img onerror> é texto).

import { formatarData } from './lib/regras.js';

const CLASSE_VEREDITO = {
  'dentro-do-prazo': 'veredito-nao-repagar',
  'promessa-da-loja': 'veredito-contestar',
  'acordo-com-a-loja': 'veredito-documentar',
  'confira-o-prazo': 'veredito-aguarde',
  'prazo-vencido': 'veredito-pagar-uma-vez',
};

const ROTULO_NIVEL = {
  grave: 'Escale',
  impeditivo: 'Não cobre',
  atencao: 'Confira',
  ok: 'A seu favor',
};

function el(doc, tag, classe, texto) {
  const node = doc.createElement(tag);
  if (classe) node.className = classe;
  if (texto != null) node.textContent = texto;
  return node;
}

function fonteTexto(item) {
  return `${item.fonte} · conferido em ${formatarData(item.dataFonte)}`;
}

function detalheVeredito(resultado) {
  if (resultado.veredito === 'promessa-da-loja') return 'Conteste o excedente agora no aplicativo do seu banco, dentro da janela de até 80 dias, e peça a devolução por escrito a quem recebeu em dobro.';
  if (resultado.veredito === 'acordo-com-a-loja') return 'Sem crédito no seu extrato, o que existe é dívida a receber documentada: valor, data, identificador e conversa registrada com quem pagou.';
  if (resultado.veredito === 'dentro-do-prazo') return 'O débito está confirmado e o crédito não. Repetir o pagamento agora é o caminho mais curto para pagar duas vezes: confira o extrato desde 29/12/2026 e cobre o identificador.';
  if (resultado.veredito === 'confira-o-prazo') return 'Ainda falta prova para decidir. Confira o extrato desde 29/12/2026, separe fato de relato e só então escolha a alternativa pela data.';
  return 'Sem débito no extrato, o dinheiro não saiu. Faça o pagamento uma única vez, por canal que funciona, e guarde o comprovante com identificador.';
}

export function montarResultado(doc, entrada, resultado, callbacks = {}) {
  const raiz = el(doc, 'div', 'resultado');
  raiz.dataset.estado = 'sucesso';

  // O cartão do veredito: linha de extrato com a fita da janela de
  // contestação, da tentativa até o limite de 80 dias.
  const vale = el(doc, 'div', `veredito-cartao lancamento-veredito ${CLASSE_VEREDITO[resultado.veredito]}`);
  vale.append(el(doc, 'p', 'veredito-kicker', 'Conferência local · nenhum dado saiu do aparelho'));
  vale.append(el(doc, 'h3', 'veredito-titulo', resultado.rotulo));
  vale.append(el(doc, 'p', 'veredito-detalhe', detalheVeredito(resultado)));

  const fita = el(doc, 'div', 'janela-contestacao');
  const total = resultado.prazo.diasMax ?? 0;
  const decorridos = Math.max(0, Math.min(resultado.prazo.decorridos, total || resultado.prazo.decorridos));
  const rotuloFita = resultado.prazo.limiteMin
    ? `Tentativa de ${formatarData(entrada.dataBase)}, ${resultado.prazo.decorridos} dia(s) atrás; contestação em até 80 dias`
    : `Extrato desde 29/12/2026: tentativa de ${formatarData(entrada.dataBase)}, ${resultado.prazo.decorridos} dia(s) atrás`;
  fita.setAttribute('role', 'img');
  fita.setAttribute('aria-label', rotuloFita);
  const trilho = el(doc, 'div', 'janela-trilho');
  trilho.setAttribute('aria-hidden', 'true');
  const preenchido = el(doc, 'span', 'janela-decorrido');
  const pct = total > 0 ? Math.round((decorridos / total) * 100) : 0;
  preenchido.style.width = `${pct}%`;
  trilho.append(preenchido);
  fita.append(trilho);
  const marcos = el(doc, 'div', 'janela-marcos');
  marcos.setAttribute('aria-hidden', 'true');
  marcos.append(
    el(doc, 'span', null, `tentativa ${formatarData(entrada.dataBase)}`),
    el(doc, 'strong', null, resultado.prazo.limiteMin ? 'conteste em até 80 dias' : 'não repague sem prova'),
  );
  fita.append(marcos);
  fita.append(el(doc, 'p', 'janela-regra', resultado.prazo.rotulo));
  vale.append(fita);
  raiz.append(vale);

  raiz.append(el(doc, 'h3', 'subtitulo', 'Regra por regra'));
  const lista = el(doc, 'ul', 'sinais');
  for (const s of resultado.sinais) {
    const item = el(doc, 'li', `sinal sinal-${s.nivel}`);
    const cabeca = el(doc, 'p', 'sinal-cabeca');
    cabeca.append(el(doc, 'span', `selo selo-${s.nivel}`, ROTULO_NIVEL[s.nivel]), el(doc, 'strong', null, s.titulo));
    item.append(cabeca, el(doc, 'p', null, s.detalhe), el(doc, 'p', 'fonte-regra', fonteTexto(s)));
    lista.append(item);
  }
  raiz.append(lista);

  raiz.append(el(doc, 'h3', 'subtitulo', 'Lista de conferência antes de repagar'));
  const conferencia = el(doc, 'ul', 'conferencia');
  for (const itemTexto of resultado.listaConferencia) conferencia.append(el(doc, 'li', null, itemTexto));
  raiz.append(conferencia);

  const caixaTexto = el(doc, 'div', 'texto-pronto');
  caixaTexto.append(el(doc, 'h3', 'subtitulo', 'Texto pronto para quem recebe'));
  caixaTexto.append(el(doc, 'p', 'texto-pronto-corpo', resultado.textoPronto));
  const btnTexto = el(doc, 'button', 'botao-secundario', 'Copiar texto pronto');
  btnTexto.type = 'button';
  btnTexto.addEventListener('click', () => callbacks.onCopiarTexto?.());
  caixaTexto.append(btnTexto);
  raiz.append(caixaTexto);

  if (resultado.blocoEscalada) {
    const caixa = el(doc, 'div', 'bloco-escalada');
    caixa.append(el(doc, 'h3', 'subtitulo', 'Já repagou: como contestar o excedente'));
    const passos = el(doc, 'ol', 'passos');
    for (const p of resultado.blocoEscalada) {
      const item = el(doc, 'li', 'passo');
      item.append(el(doc, 'strong', null, p.titulo), el(doc, 'p', null, p.detalhe), el(doc, 'p', 'fonte-regra', fonteTexto(p)));
      passos.append(item);
    }
    caixa.append(passos);
    raiz.append(caixa);
  }

  raiz.append(el(doc, 'h3', 'subtitulo', 'Roteiro, passo a passo'));
  const roteiro = el(doc, 'ol', 'roteiro');
  for (const passo of resultado.roteiro) roteiro.append(el(doc, 'li', null, passo));
  raiz.append(roteiro);

  const alertas = el(doc, 'div', 'alertas');
  alertas.append(el(doc, 'h3', 'subtitulo', 'Antes de pagar de novo'));
  const listaAlertas = el(doc, 'ul', null);
  for (const alerta of resultado.alertas) listaAlertas.append(el(doc, 'li', null, alerta));
  alertas.append(listaAlertas);
  raiz.append(alertas);

  const acoes = el(doc, 'div', 'acoes-resultado');
  const btnSalvar = el(doc, 'button', 'botao-secundario', 'Salvar esta conferência');
  btnSalvar.type = 'button';
  btnSalvar.addEventListener('click', () => callbacks.onSalvar?.());
  const btnCopiar = el(doc, 'button', 'botao-secundario', 'Copiar resumo');
  btnCopiar.type = 'button';
  btnCopiar.addEventListener('click', () => callbacks.onCopiar?.());
  const btnImprimir = el(doc, 'button', 'botao-secundario', 'Imprimir / PDF');
  btnImprimir.type = 'button';
  btnImprimir.addEventListener('click', () => callbacks.onImprimir?.());
  acoes.append(btnSalvar, btnCopiar, btnImprimir);
  raiz.append(acoes);
  return raiz;
}

export function montarCarregando(doc, mensagem = 'Carregando…') {
  const caixa = el(doc, 'div', 'estado-carregando');
  caixa.dataset.estado = 'carregando';
  caixa.setAttribute('aria-busy', 'true');
  caixa.setAttribute('role', 'status');
  const barra = el(doc, 'div', 'skeleton skeleton-lancamento');
  barra.setAttribute('aria-hidden', 'true');
  caixa.append(barra, el(doc, 'p', null, mensagem));
  return caixa;
}

export function montarVazio(doc) {
  const caixa = el(doc, 'div', 'estado-vazio');
  caixa.dataset.estado = 'vazio';
  caixa.append(
    el(doc, 'p', null, 'Nenhuma conferência ainda. Conte o que o extrato mostra e o que o banco confirmou, e a decisão aparece aqui: repagar ou não, alternativa por data e texto pronto.'),
  );
  return caixa;
}

export function montarErro(doc, mensagens) {
  const caixa = el(doc, 'div', 'estado-erro');
  caixa.dataset.estado = 'erro';
  caixa.setAttribute('role', 'alert');
  caixa.append(el(doc, 'p', null, 'Confira o preenchimento:'));
  const lista = el(doc, 'ul', null);
  for (const m of mensagens) lista.append(el(doc, 'li', null, m));
  caixa.append(lista);
  return caixa;
}

export function montarSalvos(doc, casos, callbacks = {}) {
  if (!casos.length) {
    const vazio = el(doc, 'p', 'estado-vazio', 'Nada salvo ainda. Faça uma conferência e toque em "Salvar esta conferência".');
    vazio.dataset.estado = 'vazio';
    return vazio;
  }
  const lista = el(doc, 'ul', 'salvos');
  for (const caso of casos) {
    const item = el(doc, 'li', 'salvo');
    const texto = el(doc, 'span', 'salvo-texto', caso.rotulo);
    const btnAbrir = el(doc, 'button', 'botao-secundario', 'Abrir');
    btnAbrir.type = 'button';
    btnAbrir.addEventListener('click', () => callbacks.onAbrir?.(caso));
    const btnApagar = el(doc, 'button', 'botao-secundario', 'Apagar');
    btnApagar.type = 'button';
    btnApagar.addEventListener('click', () => callbacks.onApagar?.(caso));
    item.append(texto, btnAbrir, btnApagar);
    lista.append(item);
  }
  return lista;
}
