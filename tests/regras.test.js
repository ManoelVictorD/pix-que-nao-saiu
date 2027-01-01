import {describe,it,expect} from 'vitest';
import {avaliar,validarEntrada,dataValida,diasEntre,somarDias,formatarData,prazoAplicavel,ROTULOS_VEREDITO} from '../src/lib/regras.js';
import {montarRelatorio} from '../src/lib/relatorio.js';
const base={canal:'quem-pagou',motivo:'debito-sem-credito',tipoProduto:'comprovante-com-id',dataBase:'2026-12-30',nota:'banco-confirmou',embalagem:'vence-hoje',promessa:'outro-banco',situacao:'ainda-nao',produto:'loja do bairro',loja:'R$ 850',essencial:true,defeitoOculto:false};
describe('regras do Pix que não saiu',()=>{
 it('débito sem crédito manda não repagar',()=>{const r=avaliar(base,'2027-01-01');expect(r.ok).toBe(true);expect(r.veredito).toBe('dentro-do-prazo');expect(r.rotulo).toContain('NÃO PAGUE DE NOVO');expect(r.graves).toBeGreaterThanOrEqual(2);});
 it('sem débito manda pagar uma vez pelo canal que funciona',()=>{const r=avaliar({...base,motivo:'sem-debito',essencial:false},'2027-01-01');expect(r.veredito).toBe('prazo-vencido');});
 it('já repagou manda contestar o excedente em até 80 dias',()=>{const r=avaliar({...base,situacao:'ja-repaguei'},'2027-01-01');expect(r.veredito).toBe('promessa-da-loja');expect(r.blocoEscalada).toHaveLength(3);expect(r.prazo.tipo).toBe('contestacao');expect(r.prazo.limiteMin).toBe('2027-03-20');});
 it('liberou mercadoria vira credor documentado',()=>{expect(avaliar({...base,situacao:'liberei-mercadoria'},'2027-01-01').veredito).toBe('acordo-com-a-loja');});
 it('débito em dobro é sinal grave de contestação',()=>{const r=avaliar({...base,motivo:'debito-duplicado'},'2027-01-01');expect(r.sinais.some(s=>s.titulo.includes('dobro'))).toBe(true);});
 it('relato de rede social não vira prova',()=>{const r=avaliar({...base,nota:'relato-rede-social'},'2027-01-01');expect(r.sinais.some(s=>s.titulo.includes('Relato'))).toBe(true);});
 it('TED na virada avisa a compensação',()=>{const r=avaliar({...base,promessa:'ted-ou-boleto'},'2027-01-01');expect(r.sinais.some(s=>s.titulo.includes('TED não compensa'))).toBe(true);});
 it('entrada inválida e data futura viram erro legível',()=>{expect(validarEntrada({}).length).toBeGreaterThan(3);expect(avaliar(base,'2026-12-01').ok).toBe(false);});
 it('datas puras',()=>{expect(dataValida('2026-02-30')).toBe(false);expect(diasEntre('2026-12-30','2027-01-01')).toBe(2);expect(somarDias('2026-12-30',2)).toBe('2027-01-01');expect(formatarData('2026-12-30')).toBe('30/12/2026');});
 it('prazo de conferência e rótulos completos',()=>{expect(prazoAplicavel(base).rotulo).toContain('desde 29/12/2026');expect(Object.keys(ROTULOS_VEREDITO)).toHaveLength(5);});
 it('texto pronto cita o comunicado e a regra de não dobrar',()=>{const r=avaliar(base,'2027-01-01');expect(r.textoPronto).toContain('30/12/2026');expect(r.textoPronto).toContain('duas vezes');});
 it('relatório carrega fonte, data e escalada quando repagou',()=>{const e={...base,situacao:'ja-repaguei'};const txt=montarRelatorio(e,avaliar(e,'2027-01-01'));expect(txt).toContain('PIX QUE NÃO SAIU');expect(txt).toContain('Já repagou: como contestar');expect(txt).toContain('Conteste o excedente');});
 it('relatório vazio sem resultado',()=>{expect(montarRelatorio(base,{ok:false})).toBe('');});
 it('todas as combinações principais avaliam e relatam',()=>{
  for(const motivo of ['debito-sem-credito','sem-debito','debito-duplicado'])
  for(const situacao of ['ainda-nao','ja-repaguei','liberei-mercadoria'])
  for(const nota of ['banco-confirmou','banco-sem-resposta','relato-rede-social']){
   const e={...base,motivo,situacao,nota};
   const r=avaliar(e,'2027-01-01');expect(r.ok).toBe(true);expect(montarRelatorio(e,r).length).toBeGreaterThan(100);
  }
 });
 it('datas extremas e inválidas',()=>{
  expect(dataValida(null)).toBe(false);expect(dataValida('1999-01-01')).toBe(false);
  expect(dataValida('2026-13-01')).toBe(false);expect(dataValida('2026-12-32')).toBe(false);
  expect(diasEntre('lixo','2027-01-01')).toBeNull();expect(somarDias('lixo',1)).toBeNull();
  expect(somarDias('2026-12-31',1.5)).toBeNull();expect(formatarData('lixo')).toBe('');
  expect(validarEntrada(null)).toHaveLength(1);
  expect(validarEntrada({...base,produto:'x'.repeat(61),loja:'x'.repeat(61)}).length).toBe(2);
 });
});
describe('ramos restantes da decisão',()=>{
 it('comprovante sem identificador e sem comprovante',()=>{
  expect(avaliar({...base,tipoProduto:'comprovante-sem-id'},'2027-01-01').sinais.some(s=>s.titulo.includes('sem identificador'))).toBe(true);
  expect(avaliar({...base,tipoProduto:'sem-comprovante'},'2027-01-01').sinais.some(s=>s.titulo.includes('Sem comprovante'))).toBe(true);
 });
 it('banco sem resposta, vencimento depois e sem alternativa',()=>{
  const r=avaliar({...base,nota:'banco-sem-resposta',embalagem:'vence-depois',promessa:'nenhuma'},'2027-01-01');
  expect(r.sinais.some(s=>s.titulo.includes('sem resposta'))).toBe(true);
  expect(r.sinais.some(s=>s.titulo.includes('Vencimento próximo'))).toBe(true);
  expect(r.sinais.some(s=>s.titulo.includes('Sem alternativa'))).toBe(true);
 });
 it('quem recebe, saldo divergente e aguarde',()=>{
  expect(avaliar({...base,canal:'quem-recebeu'},'2027-01-01').sinais.some(s=>s.titulo.includes('só libera'))).toBe(true);
  expect(avaliar({...base,defeitoOculto:true},'2027-01-01').sinais.some(s=>s.titulo.includes('Saldo menor'))).toBe(true);
  const leve={...base,embalagem:'sem-vencimento',essencial:false};
  expect(avaliar(leve,'2027-01-01').veredito).toBe('confira-o-prazo');
 });
});
