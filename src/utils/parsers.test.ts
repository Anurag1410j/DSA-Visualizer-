import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseEdgeListInput,
  parseNumberArrayInput,
  parseSingleInteger,
} from './parsers';

test('parseNumberArrayInput parses valid comma/space separated integers and rejects invalid input', () => {
  const ok = parseNumberArrayInput('12, 45, 7, 89');
  assert.equal(ok.ok, true);
  assert.deepEqual(ok.value, [12, 45, 7, 89]);

  const badText = parseNumberArrayInput('12, abc, 7');
  assert.equal(badText.ok, false);

  const tooFew = parseNumberArrayInput('12');
  assert.equal(tooFew.ok, false);

  const outOfRange = parseNumberArrayInput('10, 5000');
  assert.equal(outOfRange.ok, false);
});

test('parseSingleInteger validates target/node values', () => {
  assert.deepEqual(parseSingleInteger('42'), { ok: true, value: 42 });
  assert.equal(parseSingleInteger('4.5').ok, false);
  assert.equal(parseSingleInteger('').ok, false);
});

test('parseEdgeListInput builds nodes and weighted edges', () => {
  const res = parseEdgeListInput('A-B:4, A-C:2, B-D:5');
  assert.equal(res.ok, true);
  assert.equal(res.value?.nodes.length, 4);
  assert.equal(res.value?.edges.length, 3);
  assert.equal(res.value?.edges[0].weight, 4);

  const bad = parseEdgeListInput('A-A:3');
  assert.equal(bad.ok, false);
});
