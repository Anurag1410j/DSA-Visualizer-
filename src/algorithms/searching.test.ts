import test from 'node:test';
import assert from 'node:assert/strict';
import { generateSearchSteps } from './searching';
import { SearchingAlgorithmId } from '../types/dsa';

const algos: SearchingAlgorithmId[] = ['linear', 'binary', 'jump', 'interpolation'];

for (const algo of algos) {
  test(`${algo} search finds an existing element`, () => {
    const arr = [10, 20, 30, 42, 55, 68, 81, 95];
    const steps = generateSearchSteps(arr, 42, algo);
    const last = steps[steps.length - 1];
    assert.equal(last.foundIndex, 3);
    assert.equal(last.notFound, false);
  });

  test(`${algo} search reports notFound when target is absent`, () => {
    const arr = [10, 20, 30, 42, 55, 68, 81, 95];
    const steps = generateSearchSteps(arr, 50, algo);
    const last = steps[steps.length - 1];
    assert.equal(last.foundIndex, null);
    assert.equal(last.notFound, true);
  });
}

test('binary search automatically sorts unsorted custom input before probing', () => {
  const unsorted = [50, 10, 40, 20, 30];
  const steps = generateSearchSteps(unsorted, 40, 'binary');
  const last = steps[steps.length - 1];
  assert.deepEqual(last.array, [10, 20, 30, 40, 50]);
  assert.equal(last.foundIndex, 3);
});
