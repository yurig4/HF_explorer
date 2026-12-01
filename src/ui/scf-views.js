
import { equations, id, sub, sup, frac, root, fixed, par, call, Etotal, En, Ee } from '../education/equations.js';
import { button, go, fmt, eq, panel, details, stats, table, matrix, eriName, number, quantity, signedTerm } from './components.js';

const sym = {
  P:'P de entrada', G:'G · campo médio', F:'F · Fock', FX:'FX', transformed:'F′ · XᵀFX',
  eps:'ε · energias orbitais', Cp:'C′ · base ortonormal', C:'C · base original', Pout:'P de saída',
};
const keys = Object.keys(sym);
const units = { P:'adimensional', Pout:'adimensional', Cp:'adimensional', C:'adimensional' };
const base = ['A','B'], orth = ['1','2'], orbs = ['σg','σu'];
const axes = {
  FX:[orth,base], transformed:[orth,orth], eps:[orbs,orbs], Cp:[orbs,orth], C:[orbs,base],
};
const diag = ([a,b]) => [[a,0],[0,b]];
const product = (l, r, i, j) => eq(signedTerm(l[i][0]) + id('×') + signedTerm(r[0][j]) +
  id('+') + signedTerm(l[i][1]) + id('×') + signedTerm(r[1][j]));
const evaluated = (formula, value, unit) => formula + id('=') + quantity(value, unit);
const lessonEquation = (stage, index) => equations[stage][index][1];
const fPrime = indices => sub(id('F′'),indices);

export function lowdinView(result, state) {
  const { spectrum, factors, scaled, X, check } = result.orthogonalization;
  const { row:i, col:j } = state;
  return stats(spectrum.values.map((s, i) => ['Autovalor s' + (i + 1) + ' · adimensional', fmt(s) + ' → s⁻¹ᐟ² = ' + fmt(factors[i])])) +
    '<div class="matrix-grid">' +
    matrix('U · autovetores de S',spectrum.vectors,'adimensional',null,orth,base) +
    matrix('U s⁻¹ᐟ²',scaled,'adimensional',null,orth,base) +
    matrix('X · transformação de Löwdin',X,'adimensional','lowdin',orth,base) +
    matrix('XᵀSX · teste da ortogonalização',check,'adimensional',null,orth,orth) + '</div>' +
    panel('Origem de X · linha ' + base[i] + ', coluna ' + orth[j], product(scaled,
      [[spectrum.vectors[0][0],spectrum.vectors[1][0]],[spectrum.vectors[0][1],spectrum.vectors[1][1]]], i,j) +
      '<p>Resultado adimensional = <strong>' + fmt(X[i][j]) + '</strong>.</p>' + go('Investigar S',3));
}

export function scfView(result, state) {
  const h = result.history[state.iteration];
  const { operation:key, row:i, col:j } = state;
  const actions = '<div class="actions">' +
    button('Reiniciar','iteration:0') + button('Iteração anterior','iteration:' + (state.iteration - 1), state.iteration === 0 ? 'disabled' : '') +
    button('Próxima iteração','iteration:' + (state.iteration + 1), state.iteration === result.history.length - 1 ? 'disabled' : '') +
    '<label for="iteration">Inspecionar iteração</label><select id="iteration">' +
    result.history.map((step, k) => '<option value="' + k + '" ' + (state.iteration === k ? 'selected' : '') + '>' + step.iteration + '</option>').join('') +
    '</select></div>';
  const operationButtons = keys.map(k => button(sym[k], 'operation:' + k + ':0:0', 'aria-pressed="' + (k === key) + '"')).join('');
  const shown = state.mode === 1 ? [key] : keys;
  const matrices = shown.map(k => matrix(sym[k], k === 'eps' ? diag(h.eps) : h[k], units[k] ?? 'Eₕ',
    'operation:' + k, ...(axes[k] ?? [base,base]))).join('');
  const history = table(['Quadro','ΔP máx.','‖ΔP‖F','ΔE (Eₕ)','Eₑ (Eₕ)','Repulsão nuclear (Eₕ)','Energia molecular (Eₕ)'],
    result.history.map((step,k) => [
      button(step.iteration,'iteration:' + k) + ' · ' + frameLabel(result,step),
      fmt(step.deltaP),fmt(step.densityFrobenius),fmt(step.deltaE),
      fmt(step.iteration === 1 ? null : step.electronic),fmt(step.nuclear),fmt(step.iteration === 1 ? null : step.total),
    ]));
  const initial = result.history[0];
  return panel('Inspeção da iteração ' + h.iteration, actions +
    frameContext(result,h) + '<div class="actions" style="margin-top:.7rem">' + operationButtons + '</div>') +
    '<div class="matrix-grid">' + matrices + '</div>' +
    panel('Origem · ' + sym[key], '<div id="trace-target" tabindex="-1">' +
      trace(result,h,key,i,j) + '</div>') +
    '<div class="panel stacked"><h2>Histórico SCF</h2>' + history +
    '<div class="actions" style="margin-top:.7rem">' + button('Exportar histórico CSV','export:history') +
    button('Exportar matriz selecionada CSV','export:matrix') + '</div>' +
    details('Valores brutos da partida para comparar com a planilha',
      '<p>A energia total bruta desta linha é apenas o termo nuclear, pois a densidade de entrada é nula.</p>' +
      stats([['Eₑ bruto (Eₕ)',fmt(initial.electronic)],['Eᴺ (Eₕ)',fmt(initial.nuclear)],['Etotal bruto (Eₕ)',fmt(initial.total)]])) +
    details('Verificações numéricas', stats([
      ['Tr(P S) · elétrons na entrada',fmt(h.electronCount)], ['Tr(Pnovo S) · elétrons na saída',fmt(h.electronCountOut)],
      ['máx. |FPS − SPF| (Eₕ)',fmt(h.residual)],
    ]) + '<div class="matrix-grid">' + matrix('CᵀSC',h.orthogonality,'adimensional',null,orbs,orbs) +
    matrix('FC − SCε',h.aoResidual,'Eₕ',null,orbs,base) + '</div>') + '</div>';
}

function frameLabel(result, step) {
  if (step.iteration === 1) return 'Partida com P = 0';
  if (step.iteration === 2) return 'Primeira avaliação com dois elétrons';
  if (result.converged && step === result.history.at(-1)) return 'Confirmação da convergência';
  return 'Atualização autoconsistente';
}

function frameContext(result, step) {
  const title = '<h3>' + frameLabel(result,step) + '</h3>';
  if (step.iteration === 1) {
    return '<div class="note">' + title +
      '<p>A contagem de elétrons da densidade de entrada, Tr(PS), é zero. O cálculo usa a matriz de caroço para construir uma primeira densidade com dois elétrons.</p>' +
      eq(evaluated(En + id('=') + frac('1','R'),step.nuclear,'energy')) +
      '<p><strong>Energia molecular (Eₕ)</strong> —</p>' +
      details('Por que o resíduo é zero e ainda precisamos continuar?',
        '<p>Quando P = 0, os produtos FPS e SPF são nulos. O resíduo zero vem dessa escolha de partida. A densidade de saída já tem dois elétrons e precisa voltar à entrada para construir o campo eletrônico.</p>') +
      '</div>';
  }

  const confirmed = result.converged && step === result.history.at(-1);
  const limit = result.tolerance;
  const status = (value) => value === null ? 'Sem comparação' : value <= limit ? 'Atingido' : 'Em verificação';
  const criteria = table(['Critério','ΔP máx. (adimensional)','ΔE (Eₕ)'], [
    ['Valor calculado',fmt(step.deltaP),fmt(step.deltaE)],
    ['Limite',fmt(limit),fmt(limit)],
    ['Situação',status(step.deltaP),status(step.deltaE)],
  ]);
  const firstEnergy = step.iteration === 2 ?
    '<p>A energia agora usa a densidade de entrada com dois elétrons. ' +
    (step.deltaP <= limit ? 'Para este H₂ simétrico, a densidade de saída já coincide com a de entrada dentro da tolerância. ' : '') +
    'O ΔE deste quadro toma como referência o valor bruto da partida com P = 0.</p>' : '';
  return '<div class="note' + (confirmed ? ' ok' : '') + '">' + title + firstEnergy +
    '<p><strong>Energia molecular</strong> ' + fmt(step.total) + ' Eₕ.</p>' + criteria +
    (confirmed ? '<p>Convergiu. A densidade e a energia atingiram os critérios do SCF.</p>' : '') + '</div>';
}

function trace(result,h,key,i,j) {
  const { X } = result.orthogonalization;
  const XT = [[X[0][0],X[1][0]],[X[0][1],X[1][1]]];
  const indices = (axes[key]?.[1] ?? base)[i] + ',' + (axes[key]?.[0] ?? base)[j];
  const operation = (text,k,i,j) => button(text,'operation:' + k + ':' + i + ':' + j);
  switch (key) {
    case 'P':
      return eq(evaluated(sub('P',indices),h.P[i][j])) +
        (h.iteration === 1 ? '<p>A primeira iteração parte de P = 0.</p>' :
          '<p>A entrada vem da saída da iteração anterior.</p>' + button('Ver P de saída anterior','previous-density'));
    case 'G':
      return eq(lessonEquation(9,0),evaluated(sub('G',indices),h.G[i][j],'energy')) +
        table(['λσ','Pλσ','Coulomb (Eₕ)','Troca (Eₕ)','Parcela (Eₕ)'],
          h.fieldTerms[i][j].map(t => [base[t.k] + base[t.l],fmt(t.density),
            button(eriName(t.Jkey) + ' ' + fmt(t.J),'open-eri:' + t.Jkey),
            button(eriName(t.Kkey) + ' ' + fmt(t.K),'open-eri:' + t.Kkey),fmt(t.value)]));
    case 'F':
      return eq(sub('F',indices) + id('=') + sub('H',indices) + id('+') + sub('G',indices),
        evaluated(signedTerm(result.one.H[i][j]) + id('+') + signedTerm(h.G[i][j]),h.F[i][j],'energy')) +
        '<div class="actions">' + button('Investigar H','one:H:' + i + ':' + j) + operation('Investigar G','G',i,j) + '</div>';
    case 'FX':
      return eq(evaluated(sub(par(id('FX')),indices),h.FX[i][j],'energy')) + product(h.F,X,i,j) + '<div class="actions">' +
        operation('Investigar F','F',i,0) + go('Investigar X',8) + '</div>';
    case 'transformed':
      return eq(evaluated(sub(par(sup('X','T') + par(id('FX'))),indices),h.transformedRaw[i][j],'energy')) + product(XT,h.FX,i,j) +
        '<p>O motor promedia as duas diagonais e as duas posições fora da diagonal separadamente para preservar a simetria exata do H₂ em ponto flutuante. Resultado usado = ' + fmt(h.transformed[i][j]) + ' Eₕ.</p>' +
        operation('Investigar FX','FX',i,j);
    case 'eps':
    case 'Cp':
      return eq(
        evaluated(id('m=') + frac(fPrime('11') + id('+') + fPrime('22'),'2'),h.spectrum.mean,'energy'),
        evaluated(id('r=') + root(sup(par(frac(fPrime('11') + id('−') + fPrime('22'),'2')),'2') +
          id('+') + sup(fPrime('12'),'2')),h.spectrum.radius,'energy'),
        evaluated(sub('ε','1') + id('=m−r'),h.eps[0],'energy'),
        evaluated(sub('ε','2') + id('=m+r'),h.eps[1],'energy'),
        evaluated(id('θ=') + frac('1','2') + call(fixed('atan2'),fPrime('12') + id(',') +
          frac(fPrime('11') + id('−') + fPrime('22'),'2')),h.spectrum.angle,'rad')) +
        '<p>As colunas são (sen θ, −cos θ) e (cos θ, sen θ), com fase global escolhida para o primeiro coeficiente não negativo.</p>' +
        operation('Investigar F′','transformed',i,j);
    case 'C':
      return eq(evaluated(sub('C',indices) + id('=') + sub(par(id('XC′')),indices),h.C[i][j])) + product(X,h.Cp,i,j) +
        '<div class="actions">' + go('Investigar X',8) + operation('Investigar C′','Cp',i,j) + '</div>';
    case 'Pout':
      return eq(evaluated(sub('P',fixed('novo ' + indices)) + id('=2×') + signedTerm(h.C[i][0]) +
        id('×') + signedTerm(h.C[j][0]),h.Pout[i][j])) +
        '<p>O fator 2 vem dos dois elétrons no orbital ocupado.</p>' + operation('Investigar C','C',i,0);
  }
}

export function energyView(result) {
  const h = result.history.at(-1);
  return '<div class="grid">' + panel('Energia total', '<p class="metric">' + fmt(h.total) + ' Eₕ</p>' +
    eq(lessonEquation(11,2),evaluated(Etotal + id('=') + signedTerm(h.electronic) +
      id('+') + signedTerm(h.nuclear),h.total,'energy')) + '<p>Soma das contribuições eletrônica e nuclear.</p>') +
    panel('Repulsão nuclear', '<p class="metric">' + fmt(h.nuclear) + ' Eₕ</p>' +
    eq(lessonEquation(11,1),evaluated(En + id('=') + frac('1',number(result.R)),h.nuclear,'energy')) +
    go('Geometria e cargas',0)) + '</div>' +
    panel('Energia eletrônica', eq(lessonEquation(11,0),evaluated(Ee,h.electronic,'energy')) +
    table(['μν','Pμν','Hμν (Eₕ)','Fμν (Eₕ)','Parcela (Eₕ)'], h.energyTerms.flatMap((row,i) => row.map((v,j) => [
      base[i] + base[j],button(fmt(h.P[i][j]),'last-operation:P:' + i + ':' + j),
      button(fmt(result.one.H[i][j]),'one:H:' + i + ':' + j),
      button(fmt(h.F[i][j]),'last-operation:F:' + i + ':' + j),fmt(v),
    ]))));
}
