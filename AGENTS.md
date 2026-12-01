# Diretrizes do HF Explorer

- Trabalhe em português na interface e na documentação voltada ao estudante.
- Preserve o escopo H₂ RHF/STO-3G e leia o SPEC.md antes de alterar o projeto.
- Separe motor, conteúdo didático, gráficos e interface. A interface deve consumir a memória de cálculo do motor.
- Identifique cada grandeza, unidade, equação, parâmetros de origem e uso. Mantenha a precisão de cálculo independente da formatação.
- Registre alterações substanciais nas convenções científicas e valide resultados intermediários e finais. Trate dados ilustrativos e referências independentes como fontes distintas.
- Execute npm test antes de entregar mudanças no motor. Confira a interface em navegador quando disponível.

## Preparação da entrega acadêmica

- Use `docs/specs/project_spec.md` para conferir os critérios de aceite do portfólio. A especificação original em `SPEC.md` registra as decisões de desenvolvimento.
- Mantenha entradas, registros e exemplos de execução restritos aos dados numéricos necessários. Use casos sintéticos para testes unitários e identifique a origem dos valores de referência científica.
- Inclua no pacote apenas os arquivos destinados à avaliação. Mantenha fora dele os materiais originais do professor, dados pessoais, arquivos confidenciais, credenciais, exportações pessoais e registros do ambiente de desenvolvimento. Preserve o crédito das fontes na documentação.
- Registre o uso de IA conforme as atividades realizadas. Distinga as verificações efetuadas e os limites do modelo científico.
- Na preparação desta entrega, use o [procedimento de validação](.agents/skills/validacao-hf/SKILL.md) para conferir os testes e a reprodução a partir do pacote.
