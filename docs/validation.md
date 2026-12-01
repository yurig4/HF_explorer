
# Auditoria científica

## Referências

- Augusto Batagin Neto, *Modelagem de Materiais — O Método Hartree-Fock*, `ModelagemMateriais-HartreeFock_parte3.pdf`, 46 páginas. A numeração abaixo é a do PDF.
- `Hartree-Fock_He+H.xlsx`, cinco abas, parâmetros e resultados salvos para H₂ em R = 1,4 bohr. A leitura foi feita em modo somente leitura. Imagem do protótipo usada para a interface.
- Cálculo independente com PySCF publicado no [capítulo 37 de Quantum Mechanics](https://mochizuki-tus.github.io/QM_Textbook_EN/ch37_scf_roothaan_hall.html#37.4). O exemplo cita −1,11671432506 Eₕ e usa α₁ = 3,42525091 a₀⁻², enquanto a aula e a planilha usam 3,42525040 a₀⁻². A diferença energética observada é da ordem de 10⁻⁹ Eₕ.

## Fórmulas conferidas

| Operação | Aula | Planilha e implementação |
| --- | --- | --- |
| Primitiva s normalizada e produto | pp. 4–7 e 28 | Os três pares (d, α) seguem SCF!B3:C5. O motor separa o peso dᵢNᵢ de cada primitiva. |
| S, T, Vᴬ, Vᴮ e H | pp. 8–17, 29 | `1e integrals!K10:AD18` e totais na linha 20. Mesma integral reescrita pela forma geral com centros reais. |
| ERIs e F₀ | pp. 17–27 | `2e integrals`, linhas 10–90 e blocos de 11 colunas começando em U. O motor usa diretamente a distância quadrática entre P e Q. A planilha usa casos por simetria e ERF. Os resultados completos do tensor vêm também de `(ijkl)!F3:I6`. |
| X de Löwdin | pp. 30–33 | `SCF!E12:F13` pressupõe S₁₁ = S₂₂ = 1. O motor diagonaliza S com a sua diagonal efetivamente calculada. |
| F, FX, F′, C′, C, P e ε | pp. 33–41 | `SCF!B28:X37` nos três quadros correspondentes. A fase global das colunas pode diferir. G usa notação química e contrai P com Coulomb menos metade da troca. |
| Eₑ, Eᴺ, Etotal | p. 43 | `SCF!AB28:AD36`. Eₑ = ½ ΣP(H+F), com F avaliada com o mesmo P. A fórmula da aula em spin-orbitais corresponde a 2hgg + (gg|gg) para este sistema com dois spins opostos no mesmo orbital espacial. |
| Orbitais | pp. 41–45 | `orbital!E6:N1686` usa os coeficientes de `SCF!T28:U29`. O app usa o C convergido. Para H₂ e partida simétrica, os orbitais do Hamiltoniano de caroço já têm os mesmos coeficientes, até fase e precisão numérica. |
| Varredura e mínimo | p. 46 | A aula propõe a varredura como exercício e dá o caso de 1,4 bohr como referência numérica. O mínimo é calculado e refinado pelo app. |

## Comparação numérica

A auditoria comparou o cálculo a 1,4 bohr, em unidades atômicas, com os resultados salvos na planilha. A tabela registra as diferenças encontradas. A interface exibe resultados calculados no navegador.

| Conjunto | Comparação | Maior diferença absoluta encontrada |
| --- | --- | --- |
| Um elétron | 180 parcelas, 20 elementos contraídos | 4,80 × 10⁻¹¹ nas parcelas e 4,55 × 10⁻¹⁰ nos totais |
| Dois elétrons | 1.296 parcelas e seus p, q, Kᵢⱼ, Kₖₗ, t e F₀, mais 16 elementos do tensor | 4,99 × 10⁻¹⁰ para o conjunto de intermediários e parcelas, 4,97 × 10⁻¹¹ no tensor |
| Löwdin e SCF | X e as matrizes dos três quadros, com alinhamento de fase | 6,77 × 10⁻⁹ |
| Energias | Eₑ, Eᴺ e Etotal nos três quadros | 1,95 × 10⁻⁹ Eₕ |
| Orbitais | Seis parcelas primitivas, φᴬ, φᴮ, ψg e ψu em 1.681 pontos, após alinhar coordenadas e fase | 2,21 × 10⁻⁹ a₀⁻³ᐟ² |

### Diferenças que importam para a leitura

- Na aba `orbital`, as expressões em E6:J6 usam B7:D7, e o mesmo deslocamento continua até E1686:J1686. Comparar com as coordenadas da própria linha produz diferença de até 0,06312 a₀⁻³ᐟ². A comparação usa as coordenadas que as fórmulas efetivamente referenciam. O app avalia as coordenadas que o estudante informa.
- Na p. 38, a densidade aparece como 0,6026. O valor da planilha e do motor é 0,602657…, que, arredondado a quatro casas, dá 0,6027. Na p. 39, a anotação ao lado do quadro chama G de matriz densidade, embora a equação e os valores sejam da contribuição de Coulomb e troca para F.
- A p. 41 identifica convergência ao observar que P deixa de mudar. A interface exige também estabilidade de E, o que acrescenta um quadro de verificação. A norma de Frobenius da planilha também é exibida. O critério de densidade do app usa a maior diferença absoluta entre elementos.
- Perto da dissociação, a separação energética dos orbitais fica pequena. O motor impõe a simetria de permuta dos dois H em F′ antes da diagonalização e guarda também o produto matricial bruto. O limite RHF tem contribuição iônica espúria e a curva é válida como demonstração do modelo.

## Resultados da versão

Em R = 1,4 bohr, Eₑ ≈ −1,83100004 Eₕ, Eᴺ ≈ 0,71428571 Eₕ e Etotal ≈ −1,11671433 Eₕ. No intervalo de 0,6 a 4 bohr, o mínimo refinado ocorre em R ≈ 1,34592 bohr com Etotal ≈ −1,11750589 Eₕ.

`npm test` verifica a função de Boys por quadratura independente, simetrias do tensor, ortogonalidade, contagem de elétrons, resíduo de Roothaan, a energia de referência publicada e a busca do mínimo. Os testes que reexecutam a comparação com a planilha usam uma amostra numérica mantida na cópia acadêmica.

## Conferência independente com ORCA 6.1.1

Foram executados cálculos de ponto único com `RHF STO-3G TightSCF Bohrs`, carga 0, multiplicidade 1 e núcleos em ±R/2. O bloco `%basis NewGTO H` reproduziu os expoentes e coeficientes da aula usados no app.

| R (bohr) | Energia total do app (Eₕ) | Energia total do ORCA (Eₕ) | Diferença absoluta (Eₕ) |
| --- | ---: | ---: | ---: |
| 0,25 | +1,44944276640623 | +1,44944276640775 | 1,52 × 10⁻¹² |
| 1,345919392344 | −1,11750588580466 | −1,11750588580364 | 1,02 × 10⁻¹² |
| 1,40 | −1,11671432605222 | −1,11671432605153 | 6,93 × 10⁻¹³ |
| 4,00 | −0,76108225157604 | −0,76108225156967 | 6,37 × 10⁻¹² |
| 20,00 | −0,57086073281638 | −0,57086073281472 | 1,66 × 10⁻¹² |

A 20 bohr, a partida padrão do ORCA convergiu para uma solução localizada, com energia de −0,20855776083762 Eₕ e cargas de Mulliken de −1 e +1. Para comparar a solução simétrica do app, foi usado `UseSym HCore` com `%scf Rotate {0,1} end end` para trocar os orbitais da partida nessa geometria. A saída confirmou a dupla ocupação do orbital ligante de simetria Ag. Esse resultado reproduz a solução RHF do app. O limite de dissociação desse modelo difere da referência de dois átomos neutros. [Simetria no ORCA](https://orca-manual.mpi-muelheim.mpg.de/contents/essentialelements/symmetry.html) · [Partida e reordenação de orbitais](https://orca-manual.mpi-muelheim.mpg.de/contents/essentialelements/initialguess.html)

Para um átomo neutro de H, um ponto único UHF, multiplicidade 2, com a mesma contração deu −0,46658185239591 Eₕ no ORCA. O dobro desse valor concorda com a referência do Laboratório, −0,93316370479378 Eₕ, a cerca de 2,0 × 10⁻¹² Eₕ.
