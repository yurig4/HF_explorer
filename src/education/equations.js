const row = (...items) => '<mrow>' + items.join('') + '</mrow>';
const fixed = text => '<mtext>' + text + '</mtext>';
const operator = text => '<mo>' + text + '</mo>';

// The lesson strings are fixed source content. Separate tokens so browsers
// space operators and render identifiers, indices and powers as mathematics.
function terms(source) {
  return source.match(/\p{L}|\d+(?:[.,]\d+)?|[^\s]/gu).map(token => {
    const tag = /^\d/.test(token) ? 'mn' : /^\p{L}/u.test(token) ? 'mi' : 'mo';
    return '<' + tag + '>' + token + '</' + tag + '>';
  }).join('');
}
const group = value => row(typeof value === 'string' && value.startsWith('<') ? value : terms(value));
const frac = (a,b) => '<mfrac>' + group(a) + group(b) + '</mfrac>';
const sup = (a,b) => '<msup>' + group(a) + group(b) + '</msup>';
const sub = (a,b) => '<msub>' + group(a) + group(b) + '</msub>';
const indexed = (a,i,j) => '<msubsup>' + group(a) + group(i) + group(j) + '</msubsup>';
const root = a => '<msqrt>' + group(a) + '</msqrt>';
const sum = indices => '<munder>' + operator('∑') + group(indices) + '</munder>';
const integral = '<msubsup>' + operator('∫') + group('0') + group('1') + '</msubsup>';
const wrap = (a,b,body) => operator(a) + body + operator(b);
const par = body => wrap('(',')',body);
const abs2 = body => sup(wrap('|','|',body),'2');
const call = (name,argument) => name + par(argument);
const equals = operator('=');
const id = terms;
const dot = operator('·');
const comma = operator(',');
const energy = id('E');
const boys = sub('F','0');
const weight = i => sub('d',i) + sub('N',i);
const primitive = (symbol,indices) => indexed(symbol,indices,fixed('prim'));
const centers = ['A','B'];
const eri = (left,right) => par(id(left) + operator('|') + id(right));
const occupancy = sub('C',fixed('ocup'));
const Etotal = sub(energy,fixed('total'));
const En = sub(energy,'N');
const Ee = sub(energy,'e');

export const equations = [
  [
    ['Posições dos núcleos', sup('x','A') + equals + operator('−') + frac('R','2') + comma + sup('x','B') + equals + operator('+') + frac('R','2')],
    ['Cargas nucleares e número de elétrons', sup('Z','A') + equals + sup('Z','B') + equals + id('1') + comma + sub('N','e') + equals + id('2')],
  ],
  [
    ['Contração das três gaussianas', call(sup('φ','A'),id('r')) + equals + sum('i') + weight('i') + call(fixed('exp'),operator('−') + sub('α','i') + abs2(id('r−') + sup('R','A')))],
    ['Normalização de cada primitiva', sub('N','i') + equals + sup(par(frac(id('2') + sub('α','i'),'π')),frac('3','4'))],
  ],
  [
    ['Expoente do produto e expoente reduzido', id('p=α+β') + comma + id('μ=') + frac(id('α')+id('β'),'p')],
    ['Centro do produto', id('P=') + frac(id('α')+dot+id('A+β')+dot+id('B'),'p')],
    ['Fator que depende da separação dos centros', id('K=') + call(fixed('exp'),id('−μ') + abs2(id('A−B')))],
  ],
  [
    ['Sobreposição de duas primitivas sem normalização', primitive('S','ij') + equals + id('K') + sup(par(frac('π','p')),frac('3','2'))],
    ['Sobreposição entre as funções de base μ e ν', sub('S','μν') + equals + sum('i,j') + weight('i') + weight('j') + primitive('S','ij')],
  ],
  [
    ['Integral cinética primitiva', primitive('T','ij') + equals + id('μ') + par(id('3−2μ') + abs2(id('A−B'))) + primitive('S','ij')],
    ['Contração para as funções de base μ e ν', sub('T','μν') + equals + sum('i,j') + weight('i') + weight('j') + primitive('T','ij')],
  ],
  [
    ['Integral primitiva de atração pelo núcleo C', indexed('V','ij',fixed('C, prim')) + equals + operator('−') + sup('Z','C') + frac('2π','p') + id('K') + call(boys,id('t'))],
    ['Argumento e definição da função de Boys', id('t=p') + abs2(id('P−C')) + comma + call(boys,id('t')) + equals + integral + call(fixed('exp'),id('−t') + sup('u','2')) + id('d') + id('u')],
    ['Contração para as funções de base μ e ν', indexed('V','μν','C') + equals + sum('i,j') + weight('i') + weight('j') + indexed('V','ij',fixed('C, prim'))],
  ],
  [
    ['Integral de repulsão entre quatro primitivas sem normalização', sub(eri('ij','kl'),fixed('prim')) + equals + frac(id('2') + sup('π',frac('5','2')),id('p') + id('q') + root('p+q')) + sub('K','ij') + sub('K','kl') + call(boys,id('t'))],
    ['Argumento da função de Boys', id('t=') + frac(id('p')+id('q'),'p+q') + abs2(id('P−Q'))],
    ['Integral contraída na notação química', eri('μν','λσ') + equals + sum('i,j,k,l') + sub('w','i') + sub('w','j') + sub('w','k') + sub('w','l') + sub(eri('ij','kl'),fixed('prim'))],
  ],
  [
    ['Soma por elemento de matriz', sub('H','μν') + equals + sub('T','μν') + centers.map(c=>operator('+') + indexed('V','μν',c)).join('')],
  ],
  [
    ['Equação de Roothaan na base original', id('FC=SCε')],
    ['Decomposição espectral da sobreposição', id('S=U') + id('s') + sup('U','T')],
    ['Construção da transformação de Löwdin', id('X=U') + sup('s',operator('−') + frac('1','2')) + sup('U','T')],
    ['Verificação na base transformada', sup('X','T') + id('S') + id('X=I')],
  ],
  [
    ['1. Campo médio a partir da densidade de entrada', sub('G','μν') + equals + sum('λ,σ') + sub('P','λσ') + wrap('[',']',eri('μν','λσ') + operator('−') + frac('1','2') + eri('μλ','νσ'))],
    ['2. Matriz de Fock e mudança de base', id('F=H+G') + comma + id('F′=') + sup('X','T') + par(id('F') + id('X'))],
    ['3. Diagonalização na base ortonormal', id('F′') + id('C′=') + id('C′') + id('ε')],
    ['4. Coeficientes na base original e densidade de saída', id('C=X') + id('C′') + comma + sub('P',fixed('novo')) + equals + id('2') + occupancy + sup(occupancy,'T')],
  ],
  [
    ['Orbital molecular como combinação de funções de base', call(sub('ψ','k'),id('r')) + equals + indexed('C','k','A') + call(sup('φ','A'),id('r')) + operator('+') + indexed('C','k','B') + call(sup('φ','B'),id('r'))],
    ['Densidade eletrônica do orbital duplamente ocupado', call(id('ρ'),id('r')) + equals + id('2') + abs2(call(sub('ψ',fixed('ocup')),id('r')))],
  ],
  [
    ['Energia eletrônica', Ee + equals + frac('1','2') + sum('μ,ν') + sub('P','μν') + par(sub('H','μν') + operator('+') + sub('F','μν'))],
    ['Repulsão nuclear no H₂', En + equals + frac(sup('Z','A') + sup('Z','B'),'R') + equals + frac('1','R')],
    ['Energia total', Etotal + equals + Ee + operator('+') + En],
  ],
  [
    ['Energia total em cada geometria', call(id('E'),id('R')) + equals + Ee + wrap('[',']',sub('P',fixed('SCF')) + comma + id('R')) + operator('+') + frac('1','R')],
    ['Distância de equilíbrio estimada pela busca numérica', sub('R','e') + operator('≈') + '<munder>' + fixed('arg min') + group('R') + '</munder>' + call(id('E'),id('R'))],
  ],
];

export const displayMath = content => '<math display="block">' + row(content) + '</math>';
export { id, sub, sup, indexed, frac, root, sum, fixed, par, abs2, call, primitive, eri, Etotal, En, Ee, boys as boysSymbol };
