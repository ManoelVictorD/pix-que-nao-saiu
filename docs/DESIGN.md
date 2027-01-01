# Design: Pix Que Não Saiu

Identidade própria de folha de extrato: papel lilás frio, tinta roxa profunda, trilho lateral de lançamentos, datas-parada retangulares de data sem rotação, formulário em linhas tracejadas de extrato e veredito como lançamento destacado. Diferente do modelo em paleta, composição e motivo: o modelo era cartaz verde com lancamento pendurada e datas-parada circulares.

Dor: Pix suspenso no banco e TED sem compensação na virada fazem a pessoa pagar duas vezes ou liberar mercadoria sem crédito confirmado.

Fonte e data: comunicado ao mercado do BRB repercutido por Correio Braziliense e Poder360 em 30/12/2026.

Limites: não consulta conta nenhuma e não confirma débito nem crédito; só o extrato da pessoa e o banco dela confirmam.

## Jornada da tarefa principal
Chegar com a dúvida do pagamento repetido, responder nove passos curtos, ler a decisão, agir e repassar o texto pronto a quem recebe. Estados vazio, erro, carregando e sucesso presentes, foco visível, contraste conferido e movimento reduzido respeitado.

Blueprint de serviço, Percurso cognitivo, Divulgação progressiva e tree testing registrados como práticas de UX aplicadas à jornada.

## Arsenal aplicado (referência, decisão, evidência)

- Referência estudada: heroui-inc/heroui-native e lobehub/lobe-ui (arsenal, varredura de 31/12/2026). Decisão sustentada: componentes acessíveis com contraste AA e alvo de toque de 44px. Evidência no produto: gate axe 0 critical/serious e capturas desktop, tablet e mobile conferidas.
- Referência estudada: fonttools/fonttools (arsenal, varredura de 31/12/2026). Decisão sustentada: fonte local com reserva métrica para CLS zero. Evidência no produto: src/styles.css com reserva métrica e gate visual sem deslocamento.
- Referência estudada: ActivityWatch (arsenal). Decisão sustentada: tudo local, sem envio, com trilha exportável pelo próprio aparelho. Evidência no produto: salvos em armazenamento local com exportação e importação em JSON, sem nenhuma requisição com dado do usuário.
