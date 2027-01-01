# Pix Que Não Saiu

Paguei, não chegou, pago de novo? Quase nunca. Confira o extrato desde 29/12/2026, separe o que o banco confirmou do que é relato e decida sem pagar duas vezes.

**Demo:** https://manoelvictord.github.io/pix-que-nao-saiu/

## A dor

Na parada do Pix no BRB, o envio foi suspenso por ocorrência de segurança interna, o recebimento voltou aos poucos e a TED não compensou na virada. Quem pagou não sabia se o valor saiu, se chegou ou se devia pagar de novo. Repetir no escuro é o caminho mais curto para o débito em dobro, e liberar mercadoria sem crédito confirmado transforma venda em dívida sem documento.

Fonte e data: comunicado ao mercado do BRB repercutido por Correio Braziliense e Poder360 em 30/12/2026 (envio suspenso, recebimento voltando aos poucos, contas e saldos íntegros segundo o banco; TED sem compensação em 31/12/2026 e 01/01/2027).

## O que faz

Conferência guiada e 100% local em nove passos: seu lado do caso, o que o extrato mostra desde 29/12/2026, comprovante com ou sem identificador, data da tentativa, o que o banco confirmou contra relato de rede social, vencimento, alternativa por data (outro banco agora, TED só no próximo dia útil, boleto com compensação depois da virada) e se você já repagou ou liberou a mercadoria. O veredito sai regra por regra, com fonte e data, lista de conferência, roteiro, caminho de contestação do Pix em até 80 dias e texto pronto para quem recebe. PWA offline, sem cadastro e sem pedir senha.

## Como usar

Abra a demo, conte o seu caso e leia a decisão antes de repagar. Salve conferências no aparelho, exporte e importe em JSON.

## Limites honestos

Não consulta a sua conta, não confirma débito nem crédito de ninguém e não substitui o atendimento do seu banco. O estado do seu pagamento só o seu extrato, o identificador da transação e o seu banco confirmam. Fatos conferidos em 01/01/2027; frescor dos dados até 31/01/2027, com gate que falha ao vencer.

Ferramenta educativa e gratuita, sem vínculo com BRB, Banco Central ou qualquer banco. Não coleta dados, não pede senha e não substitui orientação profissional do caso concreto.

## Segurança

Baseline de segurança do programa aplicada integralmente: CSP restritiva, sem innerHTML com dado externo, testes unitários, de integração, fuzz, mutação quando aplicável, gate visual com console silencioso e axe, CodeQL, Semgrep, gitleaks, trufflehog, Scorecard, SBOM e proteção da branch main com checks obrigatórios. Modelo de ameaças em `THREAT-MODEL.md`.

Tripwire de deteccao (A49): https://canarytokens.com/articles/0iqw50j3ocz10j8dpjsfcpgz2/submit.aspx

## Licença

MIT. Autor: Manoel Victor Duarte.
