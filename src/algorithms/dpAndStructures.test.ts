import test from 'node:test';
import assert from 'node:assert/strict';
import {
  generateKnapsackSteps,
  generateLcsSteps,
  generateMinHeapExtractSteps,
  generateMinHeapInsertSteps,
  generateTrieSteps,
} from './dpAndStructures';

test('0/1 Knapsack computes optimal value and item selection', () => {
  const items = [
    { name: 'Sensor', weight: 2, value: 6 },
    { name: 'Grapple', weight: 3, value: 10 },
    { name: 'WebCore', weight: 4, value: 12 },
  ];
  const steps = generateKnapsackSteps(items, 5);
  const last = steps[steps.length - 1];
  assert.equal(last.optimalValue, 16);
  assert.deepEqual(last.selectedSummary, ['Sensor', 'Grapple']);
});

test('LCS computes optimal common subsequence length and characters', () => {
  const steps = generateLcsSteps('SPIDER', 'SPINE');
  const last = steps[steps.length - 1];
  assert.equal(last.optimalValue, 4);
  assert.deepEqual(last.selectedSummary, ['S', 'P', 'I', 'E']);
});

test('Min-Heap insert and extract maintain min-heap property', () => {
  const ins = generateMinHeapInsertSteps([10, 20, 15, 30], 5);
  assert.equal(ins.finalHeap[0], 5);

  const ext = generateMinHeapExtractSteps(ins.finalHeap);
  assert.equal(ext.finalHeap[0], 10);
});

test('Trie insert and search locate inserted words accurately', () => {
  const ins = generateTrieSteps(['WEB', 'SPIDER'], 'SPINE', 'insert');
  assert.ok(ins.finalWords.includes('SPINE'));

  const found = generateTrieSteps(ins.finalWords, 'SPINE', 'search');
  assert.ok(found.steps[found.steps.length - 1].matchedIds.length > 0);

  const missing = generateTrieSteps(ins.finalWords, 'VENOM', 'search');
  assert.equal(missing.steps[missing.steps.length - 1].matchedIds.length, 0);
});
