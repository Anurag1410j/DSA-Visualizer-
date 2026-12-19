import test from 'node:test';
import assert from 'node:assert/strict';
import { generateGraphSteps } from './graphs';
import { GraphEdge, GraphNode } from '../types/dsa';

const sampleNodes: GraphNode[] = [
  { id: 'A', label: 'A', x: 100, y: 200 },
  { id: 'B', label: 'B', x: 250, y: 100 },
  { id: 'C', label: 'C', x: 250, y: 300 },
  { id: 'D', label: 'D', x: 450, y: 200 },
];

const sampleEdges: GraphEdge[] = [
  { id: 'e1', source: 'A', target: 'B', weight: 10 },
  { id: 'e2', source: 'A', target: 'C', weight: 2 },
  { id: 'e3', source: 'C', target: 'B', weight: 3 },
  { id: 'e4', source: 'B', target: 'D', weight: 4 },
  { id: 'e5', source: 'C', target: 'D', weight: 15 },
];

test('Dijkstra finds optimal weighted shortest path A -> C -> B -> D (cost 9)', () => {
  const steps = generateGraphSteps(sampleNodes, sampleEdges, 'dijkstra', 'A', 'D', true);
  const last = steps[steps.length - 1];
  assert.equal(last.targetReached, true);
  assert.equal(last.distances['D'], 9);
  assert.deepEqual(last.pathNodeIds, ['A', 'C', 'B', 'D']);
});

test('A* finds optimal weighted path to target', () => {
  const steps = generateGraphSteps(sampleNodes, sampleEdges, 'astar', 'A', 'D', true);
  const last = steps[steps.length - 1];
  assert.equal(last.targetReached, true);
  assert.equal(last.distances['D'], 9);
  assert.deepEqual(last.pathNodeIds, ['A', 'C', 'B', 'D']);
});

test('BFS finds minimum-hop path A -> B -> D', () => {
  const steps = generateGraphSteps(sampleNodes, sampleEdges, 'bfs', 'A', 'D', true);
  const last = steps[steps.length - 1];
  assert.equal(last.targetReached, true);
  assert.equal(last.pathNodeIds.length, 3);
});

test('DFS visits reachable nodes and finds target', () => {
  const steps = generateGraphSteps(sampleNodes, sampleEdges, 'dfs', 'A', 'D', true);
  const last = steps[steps.length - 1];
  assert.equal(last.targetReached, true);
  assert.equal(last.pathNodeIds[0], 'A');
  assert.equal(last.pathNodeIds[last.pathNodeIds.length - 1], 'D');
});
