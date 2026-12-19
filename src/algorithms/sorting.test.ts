import test from 'node:test';
import assert from 'node:assert/strict';
import { generateSortingSteps } from './sorting';
import { SortingAlgorithmId } from '../types/dsa';

const algos: SortingAlgorithmId[] = [
  'bubble',
  'selection',
  'insertion',
  'merge',
  'quick',
  'heap',
];

for (const algo of algos) {
  test(`${algo} sort produces a valid sorted final array`, () => {
    const input = [42, 7, 99, 13, 42, 1, 58, 24];
    const expected = [...input].sort((a, b) => a - b);
    const steps = generateSortingSteps(input, algo);
    assert.ok(steps.length >= 2);
    const finalStep = steps[steps.length - 1];
    assert.deepEqual(finalStep.array, expected);
    assert.equal(finalStep.sorted.length, input.length);
  });

  test(`${algo} sort handles already sorted and reverse sorted arrays`, () => {
    const sortedInput = [2, 5, 8, 12, 19];
    const revInput = [19, 12, 8, 5, 2];

    const s1 = generateSortingSteps(sortedInput, algo);
    const s2 = generateSortingSteps(revInput, algo);

    assert.deepEqual(s1[s1.length - 1].array, sortedInput);
    assert.deepEqual(s2[s2.length - 1].array, [2, 5, 8, 12, 19]);
  });
}
