import { displayMath, fixed, id, par, sub, sup } from '../education/equations.js';

export const fmt = (n, digits = 8) => {
  if (n === null) return '—';
  if (n !== 0 && Math.abs(n) < 10 ** -digits) return n.toExponential(3).replace('.', ',');
  return (Object.is(n, -0) ? 0 : n).toLocaleString('pt-BR', { maximumFractionDigits: digits });
};
export const button = (label, action, attrs = '') => '<button type="button" data-action="' + action + '" ' + attrs + '>' + label + '</button>';
export const go = (label, stage) => button(label, 'stage:' + stage + ':numeric');
export const eq = (...lines) => '<div class="equation math-display">' + lines.map(displayMath).join('') + '</div>';
export const number = n => {
  const [mantissa, exponent] = fmt(n).split('e');
  const value = id(mantissa.replace('-', '−'));
  return exponent === undefined ? value : value + id('×') + sup('10', exponent.replace('-', '−').replace('+', ''));
};
export const signedTerm = n => par(number(n));
const bohr = sub('a','0');
const hartree = sub('E','h');
export const quantity = (value, unit = '', bohrPower = 0) =>
  number(value) + (unit === 'energy' ? '<mspace width="0.25em"/>' + hartree : unit ? '<mspace width="0.25em"/>' + fixed(unit) : '') +
  (bohrPower ? '<mspace width="0.25em"/>' + (bohrPower === 1 ? bohr : sup(bohr, String(bohrPower))) : '');
export const panel = (title, body, classes = '') => '<section class="panel ' + classes + '"><h2>' + title + '</h2>' + body + '</section>';
export const details = (title, body, open = false) => '<details ' + (open ? 'open' : '') + '><summary>' + title + '</summary>' + body + '</details>';
export const stats = items => '<dl class="stats">' + items.map(([name, value]) => '<dt>' + name + '</dt><dd>' + value + '</dd>').join('') + '</dl>';
export const table = (head, rows) => '<div class="table-wrap"><table><thead><tr>' +
  head.map(h => '<th scope="col">' + h + '</th>').join('') + '</tr></thead><tbody>' +
  rows.map(row => '<tr>' + row.map((v, i) => i === 0 ? '<th scope="row">' + v + '</th>' : '<td>' + v + '</td>').join('') + '</tr>').join('') +
  '</tbody></table></div>';
export function matrix(name, matrixValues, units, action, cols = ['A', 'B'], rows = ['A', 'B']) {
  return panel(name, table(['', ...cols], matrixValues.map((row, i) => [rows[i], ...row.map((value, j) =>
    action ? button(fmt(value), action + ':' + i + ':' + j, 'aria-label="' + name + ' ' + rows[i] + ' ' + cols[j] + ' = ' + fmt(value) + '"') : fmt(value))])) +
    '<small>' + units + '</small>');
}
export const decimal = value => {
  const s = String(value).trim().replace(',', '.');
  return /^[-+]?(?:\d+\.?\d*|\.\d+)(?:[eE][-+]?\d+)?$/.test(s) ? Number(s) : NaN;
};
export const input = (id, label, value) =>
  '<label for="' + id + '">' + label + '</label><input id="' + id + '" name="' + id + '" value="' + String(value).replace('.', ',') + '" inputmode="decimal" required>';
export const eriName = k => '(' + k.slice(0, 2) + '|' + k.slice(2) + ')';
export function download(name, str, type) {
  const url = URL.createObjectURL(new Blob([str], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
export const csv = rows => '\ufeff' + rows.map(row => row.map(v => String(v ?? '').replace('.', ',')).join(';')).join('\r\n');

