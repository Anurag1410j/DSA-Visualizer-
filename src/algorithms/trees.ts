import {
  PositionedTreeNode,
  TreeEdge,
  TreeNode,
  TreeOperationId,
  TreeStep,
} from '../types/dsa';

let nextNodeCounter = 1;

function createNode(value: number, id?: string): TreeNode {
  return {
    id: id ?? `n-${value}-${nextNodeCounter++}`,
    value,
    left: null,
    right: null,
  };
}

export function cloneTree(node: TreeNode | null): TreeNode | null {
  if (!node) return null;
  return {
    id: node.id,
    value: node.value,
    left: cloneTree(node.left),
    right: cloneTree(node.right),
  };
}

export function insertBstImmediate(root: TreeNode | null, value: number): TreeNode {
  if (!root) return createNode(value);
  const copy = cloneTree(root)!;
  let curr: TreeNode | null = copy;
  while (curr) {
    if (value === curr.value) return copy;
    if (value < curr.value) {
      if (!curr.left) {
        curr.left = createNode(value);
        return copy;
      }
      curr = curr.left;
    } else {
      if (!curr.right) {
        curr.right = createNode(value);
        return copy;
      }
      curr = curr.right;
    }
  }
  return copy;
}

export function buildBstFromValues(values: number[]): TreeNode | null {
  nextNodeCounter = 1;
  let root: TreeNode | null = null;
  for (const val of values) {
    root = insertBstImmediate(root, val);
  }
  return root;
}

export function layoutTree(
  root: TreeNode | null,
  width = 760,
  height = 420
): { nodes: PositionedTreeNode[]; edges: TreeEdge[] } {
  if (!root) return { nodes: [], edges: [] };

  const nodes: PositionedTreeNode[] = [];
  const edges: TreeEdge[] = [];

  function getDepth(n: TreeNode | null): number {
    if (!n) return 0;
    return 1 + Math.max(getDepth(n.left), getDepth(n.right));
  }

  const maxDepth = Math.max(1, getDepth(root));
  const topPad = 48;
  const bottomPad = 44;
  const usableHeight = Math.max(120, height - topPad - bottomPad);
  const levelGap = maxDepth > 1 ? Math.min(82, usableHeight / (maxDepth - 1)) : 0;

  function place(
    node: TreeNode,
    depth: number,
    minX: number,
    maxX: number,
    parent: PositionedTreeNode | null
  ) {
    const x = (minX + maxX) / 2;
    const y = topPad + depth * levelGap;
    const positioned: PositionedTreeNode = {
      id: node.id,
      value: node.value,
      x,
      y,
      parentId: parent ? parent.id : null,
    };
    nodes.push(positioned);

    if (parent) {
      edges.push({
        fromId: parent.id,
        toId: positioned.id,
        x1: parent.x,
        y1: parent.y,
        x2: positioned.x,
        y2: positioned.y,
      });
    }

    if (node.left) place(node.left, depth + 1, minX, x, positioned);
    if (node.right) place(node.right, depth + 1, x, maxX, positioned);
  }

  place(root, 0, 32, width - 32, null);
  return { nodes, edges };
}

export function generateTreeSteps(
  root: TreeNode | null,
  operation: TreeOperationId,
  valueArg?: number
): { steps: TreeStep[]; finalRoot: TreeNode | null } {
  switch (operation) {
    case 'inorder':
    case 'preorder':
    case 'postorder':
      return {
        steps: generateDfsTraversalSteps(root, operation),
        finalRoot: root,
      };
    case 'levelorder':
      return {
        steps: generateLevelOrderSteps(root),
        finalRoot: root,
      };
    case 'insert':
      return generateBstInsertSteps(root, valueArg ?? 45);
    case 'search':
      return {
        steps: generateBstSearchSteps(root, valueArg ?? 40),
        finalRoot: root,
      };
    case 'delete':
      return generateBstDeleteSteps(root, valueArg ?? 30);
  }
}

function generateDfsTraversalSteps(
  root: TreeNode | null,
  mode: 'inorder' | 'preorder' | 'postorder'
): TreeStep[] {
  const steps: TreeStep[] = [];
  if (!root) {
    steps.push({
      root: null,
      currentId: null,
      visitedIds: [],
      frontierIds: [],
      foundId: null,
      highlightedEdgeToId: null,
      outputSequence: [],
      auxiliaryLabel: 'Call Stack',
      auxiliaryItems: [],
      activeLine: 1,
      explanation: 'Tree is empty — nothing to traverse.',
    });
    return steps;
  }

  const visitedIds: string[] = [];
  const outputSequence: number[] = [];
  const stack: string[] = [];

  steps.push({
    root,
    currentId: null,
    visitedIds: [],
    frontierIds: [],
    foundId: null,
    highlightedEdgeToId: null,
    outputSequence: [],
    auxiliaryLabel: 'Call Stack',
    auxiliaryItems: [],
    activeLine: 0,
    explanation: `Starting ${mode.charAt(0).toUpperCase() + mode.slice(1)} traversal from root (${root.value}).`,
  });

  function visitNode(node: TreeNode) {
    visitedIds.push(node.id);
    outputSequence.push(node.value);
    const visitLine = mode === 'preorder' ? 2 : mode === 'inorder' ? 3 : 4;
    steps.push({
      root,
      currentId: node.id,
      visitedIds: [...visitedIds],
      frontierIds: [],
      foundId: node.id,
      highlightedEdgeToId: null,
      outputSequence: [...outputSequence],
      auxiliaryLabel: 'Call Stack',
      auxiliaryItems: [...stack],
      activeLine: visitLine,
      explanation: `Visit node ${node.value} and append to traversal output.`,
    });
  }

  function dfs(node: TreeNode | null) {
    if (!node) return;
    stack.push(`${mode}(${node.value})`);
    steps.push({
      root,
      currentId: node.id,
      visitedIds: [...visitedIds],
      frontierIds: [],
      foundId: null,
      highlightedEdgeToId: node.id,
      outputSequence: [...outputSequence],
      auxiliaryLabel: 'Call Stack',
      auxiliaryItems: [...stack],
      activeLine: 0,
      explanation: `Enter ${mode}(${node.value}).`,
    });

    if (mode === 'preorder') {
      visitNode(node);
      if (node.left) {
        steps.push({
          root,
          currentId: node.id,
          visitedIds: [...visitedIds],
          frontierIds: [node.left.id],
          foundId: null,
          highlightedEdgeToId: node.left.id,
          outputSequence: [...outputSequence],
          auxiliaryLabel: 'Call Stack',
          auxiliaryItems: [...stack],
          activeLine: 3,
          explanation: `Recurse into left child (${node.left.value}) of ${node.value}.`,
        });
      }
      dfs(node.left);
      if (node.right) {
        steps.push({
          root,
          currentId: node.id,
          visitedIds: [...visitedIds],
          frontierIds: [node.right.id],
          foundId: null,
          highlightedEdgeToId: node.right.id,
          outputSequence: [...outputSequence],
          auxiliaryLabel: 'Call Stack',
          auxiliaryItems: [...stack],
          activeLine: 4,
          explanation: `Recurse into right child (${node.right.value}) of ${node.value}.`,
        });
      }
      dfs(node.right);
    } else if (mode === 'inorder') {
      if (node.left) {
        steps.push({
          root,
          currentId: node.id,
          visitedIds: [...visitedIds],
          frontierIds: [node.left.id],
          foundId: null,
          highlightedEdgeToId: node.left.id,
          outputSequence: [...outputSequence],
          auxiliaryLabel: 'Call Stack',
          auxiliaryItems: [...stack],
          activeLine: 2,
          explanation: `Go left from ${node.value} to ${node.left.value} first.`,
        });
      }
      dfs(node.left);
      visitNode(node);
      if (node.right) {
        steps.push({
          root,
          currentId: node.id,
          visitedIds: [...visitedIds],
          frontierIds: [node.right.id],
          foundId: null,
          highlightedEdgeToId: node.right.id,
          outputSequence: [...outputSequence],
          auxiliaryLabel: 'Call Stack',
          auxiliaryItems: [...stack],
          activeLine: 4,
          explanation: `Go right from ${node.value} to ${node.right.value}.`,
        });
      }
      dfs(node.right);
    } else {
      if (node.left) {
        steps.push({
          root,
          currentId: node.id,
          visitedIds: [...visitedIds],
          frontierIds: [node.left.id],
          foundId: null,
          highlightedEdgeToId: node.left.id,
          outputSequence: [...outputSequence],
          auxiliaryLabel: 'Call Stack',
          auxiliaryItems: [...stack],
          activeLine: 2,
          explanation: `Explore left subtree (${node.left.value}) of ${node.value}.`,
        });
      }
      dfs(node.left);
      if (node.right) {
        steps.push({
          root,
          currentId: node.id,
          visitedIds: [...visitedIds],
          frontierIds: [node.right.id],
          foundId: null,
          highlightedEdgeToId: node.right.id,
          outputSequence: [...outputSequence],
          auxiliaryLabel: 'Call Stack',
          auxiliaryItems: [...stack],
          activeLine: 3,
          explanation: `Explore right subtree (${node.right.value}) of ${node.value}.`,
        });
      }
      dfs(node.right);
      visitNode(node);
    }

    stack.pop();
  }

  dfs(root);

  steps.push({
    root,
    currentId: null,
    visitedIds: [...visitedIds],
    frontierIds: [],
    foundId: null,
    highlightedEdgeToId: null,
    outputSequence: [...outputSequence],
    auxiliaryLabel: 'Call Stack',
    auxiliaryItems: [],
    activeLine: mode === 'preorder' ? 4 : mode === 'inorder' ? 4 : 4,
    explanation: `Traversal complete! Sequence: [${outputSequence.join(', ')}].`,
  });

  return steps;
}

function generateLevelOrderSteps(root: TreeNode | null): TreeStep[] {
  const steps: TreeStep[] = [];
  if (!root) return steps;

  const queue: TreeNode[] = [root];
  const visitedIds: string[] = [];
  const outputSequence: number[] = [];

  steps.push({
    root,
    currentId: null,
    visitedIds: [],
    frontierIds: [root.id],
    foundId: null,
    highlightedEdgeToId: null,
    outputSequence: [],
    auxiliaryLabel: 'BFS Queue',
    auxiliaryItems: queue.map((n) => String(n.value)),
    activeLine: 0,
    explanation: `Enqueue root node ${root.value} to begin Level-Order BFS.`,
  });

  while (queue.length > 0) {
    const node = queue.shift()!;
    visitedIds.push(node.id);
    outputSequence.push(node.value);

    steps.push({
      root,
      currentId: node.id,
      visitedIds: [...visitedIds],
      frontierIds: queue.map((n) => n.id),
      foundId: node.id,
      highlightedEdgeToId: node.id,
      outputSequence: [...outputSequence],
      auxiliaryLabel: 'BFS Queue',
      auxiliaryItems: queue.map((n) => String(n.value)),
      activeLine: 3,
      explanation: `Dequeue and visit node ${node.value}.`,
    });

    if (node.left) {
      queue.push(node.left);
      steps.push({
        root,
        currentId: node.id,
        visitedIds: [...visitedIds],
        frontierIds: queue.map((n) => n.id),
        foundId: null,
        highlightedEdgeToId: node.left.id,
        outputSequence: [...outputSequence],
        auxiliaryLabel: 'BFS Queue',
        auxiliaryItems: queue.map((n) => String(n.value)),
        activeLine: 4,
        explanation: `Enqueue left child ${node.left.value}.`,
      });
    }

    if (node.right) {
      queue.push(node.right);
      steps.push({
        root,
        currentId: node.id,
        visitedIds: [...visitedIds],
        frontierIds: queue.map((n) => n.id),
        foundId: null,
        highlightedEdgeToId: node.right.id,
        outputSequence: [...outputSequence],
        auxiliaryLabel: 'BFS Queue',
        auxiliaryItems: queue.map((n) => String(n.value)),
        activeLine: 5,
        explanation: `Enqueue right child ${node.right.value}.`,
      });
    }
  }

  steps.push({
    root,
    currentId: null,
    visitedIds: [...visitedIds],
    frontierIds: [],
    foundId: null,
    highlightedEdgeToId: null,
    outputSequence: [...outputSequence],
    auxiliaryLabel: 'BFS Queue',
    auxiliaryItems: [],
    activeLine: 1,
    explanation: `Level-Order traversal complete! Sequence: [${outputSequence.join(', ')}].`,
  });

  return steps;
}

function generateBstInsertSteps(
  root: TreeNode | null,
  value: number
): { steps: TreeStep[]; finalRoot: TreeNode | null } {
  const steps: TreeStep[] = [];
  const treeCopy = cloneTree(root);

  if (!treeCopy) {
    const newRoot = createNode(value);
    steps.push({
      root: newRoot,
      currentId: newRoot.id,
      visitedIds: [newRoot.id],
      frontierIds: [],
      foundId: newRoot.id,
      highlightedEdgeToId: null,
      outputSequence: [value],
      auxiliaryLabel: 'Path',
      auxiliaryItems: [String(value)],
      activeLine: 3,
      explanation: `Tree was empty — inserted ${value} as the new root node.`,
    });
    return { steps, finalRoot: newRoot };
  }

  let curr: TreeNode | null = treeCopy;
  const pathIds: string[] = [];
  const pathVals: string[] = [];

  steps.push({
    root: cloneTree(treeCopy),
    currentId: curr.id,
    visitedIds: [],
    frontierIds: [],
    foundId: null,
    highlightedEdgeToId: null,
    outputSequence: [],
    auxiliaryLabel: 'Path',
    auxiliaryItems: [String(curr.value)],
    activeLine: 0,
    explanation: `Insert ${value}: start at root (${curr.value}).`,
  });

  while (curr) {
    pathIds.push(curr.id);
    pathVals.push(String(curr.value));

    if (value === curr.value) {
      steps.push({
        root: cloneTree(treeCopy),
        currentId: curr.id,
        visitedIds: [...pathIds],
        frontierIds: [],
        foundId: curr.id,
        highlightedEdgeToId: null,
        outputSequence: [value],
        auxiliaryLabel: 'Path',
        auxiliaryItems: [...pathVals],
        activeLine: 2,
        explanation: `Value ${value} already exists in the BST — skipping duplicate insert.`,
      });
      return { steps, finalRoot: treeCopy };
    }

    if (value < curr.value) {
      steps.push({
        root: cloneTree(treeCopy),
        currentId: curr.id,
        visitedIds: [...pathIds],
        frontierIds: curr.left ? [curr.left.id] : [],
        foundId: null,
        highlightedEdgeToId: curr.left ? curr.left.id : null,
        outputSequence: [],
        auxiliaryLabel: 'Path',
        auxiliaryItems: [...pathVals],
        activeLine: 3,
        explanation: `${value} < ${curr.value}: branch to left child.`,
      });

      if (!curr.left) {
        const inserted = createNode(value);
        curr.left = inserted;
        steps.push({
          root: cloneTree(treeCopy),
          currentId: inserted.id,
          visitedIds: [...pathIds, inserted.id],
          frontierIds: [],
          foundId: inserted.id,
          highlightedEdgeToId: inserted.id,
          outputSequence: [value],
          auxiliaryLabel: 'Path',
          auxiliaryItems: [...pathVals, String(value)],
          activeLine: 3,
          explanation: `Attached ${value} as left child of ${curr.value}.`,
        });
        return { steps, finalRoot: treeCopy };
      }
      curr = curr.left;
    } else {
      steps.push({
        root: cloneTree(treeCopy),
        currentId: curr.id,
        visitedIds: [...pathIds],
        frontierIds: curr.right ? [curr.right.id] : [],
        foundId: null,
        highlightedEdgeToId: curr.right ? curr.right.id : null,
        outputSequence: [],
        auxiliaryLabel: 'Path',
        auxiliaryItems: [...pathVals],
        activeLine: 4,
        explanation: `${value} > ${curr.value}: branch to right child.`,
      });

      if (!curr.right) {
        const inserted = createNode(value);
        curr.right = inserted;
        steps.push({
          root: cloneTree(treeCopy),
          currentId: inserted.id,
          visitedIds: [...pathIds, inserted.id],
          frontierIds: [],
          foundId: inserted.id,
          highlightedEdgeToId: inserted.id,
          outputSequence: [value],
          auxiliaryLabel: 'Path',
          auxiliaryItems: [...pathVals, String(value)],
          activeLine: 4,
          explanation: `Attached ${value} as right child of ${curr.value}.`,
        });
        return { steps, finalRoot: treeCopy };
      }
      curr = curr.right;
    }
  }

  return { steps, finalRoot: treeCopy };
}

function generateBstSearchSteps(root: TreeNode | null, target: number): TreeStep[] {
  const steps: TreeStep[] = [];
  let curr = root;
  const visitedIds: string[] = [];
  const pathVals: string[] = [];

  if (!curr) {
    steps.push({
      root: null,
      currentId: null,
      visitedIds: [],
      frontierIds: [],
      foundId: null,
      highlightedEdgeToId: null,
      outputSequence: [],
      auxiliaryLabel: 'Search Path',
      auxiliaryItems: [],
      activeLine: 5,
      explanation: `Tree is empty — ${target} not found.`,
    });
    return steps;
  }

  while (curr) {
    visitedIds.push(curr.id);
    pathVals.push(String(curr.value));

    steps.push({
      root,
      currentId: curr.id,
      visitedIds: [...visitedIds],
      frontierIds: [],
      foundId: null,
      highlightedEdgeToId: curr.id,
      outputSequence: [],
      auxiliaryLabel: 'Search Path',
      auxiliaryItems: [...pathVals],
      activeLine: 1,
      explanation: `Compare target ${target} with node ${curr.value}.`,
    });

    if (target === curr.value) {
      steps.push({
        root,
        currentId: curr.id,
        visitedIds: [...visitedIds],
        frontierIds: [],
        foundId: curr.id,
        highlightedEdgeToId: null,
        outputSequence: [curr.value],
        auxiliaryLabel: 'Search Path',
        auxiliaryItems: [...pathVals],
        activeLine: 2,
        explanation: `Found target ${target} in ${visitedIds.length} comparison(s)!`,
      });
      return steps;
    }

    if (target < curr.value) {
      steps.push({
        root,
        currentId: curr.id,
        visitedIds: [...visitedIds],
        frontierIds: curr.left ? [curr.left.id] : [],
        foundId: null,
        highlightedEdgeToId: curr.left ? curr.left.id : null,
        outputSequence: [],
        auxiliaryLabel: 'Search Path',
        auxiliaryItems: [...pathVals],
        activeLine: 3,
        explanation: `${target} < ${curr.value}: move to left child.`,
      });
      curr = curr.left;
    } else {
      steps.push({
        root,
        currentId: curr.id,
        visitedIds: [...visitedIds],
        frontierIds: curr.right ? [curr.right.id] : [],
        foundId: null,
        highlightedEdgeToId: curr.right ? curr.right.id : null,
        outputSequence: [],
        auxiliaryLabel: 'Search Path',
        auxiliaryItems: [...pathVals],
        activeLine: 4,
        explanation: `${target} > ${curr.value}: move to right child.`,
      });
      curr = curr.right;
    }
  }

  steps.push({
    root,
    currentId: null,
    visitedIds: [...visitedIds],
    frontierIds: [],
    foundId: null,
    highlightedEdgeToId: null,
    outputSequence: [],
    auxiliaryLabel: 'Search Path',
    auxiliaryItems: [...pathVals],
    activeLine: 5,
    explanation: `Reached null pointer — target ${target} is not in the BST.`,
  });

  return steps;
}

function generateBstDeleteSteps(
  root: TreeNode | null,
  target: number
): { steps: TreeStep[]; finalRoot: TreeNode | null } {
  const steps: TreeStep[] = [];
  const treeCopy = cloneTree(root);

  if (!treeCopy) {
    steps.push({
      root: null,
      currentId: null,
      visitedIds: [],
      frontierIds: [],
      foundId: null,
      highlightedEdgeToId: null,
      outputSequence: [],
      auxiliaryLabel: 'Path',
      auxiliaryItems: [],
      activeLine: 0,
      explanation: 'Tree is empty — nothing to delete.',
    });
    return { steps, finalRoot: null };
  }

  const pathIds: string[] = [];
  const pathVals: string[] = [];

  // Trace path to target first
  let curr: TreeNode | null = treeCopy;
  while (curr) {
    pathIds.push(curr.id);
    pathVals.push(String(curr.value));
    steps.push({
      root: cloneTree(treeCopy),
      currentId: curr.id,
      visitedIds: [...pathIds],
      frontierIds: [],
      foundId: curr.value === target ? curr.id : null,
      highlightedEdgeToId: curr.id,
      outputSequence: [],
      auxiliaryLabel: 'Search Path',
      auxiliaryItems: [...pathVals],
      activeLine: 0,
      explanation:
        curr.value === target
          ? `Located target node ${target} for deletion.`
          : `Searching for ${target}: at node ${curr.value}.`,
    });

    if (curr.value === target) break;
    curr = target < curr.value ? curr.left : curr.right;
  }

  if (!curr) {
    steps.push({
      root: cloneTree(treeCopy),
      currentId: null,
      visitedIds: [...pathIds],
      frontierIds: [],
      foundId: null,
      highlightedEdgeToId: null,
      outputSequence: [],
      auxiliaryLabel: 'Search Path',
      auxiliaryItems: [...pathVals],
      activeLine: 0,
      explanation: `Node ${target} was not found in the BST — tree unchanged.`,
    });
    return { steps, finalRoot: treeCopy };
  }

  let activeLine = 1;
  let caseMsg = `Node ${target} is a leaf (0 children): removing directly.`;
  if ((curr.left && !curr.right) || (!curr.left && curr.right)) {
    activeLine = 2;
    caseMsg = `Node ${target} has 1 child: splicing its child upward.`;
  } else if (curr.left && curr.right) {
    activeLine = 4;
    let succ = curr.right;
    while (succ.left) succ = succ.left;
    caseMsg = `Node ${target} has 2 children: replacing with inorder successor ${succ.value}.`;
  }

  function deleteRec(node: TreeNode | null, val: number): TreeNode | null {
    if (!node) return null;
    if (val < node.value) {
      node.left = deleteRec(node.left, val);
      return node;
    }
    if (val > node.value) {
      node.right = deleteRec(node.right, val);
      return node;
    }
    if (!node.left && !node.right) return null;
    if (!node.left) return node.right;
    if (!node.right) return node.left;

    let succ = node.right;
    while (succ.left) succ = succ.left;
    node.value = succ.value;
    node.right = deleteRec(node.right, succ.value);
    return node;
  }

  const updatedRoot = deleteRec(treeCopy, target);
  steps.push({
    root: cloneTree(updatedRoot),
    currentId: null,
    visitedIds: [],
    frontierIds: [],
    foundId: null,
    highlightedEdgeToId: null,
    outputSequence: [],
    auxiliaryLabel: 'Deletion Case',
    auxiliaryItems: [caseMsg],
    activeLine,
    explanation: caseMsg,
  });

  return { steps, finalRoot: updatedRoot };
}
