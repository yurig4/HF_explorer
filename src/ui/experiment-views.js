
import { orbitalAt } from '../core/gaussian.js';
import { equations, frac, id, indexed, sub } from '../education/equations.js';
import { button, go, fmt, eq, panel, details, stats, table, matrix, input, quantity } from './components.js';
import { plot } from '../visualization/plot.js';

const COLORS = ['#196aaf','#ad3953','#227c59','#7353a6'];
const NAMES = ['ψg','ψu','φᴬ','φᴮ'];
const pointColumns = p => [p.x,p.y,p.z,...p.atomic.map(a => a.value),...p.molecular.map(m => m.value),
  ...p.molecular.map(m => m.probability),p.density];
export const orbitHeader = ['x_bohr','y_bohr','z_bohr','phi_A','phi_B','psi_g','psi_u','prob_g','prob_u','rho'];
export const pointCSV = pointColumns;
export function orbitalSamples(result) {
  const length = Math.max(4, result.R / 2 + 2.5);
  return Array.from({ length:161 }, (_,i) => orbitalAt(result,length * (i / 80 - 1),0,0));
}
const plotCanvas = (id, title) => '<canvas id="' + id + '" class="plot" width="720" height="330" role="img" aria-label="' + title + '"></canvas>';
const legend = names => '<div class="legend">' + names.map((n,i)=>'<span><i style="background:' + COLORS[i] + '"></i>' + n + '</span>').join('') + '</div>';
export function orbitView(result,state) {
  const showProbability = state.orbitKind === 'probability';
  const last = result.history.at(-1);
  const point = orbitalAt(result,...state.coords);
  const levels = '<div class="levels"><div class="level"><strong>σu · virtual</strong><br>' + fmt(last.eps[1]) +
    ' Eₕ · 0 elétrons</div><div class="level"><strong>σg · ocupado</strong><br>' + fmt(last.eps[0]) + ' Eₕ · 2 elétrons</div></div>';
  const modes = '<div class="actions">' + button('Amplitude','orbkind:amplitude','aria-pressed="' + !showProbability + '"') +
    button('Densidade de probabilidade','orbkind:probability','aria-pressed="' + showProbability + '"') + '</div>';
  const componentRows = point.atomic.map((a,i)=>['φ' + (i ? 'ᴮ' : 'ᴬ'),fmt(a.distance2), ...a.terms.map(x=>fmt(x)),fmt(a.value)]);
  const orbitalRows = point.molecular.map((m,i)=>[i ? 'ψu' : 'ψg',fmt(last.C[0][i]), fmt(last.C[1][i]),
    ...m.terms.map(x=>fmt(x)),fmt(m.value),fmt(m.probability)]);
  return '<div class="grid orbit-grid">' + panel('Perfil ao longo da ligação · y = z = 0',
    modes + plotCanvas('orbit-plot','Perfil axial das funções de base e dos orbitais') +
    legend(showProbability ? ['|ψg|²','|ψu|²','ρ = 2|ψg|²'] : NAMES), 'plot-panel') +
    panel('Níveis orbitais', levels + button('Investigar coeficientes C','last-operation:C:0:0') +
      '<p class="muted">As linhas identificam os níveis em ordem de energia.</p>') + '</div>' +
    '<div class="grid">' + panel('Orbital ligante · plano xy',plotCanvas('slice-g','Corte do orbital ligante no plano xy')) +
    panel('Orbital antiligante · plano xy',plotCanvas('slice-u','Corte do orbital antiligante no plano xy')) + '</div>' +
    '<p class="muted">Cortes em z = 0. Para amplitudes, azul indica sinal positivo, vermelho indica sinal negativo e branco marca valores próximos de zero. A intensidade de cada painel é normalizada pelo seu maior valor absoluto.</p>' +
    panel('Avaliar em uma coordenada', '<form id="coordinates">' +
    ['x','y','z'].map((label,i)=>input(label,label+' (bohr)',state.coords[i])).join('') + '<button>Avaliar</button></form>' +
    eq(equations[1][0][1], equations[10][0][1]) +
    table(['Base','|r − Rcentro|² (a₀²)','g₁ ponderada','g₂ ponderada','g₃ ponderada','φ (a₀⁻³ᐟ²)'],componentRows) +
    table(['Orbital','Cᴬ','Cᴮ','Cᴬφᴬ','Cᴮφᴮ','ψ (a₀⁻³ᐟ²)','|ψ|² (a₀⁻³)'],orbitalRows) +
    '<p>ρ = 2 |ψg|² = <strong>' + fmt(point.density) + ' a₀⁻³</strong>.</p><div class="actions">' +
    go('Parâmetros das primitivas',1) + button('Exportar perfil CSV','export:orbital') +
    button('Exportar corte xy CSV','export:orbit-grid') + '</div>');
}

export function orbitalGrid(result) {
  const extent = Math.max(3, result.R / 2 + 1.3);
  return Array.from({length:41},(_,j)=>Array.from({length:61},(_,i)=>
    orbitalAt(result,extent*(i/30-1),2.5*(1-j/20),0)));
}

function drawSlice(canvas, grid, k, probability, result) {
  const ctx = canvas.getContext('2d');
  const W = canvas.width, H = canvas.height, left = 68, top = 18, width = W - 91, height = H - 72;
  const rows = grid.length, cols = grid[0].length;
  const amplitude = grid.map(row=>row.map(p=>probability?p.molecular[k].probability:p.molecular[k].value));
  const max = Math.max(...amplitude.flat().map(Math.abs));
  for (let j=0;j<rows;j++) for(let i=0;i<cols;i++) {
    const value = amplitude[j][i] / (max || 1);
    const strength = Math.sqrt(Math.abs(value));
    const color = value < 0 ? [171,43,71] : [21,101,166];
    ctx.fillStyle = 'rgb(' + color.map(c=>Math.round(250-(250-c)*strength)).join(',') + ')';
    ctx.fillRect(left + width*i/cols,top + height*j/rows,Math.ceil(width/cols),Math.ceil(height/rows));
  }
  ctx.fillStyle='#263e56';ctx.font='17px Segoe UI';ctx.textAlign='center';
  const extent = grid[0].at(-1).x;
  for (const x of [-extent,0,extent]) ctx.fillText(fmt(x,2),left+width*(x+extent)/(2*extent),H-29);
  ctx.fillText('x (bohr)',left+width/2,H-7);
  ctx.textAlign='right';
  for (const [y,t] of [[2.5,top+15],[0,top+height/2+5],[-2.5,top+height]])
    ctx.fillText(fmt(y),left-9,t);
  ctx.save();ctx.translate(15,H/2);ctx.rotate(-Math.PI/2);ctx.textAlign='center';ctx.fillText('y (bohr)',0,0);ctx.restore();
  for (const x of result.centers) {
    ctx.strokeStyle='#263e56';ctx.lineWidth=2;
    ctx.beginPath();ctx.arc(left+width*(x+extent)/(2*extent),top+height/2,5,0,2*Math.PI);ctx.stroke();
  }
}
export function drawOrbital(result,state) {
  const prob = state.orbitKind === 'probability';
  const data = orbitalSamples(result);
  const series = (prob ? ['|ψg|²','|ψu|²','ρ'] : NAMES).map((_,i)=>({
    color:COLORS[i],
    points:data.map(p=>({x:p.x,y:prob ? (i===2?p.density:p.molecular[i].probability) :
      (i<2?p.molecular[i].value:p.atomic[i-2].value)})),
  }));
  plot(document.querySelector('#orbit-plot'),series,{xlabel:'x (bohr)',ylabel:prob?'Densidade (a₀⁻³)':'Amplitude (a₀⁻³ᐟ²)'});
  const grid = orbitalGrid(result);
  drawSlice(document.querySelector('#slice-g'),grid,0,prob,result);
  drawSlice(document.querySelector('#slice-u'),grid,1,prob,result);
}

export const scanHeader = ['tipo','R_bohr','E_total_Eh','E_eletronica_Eh','E_nuclear_Eh','iteracoes','convergiu'];
export const scanCSV = (kind,p) => [kind,p.R,p.total,p.electronic,p.nuclear,p.iteration,p.converged?'sim':'não'];

function dissociationView(reference) {
  const atomEnergy = sub('E','H');
  const expression = atomEnergy + id('=') +
    frac(sub('T','AA') + id('+') + indexed('V','AA','A'),sub('S','AA'));
  return panel('Dissociação do H₂',
    '<p>Dois átomos neutros de H isolados na mesma base somam <strong>' + fmt(reference.twoAtomEnergy) +
    ' Eₕ</strong>. No RHF, os dois elétrons ocupam o mesmo orbital espacial. Mesmo a grandes distâncias, essa função de onda inclui configurações com ambos os elétrons no mesmo átomo. Assim, a curva converge para um limite acima da referência de dois átomos neutros.</p>' +
    details('Como se calcula a referência atômica',
      '<p>Cada átomo isolado tem um elétron. O cálculo usa a função de base centrada em A, sua energia cinética e a atração apenas pelo próprio núcleo. A divisão por S<sub>AA</sub> normaliza o valor esperado.</p>' +
      stats([['Sobreposição S<sub>AA</sub>',fmt(reference.overlap,12)],
        ['Cinética T<sub>AA</sub> (Eₕ)',fmt(reference.kinetic)],
        ['Atração V<sup>A</sup><sub>AA</sub> (Eₕ)',fmt(reference.attraction)]]) +
      eq(expression + id('=') + quantity(reference.oneAtomEnergy,'energy'),
        id('2') + atomEnergy + id('=') + quantity(reference.twoAtomEnergy,'energy'))));
}

export function scanView(state) {
  const { sweep, equilibrium, pinned } = state;
  const values = sweep ? [sweep.start,sweep.end,sweep.count] : [.6,4,45];
  const controls = panel('Varredura de geometrias', '<form id="scan-form">' + input('start','R inicial (bohr)',values[0]) +
    input('end','R final (bohr)',values[1]) + input('count','Pontos',values[2]) + '<button class="primary">Executar varredura</button></form>' +
    '<p class="muted">O SCF começa com densidade nula em cada ponto.</p>');
  if (!sweep) return controls;
  const minimum = sweep.refined ?? sweep.sampled;
  const atBoundary = sweep.sampled?.R === sweep.start || sweep.sampled?.R === sweep.end;
  const status = sweep.refined ? 'Mínimo local refinado' :
    atBoundary ? 'Menor amostra — borda do intervalo' : 'Menor energia amostrada';
  const clarification = sweep.refined ? '' : atBoundary ?
    '<p class="muted">A menor energia ocorreu numa extremidade. Amplie o intervalo pelo lado dessa amostra ou aumente o número de pontos para verificar se a curva contém um mínimo.</p>' :
    '<p class="muted">A varredura não refinou este ponto. A busca local precisa de dois vizinhos convergidos. Tente ajustar o intervalo ou o número de pontos.</p>';
  const selectedDescription = sweep.refined ? 'no mínimo' : 'na menor amostra';
  const showAtomicReference = state.showAtomicReference !== false;
  const plotDescription = showAtomicReference ?
    'Energia total em função da distância internuclear e referência para dois átomos de hidrogênio isolados' :
    'Energia total em função da distância internuclear';
  const failed = sweep.points.filter(p=>!p.converged).length;
  const result = minimum ? panel(status, stats([
    ['R da menor amostra (bohr)', fmt(sweep.sampled.R,7)],
    ['E da menor amostra (Eₕ)',fmt(sweep.sampled.total)],
    ...(sweep.refined ? [['R após refinamento (bohr)',fmt(minimum.R,7)],['E após refinamento (Eₕ)',fmt(minimum.total)]] : []),
    ['Energia eletrônica ' + selectedDescription + ' (Eₕ)',fmt(minimum.electronic)],
    ['Repulsão nuclear ' + selectedDescription + ' (Eₕ)',fmt(minimum.nuclear)],
  ]) + '<div class="actions" style="margin-top:.7rem">' + button('Investigar esta geometria','load-minimum') + '</div>' +
    clarification) : '';
  const sampleRows = (points,interactive) => points.map((p,i)=>[
    interactive ? button(fmt(p.R,7),'sample:' + i) : fmt(p.R,7), fmt(p.total),fmt(p.electronic),fmt(p.nuclear),
    p.iteration,p.converged?'Convergiu':'Sem convergência',
  ]);
  const headings = ['R (bohr)','Etotal (Eₕ)','Eₑ (Eₕ)','Eᴺ (Eₕ)','Iterações','Estado'];
  const matrixBlock = equilibrium ? '<section class="panel stacked" aria-labelledby="scan-matrices-title">' +
    '<h2 id="scan-matrices-title">Matrizes ' + selectedDescription + ' · R = ' + fmt(equilibrium.R,7) + ' bohr</h2>' +
    '<p class="muted">Estas matrizes correspondem à geometria indicada acima. O controle de distância seleciona a geometria ativa para inspeção nas outras etapas.</p>' +
    '<div class="matrix-grid">' +
    matrix('Sobreposição S',equilibrium.one.S,'adimensional') + matrix('Caroço H',equilibrium.one.H,'Eₕ') +
    matrix('Fock final',equilibrium.history.at(-1).F,'Eₕ') + '</div></section>' : '';
  return controls +
    '<div class="grid orbit-grid">' + panel('Energia total × distância',plotCanvas('scan-plot',plotDescription) +
      '<p class="muted">Os pontos azuis são as amostras convergidas. O ponto verde indica o menor valor encontrado.' +
      (showAtomicReference ? ' A linha violeta tracejada mostra a energia de dois átomos de H isolados na mesma base.' : '') +
      '</p>' + button('Referência de dois H no gráfico','scan-reference','aria-pressed="' + showAtomicReference + '"')) +
      result + '</div>' + (failed ? '<p class="warn">' + failed + ' amostras sem convergência foram omitidas do gráfico e da busca do mínimo.</p>' : '') +
    dissociationView(sweep.atomicReference) +
    matrixBlock +
    panel('Comparar geometrias', '<p>Qual energia você espera a 20 bohr em relação ao valor de dois H isolados? Carregue uma geometria perto do mínimo, fixe-a para comparar e carregue R = 20 bohr. Compare as energias e explique o papel do orbital duplamente ocupado.</p>' +
      '<div class="actions">' + button('Fixar geometria ativa','pin') + button('Carregar R = 20 bohr','lab-distance:20') +
      (pinned ? button('Limpar comparação','unpin') : '') + '</div>' +
      (pinned ? table(['Geometria','R (bohr)','Etotal (Eₕ)','Eₑ (Eₕ)','Eᴺ (Eₕ)'], [
        ['Fixada',fmt(pinned.R),fmt(pinned.total),fmt(pinned.electronic),fmt(pinned.nuclear)],
        ['Ativa',fmt(state.result.R),fmt(state.result.history.at(-1).total),fmt(state.result.history.at(-1).electronic),fmt(state.result.history.at(-1).nuclear)],
      ]) : '')) +
    '<div class="panel stacked"><h2>Amostras e exportação</h2>' +
      details('Amostras da curva',table(headings,sampleRows(sweep.points,true)),state.samplesOpen) +
      (sweep.refinement.length ? details('Passos do refinamento local',table(headings,sampleRows(sweep.refinement,false))) : '') +
      '<div class="actions">' + button('Exportar curva CSV','export:scan') + button('Exportar relatório JSON','export:full') + '</div></div>';
}

export function drawScan(sweep, showAtomicReference = true) {
  if (!sweep) return;
  const p = sweep.refined ?? sweep.sampled;
  const markers = p ? [{x:p.R,y:p.total,color:'#227c59'}] : [];
  const series = [{color:COLORS[0],points:sweep.points.map(x=>({x:x.R,y:x.converged?x.total:null}))}];
  if (showAtomicReference) {
    series.unshift({ color:COLORS[3], dash:[6,5], dots:false,
      points:[sweep.start,sweep.end].map(x=>({x,y:sweep.atomicReference.twoAtomEnergy})) });
  }
  plot(document.querySelector('#scan-plot'),series,{xlabel:'R (bohr)',ylabel:'Energia total (Eₕ)',markers,dots:true});
}
