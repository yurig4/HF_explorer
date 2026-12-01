const primitiveIndices = ['i, j','Índices das primitivas gaussianas dos dois fatores. Cada índice percorre três valores.'];
const weight = ['dᵢ, dⱼ','Coeficientes de contração das primitivas. São adimensionais.'];
const norm = ['Nᵢ, Nⱼ','Constantes de normalização das primitivas, em a₀⁻³ᐟ².'];
const indices = ['μ, ν','Índices das funções de base contraídas, uma em cada centro.'];
const centers = ['A, B','Posições dos centros das duas gaussianas, em bohr. No motor, os centros estão sobre o eixo x.'];
const sumExp = ['p','Soma dos expoentes do primeiro par de gaussianas, em a₀⁻².'];
const reduced = ['μ','Expoente reduzido αβ/p, em a₀⁻². Nesta fórmula, μ é um expoente.'];
const productCenter = ['P','Centro do produto do primeiro par, em bohr. Nesta etapa, P é uma posição.'];
const factor = ['K','Fator adimensional do produto gaussiano que depende da separação dos centros.'];
const overlapPrimitive = ['Sᵢⱼᵖʳⁱᵐ','Integral de sobreposição de duas gaussianas sem normalização, em a₀³.'];
const boys = ['F₀(t)','Função de Boys de ordem zero. Seu valor é adimensional.'];
const t = ['t','Argumento adimensional da função de Boys.'];
const density = ['P','Matriz de densidade na base original. Seus elementos são adimensionais.'];
const core = ['H','Matriz do Hamiltoniano de caroço, em Eₕ.'];
const fock = ['F','Matriz de Fock na base original, em Eₕ.'];
const distances = ['R','Distância internuclear, em bohr (a₀).'];

export const explanations = [
  {
    idea:'Os dois prótons ficam em lados opostos do ponto médio. Isso permite comparar os centros A e B na mesma escala e observar a simetria da molécula.',
    role:'A geometria entra em todos os cálculos seguintes. A uma distância menor, as funções centradas nos núcleos tendem a se sobrepor mais, enquanto a repulsão entre os prótons aumenta.',
    observe:'Altere R no topo. Confira as coordenadas dos núcleos e observe que o ponto médio continua em zero.',
    symbols:[distances,['xᴬ, xᴮ','Coordenadas dos núcleos ao longo do eixo da ligação, em bohr. As demais coordenadas são zero.'],['Zᴬ, Zᴮ','Números atômicos dos núcleos. Cada próton tem carga +e.'],['Nₑ','Número de elétrons da molécula neutra.']],
  },
  {
    idea:'Uma única gaussiana representa com pouca flexibilidade o perfil do orbital 1s. A STO-3G aproxima esse perfil somando três gaussianas centradas no mesmo núcleo.',
    role:'Um expoente maior gera uma primitiva mais concentrada perto do núcleo. O peso de contração define quanto essa primitiva contribui para a função de base usada no SCF.',
    observe:'Compare os três expoentes na tabela numérica. Depois veja, em Orbitais, como as três parcelas formam φᴬ e φᴮ em um ponto do espaço.',
    symbols:[['φᴬ(r)','Função de base contraída no núcleo A, em a₀⁻³ᐟ². A função em B é construída da mesma forma.'],['r, Rᴬ','Posição do elétron e posição do núcleo A, em bohr.'],['i','Índice da primitiva, de 1 a 3.'],['αᵢ','Expoente da primitiva, em a₀⁻².'],['dᵢ','Coeficiente de contração adimensional.'],['Nᵢ','Constante de normalização da gaussiana, em a₀⁻³ᐟ².'],['π, exp','Constante pi e função exponencial.']],
  },
  {
    idea:'O centro da gaussiana produto é uma média das posições dos dois centros ponderada pelos expoentes. Se um expoente for maior, o produto se desloca para o centro dessa primitiva.',
    role:'Essa identidade transforma um produto de duas funções em uma gaussiana que pode ser integrada. Ela é usada na sobreposição, na atração nuclear e nas integrais de repulsão eletrônica.',
    observe:'Selecione AB e compare g₁ × g₃ com g₃ × g₁. O centro do produto muda de lado, enquanto o fator K permanece igual.',
    symbols:[['α, β','Expoentes das duas primitivas, em a₀⁻².'],centers,sumExp,reduced,productCenter,factor,['exp','Função exponencial.']],
  },
  {
    idea:'Os elementos diagonais de S medem a normalização de cada função. O termo entre A e B mede quanto as duas funções compartilham a mesma região do espaço.',
    role:'A base atômica tem sobreposição entre os centros. O SCF precisa considerar essa sobreposição ao normalizar os orbitais e mudar para uma base ortonormal.',
    observe:'Compare os elementos AA e AB da matriz. Aumente R e observe a diminuição de S<sub>AB</sub>.',
    symbols:[['S<sub>μν</sub>','Sobreposição adimensional entre as funções contraídas μ e ν.'],indices,overlapPrimitive,
      ['i, j','Primitivas das funções de base μ e ν, respectivamente. Cada índice percorre três valores.'],weight,norm,sumExp,factor,['π','Constante pi.']],
  },
  {
    idea:'O operador cinético depende da curvatura das funções da base. Primitivas estreitas variam mais depressa perto do núcleo, o que afeta a contribuição cinética.',
    role:'A matriz T entra com as matrizes de atração nuclear no Hamiltoniano de caroço. Cada elemento resulta da soma das contribuições dos pares de primitivas.',
    observe:'Abra AA e compare os pares g₁ × g₁ e g₃ × g₃. Examine o efeito dos expoentes e dos pesos sobre a parcela final.',
    symbols:[['T<sub>μν</sub>','Elemento de matriz do operador cinético entre as funções contraídas μ e ν, em Eₕ.'],indices,
      ['Tᵢⱼᵖʳⁱᵐ','Integral cinética sem normalização, em Eₕ a₀³.'],overlapPrimitive,
      ['i, j','Primitivas das funções de base μ e ν, respectivamente. Cada índice percorre três valores.'],weight,norm,reduced,centers],
  },
  {
    idea:'Cada próton atrai um elétron. Separar Vᴬ de Vᴮ permite acompanhar como a posição de cada núcleo atrator altera o valor da integral.',
    role:'A expressão usa a distância entre o núcleo atrator e o centro da gaussiana produto. A função de Boys incorpora esse efeito no cálculo coulombiano.',
    observe:'Compare Vᴬ e Vᴮ para o elemento AA. A atração pelo próprio centro A costuma ter magnitude maior nessa geometria.',
    symbols:[['Vᶜᵢⱼᵖʳⁱᵐ, Vᶜμν','Integral primitiva sem normalização, em Eₕ a₀³, e elemento contraído, em Eₕ, para o núcleo C.'],['C, Zᶜ','Posição do núcleo atrator, em bohr, e seu número atômico. C pode ser A ou B.'],primitiveIndices,indices,weight,norm,sumExp,productCenter,factor,t,boys,['u, exp, π','Variável adimensional de integração entre 0 e 1, função exponencial e constante pi.']],
  },
  {
    idea:'Uma integral de repulsão eletrônica compara dois produtos de funções da base, um para cada coordenada eletrônica. Cada produto tem seu próprio centro e sua própria distribuição espacial.',
    role:'Essas integrais entram como termos de Coulomb e de troca na matriz de Fock. Em cada posição do tensor, quatro índices identificam as funções contraídas e 81 quartetos de primitivas contribuem para o valor.',
    observe:'Compare (AA|AA), com os dois pares no mesmo centro, e (AA|BB), com um par em cada centro. Abra as parcelas e veja como a separação entre P e Q afeta o argumento de Boys.',
    symbols:[
      ['(ij|kl)ₚᵣᵢₘ','Integral de repulsão entre quatro gaussianas primitivas sem normalização, em Eₕ a₀⁶.'],
      ['(μν|λσ)','Integral contraída, em Eₕ. μ, ν, λ e σ identificam funções de base em A ou B.'],
      ['i, j, k, l','Índices das primitivas. i e j formam o primeiro par, k e l formam o segundo.'],
      ['wᵢ, wⱼ, wₖ, wₗ','Pesos dN das quatro primitivas, em a₀⁻³ᐟ².'],
      ['p, q','Soma dos expoentes do primeiro e do segundo par, em a₀⁻².'],
      ['P, Q','Centros dos dois produtos gaussianos, em bohr.'],
      ['Kᵢⱼ, Kₖₗ','Fatores adimensionais dos produtos gaussianos do primeiro e do segundo par.'],
      t,boys,['π','Constante pi.'],
    ],
  },
  {
    idea:'O Hamiltoniano de caroço descreve um elétron se movendo no campo dos núcleos fixos. Cada elemento combina a contribuição cinética com as duas atrações nucleares.',
    role:'Na primeira iteração, o programa usa densidade de entrada nula e o campo médio eletrônico é zero. Por isso, a primeira matriz de Fock coincide com H.',
    observe:'Selecione o elemento AB de H e acompanhe a soma das contribuições de T, Vᴬ e Vᴮ nessa posição. Depois compare H com F na primeira iteração do SCF.',
    symbols:[indices,['Hμν','Elemento do Hamiltoniano de caroço, em Eₕ.'],['Tμν','Elemento da energia cinética eletrônica, em Eₕ.'],['Vᴬμν, Vᴮμν','Elementos de atração eletrônica pelos núcleos A e B, em Eₕ.']],
  },
  {
    idea:'As funções em A e B se sobrepõem. Löwdin combina e reescala essas funções de modo que a matriz de sobreposição da base transformada seja a identidade.',
    role:'Na equação de Roothaan, S aparece porque as funções da base original se sobrepõem. A transformação de Löwdin produz uma base ortonormal na qual o SCF usa uma diagonalização simétrica comum. Os coeficientes voltam para a base original pela mesma matriz X.',
    observe:'Compare S com o teste XᵀSX. A primeira matriz exibe sobreposição fora da diagonal. A segunda tem diagonal unitária e termos fora da diagonal próximos de zero.',
    symbols:[fock,['C','Matriz adimensional dos coeficientes dos orbitais na base original.'],['ε','Matriz diagonal das energias orbitais, em Eₕ.'],
      ['S','Matriz adimensional de sobreposição da base original.'],['U, Uᵀ','Matriz cujas colunas são os autovetores de S e sua transposta.'],['s, s⁻¹ᐟ²','Matriz diagonal dos autovalores de S e dos inversos de suas raízes quadradas.'],['X, Xᵀ','Transformação simétrica de Löwdin e sua transposta.'],['I','Matriz identidade. As matrizes da transformação de Löwdin são adimensionais.']],
  },
  {
    idea:'O SCF procura uma densidade que reproduza os orbitais dos quais ela própria foi construída. Cada iteração começa com uma densidade, calcula o campo médio e gera outra densidade.',
    role:'No H₂, um único orbital espacial ocupado acomoda os dois elétrons. Por simetria, seus coeficientes podem se estabilizar cedo. A energia ainda precisa passar pelo critério de convergência.',
    observe:'No Passo a passo, compare P de entrada, P de saída e ΔE nas primeiras iterações. Na primeira, G é nula e F é igual a H.',
    symbols:[
      ['μ, ν, λ, σ','Índices das funções de base em A ou B. λ e σ são somados para cada elemento Gμν.'],
      ['Pλσ, Pnovo','Elemento da densidade de entrada e matriz de densidade de saída.'],
      ['Gμν, G','Elemento e matriz do campo médio eletrônico, em Eₕ.'],core,fock,
      ['(μν|λσ), (μλ|νσ)','Integrais de repulsão em Eₕ. Na construção de G, entram como Coulomb e troca, respectivamente.'],
      ['X, Xᵀ','Transformação adimensional de Löwdin e sua transposta.'],
      ['F′','Matriz de Fock na base ortonormal, em Eₕ.'],
      ['C′, C','Matrizes adimensionais dos coeficientes orbitais na base ortonormal e na base original.'],
      ['ε','Matriz diagonal das energias orbitais, em Eₕ.'],
      ['Cocup, Cocupᵀ','Coluna de C do orbital ocupado e sua transposta. O fator 2 conta os dois elétrons desse orbital.'],
    ],
  },
  {
    idea:'Os coeficientes do orbital ligante combinam as duas contribuições em fase. Para o antiligante, as contribuições têm sinais opostos e se cancelam no plano médio.',
    role:'O orbital ocupado determina a densidade eletrônica do H₂ neste modelo. O orbital virtual permite comparar a forma, o nó e a energia com os do orbital ocupado.',
    observe:'Avalie x = y = z = 0 no Numérico. Compare a amplitude de ψg com o valor de ψu no nó. Alterne o gráfico entre amplitude e densidade.',
    symbols:[['r','Posição de avaliação, em bohr.'],['k','Índice do orbital molecular.'],['ψₖ, ψocup','Função de onda do orbital k e do orbital ocupado, em a₀⁻³ᐟ².'],['Cᴬₖ, Cᴮₖ','Coeficientes adimensionais das funções de base A e B no orbital k.'],['φᴬ, φᴮ','Funções de base contraídas, em a₀⁻³ᐟ².'],['ρ','Densidade eletrônica em a₀⁻³. O fator 2 vem da dupla ocupação.']],
  },
  {
    idea:'A energia eletrônica inclui a atração pelos prótons, a cinética e a interação eletrônica. Para obter a energia da molécula, soma-se também a repulsão entre os núcleos fixos.',
    role:'As energias obtidas para diferentes distâncias definem a curva de energia potencial. Cada ponto usa o SCF da sua própria geometria.',
    observe:'Abra as parcelas de Eₑ e siga os valores de P, H e F até o SCF. Depois aumente R e veja como a contribuição nuclear diminui.',
    symbols:[indices,['Eₑ, Eᴺ, Etotal','Energia eletrônica, repulsão nuclear e energia total, em Eₕ.'],density,core,fock,['Zᴬ, Zᴮ','Números atômicos dos núcleos. Ambos valem 1 no H₂.'],distances],
  },
  {
    idea:'A distâncias muito curtas, a repulsão nuclear aumenta. Ao afastar demais os centros, perde-se estabilização da ligação. O mínimo indica a geometria de equilíbrio prevista pelo modelo.',
    role:'A varredura compara resultados de SCF independentes. O refinamento local investiga a vizinhança da melhor amostra. A estimativa depende do intervalo escolhido.',
    observe:'Faça uma varredura e compare a menor amostra com o mínimo refinado. Use a geometria refinada para inspecionar as matrizes e a energia correspondente.',
    symbols:[distances,['E(R), Eₑ','Energia total na distância R e sua contribuição eletrônica, em Eₕ.'],['P de SCF','Densidade autoconsistente calculada em cada R.'],['1/R','Repulsão nuclear em Eₕ, com R em bohr e dois prótons.'],['Rₑ, arg min','Distância de equilíbrio estimada, em bohr, e operação de localizar o valor de R que minimiza E(R).']],
  },
];
