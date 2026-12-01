import assert from 'node:assert/strict';
import test from 'node:test';
import { scan } from '../src/core/scan.js';
import { calculate } from '../src/core/scf.js';

test('The dissociation reference uses two neutral H atoms with the app basis', () => {
  const near = scan(.6,4,9);
  const far = scan(12,20,3);
  const { S, T, VA } = calculate(1.4, { trace: false }).one;
  const expected = 2 * (T[0][0] + VA[0][0]) / S[0][0];
  for (const { atomicReference } of [near,far]) {
    assert.ok(Math.abs(atomicReference.twoAtomEnergy - expected) < 1e-12);
    assert.ok(Math.abs(atomicReference.twoAtomEnergy - (-.9331637048)) < 1e-9);
  }
  const stretched = far.points.at(-1);
  assert.equal(stretched.R, 20);
  assert.equal(stretched.converged, true);
  assert.ok(stretched.total - far.atomicReference.twoAtomEnergy > .36);
});
