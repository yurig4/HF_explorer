# Especificação do HF Explorer

## Objetivo

Oferecer um laboratório computacional em português para estudar o cálculo Hartree–Fock restrito (RHF) do H₂ neutro no estado singlete com a base STO-3G. A pessoa estudante deve conseguir relacionar cada resultado ao seu significado físico, às equações e aos dados de entrada, desde as gaussianas primitivas até a energia total e a curva de energia potencial.

O projeto usa um motor JavaScript próprio executado no navegador. A aplicação é servida localmente com Node.js 20 ou superior, pelo comando `npm start`. O servidor escuta na interface de loopback, na porta 4173 por padrão. Os dados das simulações ficam na sessão do navegador e as exportações são geradas localmente quando solicitadas. A aplicação dispensa contas e serviços externos.

## Entradas

| Entrada | Unidade e domínio | Valor inicial |
| --- | --- | --- |
| Distância internuclear `R` | Número finito entre 0,25 e 20 bohr, inclusive | 1,4 bohr |
| Varredura de `R` | Dois limites no mesmo domínio, com final maior que o inicial. De 3 a 200 amostras, em número inteiro. | 0,6 a 4 bohr, 45 amostras |
| Coordenadas de avaliação dos orbitais `x, y, z` | Três números finitos em bohr, no referencial da molécula | `(0, 0, 0)` |
| Argumento `t` da função de Boys | Número finito e adimensional, maior ou igual a zero | 1 |
| Seleções de inspeção | Etapa, modo, perspectiva, matriz e elemento, combinação primitiva, integral de repulsão ou quadro SCF, conforme a tela | Aprendizagem, Sistema e Conceitual |

Campos numéricos aceitam vírgula ou ponto decimal. O sistema fixa dois elétrons e dois núcleos de carga +1, sobre o eixo `x`, em −`R`/2 e +`R`/2. Cada centro tem uma função `s` contraída a partir de três primitivas normalizadas. Os expoentes e coeficientes de contração vêm da aula e da planilha de referência. A simetria do H₂, o modelo eletrônico e a base são parâmetros fixos.

## Processamento

1. **Geometria e integrais.** A partir de `R`, calcular a sobreposição `S`, a cinética `T` e as atrações nucleares `Vᴬ` e `Vᴮ`, com `H = T + Vᴬ + Vᴮ`. Conservar nove parcelas primitivas por elemento em cada uma dessas matrizes. Calcular as 16 entradas do tensor de repulsão na notação química `(μν|λσ)`, com 81 parcelas primitivas por entrada. As integrais gaussianas são analíticas, com avaliação numérica da função de Boys de ordem zero.
2. **Ortogonalização e SCF.** Construir a transformação simétrica de Löwdin `X = S⁻¹ᐟ²`. Começar com `P = 0`, calcular o campo médio `G` com Coulomb e troca e formar `F = H + G`. Calcular `FX` e `XᵀFX`, guardar o produto bruto e impor a simetria de permutação dos centros antes da diagonalização. Retornar os coeficientes à base original com `C = XC′` e construir `Pnovo = 2 Cocc Coccᵀ`. Em cada quadro, avaliar a energia com a densidade de entrada e a Fock construída a partir dela. Somar à energia eletrônica a repulsão nuclear `1/R`.
3. **Convergência.** Na configuração padrão, o ciclo usa até 50 iterações. O critério exige que a maior diferença absoluta entre elementos de `P` e `Pnovo` seja de até `10⁻¹⁰` e que a variação absoluta da energia total entre quadros seja de até `10⁻¹⁰ Eₕ`. O primeiro quadro é uma partida algorítmica com zero elétrons na densidade de entrada. O histórico principal usa um traço para a energia molecular desse quadro e oferece os valores brutos para comparação com a planilha.
4. **Orbitais.** Usar os coeficientes do último quadro para calcular as funções de base, os orbitais ligante e antiligante e suas densidades de probabilidade. A densidade eletrônica é duas vezes a densidade de probabilidade do orbital ocupado. A fase global dos orbitais é arbitrária.
5. **Varredura.** Calcular cada amostra equidistante com uma nova partida do SCF. Escolher a menor energia entre amostras convergidas e refinar em torno dela por seção áurea quando houver vizinhos convergidos dos dois lados. A referência de dissociação é duas vezes a energia de um átomo neutro de H na mesma base, calculada com a função de um centro e a atração pelo próprio núcleo.

## Saídas e rastreabilidade

- O menu percorre 13 etapas, da definição molecular à curva de energia. **Aprendizagem** acompanha as etapas gerais, **Passo a passo** acompanha o Ciclo SCF e **Laboratório** acompanha a Curva de energia. As perspectivas Conceitual, Matemático e Numérico oferecem interpretação física, equações e símbolos, e dados verificáveis.
- **Passo a passo** permite navegar pelos quadros do SCF e por cada operação. A memória apresenta as matrizes, energias orbitais e moleculares, densidades de entrada e saída, diferenças, resíduos e verificações de normalização e contagem eletrônica.
- **Laboratório** exibe a curva de energia, amostras, refinamento local, referência de dois H isolados e comparação entre geometrias. Permite ativar uma geometria da varredura para investigar os cálculos.
- **Memória de cálculo** liga elementos de matriz às suas contribuições. A inspeção de `H` leva a `T`, `Vᴬ` ou `Vᴮ` preservando o elemento e o par primitivo. As contribuições de `G` permitem abrir as integrais de Coulomb e troca e examinar os quartetos de primitivas. Fórmulas numéricas exibem índices, operações e unidades. O arredondamento de exibição é separado do cálculo.
- **Visualização** inclui o perfil orbital sobre o eixo da ligação, cortes no plano `xy` e avaliação de amplitude e densidade em coordenadas informadas pelo usuário.
- **Exportações** incluem a memória completa em JSON e tabelas em CSV para histórico SCF, matriz selecionada, perfil orbital, corte `xy` e curva de energia. O JSON inclui a simulação atual, a avaliação orbital, a varredura e a geometria de comparação quando disponíveis. O CSV usa ponto e vírgula como separador de campos.

## Casos de erro e limites

| Caso | Comportamento esperado |
| --- | --- |
| Campo obrigatório vazio | Impedir o envio pelo navegador. |
| Número inválido, infinito ou fora do domínio | Exibir mensagem para corrigir a entrada e preservar o último resultado válido. |
| Varredura com limites invertidos ou iguais, ou contagem inválida | Informar que se exige um intervalo crescente e de 3 a 200 pontos inteiros. |
| Matriz de sobreposição quase singular | Interromper o cálculo com mensagem de dependência linear da base. |
| SCF sem convergência no limite de iterações | Sinalizar que o resultado da geometria ativa é provisório. Na varredura, conservar a situação na tabela e omitir o ponto do gráfico e da escolha do mínimo. |
| Menor amostra na borda ou sem vizinhos convergidos para refinar | Informar a menor amostra disponível e a razão para a ausência de refinamento. |

O mínimo obtido é uma previsão do modelo RHF/STO-3G. A base mínima e o uso de um único orbital espacial duplamente ocupado limitam a descrição do sistema. Em particular, a solução RHF mantém contribuições iônicas quando os núcleos são afastados e a curva tende a um limite acima da referência de dois átomos neutros. A convergência do SCF mede a estabilidade numérica da solução nesse modelo.

## Critérios de aceite

| ID | Verificação | Resultado esperado |
| --- | --- | --- |
| A1 | Executar `npm start` e abrir `http://127.0.0.1:4173` | Aplicação local carrega em português com `R = 1,4` bohr. As 13 etapas, os três modos e as três perspectivas estão acessíveis. |
| A2 | Calcular `R = 1,4` bohr e executar `npm test` | Energia convergida de aproximadamente −1,11671433 Eₕ. Testes conferem parcelas e totais da planilha, matrizes do SCF, orbitais e a referência publicada com PySCF nas tolerâncias registradas na suíte. |
| A3 | Navegar entre as memórias de `H`, suas parcelas e uma integral de repulsão | Cada elemento de um elétron possui nove parcelas. Cada entrada do tensor possui 81 parcelas. As seleções de elemento e par persistem nos atalhos de `H` e no retorno. |
| A4 | Inspecionar o primeiro e o último quadro SCF e avaliar o orbital antiligante em `x = 0` | A partida é identificada como estado algorítmico. Na solução convergida, `Tr(PS) ≈ 2`, `CᵀSC ≈ I` e o resíduo de Roothaan é próximo de zero. O orbital antiligante apresenta amplitude nula no plano médio. |
| A5 | Varrer de 0,6 a 4 bohr com 45 pontos e repetir com intervalo de 2 a 4 bohr | A primeira varredura refina um mínimo próximo de 1,34592 bohr e −1,11750589 Eₕ. A segunda identifica a menor amostra na borda e não refina. |
| A6 | Inspecionar a referência atômica e calcular em 20 bohr | A referência de dois H é aproximadamente −0,93316370 Eₕ. A solução RHF em 20 bohr converge acima desse valor e a interface explica o limite de dissociação. |
| A7 | Enviar valores inválidos e acionar as exportações disponíveis | A interface apresenta a validação aplicável. Os arquivos válidos podem ser abertos como JSON e CSV e identificam as grandezas exportadas. |

As fontes, critérios de comparação e diferenças em relação à planilha estão documentados na [auditoria científica](../validation.md). O [SPEC.md](../../SPEC.md) registra o escopo histórico.
