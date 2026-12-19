import {
  DpCell,
  DpGridStep,
  HeapStep,
  TrieStep,
  TrieVisNode,
} from '../types/dsa';

export interface KnapsackItem {
  name: string;
  weight: number;
  value: number;
}

export function generateKnapsackSteps(
  items: KnapsackItem[],
  capacity: number
): DpGridStep[] {
  const n = items.length;
  const rows = n + 1;
  const cols = capacity + 1;
  const dp: number[][] = Array.from({ length: rows }, () =>
    Array(cols).fill(0)
  );
  const computed = new Set<string>();
  for (let w = 0; w <= capacity; w++) computed.add(`0,${w}`);
  for (let i = 0; i <= n; i++) computed.add(`${i},0`);

  const rowLabels = ['0 (∅)', ...items.map((it, i) => `${i + 1}: ${it.name} (w${it.weight},v${it.value})`)];
  const colLabels = Array.from({ length: cols }, (_, w) => `W=${w}`);

  const snapshot = (
    active?: [number, number],
    deps: [number, number][] = [],
    path: [number, number][] = []
  ): DpCell[] => {
    const depSet = new Set(deps.map(([r, c]) => `${r},${c}`));
    const pathSet = new Set(path.map(([r, c]) => `${r},${c}`));
    const cells: DpCell[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const key = `${r},${c}`;
        let state: DpCell['state'] = 'idle';
        if (pathSet.has(key)) state = 'path';
        else if (active && active[0] === r && active[1] === c) state = 'active';
        else if (depSet.has(key)) state = 'dependency';
        else if (computed.has(key)) state = 'computed';
        cells.push({ row: r, col: c, value: dp[r][c], state });
      }
    }
    return cells;
  };

  const steps: DpGridStep[] = [
    {
      kind: 'grid',
      rowLabels,
      colLabels,
      cells: snapshot(),
      optimalValue: 0,
      selectedSummary: [],
      activeLine: 0,
      explanation: `Initialize ${rows}×${cols} DP table with base row/column zeros for capacity ${capacity}.`,
    },
  ];

  for (let i = 1; i <= n; i++) {
    const item = items[i - 1];
    for (let w = 1; w <= capacity; w++) {
      const skip = dp[i - 1][w];
      const deps: [number, number][] = [[i - 1, w]];
      let take = -1;
      if (item.weight <= w) {
        take = item.value + dp[i - 1][w - item.weight];
        deps.push([i - 1, w - item.weight]);
        dp[i][w] = Math.max(skip, take);
      } else {
        dp[i][w] = skip;
      }
      computed.add(`${i},${w}`);

      steps.push({
        kind: 'grid',
        rowLabels,
        colLabels,
        cells: snapshot([i, w], deps),
        optimalValue: dp[i][w],
        selectedSummary: [],
        activeLine: item.weight <= w ? 3 : 4,
        explanation:
          item.weight <= w
            ? `dp[${i}][${w}] = max(skip=${skip}, take ${item.name}=${take}) = ${dp[i][w]}.`
            : `dp[${i}][${w}]: ${item.name} weight ${item.weight} > ${w}, carry skip=${skip}.`,
      });
    }
  }

  // Backtrack chosen items
  const chosen: string[] = [];
  const pathCells: [number, number][] = [];
  let w = capacity;
  for (let i = n; i > 0; i--) {
    pathCells.push([i, w]);
    if (dp[i][w] !== dp[i - 1][w]) {
      chosen.unshift(items[i - 1].name);
      w -= items[i - 1].weight;
    }
  }
  pathCells.push([0, w]);

  steps.push({
    kind: 'grid',
    rowLabels,
    colLabels,
    cells: snapshot(undefined, [], pathCells),
    optimalValue: dp[n][capacity],
    selectedSummary: chosen,
    activeLine: 5,
    explanation: `Optimal value = ${dp[n][capacity]}. Selected items: [${chosen.join(', ') || 'None'}].`,
  });

  return steps;
}

export function generateLcsSteps(strA: string, strB: string): DpGridStep[] {
  const a = strA.toUpperCase().slice(0, 8);
  const b = strB.toUpperCase().slice(0, 8);
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () =>
    Array(n + 1).fill(0)
  );
  const computed = new Set<string>();
  for (let i = 0; i <= m; i++) computed.add(`${i},0`);
  for (let j = 0; j <= n; j++) computed.add(`0,${j}`);

  const rowLabels = ['∅', ...a.split('')];
  const colLabels = ['∅', ...b.split('')];

  const snapshot = (
    active?: [number, number],
    deps: [number, number][] = [],
    path: [number, number][] = []
  ): DpCell[] => {
    const depSet = new Set(deps.map(([r, c]) => `${r},${c}`));
    const pathSet = new Set(path.map(([r, c]) => `${r},${c}`));
    const cells: DpCell[] = [];
    for (let r = 0; r <= m; r++) {
      for (let c = 0; c <= n; c++) {
        const key = `${r},${c}`;
        let state: DpCell['state'] = 'idle';
        if (pathSet.has(key)) state = 'path';
        else if (active && active[0] === r && active[1] === c) state = 'active';
        else if (depSet.has(key)) state = 'dependency';
        else if (computed.has(key)) state = 'computed';
        cells.push({ row: r, col: c, value: dp[r][c], state });
      }
    }
    return cells;
  };

  const steps: DpGridStep[] = [
    {
      kind: 'grid',
      rowLabels,
      colLabels,
      cells: snapshot(),
      optimalValue: 0,
      selectedSummary: [],
      activeLine: 0,
      explanation: `Initialize LCS DP grid for "${a}" and "${b}".`,
    },
  ];

  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const match = a[i - 1] === b[j - 1];
      const deps: [number, number][] = match
        ? [[i - 1, j - 1]]
        : [
            [i - 1, j],
            [i, j - 1],
          ];
      dp[i][j] = match
        ? dp[i - 1][j - 1] + 1
        : Math.max(dp[i - 1][j], dp[i][j - 1]);
      computed.add(`${i},${j}`);

      steps.push({
        kind: 'grid',
        rowLabels,
        colLabels,
        cells: snapshot([i, j], deps),
        optimalValue: dp[i][j],
        selectedSummary: [],
        activeLine: match ? 2 : 3,
        explanation: match
          ? `Match '${a[i - 1]}' == '${b[j - 1]}': dp[${i}][${j}] = 1 + dp[${i - 1}][${j - 1}] = ${dp[i][j]}.`
          : `'${a[i - 1]}' ≠ '${b[j - 1]}': dp[${i}][${j}] = max(top=${dp[i - 1][j]}, left=${dp[i][j - 1]}) = ${dp[i][j]}.`,
      });
    }
  }

  // Reconstruct LCS
  let i = m;
  let j = n;
  const subseq: string[] = [];
  const pathCells: [number, number][] = [];
  while (i > 0 && j > 0) {
    pathCells.push([i, j]);
    if (a[i - 1] === b[j - 1]) {
      subseq.unshift(a[i - 1]);
      i--;
      j--;
    } else if (dp[i - 1][j] >= dp[i][j - 1]) {
      i--;
    } else {
      j--;
    }
  }
  pathCells.push([i, j]);

  steps.push({
    kind: 'grid',
    rowLabels,
    colLabels,
    cells: snapshot(undefined, [], pathCells),
    optimalValue: dp[m][n],
    selectedSummary: subseq,
    activeLine: 4,
    explanation: `LCS length = ${dp[m][n]} ("${subseq.join('') || '∅'}").`,
  });

  return steps;
}

export function generateMinHeapInsertSteps(
  initialHeap: number[],
  value: number
): { steps: HeapStep[]; finalHeap: number[] } {
  const arr = [...initialHeap, value];
  const steps: HeapStep[] = [];
  let idx = arr.length - 1;

  steps.push({
    kind: 'heap',
    array: [...arr],
    activeIndices: [idx],
    swappingIndices: [],
    sortedIndices: [],
    activeLine: 0,
    explanation: `Append ${value} at leaf index ${idx} of the Min-Heap.`,
  });

  while (idx > 0) {
    const parent = Math.floor((idx - 1) / 2);
    steps.push({
      kind: 'heap',
      array: [...arr],
      activeIndices: [idx, parent],
      swappingIndices: [],
      sortedIndices: [],
      activeLine: 2,
      explanation: `Compare child ${arr[idx]} (idx ${idx}) with parent ${arr[parent]} (idx ${parent}).`,
    });

    if (arr[idx] < arr[parent]) {
      [arr[idx], arr[parent]] = [arr[parent], arr[idx]];
      steps.push({
        kind: 'heap',
        array: [...arr],
        activeIndices: [],
        swappingIndices: [idx, parent],
        sortedIndices: [],
        activeLine: 3,
        explanation: `${arr[parent]} < ${arr[idx]}: sift up (swap indices ${idx} and ${parent}).`,
      });
      idx = parent;
    } else {
      break;
    }
  }

  steps.push({
    kind: 'heap',
    array: [...arr],
    activeIndices: [],
    swappingIndices: [],
    sortedIndices: [0],
    activeLine: 4,
    explanation: `Min-Heap property restored! Minimum element is at root (${arr[0]}).`,
  });

  return { steps, finalHeap: arr };
}

export function generateMinHeapExtractSteps(
  initialHeap: number[]
): { steps: HeapStep[]; finalHeap: number[] } {
  if (initialHeap.length === 0) {
    return {
      steps: [
        {
          kind: 'heap',
          array: [],
          activeIndices: [],
          swappingIndices: [],
          sortedIndices: [],
          activeLine: 0,
          explanation: 'Heap is empty — nothing to extract.',
        },
      ],
      finalHeap: [],
    };
  }

  const arr = [...initialHeap];
  const minVal = arr[0];
  const steps: HeapStep[] = [
    {
      kind: 'heap',
      array: [...arr],
      activeIndices: [0],
      swappingIndices: [],
      sortedIndices: [0],
      activeLine: 0,
      explanation: `Extract minimum root value ${minVal}.`,
    },
  ];

  const last = arr.pop()!;
  if (arr.length > 0) {
    arr[0] = last;
    steps.push({
      kind: 'heap',
      array: [...arr],
      activeIndices: [0],
      swappingIndices: [],
      sortedIndices: [],
      activeLine: 1,
      explanation: `Move last leaf ${last} to root index 0 and sift down.`,
    });

    let i = 0;
    while (true) {
      const left = 2 * i + 1;
      const right = 2 * i + 2;
      let smallest = i;
      if (left < arr.length && arr[left] < arr[smallest]) smallest = left;
      if (right < arr.length && arr[right] < arr[smallest]) smallest = right;

      if (smallest !== i) {
        [arr[i], arr[smallest]] = [arr[smallest], arr[i]];
        steps.push({
          kind: 'heap',
          array: [...arr],
          activeIndices: [],
          swappingIndices: [i, smallest],
          sortedIndices: [],
          activeLine: 3,
          explanation: `Swap ${arr[smallest]} with smaller child ${arr[i]} at index ${smallest}.`,
        });
        i = smallest;
      } else {
        break;
      }
    }
  }

  steps.push({
    kind: 'heap',
    array: [...arr],
    activeIndices: [],
    swappingIndices: [],
    sortedIndices: arr.length > 0 ? [0] : [],
    activeLine: 4,
    explanation: `Extracted ${minVal}. New heap root is ${arr[0] ?? 'empty'}.`,
  });

  return { steps, finalHeap: arr };
}

interface InternalTrieNode {
  id: string;
  char: string;
  isEnd: boolean;
  children: Map<string, InternalTrieNode>;
}

function buildInternalTrie(words: string[]): InternalTrieNode {
  const root: InternalTrieNode = {
    id: 'root',
    char: 'ROOT',
    isEnd: false,
    children: new Map(),
  };

  for (const raw of words) {
    const word = raw.trim().toUpperCase().replace(/[^A-Z]/g, '');
    if (!word) continue;
    let curr = root;
    let path = '';
    for (const ch of word) {
      path += ch;
      if (!curr.children.has(ch)) {
        curr.children.set(ch, {
          id: `t-${path}`,
          char: ch,
          isEnd: false,
          children: new Map(),
        });
      }
      curr = curr.children.get(ch)!;
    }
    curr.isEnd = true;
  }
  return root;
}

function layoutTrie(root: InternalTrieNode): TrieVisNode[] {
  const nodes: TrieVisNode[] = [];
  function countLeaves(n: InternalTrieNode): number {
    if (n.children.size === 0) return 1;
    let total = 0;
    for (const c of n.children.values()) total += countLeaves(c);
    return total;
  }

  function place(
    n: InternalTrieNode,
    depth: number,
    minX: number,
    maxX: number,
    parentId: string | null
  ) {
    const x = (minX + maxX) / 2;
    const y = depth;
    nodes.push({
      id: n.id,
      char: n.char,
      isEnd: n.isEnd,
      depth,
      x,
      y,
      parentId,
    });
    const children = Array.from(n.children.values()).sort((a, b) =>
      a.char.localeCompare(b.char)
    );
    const totalLeaves = Math.max(1, countLeaves(n));
    let cursor = minX;
    for (const child of children) {
      const share = countLeaves(child) / totalLeaves;
      const span = (maxX - minX) * share;
      place(child, depth + 1, cursor, cursor + span, n.id);
      cursor += span;
    }
  }

  place(root, 0, -6, 6, null);
  return nodes;
}

export function generateTrieSteps(
  words: string[],
  queryWord: string,
  action: 'insert' | 'search'
): { steps: TrieStep[]; finalWords: string[] } {
  const cleanWord = queryWord.trim().toUpperCase().replace(/[^A-Z]/g, '').slice(0, 10) || 'SPIDER';
  const workingWords = [...words];
  const steps: TrieStep[] = [];

  if (action === 'insert') {
    const existingSet = new Set(workingWords.map((w) => w.toUpperCase()));
    let root = buildInternalTrie(workingWords);
    let curr = root;
    const visited: string[] = ['root'];
    let path = '';

    steps.push({
      kind: 'trie',
      nodes: layoutTrie(root),
      activeNodeId: 'root',
      visitedIds: [...visited],
      matchedIds: [],
      activeLine: 0,
      explanation: `Begin inserting "${cleanWord}" starting from Trie root.`,
      auxiliaryItems: workingWords,
    });

    for (let i = 0; i < cleanWord.length; i++) {
      const ch = cleanWord[i];
      path += ch;
      if (!curr.children.has(ch)) {
        curr.children.set(ch, {
          id: `t-${path}`,
          char: ch,
          isEnd: false,
          children: new Map(),
        });
      }
      curr = curr.children.get(ch)!;
      visited.push(curr.id);

      if (i === cleanWord.length - 1) {
        curr.isEnd = true;
      }

      steps.push({
        kind: 'trie',
        nodes: layoutTrie(root),
        activeNodeId: curr.id,
        visitedIds: [...visited],
        matchedIds: i === cleanWord.length - 1 ? [curr.id] : [],
        activeLine: i === cleanWord.length - 1 ? 4 : 2,
        explanation:
          i === cleanWord.length - 1
            ? `Marked node '${ch}' as end-of-word for "${cleanWord}".`
            : `Follow / create edge '${ch}' (${path}).`,
        auxiliaryItems: workingWords,
      });
    }

    if (!existingSet.has(cleanWord)) {
      workingWords.push(cleanWord);
    }
    return { steps, finalWords: workingWords };
  }

  // Search
  const root = buildInternalTrie(workingWords);
  let curr: InternalTrieNode = root;
  const visited: string[] = ['root'];
  const layout = layoutTrie(root);

  steps.push({
    kind: 'trie',
    nodes: layout,
    activeNodeId: 'root',
    visitedIds: ['root'],
    matchedIds: [],
    activeLine: 0,
    explanation: `Search Trie for "${cleanWord}" starting at root.`,
    auxiliaryItems: workingWords,
  });

  for (let i = 0; i < cleanWord.length; i++) {
    const ch = cleanWord[i];
    const next: InternalTrieNode | undefined = curr.children.get(ch);
    if (!next) {
      steps.push({
        kind: 'trie',
        nodes: layout,
        activeNodeId: curr.id,
        visitedIds: [...visited],
        matchedIds: [],
        activeLine: 3,
        explanation: `No child edge '${ch}' found — "${cleanWord}" is not in the Trie.`,
        auxiliaryItems: workingWords,
      });
      return { steps, finalWords: workingWords };
    }
    curr = next;
    visited.push(curr.id);
    const isLast = i === cleanWord.length - 1;
    steps.push({
      kind: 'trie',
      nodes: layout,
      activeNodeId: curr.id,
      visitedIds: [...visited],
      matchedIds: isLast && curr.isEnd ? [...visited] : [],
      activeLine: isLast ? 4 : 2,
      explanation: isLast
        ? curr.isEnd
          ? `Found exact word "${cleanWord}"!`
          : `Prefix "${cleanWord}" exists, but isEnd = false (not a complete stored word).`
        : `Matched character '${ch}', continuing search.`,
      auxiliaryItems: workingWords,
    });
  }

  return { steps, finalWords: workingWords };
}
