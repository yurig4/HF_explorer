# HF Explorer

Laboratório educacional em português para H₂ neutro, estado singlete, RHF/STO-3G. A aplicação local roda no navegador com motor JavaScript próprio.

## Sequência didática

Sistema molecular, funções de base, produto de gaussianas, sobreposição, cinética, atração nuclear, repulsão eletrônica, caroço, Löwdin, SCF, orbitais, energia e curva de energia potencial.

O Ciclo SCF ativa o modo Passo a passo, a Curva de energia ativa o Laboratório e as demais etapas ativam Aprendizagem. Os botões de modo abrem Sistema (Conceitual), Ciclo SCF (Numérico) e Curva de energia (Numérico), respectivamente. A navegação entre etapas pelo menu ou pelo rodapé abre Conceitual. Em cada etapa, é possível alternar entre Conceitual, Matemático e Numérico.

## Modelo científico

Unidades atômicas. Núcleos no eixo x, coordenadas ±R/2. Expoentes STO-3G para H molecular e primitivas s normalizadas, com coeficientes de contração tabelados. Integrais analíticas com F₀ avaliada numericamente. Cada elemento de S, T, Vᴬ, Vᴮ e H contém nove contribuições, e cada ERI contém 81 com intermediários de ambos os pares.

Usar notação química (μν|λσ), ortogonalização simétrica X=S⁻¹ᐟ², diagonalização real simétrica e densidade P=2CoccCoccᵀ. Partida P=0. Guardar P de entrada e saída, G, F, FX, XᵀFX, C′, C, ε, energia, diferenças e resíduo. Associar E(P) à mesma densidade usada no F de sua avaliação. Indicar falha de convergência. Mostrar a normalização, a contagem de elétrons e a fase arbitrária dos orbitais. A curva RHF restrita não descreve corretamente a dissociação.

## Interface e rastreabilidade

Fundo claro, barra lateral com etapas, área científica central, equações e tabelas consultáveis. Cada número tem grandeza, unidade e origem. Inspecionar termos das matrizes e das contrações. Mostrar φ e ψ ao longo da ligação, ψ² e consulta de coordenadas 3D. Varredura com mínimo amostrado e refinamento local quando o mínimo for interno. Exportar histórico e memória completa em JSON e séries em CSV.

## Aceitação

Testar integrais, simetrias, ortogonalização, contagem de elétrons, equação de Roothaan, energias intermediárias e finais, orbitais e varredura. Auditar separadamente contra equações e arquivos da aula quando acessíveis. Usar o material da conversa para recuperar decisões documentadas. Valores ilustrativos do mockup não servem como dados de referência. Registrar a fonte, precisão e limites de cada comparação.
