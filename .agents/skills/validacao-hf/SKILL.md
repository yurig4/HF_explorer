---
name: validacao-hf
description: Verificar a coerência científica e a reprodutibilidade do HF Explorer após mudanças no motor ou na interface numérica e antes de preparar uma entrega.
---

# Validar o HF Explorer

Aplique este procedimento na raiz do projeto. Use [a especificação](../../../docs/specs/project_spec.md) para identificar os critérios afetados e [a auditoria](../../../docs/validation.md) para localizar valores, tolerâncias e convenções.

1. Execute `npm run test:unit` e `npm test`. A suíte usa somente Node.js e os dados já incluídos em `tests/`.
2. Em uma alteração científica, confira os sinais e unidades nas fórmulas, a coerência entre a densidade de entrada e a energia e a distinção entre convergência e validade física do modelo. Use as tolerâncias dos testes para comparar.
3. Em uma alteração da interface numérica, reproduza o caso de 1,4 bohr e confirme os fluxos afetados. Para os atalhos das integrais, confira o elemento da matriz e o par de primitivas antes e depois da navegação. Para o Laboratório, inspecione uma varredura com mínimo interno e outra com a menor amostra na borda.
4. Ao preparar uma entrega, extraia o pacote em outra pasta e repita o teste completo. Verifique se o manifesto, a especificação, as instruções e o roteiro estão presentes e se o pacote contém apenas os arquivos destinados à avaliação.

Registre o que foi executado, a versão do Node.js e os limites da conferência. Atribua as fontes da aula e mantenha os dados de referência distintos dos resultados gerados pelo motor.
