export type VisualizerCategory =
  | 'sorting'
  | 'searching'
  | 'trees'
  | 'graphs'
  | 'neuralnet'
  | 'dp';

export type SortingAlgorithmId =
  | 'bubble'
  | 'selection'
  | 'insertion'
  | 'merge'
  | 'quick'
  | 'heap';

export type SearchingAlgorithmId =
  | 'linear'
  | 'binary'
  | 'jump'
  | 'interpolation';

export type TreeOperationId =
  | 'inorder'
  | 'preorder'
  | 'postorder'
  | 'levelorder'
  | 'insert'
  | 'search'
  | 'delete';

export type GraphAlgorithmId = 'bfs' | 'dfs' | 'dijkstra' | 'astar';

export type ActivationId = 'sigmoid' | 'relu' | 'tanh';

export type NeuralModeId = 'forward' | 'backprop';

export type DpStructureId = 'knapsack' | 'lcs' | 'minheap' | 'trie';

export interface AlgorithmInfo {
  id: string;
  category: VisualizerCategory;
  name: string;
  timeBest: string;
  timeAverage: string;
  timeWorst: string;
  space: string;
  stableOrProperty: string;
  summary: string;
  keyInsight: string;
  pseudocode: string[];
}

export interface SortingStep {
  array: number[];
  comparing: number[];
  swapping: number[];
  sorted: number[];
  pivot: number | null;
  range?: [number, number] | null;
  activeLine: number;
  explanation: string;
  comparisons: number;
  swaps: number;
}

export interface SearchStep {
  array: number[];
  target: number;
  activeIndex: number | null;
  left: number | null;
  right: number | null;
  mid: number | null;
  eliminated: number[];
  checked: number[];
  foundIndex: number | null;
  notFound: boolean;
  activeLine: number;
  explanation: string;
  comparisons: number;
}

export interface TreeNode {
  id: string;
  value: number;
  left: TreeNode | null;
  right: TreeNode | null;
}

export interface PositionedTreeNode {
  id: string;
  value: number;
  x: number;
  y: number;
  parentId: string | null;
}

export interface TreeEdge {
  fromId: string;
  toId: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface TreeStep {
  root: TreeNode | null;
  currentId: string | null;
  visitedIds: string[];
  frontierIds: string[];
  foundId: string | null;
  highlightedEdgeToId: string | null;
  outputSequence: number[];
  auxiliaryLabel: string;
  auxiliaryItems: string[];
  activeLine: number;
  explanation: string;
}

export interface GraphNode {
  id: string;
  label: string;
  x: number;
  y: number;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
  weight: number;
}

export interface GraphStep {
  currentNodeId: string | null;
  activeEdgeId: string | null;
  visitedNodeIds: string[];
  frontierNodeIds: string[];
  pathNodeIds: string[];
  pathEdgeIds: string[];
  distances: Record<string, number>;
  fScores?: Record<string, number>;
  predecessors: Record<string, string | null>;
  structureLabel: string;
  structureItems: string[];
  activeLine: number;
  explanation: string;
  targetReached: boolean;
}

export interface NeuralNeuron {
  id: string;
  layer: number;
  index: number;
  bias: number;
  z: number;
  activation: number;
  delta: number;
}

export interface NeuralSynapse {
  id: string;
  fromId: string;
  toId: string;
  weight: number;
  lastGradient: number;
}

export interface NeuralStep {
  neurons: NeuralNeuron[];
  synapses: NeuralSynapse[];
  activeLayer: number | null;
  activeNeuronId: string | null;
  activeSynapseIds: string[];
  phase: 'init' | 'forward' | 'loss' | 'backward' | 'update' | 'done';
  loss: number;
  outputs: number[];
  targets: number[];
  epoch: number;
  activeLine: number;
  explanation: string;
  auxiliaryItems: string[];
}

export interface DpCell {
  row: number;
  col: number;
  value: number;
  state: 'idle' | 'computed' | 'active' | 'dependency' | 'path';
}

export interface DpGridStep {
  kind: 'grid';
  rowLabels: string[];
  colLabels: string[];
  cells: DpCell[];
  optimalValue: number;
  selectedSummary: string[];
  activeLine: number;
  explanation: string;
}

export interface HeapStep {
  kind: 'heap';
  array: number[];
  activeIndices: number[];
  swappingIndices: number[];
  sortedIndices: number[];
  activeLine: number;
  explanation: string;
}

export interface TrieVisNode {
  id: string;
  char: string;
  isEnd: boolean;
  depth: number;
  x: number;
  y: number;
  parentId: string | null;
}

export interface TrieStep {
  kind: 'trie';
  nodes: TrieVisNode[];
  activeNodeId: string | null;
  visitedIds: string[];
  matchedIds: string[];
  activeLine: number;
  explanation: string;
  auxiliaryItems: string[];
}

export type DpStructureStep = DpGridStep | HeapStep | TrieStep;
