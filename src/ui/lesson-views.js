import { displayMath, equations } from '../education/equations.js';
import { explanations } from '../education/explanations.js';
import { button, details, panel } from './components.js';

export function conceptView(stage, example = '') {
  const { idea, role, observe } = explanations[stage];
  return '<div class="grid lesson-grid">' +
    panel('O que acontece', '<p>' + idea + '</p>') +
    panel('Onde entra no cálculo', '<p>' + role + '</p>') +
    '</div>' + example +
    panel('Explore no app', '<p>' + observe + '</p><div class="actions">' +
      button('Ver equações e símbolos','perspective:math') +
      button('Examinar os valores','perspective:numeric','class="primary"') + '</div>', 'lesson-experiment');
}

export function mathView(stage, note, compact) {
  const formulaList = equations[stage].map(([label,math]) =>
    '<figure class="lesson-formula"><figcaption>' + label + '</figcaption><div class="math-display">' +
    displayMath(math) + '</div></figure>').join('');
  const glossary = '<dl class="lesson-symbols">' + explanations[stage].symbols.map(([symbol,meaning]) =>
    '<div><dt>' + symbol + '</dt><dd>' + meaning + '</dd></div>').join('') + '</dl>';
  const content = '<div class="lesson-math-grid">' +
    panel('Equações da etapa',formulaList + '<p class="lesson-note">' + note + '</p>') +
    panel('Símbolos e unidades',glossary) + '</div>';
  return compact ? '<div class="lesson-reference">' + details('Consultar equações e símbolos',content) + '</div>' :
    content + '<div class="actions lesson-actions">' + button('Examinar os valores','perspective:numeric','class="primary"') + '</div>';
}
