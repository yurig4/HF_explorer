import assert from 'node:assert/strict';
import test from 'node:test';
import { eigen, lowdin, mul } from '../src/core/matrix.js';

test('eigen returns ordered eigenvalues and satisfies Av = λv for a synthetic matrix', () => {
  const matrix = [[3, 2], [2, 0]];
  const { values, vectors } = eigen(matrix);
  assert.deepEqual(values, [-1, 4]);

  const projected = mul(matrix, vectors);
  for (const row of [0, 1]) {
    for (const column of [0, 1]) {
      assert.ok(Math.abs(projected[row][column] - vectors[row][column] * values[column]) < 1e-12);
    }
  }
});

test('Löwdin rejects a synthetic overlap matrix with linearly dependent functions', () => {
  const overlap = [[1, 1], [1, 1]];
  assert.throws(() => lowdin(overlap), {
    name: 'RangeError',
    message: 'Base quase linearmente dependente.',
  });
});
