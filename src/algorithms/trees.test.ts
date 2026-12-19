import test from 'node:test';
import assert from 'node:assert/strict';
import { buildBstFromValues, generateTreeSteps, layoutTree } from './trees';

test('BST traversals produce expected sequences', () => {
  const root = buildBstFromValues([50, 30, 70, 20, 40, 60, 80]);

  const inorder = generateTreeSteps(root, 'inorder').steps;
  assert.deepEqual(inorder[inorder.length - 1].outputSequence, [20, 30, 40, 50, 60, 70, 80]);

  const preorder = generateTreeSteps(root, 'preorder').steps;
  assert.deepEqual(preorder[preorder.length - 1].outputSequence, [50, 30, 20, 40, 70, 60, 80]);

  const postorder = generateTreeSteps(root, 'postorder').steps;
  assert.deepEqual(postorder[postorder.length - 1].outputSequence, [20, 40, 30, 60, 80, 70, 50]);

  const levelorder = generateTreeSteps(root, 'levelorder').steps;
  assert.deepEqual(levelorder[levelorder.length - 1].outputSequence, [50, 30, 70, 20, 40, 60, 80]);
});

test('BST insert, search, and delete preserve BST invariants', () => {
  const root = buildBstFromValues([50, 30, 70, 20, 40]);

  const inserted = generateTreeSteps(root, 'insert', 60);
  const afterInsertInorder = generateTreeSteps(inserted.finalRoot, 'inorder').steps;
  assert.deepEqual(
    afterInsertInorder[afterInsertInorder.length - 1].outputSequence,
    [20, 30, 40, 50, 60, 70]
  );

  const searchHit = generateTreeSteps(inserted.finalRoot, 'search', 40).steps;
  assert.ok(searchHit[searchHit.length - 1].foundId !== null);

  const searchMiss = generateTreeSteps(inserted.finalRoot, 'search', 99).steps;
  assert.equal(searchMiss[searchMiss.length - 1].foundId, null);

  // Delete node with 2 children (30)
  const deleted = generateTreeSteps(inserted.finalRoot, 'delete', 30);
  const afterDeleteInorder = generateTreeSteps(deleted.finalRoot, 'inorder').steps;
  assert.deepEqual(
    afterDeleteInorder[afterDeleteInorder.length - 1].outputSequence,
    [20, 40, 50, 60, 70]
  );
});

test('layoutTree computes bounded coordinates for every node and edge', () => {
  const root = buildBstFromValues([50, 30, 70, 20, 40]);
  const { nodes, edges } = layoutTree(root, 760, 420);
  assert.equal(nodes.length, 5);
  assert.equal(edges.length, 4);
  for (const node of nodes) {
    assert.ok(node.x > 0 && node.x < 760);
    assert.ok(node.y > 0 && node.y < 420);
  }
});
