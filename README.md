
# HF Explorer

Projeto final da **trilha de Inovação**. O HF Explorer é uma aplicação educacional em português para acompanhar um cálculo de estrutura eletrônica de H₂ por Hartree–Fock restrito em base STO-3G.

Em uma aula de química computacional, conectar as fórmulas e as parcelas primitivas ao resultado autoconsistente exige navegar entre a teoria, as células de uma planilha e as matrizes de cada iteração. O HF Explorer permite seguir essas relações em uma mesma interface, da base à curva de energia. Foi pensado para estudantes e docentes que desejam reproduzir e discutir o exemplo de H₂.

## Abrir localmente

Requer Node.js 20 ou superior com npm e um navegador moderno. O projeto usa módulos nativos. As dependências e comandos estão registrados em [`package.json`](package.json) e [`manifest.yaml`](manifest.yaml).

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
- `npm test` executa a suíte completa, com os casos unitários e a validação científica. Os dados necessários aos testes já estão em `tests/`.

A entrega usa o executor de testes nativo do Node.js (`node --test`) como equivalente ao `pytest`, com `package.json` no papel de manifesto de dependências. Essas adaptações seguem a linguagem usada na aplicação.

## Arquivos da entrega

| Requisito | Onde conferir |
| --- | --- |
| Problema e contexto | Este README e a abertura do [roteiro do pitch](docs/pitch.md) |
| Especificação | [`docs/specs/project_spec.md`](docs/specs/project_spec.md), com objetivo, entradas, processamento, saídas, erros e aceite |
| Instruções do agente e procedimento de validação | [`AGENTS.md`](AGENTS.md) e [`SKILL.md`](.agents/skills/validacao-hf/SKILL.md) |
| Uso de IA, ética e segurança | [Uso de IA e proteção de dados](docs/uso-de-ia.md) |
| Execução e verificação | [Manifesto](manifest.yaml), [testes](tests/) e [auditoria científica](docs/validation.md) |
| Pitch em vídeo | [Roteiro cronometrado para gravação](docs/pitch.md) |

A [especificação original](SPEC.md) registra as decisões de desenvolvimento. Os parâmetros da aula e da planilha do professor Augusto Batagin Neto são creditados na [auditoria científica](docs/validation.md), que indica páginas e células usadas nas comparações.
