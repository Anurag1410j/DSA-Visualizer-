import React, { useEffect, useMemo, useState } from 'react';
import { Shuffle } from 'lucide-react';
import { ALGORITHM_METADATA } from '../algorithms/metadata';
import {
  buildBstFromValues,
  generateTreeSteps,
  layoutTree,
} from '../algorithms/trees';
import { TreeNode, TreeOperationId, TreeStep } from '../types/dsa';
import { parseNumberArrayInput, parseSingleInteger } from '../utils/parsers';
import { InspectorPanel } from './InspectorPanel';
import { PlaybackBar } from './PlaybackBar';

const TRAVERSALS: { id: TreeOperationId; label: string }[] = [
  { id: 'inorder', label: 'Inorder' },
  { id: 'preorder', label: 'Preorder' },
  { id: 'postorder', label: 'Postorder' },
  { id: 'levelorder', label: 'Level-Order' },
];

const INITIAL_BST_VALUES = [50, 30, 70, 20, 40, 60, 80];

export const TreeVisualizer: React.FC = () => {
  const [treeRoot, setTreeRoot] = useState<TreeNode | null>(() =>
    buildBstFromValues(INITIAL_BST_VALUES)
  );
  const [operation, setOperation] = useState<TreeOperationId>('inorder');
  const [customListInput, setCustomListInput] = useState<string>(
    INITIAL_BST_VALUES.join(', ')
  );
  const [nodeValueInput, setNodeValueInput] = useState<string>('45');
  const [inputError, setInputError] = useState<string | null>(null);

  const [steps, setSteps] = useState<TreeStep[]>(
    () => generateTreeSteps(buildBstFromValues(INITIAL_BST_VALUES), 'inorder').steps
  );
  const [committedRoot, setCommittedRoot] = useState<TreeNode | null>(treeRoot);
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1);

  const currentStep = steps[Math.min(stepIndex, steps.length - 1)] || steps[0];

  const { nodes, edges } = useMemo(
    () => layoutTree(currentStep?.root ?? treeRoot, 760, 400),
    [currentStep?.root, treeRoot]
  );

  // Sync committedRoot once playback finishes a mutating op (insert/delete)
  useEffect(() => {
    if (stepIndex === steps.length - 1 && committedRoot !== treeRoot) {
      setTreeRoot(committedRoot);
    }
  }, [stepIndex, steps.length, committedRoot, treeRoot]);

  useEffect(() => {
    if (!isPlaying) return;
    if (stepIndex >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const delayMs = Math.max(120, Math.round(700 / speed));
    const timer = window.setTimeout(() => {
      setStepIndex((prev) => Math.min(prev + 1, steps.length - 1));
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, stepIndex, steps.length, speed]);

  const runTraversal = (op: TreeOperationId, base: TreeNode | null = committedRoot) => {
    setTreeRoot(base);
    setOperation(op);
    const { steps: nextSteps } = generateTreeSteps(base, op);
    setSteps(nextSteps);
    setCommittedRoot(base);
    setStepIndex(0);
    setIsPlaying(false);
  };

  const handleTreeMutationOrSearch = (op: 'insert' | 'search' | 'delete') => {
    const parsed = parseSingleInteger(nodeValueInput, -999, 999);
    if (!parsed.ok || parsed.value === undefined) {
      setInputError(parsed.error || 'Enter a valid whole number.');
      return;
    }
    setInputError(null);

    const activeBase = committedRoot;
    setTreeRoot(activeBase);
    setOperation(op);

    const { steps: nextSteps, finalRoot } = generateTreeSteps(
      activeBase,
      op,
      parsed.value
    );
    setSteps(nextSteps);
    setCommittedRoot(finalRoot);
    setStepIndex(0);
    setIsPlaying(true);
  };

  const handleApplyCustomTree = (e: React.FormEvent) => {
    e.preventDefault();
    const res = parseNumberArrayInput(customListInput, {
      minLen: 1,
      maxLen: 25,
      minVal: -999,
      maxVal: 999,
    });
    if (!res.ok || !res.value) {
      setInputError(res.error || 'Enter valid comma-separated numbers.');
      return;
    }
    setInputError(null);
    const newRoot = buildBstFromValues(res.value);
    setTreeRoot(newRoot);
    setCommittedRoot(newRoot);
    const nextOp =
      operation === 'insert' || operation === 'search' || operation === 'delete'
        ? 'inorder'
        : operation;
    runTraversal(nextOp, newRoot);
  };

  const applyPreset = (preset: 'balanced' | 'complex' | 'skewed' | 'random') => {
    setInputError(null);
    let values: number[];
    if (preset === 'balanced') {
      values = [50, 30, 70, 20, 40, 60, 80];
    } else if (preset === 'complex') {
      values = [55, 25, 80, 12, 40, 68, 92, 5, 18, 33, 48, 74];
    } else if (preset === 'skewed') {
      values = [70, 58, 45, 32, 20, 12];
    } else {
      const set = new Set<number>();
      while (set.size < 9) set.add(Math.floor(Math.random() * 88) + 10);
      values = Array.from(set);
    }

    setCustomListInput(values.join(', '));
    const newRoot = buildBstFromValues(values);
    setTreeRoot(newRoot);
    setCommittedRoot(newRoot);
    const nextOp =
      operation === 'insert' || operation === 'search' || operation === 'delete'
        ? 'inorder'
        : operation;
    runTraversal(nextOp, newRoot);
  };

  const handleTogglePlay = () => {
    if (stepIndex >= steps.length - 1) {
      setStepIndex(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((prev) => !prev);
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Interactive Stage */}
      <div className="flex flex-col gap-5 lg:col-span-8">
        <section className="card-3d rounded-xl border border-zinc-800/90 bg-[#09090B]/85 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Tree traversal algorithms"
              className="flex flex-wrap items-center gap-1.5"
            >
              {TRAVERSALS.map((item) => {
                const active = operation === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => runTraversal(item.id)}
                    className={`rounded-lg px-3 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-rose-500 ${
                      active
                        ? 'bg-rose-600 text-white shadow-[0_3px_0_#881337]'
                        : 'bg-[#121216] text-zinc-300 hover:bg-[#1C1C22] hover:text-white'
                    }`}
                  >
                    {item.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => applyPreset('balanced')}
                className="rounded-lg border border-zinc-800 bg-[#121216] px-3 py-2 text-xs font-medium text-zinc-300 whitespace-nowrap hover:text-white cursor-pointer"
              >
                Balanced
              </button>
              <button
                type="button"
                onClick={() => applyPreset('complex')}
                className="rounded-lg border border-zinc-800 bg-[#121216] px-3 py-2 text-xs font-medium text-zinc-300 whitespace-nowrap hover:text-white cursor-pointer"
              >
                Complex
              </button>
              <button
                type="button"
                onClick={() => applyPreset('skewed')}
                className="rounded-lg border border-zinc-800 bg-[#121216] px-3 py-2 text-xs font-medium text-zinc-300 whitespace-nowrap hover:text-white cursor-pointer"
              >
                Skewed
              </button>
              <button
                type="button"
                onClick={() => applyPreset('random')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#121216] px-3 py-2 text-xs font-medium text-zinc-200 whitespace-nowrap hover:border-blue-500/60 hover:text-white cursor-pointer"
              >
                <Shuffle className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
                <span>Randomize</span>
              </button>
            </div>
          </div>

          {/* Custom BST Builder + Insert/Search/Delete Controls */}
          <div className="mt-4 grid grid-cols-1 gap-4 border-t border-zinc-800/80 pt-3.5 md:grid-cols-12">
            <form
              onSubmit={handleApplyCustomTree}
              className="flex flex-col gap-1.5 md:col-span-6"
            >
              <label
                htmlFor="tree-custom-list"
                className="text-xs font-medium text-zinc-300"
              >
                Build BST from Values (insertion order)
              </label>
              <div className="flex gap-2">
                <input
                  id="tree-custom-list"
                  type="text"
                  value={customListInput}
                  onChange={(e) => setCustomListInput(e.target.value)}
                  placeholder="50, 30, 70, 20, 40"
                  className="h-10 flex-1 rounded-lg border border-zinc-800 bg-black px-3 font-mono text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-10 rounded-lg bg-blue-600 px-4 text-xs font-semibold text-white whitespace-nowrap shrink-0 shadow-[0_3px_0_#1e3a8a] transition-colors hover:bg-blue-500 cursor-pointer"
                >
                  Build
                </button>
              </div>
            </form>

            <div className="flex flex-col gap-1.5 md:col-span-6">
              <label
                htmlFor="tree-node-value"
                className="text-xs font-medium text-zinc-300"
              >
                Live BST Operation Value
              </label>
              <div className="flex flex-wrap gap-2">
                <input
                  id="tree-node-value"
                  type="text"
                  value={nodeValueInput}
                  onChange={(e) => setNodeValueInput(e.target.value)}
                  placeholder="45"
                  className="h-10 w-24 rounded-lg border border-zinc-800 bg-black px-3 font-mono text-xs text-zinc-100 focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => handleTreeMutationOrSearch('insert')}
                  className={`h-10 rounded-lg px-3.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    operation === 'insert'
                      ? 'bg-rose-600 text-white shadow-[0_3px_0_#881337]'
                      : 'border border-zinc-800 bg-[#121216] text-zinc-200 hover:border-rose-500/60 hover:text-white'
                  }`}
                >
                  Insert
                </button>
                <button
                  type="button"
                  onClick={() => handleTreeMutationOrSearch('search')}
                  className={`h-10 rounded-lg px-3.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    operation === 'search'
                      ? 'bg-rose-600 text-white shadow-[0_3px_0_#881337]'
                      : 'border border-zinc-800 bg-[#121216] text-zinc-200 hover:border-blue-500/60 hover:text-white'
                  }`}
                >
                  Search
                </button>
                <button
                  type="button"
                  onClick={() => handleTreeMutationOrSearch('delete')}
                  className={`h-10 rounded-lg px-3.5 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                    operation === 'delete'
                      ? 'bg-rose-600 text-white shadow-[0_3px_0_#881337]'
                      : 'border border-zinc-800 bg-[#121216] text-zinc-200 hover:border-rose-500/60 hover:text-white'
                  }`}
                >
                  Delete
                </button>
              </div>
            </div>
          </div>

          {inputError && (
            <p role="alert" className="mt-2 text-xs text-rose-400">
              {inputError}
            </p>
          )}
        </section>

        {/* Visual Stage */}
        <section className="card-3d overflow-hidden rounded-xl border border-zinc-800/90 bg-[#09090B]/85">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/80 px-4 py-3">
            <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-300">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500" aria-hidden="true" />
                <span>Current Node</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-blue-500" aria-hidden="true" />
                <span>Queued / Next</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" aria-hidden="true" />
                <span>Visited / Found</span>
              </span>
            </div>

            <span className="font-mono text-xs text-zinc-400 tabular-nums">
              Nodes: <strong className="text-zinc-100">{nodes.length}</strong>
            </span>
          </div>

          <div className="border-b border-zinc-800/80 bg-[#050507] px-4 py-2.5">
            <p className="text-sm text-zinc-200">
              {currentStep?.explanation ?? 'Select an operation to animate.'}
            </p>
          </div>

          {/* 2.5D Volumetric Sphere SVG Tree Stage */}
          <div data-testid="tree-stage" className="web-canvas-bg p-3">
            {nodes.length === 0 ? (
              <div className="flex h-[390px] items-center justify-center text-sm text-zinc-400">
                Tree is empty. Enter a value above and click Insert to create a root node.
              </div>
            ) : (
              <svg
                viewBox="0 0 760 400"
                className="h-[390px] w-full select-none"
                role="img"
                aria-label="Binary Search Tree 2.5D visualization"
              >
                <defs>
                  <filter id="tree-orb-shadow" x="-35%" y="-35%" width="170%" height="170%">
                    <feDropShadow dx="0" dy="7" stdDeviation="5" floodColor="#000000" floodOpacity="0.65" />
                  </filter>
                  <radialGradient id="tree-sphere-idle" cx="35%" cy="28%" r="68%">
                    <stop offset="0%" stopColor="#52525B" />
                    <stop offset="48%" stopColor="#18181B" />
                    <stop offset="100%" stopColor="#050507" />
                  </radialGradient>
                  <radialGradient id="tree-sphere-active" cx="35%" cy="28%" r="68%">
                    <stop offset="0%" stopColor="#FDA4AF" />
                    <stop offset="40%" stopColor="#E11D48" />
                    <stop offset="100%" stopColor="#6B0B25" />
                  </radialGradient>
                  <radialGradient id="tree-sphere-blue" cx="35%" cy="28%" r="68%">
                    <stop offset="0%" stopColor="#93C5FD" />
                    <stop offset="42%" stopColor="#2563EB" />
                    <stop offset="100%" stopColor="#132559" />
                  </radialGradient>
                  <radialGradient id="tree-sphere-visited" cx="35%" cy="28%" r="68%">
                    <stop offset="0%" stopColor="#60A5FA" />
                    <stop offset="45%" stopColor="#1D4ED8" />
                    <stop offset="100%" stopColor="#0F1F4A" />
                  </radialGradient>
                  <radialGradient id="tree-sphere-found" cx="35%" cy="28%" r="68%">
                    <stop offset="0%" stopColor="#6EE7B7" />
                    <stop offset="42%" stopColor="#10B981" />
                    <stop offset="100%" stopColor="#043E2E" />
                  </radialGradient>
                </defs>

                {/* 3D-lit Connector Strands */}
                {edges.map((edge) => {
                  const isHighlighted =
                    currentStep?.highlightedEdgeToId === edge.toId;
                  const isVisitedEdge =
                    currentStep?.visitedIds.includes(edge.fromId) &&
                    currentStep?.visitedIds.includes(edge.toId);
                  return (
                    <g key={`${edge.fromId}-${edge.toId}`}>
                      <line
                        x1={edge.x1}
                        y1={edge.y1 + 4}
                        x2={edge.x2}
                        y2={edge.y2 + 4}
                        stroke="rgba(0,0,0,0.55)"
                        strokeWidth={5}
                        strokeLinecap="round"
                      />
                      <line
                        x1={edge.x1}
                        y1={edge.y1}
                        x2={edge.x2}
                        y2={edge.y2}
                        stroke={
                          isHighlighted
                            ? '#FB7185'
                            : isVisitedEdge
                            ? '#60A5FA'
                            : '#475569'
                        }
                        strokeWidth={isHighlighted ? 3.5 : isVisitedEdge ? 2.6 : 2}
                        strokeLinecap="round"
                        className="transition-all duration-200"
                      />
                    </g>
                  );
                })}

                {/* Volumetric Sphere Nodes */}
                {nodes.map((node) => {
                  const isCurrent = currentStep?.currentId === node.id;
                  const isFound = currentStep?.foundId === node.id;
                  const isVisited = currentStep?.visitedIds.includes(node.id);
                  const isFrontier = currentStep?.frontierIds.includes(node.id);

                  let fill = 'url(#tree-sphere-idle)';
                  let ringStroke = '#64748B';
                  let r = 23;

                  if (isFound) {
                    fill = 'url(#tree-sphere-found)';
                    ringStroke = '#6EE7B7';
                    r = 25;
                  } else if (isCurrent) {
                    fill = 'url(#tree-sphere-active)';
                    ringStroke = '#FDA4AF';
                    r = 26;
                  } else if (isFrontier) {
                    fill = 'url(#tree-sphere-blue)';
                    ringStroke = '#93C5FD';
                    r = 24;
                  } else if (isVisited) {
                    fill = 'url(#tree-sphere-visited)';
                    ringStroke = '#60A5FA';
                  }

                  return (
                    <g
                      key={node.id}
                      transform={`translate(${node.x}, ${node.y})`}
                      filter="url(#tree-orb-shadow)"
                      className="transition-transform duration-200"
                    >
                      {/* Outer metallic rim */}
                      <circle
                        r={r + 2.5}
                        fill="none"
                        stroke={ringStroke}
                        strokeOpacity={isCurrent || isFound ? 0.9 : 0.45}
                        strokeWidth={isCurrent || isFound ? 2.2 : 1.3}
                      />
                      {/* 3D Lit Sphere */}
                      <circle
                        r={r}
                        fill={fill}
                        stroke="rgba(255,255,255,0.2)"
                        strokeWidth={1}
                      />
                      {/* Specular rim gleam */}
                      <ellipse
                        cx={-r * 0.28}
                        cy={-r * 0.34}
                        rx={r * 0.24}
                        ry={r * 0.13}
                        transform={`rotate(-25 ${-r * 0.28} ${-r * 0.34})`}
                        fill="rgba(255,255,255,0.42)"
                      />
                      <text
                        textAnchor="middle"
                        dy="0.35em"
                        fill="#FFFFFF"
                        className="font-mono text-xs font-bold"
                        style={{ textShadow: '0 1px 3px rgba(0,0,0,0.85)' }}
                      >
                        {node.value}
                      </text>
                    </g>
                  );
                })}
              </svg>
            )}
          </div>

          {/* Traversal Output Sequence Strip */}
          {currentStep && currentStep.outputSequence.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 border-t border-zinc-800/80 bg-[#050507] px-4 py-2.5">
              <span className="text-xs font-semibold text-zinc-400">
                Output Sequence:
              </span>
              <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs text-emerald-300">
                {currentStep.outputSequence.map((val, idx) => (
                  <React.Fragment key={`${val}-${idx}`}>
                    <span className="rounded border border-emerald-500/30 bg-emerald-950/40 px-2 py-0.5 tabular-nums">
                      {val}
                    </span>
                    {idx < currentStep.outputSequence.length - 1 && (
                      <span className="text-zinc-600" aria-hidden="true">
                        →
                      </span>
                    )}
                  </React.Fragment>
                ))}
              </div>
            </div>
          )}

          <PlaybackBar
            isPlaying={isPlaying}
            currentStep={stepIndex}
            totalSteps={steps.length}
            speed={speed}
            onTogglePlay={handleTogglePlay}
            onStepBack={() => {
              setIsPlaying(false);
              setStepIndex((p) => Math.max(0, p - 1));
            }}
            onStepForward={() => {
              setIsPlaying(false);
              setStepIndex((p) => Math.min(steps.length - 1, p + 1));
            }}
            onReset={() => {
              setIsPlaying(false);
              setStepIndex(0);
            }}
            onSeek={(idx) => {
              setIsPlaying(false);
              setStepIndex(idx);
            }}
            onSpeedChange={setSpeed}
          />
        </section>
      </div>

      {/* Right Educational Inspector */}
      <aside className="lg:col-span-4">
        <InspectorPanel
          algorithmInfo={ALGORITHM_METADATA[operation]}
          activeLine={currentStep?.activeLine ?? 0}
          auxiliaryTitle={currentStep?.auxiliaryLabel ?? 'Call Stack'}
          auxiliaryItems={currentStep?.auxiliaryItems ?? []}
        />
      </aside>
    </div>
  );
};
