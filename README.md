
# HF Explorer

O HF Explorer é uma aplicação educacional em português para acompanhar um cálculo de estrutura eletrônica de H₂ por Hartree–Fock restrito em base STO-3G.

Em uma aula de química computacional, conectar as fórmulas e as parcelas primitivas ao resultado autoconsistente exige navegar entre a teoria, as células de uma planilha e as matrizes de cada iteração. O HF Explorer permite seguir essas relações em uma mesma interface, da base à curva de energia. Foi pensado para estudantes e docentes que desejam reproduzir e discutir o exemplo de H₂.

## Abrir localmente

Também é possível usar a [versão publicada no GitHub Pages](https://yurig4.github.io/HF_explorer/).

Para rodar localmente, use Node.js 20 ou superior com npm e um navegador moderno. Os comandos estão em [`package.json`](package.json).

1. Abra um terminal nesta pasta e execute `npm start`.
2. Acesse [HF Explorer local](http://127.0.0.1:4173/). Mantenha o terminal aberto durante o uso e pressione Ctrl+C para encerrar.

O navegador calcula os resultados localmente. A execução dispensa instalação de bibliotecas e acesso à internet.

## Percurso

- **Aprendizagem** abre a etapa Sistema e acompanha as etapas gerais do método.
- **Passo a passo** percorre a construção da densidade, da matriz de Fock, a diagonalização e a atualização da densidade em cada iteração do SCF.
- **Laboratório** permite varrer R, refinar um mínimo interno, investigar a geometria selecionada e comparar duas geometrias.

Ao selecionar **Ciclo SCF** ou **Curva de energia** no menu de etapas, o modo correspondente fica ativo e a etapa abre em **Conceitual**. Os botões **Passo a passo** e **Laboratório** levam diretamente à perspectiva **Numérico** das respectivas etapas.

Cada elemento das matrizes de um elétron abre nove contribuições primitivas. O tensor das integrais de repulsão abre as 81 contribuições de cada elemento. As exportações incluem memória em JSON e tabelas em CSV com separador ponto e vírgula.

## Conferência rápida

Em **Ciclo SCF → Numérico**, a geometria inicial de 1,0 bohr deve apresentar energia total de aproximadamente **−1,06599946 Eₕ** após a convergência. Em **Laboratório**, execute a varredura de 0,6 a 4 bohr com 45 pontos. O mínimo refinado deve ficar próximo de **1,34592 bohr**, com **−1,11750589 Eₕ**.

- `npm run test:unit` executa os testes unitários de álgebra linear com matrizes sintéticas.
- `npm test` executa os testes unitários e científicos. As comparações com os dados da planilha são opcionais e dependem de uma amostra mantida na cópia acadêmica.

A [auditoria científica](docs/validation.md) documenta os parâmetros, os créditos das fontes e as comparações numéricas.
