import {describe,it,expect} from 'vitest';
import {avaliar} from '../src/lib/regras.js';
import {montarRelatorio} from '../src/lib/relatorio.js';
const base={canal:'quem-pagou',motivo:'debito-sem-credito',tipoProduto:'comprovante-com-id',dataBase:'2026-12-30',nota:'banco-confirmou',embalagem:'vence-hoje',promessa:'outro-banco',situacao:'ainda-nao',produto:'loja do bairro',loja:'R$ 850',essencial:true,defeitoOculto:false};
describe('golden-completo.test.js domínio pix-que-nao-saiu',()=>{
 it('golden da parada com débito sem crédito',()=>{const r=avaliar(base,'2027-01-01');expect(r.veredito).toBe('dentro-do-prazo');expect(r.pontos).toBeGreaterThanOrEqual(6);expect(r.listaConferencia.length).toBe(6);expect(r.roteiro.length).toBe(6);});
 it('relatório carrega fonte e data',()=>{const txt=montarRelatorio(base,avaliar(base,'2027-01-01'));expect(txt).toContain('PIX QUE NÃO SAIU');expect(txt).toContain('30/12/2026');expect(txt).not.toContain('Sebrae');});
 it('mudar um fato muda pontos ou veredito',()=>{const r0=avaliar(base,'2027-01-01');
  for(const mud of [{motivo:'sem-debito'},{situacao:'ja-repaguei'},{nota:'relato-rede-social'},{essencial:false},{defeitoOculto:true}]){
   const r=avaliar({...base,...mud},'2027-01-01');expect(r.pontos!==r0.pontos||r.veredito!==r0.veredito).toBe(true);}});
});
