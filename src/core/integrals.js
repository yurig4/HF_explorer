
import { BASIS, boys, pair } from './gaussian.js';
import { mat } from './matrix.js';

export const ERI_KEYS = Array.from({ length: 16 }, (_, n) =>
  n.toString(2).padStart(4, '0').replaceAll('0', 'A').replaceAll('1', 'B'));
export const ONE_KEYS = ['S', 'T', 'VA', 'VB', 'H'];
const indices = BASIS.map((_, i) => i);
const sum = (terms, key) => terms.reduce((total, term) => total + term[key], 0);
const keyFor = (i, j, k, l) => ERI_KEYS[8 * i + 4 * j + 2 * k + l];

function attraction(P, nucleus) {
  const argument = P.p * (P.center - nucleus) ** 2;
  const F0 = boys(argument);
  return { nucleus, argument, F0, raw: -2 * Math.PI / P.p * P.K * F0 };
}

function oneTerm(P, centers) {
  const rawS = P.K * (Math.PI / P.p) ** 1.5;
  const rawT = rawS * P.mu * (3 - 2 * P.mu * P.distance2);
  const A = attraction(P, centers[0]), B = attraction(P, centers[1]);
  const S = P.weight * rawS, T = P.weight * rawT;
  const VA = P.weight * A.raw, VB = P.weight * B.raw;
  return { P, rawS, rawT, A, B, S, T, VA, VB, H: T + VA + VB };
}

function twoTerm(P, Q) {
  const argument = P.p * Q.p / (P.p + Q.p) * (P.center - Q.center) ** 2;
  const F0 = boys(argument);
  const prefactor = 2 * Math.PI ** 2.5 / (P.p * Q.p * Math.sqrt(P.p + Q.p));
  const raw = prefactor * P.K * Q.K * F0;
  return { P, Q, argument, F0, prefactor, raw, value: P.weight * Q.weight * raw };
}

export function integrals(centers, trace) {
  const pairs = mat((i, j) => indices.flatMap(a => indices.map(b => pair(a, b, centers[i], centers[j]))));
  const terms = mat((i, j) => pairs[i][j].map(P => oneTerm(P, centers)));
  const one = Object.fromEntries(ONE_KEYS.map(k => [k, mat((i, j) => sum(terms[i][j], k))]));
  const two = {}, twoTerms = {};
  for (const i of [0, 1]) for (const j of [0, 1]) for (const k of [0, 1]) for (const l of [0, 1]) {
    const key = keyFor(i, j, k, l);
    const contributions = pairs[i][j].flatMap(P => pairs[k][l].map(Q => twoTerm(P, Q)));
    two[key] = sum(contributions, 'value');
    if (trace) twoTerms[key] = contributions;
  }
  return { one, two, oneTerms: trace ? terms : null, twoTerms: trace ? twoTerms : null };
}

export function field(P, eri) {
  const terms = mat((i, j) => [0, 1].flatMap(k => [0, 1].map(l => {
    const Jkey = keyFor(i, j, k, l), Kkey = keyFor(i, k, j, l);
    const J = eri[Jkey], K = eri[Kkey], density = P[k][l];
    return { k, l, Jkey, Kkey, J, K, density, value: density * (J - K / 2) };
  })));
  return { terms, G: mat((i, j) => sum(terms[i][j], 'value')) };
}
