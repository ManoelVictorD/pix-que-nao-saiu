import {describe,it,expect} from 'vitest';
import {avaliar} from '../src/lib/regras.js';
import {montarRelatorio} from '../src/lib/relatorio.js';
const base={canal:'quem-pagou',motivo:'debito-sem-credito',tipoProduto:'comprovante-com-id',dataBase:'2026-12-30',nota:'banco-confirmou',embalagem:'vence-hoje',promessa:'outro-banco',situacao:'ainda-nao',produto:'loja do bairro',loja:'R$ 850',essencial:true,defeitoOculto:false};
describe('mutacao-reforco.test.js domínio pix-que-nao-saiu',()=>{
 it('golden da parada com débito sem crédito',()=>{const r=avaliar(base,'2027-01-01');expect(r.veredito).toBe('dentro-do-prazo');expect(r.pontos).toBeGreaterThanOrEqual(6);expect(r.listaConferencia.length).toBe(6);expect(r.roteiro.length).toBe(6);});
 it('relatório carrega fonte e data',()=>{const txt=montarRelatorio(base,avaliar(base,'2027-01-01'));expect(txt).toContain('PIX QUE NÃO SAIU');expect(txt).toContain('30/12/2026');expect(txt).not.toContain('Sebrae');});
 it('mudar um fato muda pontos ou veredito',()=>{const r0=avaliar(base,'2027-01-01');
  for(const mud of [{motivo:'sem-debito'},{situacao:'ja-repaguei'},{nota:'relato-rede-social'},{essencial:false},{defeitoOculto:true}]){
   const r=avaliar({...base,...mud},'2027-01-01');expect(r.pontos!==r0.pontos||r.veredito!==r0.veredito).toBe(true);}});
});
describe('mutação: textos e pontos exatos por ramo',()=>{
 it('base: títulos, pontos e textos exatos',()=>{
  const r=avaliar(base,'2027-01-01');
  expect(r.pontos).toBe(8); expect(r.graves).toBe(2); expect(r.atencoes).toBe(1); expect(r.cumpridos).toBe(4);
  expect(r.sinais.map(s=>s.titulo)).toEqual([
   'Débito confirmado sem crédito confirmado: não repague',
   'Comprovante com identificador é a sua prova principal',
   'O banco confirmou a suspensão do envio',
   'Vencimento hoje não autoriza pagar duas vezes',
   'Outro banco é a alternativa imediata, com uma condição',
   'Conta essencial vencendo: priorize o acordo registrado',
   'Ainda não repagou: você está a tempo de não dobrar o prejuízo']);
  expect(r.listaConferencia[0]).toContain('29/12/2026');
  expect(r.listaConferencia[5]).toContain('80 dias');
  expect(r.roteiro[3]).toContain('TED só no próximo dia útil');
  expect(r.alertas[1]).toContain('senha ou código');
  expect(r.textoPronto).toContain('loja do bairro');
  expect(r.textoPronto).toContain('R$ 850');
  expect(r.prazo.rotulo).toContain('TED não compensa em 31/12/2026 nem em 01/01/2027');
 });
 it('ramos alternativos: pontos exatos',()=>{
  expect(avaliar({...base,motivo:'sem-debito',essencial:false},'2027-01-01').pontos).toBe(2);
  expect(avaliar({...base,motivo:'debito-duplicado'},'2027-01-01').pontos).toBe(9);
  expect(avaliar({...base,tipoProduto:'comprovante-sem-id'},'2027-01-01').pontos).toBe(10);
  expect(avaliar({...base,tipoProduto:'sem-comprovante'},'2027-01-01').pontos).toBe(11);
  expect(avaliar({...base,nota:'banco-sem-resposta'},'2027-01-01').pontos).toBe(10);
  expect(avaliar({...base,nota:'relato-rede-social'},'2027-01-01').pontos).toBe(10);
  expect(avaliar({...base,embalagem:'vence-depois'},'2027-01-01').pontos).toBe(6);
  expect(avaliar({...base,embalagem:'sem-vencimento'},'2027-01-01').pontos).toBe(6);
  expect(avaliar({...base,promessa:'ted-ou-boleto'},'2027-01-01').pontos).toBe(9);
  expect(avaliar({...base,promessa:'nenhuma'},'2027-01-01').pontos).toBe(9);
  expect(avaliar({...base,canal:'quem-recebeu'},'2027-01-01').pontos).toBe(10);
  expect(avaliar({...base,defeitoOculto:true},'2027-01-01').pontos).toBe(11);
  expect(avaliar({...base,essencial:false},'2027-01-01').pontos).toBe(6);
 });
 it('escalada e relatório completos',()=>{
  const e={...base,situacao:'ja-repaguei'};
  const r=avaliar(e,'2027-01-01');
  expect(r.blocoEscalada.map(p=>p.titulo)).toEqual(['Conteste o excedente no aplicativo do banco','Peça a devolução por escrito','Guarde a prova completa']);
  const txt=montarRelatorio(e,r);
  for(const s of r.sinais) expect(txt).toContain(s.titulo);
  for(const item of r.listaConferencia) expect(txt).toContain(item);
  expect(txt).toContain('limite em 20/03/2027');
 });
});
