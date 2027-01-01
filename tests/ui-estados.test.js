// @vitest-environment jsdom
import {describe,it,expect} from 'vitest';
import {montarResultado,montarVazio,montarErro,montarSalvos,montarCarregando} from '../src/ui.js';
import {avaliar} from '../src/lib/regras.js';
const base={canal:'quem-pagou',motivo:'debito-sem-credito',tipoProduto:'comprovante-com-id',dataBase:'2026-12-30',nota:'banco-confirmou',embalagem:'vence-hoje',promessa:'outro-banco',situacao:'ainda-nao',produto:'loja do bairro',loja:'R$ 850',essencial:true,defeitoOculto:false};
describe('estados da interface (A95)',()=>{
 it('parada: cartão, sinais e texto pronto',()=>{const n=montarResultado(document,base,avaliar(base,'2027-01-01'));expect(n.dataset.estado).toBe('sucesso');expect(n.textContent).toContain('NÃO PAGUE DE NOVO');expect(n.textContent).toContain('30/12/2026');expect(n.querySelector('.bloco-escalada')).toBeNull();});
 it('já repagou mostra escalada; liberou documenta',()=>{const p=montarResultado(document,base,avaliar({...base,situacao:'ja-repaguei'},'2027-01-01'));expect(p.textContent).toContain('JÁ REPAGOU');const c=montarResultado(document,base,avaliar({...base,situacao:'liberei-mercadoria'},'2027-01-01'));expect(c.textContent).toContain('LIBEROU SEM CRÉDITO');});
 it('vazio, erro, carregando e salvos',()=>{expect(montarVazio(document).dataset.estado).toBe('vazio');expect(montarErro(document,['x']).textContent).toContain('x');expect(montarCarregando(document).dataset.estado).toBe('carregando');expect(montarSalvos(document,[]).textContent.length).toBeGreaterThan(0);});
});
describe('cobertura de salvos e relatório',()=>{
 it('salvos com callbacks',()=>{let aberto=null,apagado=null;const caso={id:'1',rotulo:'Pix parado: x'};const n=montarSalvos(document,[caso],{onAbrir:(c)=>{aberto=c;},onApagar:(c)=>{apagado=c;}});const botoes=n.querySelectorAll('button');botoes[0].click();botoes[1].click();expect(aberto).toBe(caso);expect(apagado).toBe(caso);});
});
describe('vereditos na interface',()=>{
 it('aguarde e sem débito',()=>{
  const aguarde={...base,motivo:'debito-sem-credito',tipoProduto:'comprovante-com-id',nota:'banco-confirmou',embalagem:'sem-vencimento',promessa:'outro-banco',essencial:false};
  expect(montarResultado(document,aguarde,avaliar(aguarde,'2027-01-01')).textContent).toContain('AGUARDE');
  const sem={...base,motivo:'sem-debito',essencial:false};
  expect(montarResultado(document,sem,avaliar(sem,'2027-01-01')).textContent).toContain('SEM DÉBITO CONFIRMADO');
 });
});
describe('ações do resultado',()=>{
 it('botões chamam callbacks',()=>{let cliques=0;const n=montarResultado(document,base,avaliar(base,'2027-01-01'),{onSalvar:()=>{cliques++;},onCopiar:()=>{cliques++;},onImprimir:()=>{cliques++;}});n.querySelectorAll('button').forEach(b=>b.click());expect(cliques).toBeGreaterThan(0);});
});
