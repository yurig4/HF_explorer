# Uso de IA, verificação e proteção de dados

## Papel da IA no projeto

O Codex foi usado como ferramenta de desenvolvimento. A assistência abrangeu a implementação inicial do motor e da interface, a organização das etapas didáticas, a criação de testes e o diagnóstico de problemas de apresentação e navegação. O desenvolvimento partiu de uma especificação, e as mudanças foram conferidas por meio de testes, comparação com referências científicas e verificações dirigidas na interface.

| Etapa | Trabalho assistido por IA | Evidência no projeto |
| --- | --- | --- |
| Planejamento | Traduzir o objetivo educacional em requisitos de escopo, cálculo e rastreabilidade | [Especificação de desenvolvimento](../SPEC.md) e [especificação da entrega](specs/project_spec.md) |
| Implementação | Desenvolver as rotinas em JavaScript, organizar as três perspectivas e formatar expressões e memórias de cálculo | Motor em `src/core/`, explicações em `src/education/` e interface em `src/ui/` |
| Revisão | Identificar a perda da seleção ao seguir uma parcela, a ambiguidade do quadro inicial do SCF e a falta de contexto sobre dissociação junto ao gráfico | Atalhos que preservam a seleção, histórico com quadros nomeados e referência atômica no Laboratório |
| Verificação | Escrever testes, comparar com a aula e a planilha e conferir os fluxos no navegador | `tests/` e [auditoria científica](validation.md) |

A aplicação executa rotinas determinísticas de RHF/STO-3G no navegador. O motor usa equações explícitas, parâmetros tabelados e configurações numéricas documentadas. A execução é independente de modelos de IA, de APIs e de treinamento de modelos. Desse modo, não se aplicam base de treinamento, hiperparâmetros de aprendizado ou partições de treino, validação e teste.

## Validação e limites

Os testes unitários usam matrizes pequenas com resposta conhecida. A suíte completa verifica a função de Boys por quadratura, as simetrias, a ortogonalização, a contagem de elétrons, as energias e o mínimo da curva. Ela também compara valores de referência da aula e da planilha, incluindo as contribuições primitivas e os orbitais. As divergências de convenção encontradas durante a conferência estão descritas na [auditoria científica](validation.md).

A precisão dos testes verifica a implementação para o modelo adotado. O RHF em base mínima tem limitações físicas, incluindo a dissociação incorreta do H₂, apresentada no Laboratório. A proposta pedagógica foi avaliada pela revisão dos fluxos da interface. Uma avaliação de aprendizagem com estudantes é uma etapa futura.

## Privacidade e atribuição

O aplicativo recebe parâmetros numéricos de um modelo molecular. Ele funciona em endereço local, sem formulário de identificação, conta, serviço externo ou telemetria. Os CSV e JSON são gerados no navegador mediante ação do usuário.

O material do professor **Augusto Batagin Neto** foi usado para auditoria e recebe crédito na documentação. O pacote contém os parâmetros de referência e os valores numéricos de H₂ extraídos para testes, sem os PDFs ou a planilha originais. Dados pessoais, credenciais e arquivos alheios ao projeto ficam fora do pacote. A procedência, as páginas e as células pertinentes estão registradas na [auditoria científica](validation.md).
