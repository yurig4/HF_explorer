# Roteiro de pitch — HF Explorer

**Trilha Inovação · Duração estimada de 6 min 15 s**

Antes de gravar, inicie o projeto com `npm start` usando Node.js 20 ou superior. Abra o [HF Explorer local](http://127.0.0.1:4173) e calcule a geometria de 1,4 bohr para reproduzir o caso de referência da aula. Deixe abertos o terminal, a especificação e a auditoria. Use a janela do app e os arquivos indicados nas cenas, mantendo as fontes didáticas originais e a conversa fora do enquadramento.

## 0:00–0:50 · Contexto e problema

**Na tela** — Abra **Aprendizagem → Sistema → Conceitual**. Aponte para a distância internuclear e para o percurso das etapas.

> Este é o HF Explorer, um laboratório em português para acompanhar um cálculo de Hartree–Fock na molécula de hidrogênio. A pergunta que motivou o projeto foi simples. Quando um programa me dá a energia da molécula, como eu descubro de onde saiu aquele número? Entre a geometria e a energia final há funções de base, integrais e várias operações de matriz. Cada etapa prepara a seguinte. Escolhi o H₂ com Hartree–Fock restrito e base STO-3G para manter o problema pequeno o suficiente para examinar cada etapa. O estudante pode começar pelo significado físico e depois abrir a equação e os valores do mesmo cálculo.

## 0:50–1:50 · Desenvolvimento guiado por especificação

**Na tela** — Mostre `SPEC.md` e a versão estruturada em `docs/specs/project_spec.md`. Volte ao aplicativo e selecione **Repulsão eletrônica → Matemático**.

> O ponto de partida foi o documento de especificação. A versão estruturada registra objetivo, entradas, processamento, saídas, tratamento de erros e critérios de aceite. A distância entre os dois núcleos é a entrada principal. O motor usa essa distância para gerar as integrais, resolver o campo autoconsistente e calcular energia e orbitais. A interface apresenta os resultados, as etapas intermediárias e as exportações. Entradas fora da faixa recebem uma mensagem de erro e a interface prevê um aviso quando o cálculo atinge o limite de iterações sem convergir. Um critério de aceite que dá para conferir na tela é a integral de repulsão eletrônica. Cada um dos quatro índices percorre três primitivas. Isso dá oitenta e uma parcelas, e o estudante pode abrir qualquer uma delas.

## 1:50–2:40 · Harness, AGENTS.md e Skill

**Na tela** — Abra `AGENTS.md` e depois `.agents/skills/validacao-hf/SKILL.md`. Destaque o escopo e o procedimento de conferência.

> O ambiente de trabalho do agente tem duas camadas. O arquivo AGENTS orienta as mudanças no projeto. Ele fixa o domínio científico, mantém a separação entre o motor e a interface e exige que os resultados sejam verificáveis. Na preparação desta entrega, consolidei também uma Skill de validação. Ela reúne o procedimento para conferir a implementação, executar os testes e registrar divergências e limites da comparação. Para proteger os materiais didáticos, a demonstração usa os valores calculados pelo app. Os arquivos consultados serviram de referência para a auditoria do desenvolvimento, e o registro informa a origem e o papel de cada referência.

## 2:40–3:40 · IA durante o desenvolvimento

**Na tela** — Em **Repulsão eletrônica**, alterne entre **Conceitual**, **Matemático** e **Numérico**. Abra a lista de 81 combinações e selecione um quarteto. Em seguida, mostre rapidamente `docs/uso-de-ia.md`.

> Usei o Codex para transformar a especificação em código, criar testes e melhorar a apresentação. Um exemplo veio da revisão da interface. As primeiras equações eram difíceis de ler e faltava explicar o significado de cada símbolo. A revisão ampliou a aba Conceitual, colocou definições ao lado das fórmulas e levou a mesma formatação à memória numérica. Aqui posso selecionar um quarteto e ver como mudam as grandezas intermediárias e a parcela final. Esse histórico mostra como a IA apoiou o desenvolvimento. Durante o uso, as equações são resolvidas por um motor determinístico em JavaScript, dentro do navegador. Para as mesmas entradas e a mesma versão do motor, o programa aplica as mesmas operações.

## 3:40–5:05 · Qualidade, testes e reprodução

**Na tela** — Mostre `package.json` e `manifest.yaml`. Execute `npm test` na raiz e mostre o resultado. Passe pela auditoria em `docs/validation.md`. No aplicativo, abra **Laboratório**, mantenha o intervalo padrão e clique em **Executar varredura**.

> A reprodução começa no README. O aplicativo usa Node.js 20 ou superior. O package.json reúne os comandos, e o manifesto descreve como executar e verificar a entrega. O comando npm test roda a suíte completa. Também há um comando de testes mínimos que pode ser executado sem os dados da planilha. Os testes conferem as integrais, a ortogonalidade, a contagem de elétrons, a equação de Roothaan e a varredura. A auditoria registra a comparação com a aula e a planilha do professor Augusto Batagin Neto e com um cálculo publicado em PySCF. Em um vírgula quatro bohr, a energia total calculada é de aproximadamente menos um vírgula um um sete hartree.
>
> Aqui no Laboratório, o programa resolve o problema em várias distâncias. Ele identifica a amostra de menor energia e, quando existem vizinhos convergidos dos dois lados, refina o mínimo. No intervalo padrão, a distância do mínimo fica em cerca de um vírgula três quatro seis bohr. Posso investigar essa geometria no próprio app e exportar os valores.

## 5:05–6:15 · Ética, segurança e limites

**Na tela** — Mantenha a curva visível. Depois mostre o escopo do modelo no glossário ou a nota de dissociação em `docs/validation.md`.

> O cálculo roda localmente no navegador. Ele dispensa conta, chaves de acesso e envio das entradas a um serviço de IA. A exportação salva os dados do cálculo quando o usuário a solicita. A auditoria identifica as referências e registra onde a comparação exige cuidado. Por exemplo, na aba de orbitais da planilha, algumas fórmulas apontam para as coordenadas da linha seguinte. A comparação documenta esse alinhamento.
>
> Há também um limite físico que importa. A curva representa o H₂ dentro da aproximação RHF/STO-3G. Em grandes distâncias, o cálculo pode convergir e ainda descrever mal a separação em dois átomos. A validação feita aqui cobre o cálculo e suas referências. O benefício para a aprendizagem ainda pode ser investigado com estudantes. O que o HF Explorer já permite demonstrar é o caminho entre uma hipótese sobre a molécula, a equação usada e o número que aparece na tela.
