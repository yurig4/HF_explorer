
import { BASIS, boys } from '../core/gaussian.js';
import { ERI_KEYS } from '../core/integrals.js';
import { equations, id, sub, sup, indexed, frac, root, sum, fixed, abs2, call, primitive, boysSymbol } from '../education/equations.js';
import { button, go, fmt, eq, panel, details, stats, table, matrix, eriName, input, quantity, signedTerm } from './components.js';

const ao = ['A', 'B'];
export const symbols = { S:'S', T:'T', VA:'Vᴬ', VB:'Vᴮ', H:'H', pair:'Produto' };
export const stageFor = { pair:2, S:3, T:4, VA:5, VB:5, H:7 };
const unit = key => key === 'S' ? 'adimensional' : 'Eₕ';
const valueUnit = key => key === 'S' ? '' : 'energy';
const formula = (stage, index = 0) => equations[stage][index][1];
const evaluated = (expression, value, units, power) => expression + id('=') + quantity(value, units, power);
const attractionPrimitive = indexed('V','ij',fixed('C, prim'));
const boysAtT = call(boysSymbol,id('t'));
const pairWeight = (i,j) => sub('d',i) + sub('N',i) + sub('d',j) + sub('N',j);
const contributions = ['T','VA','VB'];
const coreSum = values => values.map(signedTerm).join(id('+'));
const pairTable = (P, Q) => {
  const rows = [P, Q].filter(Boolean).map((p, i) => [
    i ? 'k,l' : 'i,j', p.i + ', ' + p.j, fmt(p.A), fmt(p.B), fmt(p.a.alpha), fmt(p.b.alpha),
    fmt(p.a.d), fmt(p.b.d), fmt(p.a.norm), fmt(p.b.norm), fmt(p.p), fmt(p.mu),
    fmt(p.center), fmt(p.K), fmt(p.weight),
  ]);
  return eq(...equations[2].map(([,math]) => math), id('w=') + pairWeight('i','j')) +
    table(['Par','Primitivas','Centro 1 (a₀)','Centro 2 (a₀)','α₁ (a₀⁻²)','α₂ (a₀⁻²)','d₁','d₂','N₁ (a₀⁻³ᐟ²)','N₂ (a₀⁻³ᐟ²)','p ou q (a₀⁻²)','μ (a₀⁻²)','P ou Q (a₀)','K','Peso (a₀⁻³)'], rows) +
    go('Ver parâmetros STO-3G', 1);
};
export function basisView() {
  return panel('Parâmetros das primitivas 1s', table(['Primitiva','α (a₀⁻²)','d (adimensional)','N (a₀⁻³ᐟ²)'],
    BASIS.map(({ alpha, d, norm }, i) => ['g' + (i + 1), fmt(alpha), fmt(d), fmt(norm)])) +
    '<p class="muted">Fonte dos parâmetros de H molecular na geometria de referência. Aula, p. 28 e planilha, SCF!B3:C5. A escala de ζ = 1,24 já está incorporada nos expoentes.</p>');
}

export function oneView(result, state) {
  const { one, oneTerms } = result;
  const keys = ({ 2:[], 3:['S'], 4:['T'], 5:['VA','VB'], 7:['H','T','VA','VB'] })[state.stage];
  const { oneKey: key, row: i, col: j } = state;
  const label = ao[i] + ao[j];
  const t = oneTerms[i][j];
  const term = t[state.primitive];
  const set = (key, i, j) => 'one:' + key + ':' + i + ':' + j;
  const overview = keys.length ? '<div class="matrix-grid">' +
    keys.map(k => matrix(symbols[k], one[k], unit(k) + ' · linhas e colunas na base A/B', 'one:' + k)).join('') + '</div>' : '';
  const selector = '<div class="actions">' + [0, 1].flatMap(a => [0, 1].map(b =>
    button(ao[a] + ao[b], set(key, a, b), 'aria-pressed="' + (a === i && b === j) + '"'))).join('') + '</div>';
  const rows = t.map((term, index) => [
    button('g' + term.P.i + ' × g' + term.P.j, 'primitive:' + index, 'aria-pressed="' + (state.primitive === index) + '"'),
    fmt(term.P.p), fmt(term.P.center), fmt(term.P.K),
    ...(key === 'pair' ? [] : [fmt(term[key])]),
  ]);
  const derivation = {
    pair: () => '',
    S: () => eq(evaluated(formula(3), term.rawS, '', 3),
      evaluated(id('w×') + primitive('S','ij'), term.S)),
    T: () => eq(evaluated(formula(4), term.rawT, 'energy', 3),
      evaluated(abs2(id('A−B')), term.P.distance2, '', 2),
      evaluated(id('w×') + primitive('T','ij'), term.T, 'energy')),
    VA: () => attraction(term.VA, term.A),
    VB: () => attraction(term.VB, term.B),
    H: () => eq(evaluated(id('T+') + sup('V','A') + id('+') + sup('V','B') + id('=') +
      coreSum(contributions.map(k => term[k])), term.H, 'energy')),
  }[key]();
  const matrixElement = key.startsWith('V') ? indexed('V',label,key[1]) : sub(symbols[key],label);
  const total = key === 'pair' ? '' : eq(evaluated(matrixElement + id('=') + sum('i,j') +
    fixed('parcela'), one[key][i][j], valueUnit(key)));
  const links = key === 'H' ? '<h4>Parcelas do par selecionado</h4>' +
    '<p class="muted">Antes de abrir as parcelas de atração, preveja qual delas tem maior magnitude para este par. Compare os módulos e relacione a diferença com a posição de cada núcleo.</p>' +
    '<div class="actions">' +
    [['T','Cinética'],['VA','Atração pelo núcleo A'],['VB','Atração pelo núcleo B']].map(([k, name]) =>
      button(name + ' · ' + symbols[k] + '<sub>' + label + '</sub>', 'core-term:' + k)).join('') +
    '</div>' : '';
  const termFormula = key === 'H' ? details('Conferir a soma das três parcelas', derivation) : derivation;
  const back = state.coreOrigin ? '<div class="actions">' +
    button('Voltar à soma','return-core') + '</div>' : '';
  return overview + panel('Memória de cálculo · ' + symbols[key] + '<sub>' + label + '</sub>',
    '<p>Os índices A e B selecionam os centros das funções contraídas. Selecione um par de primitivas para ver sua origem.</p>' +
    selector + total +
    (key === 'H' ? eq(evaluated(matrixElement + id('=') + coreSum(contributions.map(k => one[k][i][j])), one.H[i][j], 'energy')) : '') +
    details('9 combinações primitivas', table(['Par','p (a₀⁻²)','Centro P (a₀)','K',...(key === 'pair' ? [] : ['Parcela (' + unit(key) + ')'])], rows), true) +
    '<div id="trace-target" tabindex="-1"><h3>Par selecionado · g' + term.P.i + ' × g' + term.P.j + '</h3>' +
    back + links + termFormula + pairTable(term.P) + '</div>');
}

function attraction(value, term) {
  return eq(evaluated(id('t=p') + abs2(id('P−C')), term.argument),
    evaluated(boysAtT, term.F0) + id(',') + evaluated(id('C'), term.nucleus, '', 1),
    evaluated(formula(5), term.raw, 'energy', 3),
    evaluated(id('w×') + attractionPrimitive, value, 'energy'));
}

export function twoView(result, state) {
  const { eri, eriTerm, boysArgument } = state;
  const entries = result.twoTerms[eri], term = entries[eriTerm];
  const pairs = ['AA','AB','BA','BB'];
  const tensor = table(['μν / λσ', ...pairs], pairs.map(a => [a, ...pairs.map(b => {
    const k = a + b;
    return button(fmt(result.two[k], 6), 'eri:' + k, 'aria-pressed="' + (k === eri) +
      '" aria-label="' + eriName(k) + ' = ' + fmt(result.two[k]) + ' Eₕ" style="--heat:' + Math.round(65 * result.two[k] / Math.max(...Object.values(result.two))) + '%"');
  })]));
  const options = ERI_KEYS.map(k => '<option value="' + k + '" ' + (k === eri ? 'selected' : '') + '>' + eriName(k) + '</option>');
  const rows = entries.map(({P,Q,argument,F0,value}, i) => [
    button([P.i,P.j,Q.i,Q.j].join(', '), 'eriterm:' + i, 'aria-pressed="' + (i === eriTerm) + '"'),
    fmt(P.p), fmt(Q.p), fmt(P.K), fmt(Q.K), fmt(P.center), fmt(Q.center), fmt(argument), fmt(F0), fmt(value),
  ]);
  return '<div class="grid">' + panel('Integral selecionada',
    '<label for="eri">Índices de base </label><select id="eri">' + options.join('') + '</select>' +
    '<p class="metric">' + eriName(eri) + ' = ' + fmt(result.two[eri]) + ' Eₕ</p><p>Somatório de 81 parcelas com pesos de contração.</p>') +
    panel('Tensor de repulsão · Eₕ', '<div class="tensor">' + tensor + '</div><small>Linhas e colunas representam os dois pares de funções da base.</small>') + '</div>' +
    panel('Contribuições primitivas', details('81 combinações (3 × 3 × 3 × 3)', table(
      ['i,j,k,l','p (a₀⁻²)','q (a₀⁻²)','Kᵢⱼ','Kₖₗ','P (a₀)','Q (a₀)','t','F₀(t)','Parcela (Eₕ)'], rows), state.eriOpen) +
      '<div id="trace-target" tabindex="-1"><h3>Quarteto selecionado · ' + [term.P.i,term.P.j,term.Q.i,term.Q.j].join(', ') + '</h3>' +
      pairTable(term.P,term.Q) +
      eq(evaluated(formula(6,1), term.argument), evaluated(boysAtT, term.F0),
        evaluated(id('A=') + frac(id('2') + sup('π',frac('5','2')),id('pq') + root('p+q')), term.prefactor, 'energy', 6),
        evaluated(id('A') + sub('K','ij') + sub('K','kl') + boysAtT, term.raw, 'energy', 6),
        evaluated(fixed('Parcela') + id('=') + sub('w','ij') + sub('w','kl') + id('×') + fixed('integral primitiva'),
          term.value, 'energy')) + '</div>') +
    '<div class="panel stacked"><h2>Função de Boys</h2><form id="boys-form">' + input('boys-value','Argumento t',boysArgument) +
    '<button>Avaliar F₀</button></form>' + stats([['F₀(t) · adimensional',fmt(boys(boysArgument))]]) +
    '<canvas id="boys-plot" class="plot" width="720" height="235" role="img" aria-label="Função de Boys decrescente de acordo com o argumento"></canvas>' +
    '<p class="muted">F₀(0) = 1. Para t &lt; 32, o motor usa uma série de termos positivos. A partir desse limiar usa √(π/t)/2, desprezando uma cauda inferior a 2 × 10⁻¹⁶.</p></div>';
}
