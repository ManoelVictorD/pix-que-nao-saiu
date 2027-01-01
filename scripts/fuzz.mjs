// fuzz.mjs - fuzzing das funcoes puras (baseline A46), seed fixo.
import { avaliar } from '../src/lib/regras.js';
import { normalizarEntrada } from '../src/lib/validators.js';
import { importarCasos as importar } from '../src/lib/store.js';
let seed = 20261231;
function aleatorio(){seed=(seed*1103515245+12345)%2147483648;return seed/2147483648;}
const escolher=(l)=>l[Math.floor(aleatorio()*l.length)];
const ITERACOES=4000;
for(let i=0;i<ITERACOES;i++){
 const entrada={canal:escolher(['quem-pagou','quem-recebeu','conta-vencendo','',null]),motivo:escolher(['debito-sem-credito','sem-debito','debito-duplicado','x']),
 tipoProduto:escolher(['comprovante-com-id','comprovante-sem-id','sem-comprovante','']),dataBase:escolher(['2026-12-30','2026-12-28','2026-02-30','lixo',null]),
 nota:escolher(['banco-confirmou','banco-sem-resposta','relato-rede-social','x']),embalagem:escolher(['vence-hoje','vence-depois','sem-vencimento','']),
 promessa:escolher(['outro-banco','ted-ou-boleto','nenhuma','x']),situacao:escolher(['ainda-nao','ja-repaguei','liberei-mercadoria','']),
 produto:escolher(['loja do bairro','','<img onerror>','x'.repeat(80),null]),loja:escolher(['','R$ 850',null]),
 essencial:aleatorio()>0.7,defeitoOculto:aleatorio()>0.6};
 const r=avaliar(entrada,'2027-01-01');
 if(r.ok){
  if(entrada.situacao==='ja-repaguei'&&!r.blocoEscalada)throw new Error('invariante: ja pagou sem escalada');
  if(entrada.situacao!=='ja-repaguei'&&r.blocoEscalada)throw new Error('invariante: escalada sem pagamento');
  if(r.cumpridos+r.atencoes+r.impeditivos+r.graves!==r.sinais.length)throw new Error('invariante: contadores');
  if(!r.textoPronto.includes('30/12/2026'))throw new Error('invariante: texto pronto sem fonte');
 }
 normalizarEntrada(entrada);
 importar(JSON.stringify({app:'pix-que-nao-saiu',casos:[{entrada}]}));
 importar(escolher(['','lixo','{}','[]',null]));
}
console.log(`Fuzz OK: ${ITERACOES} iteracoes, invariantes mantidas.`);
