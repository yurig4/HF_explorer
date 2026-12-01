
import { calculate } from '../core/scf.js';
import { scan } from '../core/scan.js';
import { boys, orbitalAt } from '../core/gaussian.js';
import { stages } from '../education/stages.js';
import { conceptView, mathView } from './lesson-views.js';
import { plot } from '../visualization/plot.js';
import { button, go, fmt, panel, stats, decimal, csv, download } from './components.js';
import { basisView, oneView, twoView, stageFor } from './integral-views.js';
import { lowdinView, scfView, energyView } from './scf-views.js';
import { orbitView, drawOrbital, scanView, drawScan, orbitalSamples, orbitalGrid, orbitHeader, pointCSV, scanHeader, scanCSV } from './experiment-views.js';

const $ = id => document.getElementById(id);
const modeLabels = ['Aprendizagem','Passo a passo','Laboratório'];
const modeHomeStages = [0, 9, 12];
const modesText = [
  'Percorra as etapas na sequência didática e alterne entre a interpretação, as equações e os dados calculados.',
  'Avance por uma operação de cada vez e compare os quadros do SCF.',
  'Repita o cálculo em diferentes distâncias, compare geometrias e investigue o mínimo.',
];
const perspectives = [['concept','Conceitual'],['math','Matemático'],['numeric','Numérico']];
const scfOperations = ['P','G','F','FX','transformed','eps','Cp','C','Pout'];
const initialResult = calculate(1.0);
const state = {
  mode:0, stage:0, perspective:'concept', result:initialResult,
  oneKey:'S', row:0, col:1, primitive:0, coreOrigin:null, eri:'AAAA', eriTerm:0, eriOpen:false, boysArgument:1,
  iteration:initialResult.history.length - 1, operation:'P', coords:[0,0,0], orbitKind:'amplitude', sweep:null, equilibrium:null, pinned:null, samplesOpen:false, showAtomicReference:true,
};

function selectStage(stage, perspective = stage === state.stage ? state.perspective : 'concept') {
  const mode = Math.max(0, modeHomeStages.indexOf(stage));
  if (mode !== state.mode) {
    state.iteration = mode === 1 ? 0 : state.result.history.length - 1;
    state.operation = 'P';
  }
  state.mode = mode;
  state.stage = stage;
  state.perspective = perspective;
  state.coreOrigin = null;
  if ([2,3,4,5,7].includes(stage)) {
    state.oneKey = {2:'pair',3:'S',4:'T',5:'VA',7:'H'}[stage];
    state.row = 0; state.col = 1; state.primitive = 0;
  }
}
function system() {
  const r = state.result;
  return '<div class="grid system-grid">' + panel('Geometria do H₂',
    '<div class="molecule"><div class="bond" aria-hidden="true"><b>H</b><i></i><b>H</b></div>' +
    '<p>Distância internuclear R = <strong>' + fmt(r.R,8) + ' bohr</strong></p></div>') +
    panel('Parâmetros do sistema', stats([
      ['Elétrons na molécula','2'],['Carga de cada núcleo','+1 e'],['Funções de base contraídas','2'],['Primitivas por função','3'],
      ['Núcleo A no eixo x',fmt(r.centers[0]) + ' bohr'],['Núcleo B no eixo x',fmt(r.centers[1]) + ' bohr'],
    ])) + '</div>';
}
function numerical() {
  switch(state.stage) {
    case 0: return system();
    case 1: return basisView();
    case 2: case 3: case 4: case 5: case 7: return oneView(state.result,state);
    case 6: return twoView(state.result,state);
    case 8: return lowdinView(state.result,state);
    case 9: return scfView(state.result,state);
    case 10: return orbitView(state.result,state);
    case 11: return energyView(state.result);
    case 12: return scanView(state);
  }
}
function stepNavigation() {
  if (state.mode !== 1 || state.stage !== 9 || state.perspective !== 'numeric') return '';
  const idx = scfOperations.indexOf(state.operation), last = state.result.history.length - 1;
  const disabledBack = idx === 0 && state.iteration === 0;
  const disabledNext = idx === scfOperations.length - 1 && state.iteration === last;
  return '<div class="note actions">' + button('Operação anterior','step:-1',disabledBack?'disabled':'') +
    button('Próxima operação','step:1',disabledNext?'disabled':'class="primary"') +
    '<span>Operação ' + (idx+1) + ' de ' + scfOperations.length + '</span></div>';
}

function render(focus) {
  const [short,title,concept,note] = stages[state.stage];
  const last = state.result.history.at(-1);
  $('stages').innerHTML = stages.map(([name],i)=>button(
    '<span aria-hidden="true">' + String(i+1).padStart(2,'0') + '</span>' + name,
    'stage:' + i, i === state.stage ? 'aria-current="step"' : '')).join('');
  $('modes').innerHTML = modeLabels.map((label,i)=>button(label,'mode:' + i,'aria-pressed="' + (state.mode === i) + '" title="' + modesText[i] + '"')).join('');
  $('geometry-result').innerHTML = '<p class="geometry-value">' + fmt(state.result.R,8) + ' <span>bohr</span></p>' +
    (state.result.converged ? '<p class="geometry-energy">Energia total <strong>' + fmt(last.total) + ' Eₕ</strong></p>' :
      '<p class="geometry-energy">SCF sem convergência</p>');
  $('geometry-actions').innerHTML = go('Ver origem da energia',11) + button('Exportar memória JSON','export:full');
  const tabs = '<div class="perspectives" role="group" aria-label="Perspectiva">' + perspectives.map(([key,label])=>
    button(label,'perspective:' + key,'aria-pressed="' + (state.perspective === key) + '"')).join('') + '</div>';
  const header = '<div class="hero"><div class="eyebrow">Etapa ' + (state.stage+1) + ' de ' + stages.length +
    '</div><h1 id="stage-title" tabindex="-1">' + title + (state.stage === 0 ? ' · H₂' : '') +
    '</h1><p class="lede">' + concept + '</p></div>';
  const showNumbers = state.perspective === 'numeric';
  const lesson = state.perspective === 'concept' ? conceptView(state.stage, state.stage === 0 ? system() : '') :
    mathView(state.stage, note, showNumbers);
  const warning = state.result.converged ? '' :
    '<p class="warn" role="status">O SCF da geometria ativa atingiu o limite de iterações sem convergir. Os últimos valores são provisórios.</p>';
  $('view').innerHTML = header + tabs + warning + lesson + stepNavigation() +
    (showNumbers ? '<div class="numeric-content">' + numerical() + '</div>' : '');
  $('footer').innerHTML = button('Etapa anterior','stage:' + (state.stage-1), state.stage===0?'disabled':'') +
    button('Próxima etapa','stage:' + (state.stage+1), state.stage===stages.length-1?'disabled':'class="primary"');
  if (showNumbers && short === 'Orbitais') drawOrbital(state.result,state);
  if (showNumbers && state.stage === 12) drawScan(state.sweep,state.showAtomicReference);
  if (showNumbers && state.stage === 6) {
    const end = Math.max(10,state.boysArgument);
    plot($('boys-plot'),[{color:'#196aaf',points:Array.from({length:121},(_,i)=>{
      const x=end*(i/120); return {x,y:boys(x)};
    })}],{xlabel:'Argumento t',ylabel:'F₀(t)',markers:[{x:state.boysArgument,y:boys(state.boysArgument),color:'#227c59'}]});
  }
  if (focus) {
    const target = $(focus) ?? Array.from(document.querySelectorAll('button[data-action]')).find(b=>b.dataset.action===focus);
    target?.focus();
  }
}
function resetGeometry(result) {
  state.result = result;
  state.iteration = state.mode === 1 ? 0 : result.history.length-1;
  state.operation = 'P';
  $('distance').value = String(result.R).replace('.',',');
}

function clearError() { $('error').textContent = ''; $('error').hidden = true; }
function reportError(e) {
  $('error').textContent = e.message;
  $('error').hidden = false;
}
function exportData(kind) {
  const { result,sweep,equilibrium } = state;
  if (kind === 'full') {
    const report = {
      model:'H₂ RHF/STO-3G', units:'atômicas', calculation:result,
      orbitPoint:orbitalAt(result,...state.coords), sweep, equilibrium, comparison:state.pinned,
    };
    return download('hf-explorer-memoria.json',JSON.stringify(report,null,2),'application/json');
  }
  let rows;
  switch (kind) {
    case 'history': rows = [['iteracao','deltaP_max','deltaP_F','deltaE_Eh','residuo_Eh','Ee_Eh','En_Eh','Et_Eh'],
      ...result.history.map(h=>[h.iteration,h.deltaP,h.densityFrobenius,h.deltaE,h.residual,h.electronic,h.nuclear,h.total])]; break;
    case 'matrix': {
      const h = result.history[state.iteration], k = state.operation;
      const values = k === 'eps' ? [[h.eps[0],0],[0,h.eps[1]]] : h[k];
      const axes = {
        FX:[['A','B'],['1','2']], transformed:[['1','2'],['1','2']],
        eps:[['σg','σu'],['σg','σu']], Cp:[['1','2'],['σg','σu']], C:[['A','B'],['σg','σu']],
      };
      const [row,col] = axes[k] ?? [['A','B'],['A','B']];
      const unit = ['P','Pout','Cp','C'].includes(k) ? 'adimensional' : 'Eh';
      rows = [['iteracao','matriz','unidade','linha','coluna','valor'],
        ...values.flatMap((entries,i)=>entries.map((v,j)=>[h.iteration,k,unit,row[i],col[j],v]))]; break;
    }
    case 'orbital': rows = [orbitHeader,...orbitalSamples(result).map(pointCSV)]; break;
    case 'orbit-grid': rows = [orbitHeader,...orbitalGrid(result).flat().map(pointCSV)]; break;
    case 'scan': rows = [scanHeader,...sweep.points.map(p=>scanCSV('amostra',p)),
      ...sweep.refinement.map(p=>scanCSV('refinamento',p)),
      ...(sweep.sampled?[scanCSV('mínimo amostrado',sweep.sampled)]:[]),
      ...(sweep.refined?[scanCSV('mínimo refinado',sweep.refined)]:[])]; break;
  }
  download('hf-explorer-' + kind + '.csv',csv(rows),'text/csv;charset=utf-8');
}

function setEri(k) { state.eri = k; state.eriTerm = 0; }
function step(direction) {
  const total = scfOperations.length;
  const next = state.iteration * total + scfOperations.indexOf(state.operation) + direction;
  state.iteration = Math.floor(next / total);
  state.operation = scfOperations[next % total];
  state.row = state.col = 0;
}
function execute(action) {
  const [command,a,b,c] = action.split(':');
  switch(command) {
    case 'stage': selectStage(+a,b); return 'stage-title';
    case 'mode':
      selectStage(modeHomeStages[+a], a === '0' ? 'concept' : 'numeric');
      return action;
    case 'perspective': state.perspective = a; return action;
    case 'one':
      if (state.stage !== stageFor[a] && !(state.stage === 7 && ['T','VA','VB'].includes(a))) selectStage(stageFor[a],'numeric');
      state.oneKey = a; state.row=+b; state.col=+c; state.primitive=0; return 'trace-target';
    case 'core-term': {
      const { row, col, primitive } = state;
      selectStage(stageFor[a],'numeric');
      state.coreOrigin = { row, col, primitive };
      Object.assign(state, state.coreOrigin, { oneKey:a });
      return 'trace-target';
    }
    case 'return-core': {
      const origin = state.coreOrigin;
      selectStage(stageFor.H,'numeric');
      Object.assign(state, origin);
      return 'trace-target';
    }
    case 'lowdin': state.row=+a; state.col=+b; return action;
    case 'primitive': state.primitive=+a; return 'trace-target';
    case 'eri': setEri(a); return action;
    case 'open-eri': selectStage(6,'numeric'); setEri(a); return 'stage-title';
    case 'eriterm': state.eriTerm=+a; state.eriOpen=true; return 'trace-target';
    case 'iteration': state.iteration=+a; if (+a===0 && state.mode===1) state.operation='P'; return 'iteration';
    case 'step': step(+a); return action;
    case 'operation': state.operation=a; state.row=+b; state.col=+c; return 'trace-target';
    case 'previous-density': state.iteration--; state.operation='Pout'; return 'trace-target';
    case 'last-operation': selectStage(9,'numeric'); state.iteration=state.result.history.length-1; state.operation=a;
      state.row=+b; state.col=+c; return 'trace-target';
    case 'orbkind': state.orbitKind=a; return action;
    case 'load-minimum': resetGeometry(state.equilibrium); return action;
    case 'lab-distance': resetGeometry(calculate(+a)); return action;
    case 'scan-reference': state.showAtomicReference = !state.showAtomicReference; return action;
    case 'sample': resetGeometry(calculate(state.sweep.points[+a].R)); state.samplesOpen=true; return action;
    case 'pin': state.pinned={ R:state.result.R,...state.result.history.at(-1) }; return action;
    case 'unpin': state.pinned=null; return 'pin';
  }
}

document.addEventListener('click',event=>{
  const target = event.target.closest('button[data-action]');
  if (!target) return;
  clearError();
  const { action } = target.dataset;
  if (action.startsWith('export:')) return exportData(action.split(':')[1]);
  render(execute(action));
});
document.addEventListener('change',event=>{
  if (event.target.id === 'eri') { setEri(event.target.value); render('eri'); }
  if (event.target.id === 'iteration') { state.iteration=+event.target.value; render('iteration'); }
});
document.addEventListener('submit',event=>{
  event.preventDefault();
  clearError();
  const form = event.target;
  const n = id => decimal($(id).value);
  try {
    switch(form.id) {
      case 'geometry': resetGeometry(calculate(n('distance'))); break;
      case 'scan-form': {
        const sweep = scan(n('start'),n('end'),n('count'));
        const candidate = sweep.refined ?? sweep.sampled;
        state.sweep = sweep;
        state.equilibrium = candidate ? calculate(candidate.R) : null;
        break;
      }
      case 'coordinates': {
        const coords = ['x','y','z'].map(n);
        orbitalAt(state.result,...coords);
        state.coords=coords;
        break;
      }
      case 'boys-form': boys(n('boys-value')); state.boysArgument=n('boys-value'); break;
    }
    render({geometry:'distance','scan-form':'start',coordinates:'x','boys-form':'boys-value'}[form.id]);
  } catch (e) { reportError(e); }
});
render();
