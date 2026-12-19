import React, { useEffect, useMemo, useState } from 'react';
import {
  generateKnapsackSteps,
  generateLcsSteps,
  generateMinHeapExtractSteps,
  generateMinHeapInsertSteps,
  generateTrieSteps,
  KnapsackItem,
} from '../algorithms/dpAndStructures';
import { ALGORITHM_METADATA } from '../algorithms/metadata';
import { DpStructureId, DpStructureStep } from '../types/dsa';
import { parseNumberArrayInput, parseSingleInteger } from '../utils/parsers';
import { InspectorPanel } from './InspectorPanel';
import { PlaybackBar } from './PlaybackBar';

const SUB_ALGORITHMS: { id: DpStructureId; label: string }[] = [
  { id: 'knapsack', label: '0/1 Knapsack' },
  { id: 'lcs', label: 'LCS (2D DP)' },
  { id: 'minheap', label: 'Binary Min-Heap' },
  { id: 'trie', label: 'Trie (Prefix Tree)' },
];

const DEFAULT_KNAPSACK_ITEMS: KnapsackItem[] = [
  { name: 'Suit', weight: 2, value: 6 },
  { name: 'Web', weight: 3, value: 10 },
  { name: 'Lens', weight: 4, value: 12 },
  { name: 'Chip', weight: 1, value: 4 },
];

const DEFAULT_HEAP = [10, 18, 24, 35, 42, 30, 50];
const DEFAULT_TRIE_WORDS = ['SPIDER', 'SPIN', 'SPARK', 'WEB', 'WEAR'];

function parseKnapsackItems(raw: string): KnapsackItem[] | null {
  const parts = raw
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length === 0 || parts.length > 6) return null;
  const items: KnapsackItem[] = [];
  for (const p of parts) {
    const segs = p.split(':').map((s) => s.trim());
    if (segs.length !== 3) return null;
    const weight = Number(segs[1]);
    const value = Number(segs[2]);
    if (
      !segs[0] ||
      !Number.isInteger(weight) ||
      !Number.isInteger(value) ||
      weight < 1 ||
      weight > 10 ||
      value < 1 ||
      value > 50
    ) {
      return null;
    }
    items.push({ name: segs[0].slice(0, 8), weight, value });
  }
  return items;
}

export const DpStructuresVisualizer: React.FC = () => {
  const [subAlgo, setSubAlgo] = useState<DpStructureId>('knapsack');
  const [inputError, setInputError] = useState<string | null>(null);

  // Knapsack state
  const [itemsInput, setItemsInput] = useState<string>(
    'Suit:2:6, Web:3:10, Lens:4:12, Chip:1:4'
  );
  const [knapsackItems, setKnapsackItems] = useState<KnapsackItem[]>(
    DEFAULT_KNAPSACK_ITEMS
  );
  const [knapsackCapacity, setKnapsackCapacity] = useState<number>(6);

  // LCS state
  const [strAInput, setStrAInput] = useState<string>('SPIDER');
  const [strBInput, setStrBInput] = useState<string>('SPADE');
  const [lcsA, setLcsA] = useState<string>('SPIDER');
  const [lcsB, setLcsB] = useState<string>('SPADE');

  // Min-Heap state
  const [heapBase, setHeapBase] = useState<number[]>(DEFAULT_HEAP);
  const [heapCommitted, setHeapCommitted] = useState<number[]>(DEFAULT_HEAP);
  const [heapListInput, setHeapListInput] = useState<string>(DEFAULT_HEAP.join(', '));
  const [heapValInput, setHeapValInput] = useState<string>('12');
  const [heapSteps, setHeapSteps] = useState<DpStructureStep[]>(
    () => generateMinHeapInsertSteps(DEFAULT_HEAP, 12).steps
  );

  // Trie state
  const [trieWords, setTrieWords] = useState<string[]>(DEFAULT_TRIE_WORDS);
  const [trieListInput, setTrieListInput] = useState<string>(
    DEFAULT_TRIE_WORDS.join(', ')
  );
  const [trieWordInput, setTrieWordInput] = useState<string>('SPIRE');
  const [trieSteps, setTrieSteps] = useState<DpStructureStep[]>(
    () => generateTrieSteps(DEFAULT_TRIE_WORDS, 'SPIRE', 'search').steps
  );

  const [stepIndex, setStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1.2);

  const steps = useMemo<DpStructureStep[]>(() => {
    if (subAlgo === 'knapsack') {
      return generateKnapsackSteps(knapsackItems, knapsackCapacity);
    }
    if (subAlgo === 'lcs') {
      return generateLcsSteps(lcsA, lcsB);
    }
    if (subAlgo === 'minheap') {
      return heapSteps;
    }
    return trieSteps;
  }, [subAlgo, knapsackItems, knapsackCapacity, lcsA, lcsB, heapSteps, trieSteps]);

  const currentStep = steps[Math.min(stepIndex, steps.length - 1)] || steps[0];

  // Commit heap mutation when playback finishes
  useEffect(() => {
    if (subAlgo === 'minheap' && stepIndex === steps.length - 1) {
      setHeapBase(heapCommitted);
    }
  }, [subAlgo, stepIndex, steps.length, heapCommitted]);

  useEffect(() => {
    setInputError(null);
    setStepIndex(0);
    setIsPlaying(false);
  }, [subAlgo]);

  useEffect(() => {
    if (!isPlaying) return;
    if (stepIndex >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const delayMs = Math.max(120, Math.round(640 / speed));
    const timer = window.setTimeout(() => {
      setStepIndex((prev) => Math.min(prev + 1, steps.length - 1));
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, stepIndex, steps.length, speed]);

  const handleApplyKnapsack = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseKnapsackItems(itemsInput);
    if (!parsed) {
      setInputError('Use Name:Wt:Val format (max 6 items, Wt 1–10, Val 1–50).');
      return;
    }
    setInputError(null);
    setKnapsackItems(parsed);
    setStepIndex(0);
    setIsPlaying(false);
  };

  const handleApplyLcs = (e: React.FormEvent) => {
    e.preventDefault();
    const a = strAInput.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
    const b = strBInput.trim().toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8);
    if (!a || !b) {
      setInputError('Enter 1–8 alphanumeric characters for both strings.');
      return;
    }
    setInputError(null);
    setLcsA(a);
    setLcsB(b);
    setStepIndex(0);
    setIsPlaying(false);
  };

  const handleBuildHeap = (e: React.FormEvent) => {
    e.preventDefault();
    const res = parseNumberArrayInput(heapListInput, {
      minLen: 1,
      maxLen: 15,
      minVal: 1,
      maxVal: 999,
    });
    if (!res.ok || !res.value) {
      setInputError(res.error || 'Enter 1–15 positive integers.');
      return;
    }
    setInputError(null);
    let built: number[] = [];
    for (const v of res.value) {
      built = generateMinHeapInsertSteps(built, v).finalHeap;
    }
    setHeapBase(built);
    setHeapCommitted(built);
    setHeapSteps([
      {
        kind: 'heap',
        array: built,
        activeIndices: [],
        swappingIndices: [],
        sortedIndices: [0],
        activeLine: 4,
        explanation: `Built valid Binary Min-Heap with ${built.length} nodes (min root = ${built[0]}).`,
      },
    ]);
    setStepIndex(0);
    setIsPlaying(false);
  };

  const handleHeapInsert = () => {
    const parsed = parseSingleInteger(heapValInput, 1, 999);
    if (!parsed.ok || parsed.value === undefined) {
      setInputError(parsed.error || 'Enter an integer 1–999.');
      return;
    }
    if (heapCommitted.length >= 15) {
      setInputError('Heap capped at 15 nodes for crisp layout.');
      return;
    }
    setInputError(null);
    const { steps: nextSteps, finalHeap } = generateMinHeapInsertSteps(
      heapCommitted,
      parsed.value
    );
    setHeapBase(heapCommitted);
    setHeapCommitted(finalHeap);
    setHeapSteps(nextSteps);
    setStepIndex(0);
    setIsPlaying(true);
  };

  const handleHeapExtract = () => {
    setInputError(null);
    const { steps: nextSteps, finalHeap } = generateMinHeapExtractSteps(
      heapCommitted
    );
    setHeapBase(heapCommitted);
    setHeapCommitted(finalHeap);
    setHeapSteps(nextSteps);
    setStepIndex(0);
    setIsPlaying(true);
  };

  const handleBuildTrie = (e: React.FormEvent) => {
    e.preventDefault();
    const words = trieListInput
      .split(',')
      .map((w) => w.trim().toUpperCase().replace(/[^A-Z]/g, ''))
      .filter(Boolean)
      .slice(0, 10);
    if (words.length === 0) {
      setInputError('Enter at least one alphabetic word.');
      return;
    }
    setInputError(null);
    setTrieWords(words);
    const res = generateTrieSteps(words, words[0], 'search');
    setTrieSteps(res.steps);
    setStepIndex(0);
    setIsPlaying(false);
  };

  const handleTrieAction = (action: 'insert' | 'search') => {
    const clean = trieWordInput.trim().toUpperCase().replace(/[^A-Z]/g, '');
    if (!clean) {
      setInputError('Enter alphabetic letters (A–Z) for Trie query.');
      return;
    }
    setInputError(null);
    const res = generateTrieSteps(trieWords, clean, action);
    if (action === 'insert') {
      setTrieWords(res.finalWords);
      setTrieListInput(res.finalWords.join(', '));
    }
    setTrieSteps(res.steps);
    setStepIndex(0);
    setIsPlaying(true);
  };

  const handleTogglePlay = () => {
    if (stepIndex >= steps.length - 1) {
      setStepIndex(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((prev) => !prev);
    }
  };

  const auxiliaryTitle =
    currentStep.kind === 'grid'
      ? subAlgo === 'knapsack'
        ? 'Optimal Items & Value'
        : 'Subsequence Result'
      : currentStep.kind === 'heap'
      ? 'Heap Backing Array'
      : 'Stored Dictionary';

  const auxiliaryItems =
    currentStep.kind === 'grid'
      ? [
          `Best = ${currentStep.optimalValue}`,
          ...(currentStep.selectedSummary.length > 0
            ? currentStep.selectedSummary
            : ['Computing...']),
        ]
      : currentStep.kind === 'heap'
      ? currentStep.array.map((v, i) => `[${i}]:${v}`)
      : currentStep.auxiliaryItems;

  const renderGridStage = () => {
    if (currentStep.kind !== 'grid') return null;
    const cols = currentStep.colLabels.length;
    const rows = currentStep.rowLabels.length;
    const cellMap = new Map(
      currentStep.cells.map((c) => [`${c.row},${c.col}`, c])
    );

    return (
      <div className="web-canvas-bg overflow-x-auto p-5 min-h-[370px] flex items-center justify-center">
        <table className="border-separate border-spacing-2 select-none">
          <thead>
            <tr>
              <th className="px-2 py-1 text-left font-mono text-[11px] font-semibold text-zinc-400">
                {subAlgo === 'knapsack' ? 'Item \\ Cap' : 'A \\ B'}
              </th>
              {currentStep.colLabels.map((col, cIdx) => (
                <th
                  key={cIdx}
                  className="px-1 py-1 text-center font-mono text-xs font-bold text-zinc-300"
                >
                  {col}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: rows }, (_, rIdx) => (
              <tr key={rIdx}>
                <th className="pr-3 text-right font-mono text-xs font-semibold text-zinc-300 whitespace-nowrap">
                  {currentStep.rowLabels[rIdx]}
                </th>
                {Array.from({ length: cols }, (_, cIdx) => {
                  const cell = cellMap.get(`${rIdx},${cIdx}`);
                  if (!cell) return null;

                  let cls = 'tile-3d-dim border-zinc-800 text-zinc-500';
                  if (cell.state === 'path') {
                    cls = 'tile-3d-emerald border-emerald-300 text-white -translate-y-0.5';
                  } else if (cell.state === 'active') {
                    cls = 'tile-3d-active border-rose-300 text-white -translate-y-1 scale-105';
                  } else if (cell.state === 'dependency') {
                    cls = 'tile-3d-blue border-blue-300 text-white -translate-y-0.5';
                  } else if (cell.state === 'computed') {
                    cls = 'tile-3d-idle border-zinc-700/80 text-zinc-100';
                  }

                  return (
                    <td key={cIdx}>
                      <div
                        className={`flex h-11 w-12 items-center justify-center rounded-lg border font-mono text-sm font-bold tabular-nums transition-all duration-150 ${cls}`}
                      >
                        {cell.value}
                      </div>
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  };

  const renderHeapStage = () => {
    if (currentStep.kind !== 'heap') return null;
    const arr = currentStep.array;
    const maxDepth = Math.max(1, Math.floor(Math.log2(Math.max(1, arr.length))));
    const positions = arr.map((_, idx) => {
      const depth = Math.floor(Math.log2(idx + 1));
      const nodesInLevel = Math.pow(2, depth);
      const posInLevel = idx - (nodesInLevel - 1);
      const span = 660;
      const x =
        nodesInLevel === 1
          ? 380
          : 50 + ((posInLevel + 0.5) / nodesInLevel) * span;
      const y = 55 + depth * (280 / Math.max(1, maxDepth));
      return { x, y };
    });

    return (
      <div className="web-canvas-bg p-3">
        <svg
          viewBox="0 0 760 400"
          className="h-[385px] w-full select-none"
          role="img"
          aria-label="2.5D Binary Min-Heap visualization"
        >
          <defs>
            <filter id="dp-orb-shadow" x="-35%" y="-35%" width="170%" height="170%">
              <feDropShadow dx="0" dy="7" stdDeviation="5" floodColor="#000000" floodOpacity="0.65" />
            </filter>
            <radialGradient id="dp-sphere-idle" cx="35%" cy="28%" r="68%">
              <stop offset="0%" stopColor="#52525B" />
              <stop offset="48%" stopColor="#18181B" />
              <stop offset="100%" stopColor="#050507" />
            </radialGradient>
            <radialGradient id="dp-sphere-active" cx="35%" cy="28%" r="68%">
              <stop offset="0%" stopColor="#FDA4AF" />
              <stop offset="40%" stopColor="#E11D48" />
              <stop offset="100%" stopColor="#6B0B25" />
            </radialGradient>
            <radialGradient id="dp-sphere-blue" cx="35%" cy="28%" r="68%">
              <stop offset="0%" stopColor="#93C5FD" />
              <stop offset="42%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#132559" />
            </radialGradient>
            <radialGradient id="dp-sphere-found" cx="35%" cy="28%" r="68%">
              <stop offset="0%" stopColor="#6EE7B7" />
              <stop offset="42%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#043E2E" />
            </radialGradient>
          </defs>

          {arr.map((_, idx) => {
            if (idx === 0) return null;
            const parent = Math.floor((idx - 1) / 2);
            const p = positions[parent];
            const c = positions[idx];
            const isSwap =
              currentStep.swappingIndices.includes(idx) &&
              currentStep.swappingIndices.includes(parent);
            return (
              <g key={`he-${parent}-${idx}`}>
                <line
                  x1={p.x}
                  y1={p.y + 4}
                  x2={c.x}
                  y2={c.y + 4}
                  stroke="rgba(0,0,0,0.5)"
                  strokeWidth={4.5}
                />
                <line
                  x1={p.x}
                  y1={p.y}
                  x2={c.x}
                  y2={c.y}
                  stroke={isSwap ? '#FB7185' : '#475569'}
                  strokeWidth={isSwap ? 3.4 : 2}
                />
              </g>
            );
          })}

          {arr.map((val, idx) => {
            const { x, y } = positions[idx];
            const isSwap = currentStep.swappingIndices.includes(idx);
            const isActive = currentStep.activeIndices.includes(idx);
            const isSorted = currentStep.sortedIndices.includes(idx);

            let fill = 'url(#dp-sphere-idle)';
            let ring = '#64748B';
            if (isSwap) {
              fill = 'url(#dp-sphere-active)';
              ring = '#FDA4AF';
            } else if (isActive) {
              fill = 'url(#dp-sphere-blue)';
              ring = '#93C5FD';
            } else if (isSorted) {
              fill = 'url(#dp-sphere-found)';
              ring = '#6EE7B7';
            }

            return (
              <g
                key={`hn-${idx}`}
                transform={`translate(${x}, ${y})`}
                filter="url(#dp-orb-shadow)"
              >
                <circle r={24.5} fill="none" stroke={ring} strokeOpacity={0.7} strokeWidth={1.6} />
                <circle r={22} fill={fill} stroke="rgba(255,255,255,0.2)" strokeWidth={1} />
                <ellipse
                  cx={-6}
                  cy={-7}
                  rx={5}
                  ry={2.8}
                  transform="rotate(-25 -6 -7)"
                  fill="rgba(255,255,255,0.42)"
                />
                <text
                  textAnchor="middle"
                  dy="0.34em"
                  fill="#FFFFFF"
                  className="font-mono text-xs font-bold"
                >
                  {val}
                </text>
                <text
                  y={35}
                  textAnchor="middle"
                  fill="#94A3B8"
                  className="font-mono text-[10px] font-semibold"
                >
                  [{idx}]
                </text>
              </g>
            );
          })}
        </svg>
      </div>
    );
  };

  const renderTrieStage = () => {
    if (currentStep.kind !== 'trie') return null;
    const maxDepth = Math.max(1, ...currentStep.nodes.map((n) => n.depth));
    const posMap = new Map<string, { x: number; y: number }>();
    for (const n of currentStep.nodes) {
      const x = 380 + n.x * 56;
      const y = 48 + (n.depth / Math.max(1, maxDepth)) * 295;
      posMap.set(n.id, { x, y });
    }

    return (
      <div className="web-canvas-bg p-3">
        <svg
          viewBox="0 0 760 400"
          className="h-[385px] w-full select-none"
          role="img"
          aria-label="2.5D Trie Prefix Tree visualization"
        >
          <defs>
            <filter id="trie-orb-shadow" x="-35%" y="-35%" width="170%" height="170%">
              <feDropShadow dx="0" dy="7" stdDeviation="4" floodColor="#000000" floodOpacity="0.65" />
            </filter>
            <radialGradient id="trie-sphere-idle" cx="35%" cy="28%" r="68%">
              <stop offset="0%" stopColor="#52525B" />
              <stop offset="48%" stopColor="#18181B" />
              <stop offset="100%" stopColor="#050507" />
            </radialGradient>
            <radialGradient id="trie-sphere-active" cx="35%" cy="28%" r="68%">
              <stop offset="0%" stopColor="#FDA4AF" />
              <stop offset="40%" stopColor="#E11D48" />
              <stop offset="100%" stopColor="#6B0B25" />
            </radialGradient>
            <radialGradient id="trie-sphere-blue" cx="35%" cy="28%" r="68%">
              <stop offset="0%" stopColor="#93C5FD" />
              <stop offset="42%" stopColor="#2563EB" />
              <stop offset="100%" stopColor="#132559" />
            </radialGradient>
            <radialGradient id="trie-sphere-found" cx="35%" cy="28%" r="68%">
              <stop offset="0%" stopColor="#6EE7B7" />
              <stop offset="42%" stopColor="#10B981" />
              <stop offset="100%" stopColor="#043E2E" />
            </radialGradient>
          </defs>

          {currentStep.nodes.map((n) => {
            if (!n.parentId) return null;
            const p = posMap.get(n.parentId);
            const c = posMap.get(n.id);
            if (!p || !c) return null;
            const onPath =
              currentStep.visitedIds.includes(n.parentId) &&
              currentStep.visitedIds.includes(n.id);
            const isMatched = currentStep.matchedIds.includes(n.id);
            return (
              <g key={`te-${n.parentId}-${n.id}`}>
                <line
                  x1={p.x}
                  y1={p.y + 3}
                  x2={c.x}
                  y2={c.y + 3}
                  stroke="rgba(0,0,0,0.45)"
                  strokeWidth={4}
                />
                <line
                  x1={p.x}
                  y1={p.y}
                  x2={c.x}
                  y2={c.y}
                  stroke={isMatched ? '#34D399' : onPath ? '#60A5FA' : '#475569'}
                  strokeWidth={onPath ? 3 : 1.8}
                />
              </g>
            );
          })}

          {currentStep.nodes.map((n) => {
            const pos = posMap.get(n.id);
            if (!pos) return null;
            const isActive = currentStep.activeNodeId === n.id;
            const isMatched = currentStep.matchedIds.includes(n.id);
            const isVisited = currentStep.visitedIds.includes(n.id);

            let fill = 'url(#trie-sphere-idle)';
            let ring = n.isEnd ? '#10B981' : '#64748B';
            if (isMatched) {
              fill = 'url(#trie-sphere-found)';
              ring = '#6EE7B7';
            } else if (isActive) {
              fill = 'url(#trie-sphere-active)';
              ring = '#FDA4AF';
            } else if (isVisited) {
              fill = 'url(#trie-sphere-blue)';
              ring = '#93C5FD';
            }

            const r = n.id === 'root' ? 23 : 19;
            return (
              <g
                key={n.id}
                transform={`translate(${pos.x}, ${pos.y})`}
                filter="url(#trie-orb-shadow)"
              >
                <circle
                  r={r + 2.5}
                  fill="none"
                  stroke={ring}
                  strokeOpacity={n.isEnd || isActive || isMatched ? 0.9 : 0.45}
                  strokeWidth={n.isEnd ? 2.2 : 1.4}
                />
                <circle r={r} fill={fill} stroke="rgba(255,255,255,0.2)" strokeWidth={1} />
                <ellipse
                  cx={-r * 0.28}
                  cy={-r * 0.34}
                  rx={r * 0.24}
                  ry={r * 0.13}
                  transform={`rotate(-25 ${-r * 0.28} ${-r * 0.34})`}
                  fill="rgba(255,255,255,0.4)"
                />
                <text
                  textAnchor="middle"
                  dy="0.34em"
                  fill="#FFFFFF"
                  className={n.id === 'root' ? 'font-mono text-[10px] font-bold' : 'font-mono text-xs font-bold'}
                >
                  {n.char}
                </text>
                {n.isEnd && (
                  <text
                    y={r + 13}
                    textAnchor="middle"
                    fill="#34D399"
                    className="font-mono text-[9px] font-bold"
                  >
                    END
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      </div>
    );
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Interactive Stage */}
      <div className="flex flex-col gap-5 lg:col-span-8">
        <section className="card-3d rounded-xl border border-zinc-800/90 bg-[#09090B]/85 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Dynamic programming and advanced structures"
              className="flex flex-wrap items-center gap-1.5"
            >
              {SUB_ALGORITHMS.map((item) => {
                const active = subAlgo === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSubAlgo(item.id)}
                    className={`rounded-lg px-3 py-2 text-xs font-semibold whitespace-nowrap shrink-0 transition-all cursor-pointer ${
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
          </div>

          {/* Sub-algorithm Specific Custom Controls */}
          <div className="mt-4 border-t border-zinc-800/80 pt-3.5">
            {subAlgo === 'knapsack' && (
              <form
                onSubmit={handleApplyKnapsack}
                className="flex flex-col gap-3 sm:flex-row sm:items-end"
              >
                <div className="flex flex-1 flex-col gap-1">
                  <label htmlFor="dp-knapsack-items" className="text-xs font-medium text-zinc-300">
                    Items (Name:Weight:Value, max 6)
                  </label>
                  <input
                    id="dp-knapsack-items"
                    type="text"
                    value={itemsInput}
                    onChange={(e) => setItemsInput(e.target.value)}
                    className="h-9 rounded-lg border border-zinc-800 bg-black px-3 font-mono text-xs text-zinc-100 focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div className="flex items-center gap-2.5 sm:pb-2">
                  <label htmlFor="dp-capacity-slider" className="text-xs font-medium text-zinc-300 whitespace-nowrap">
                    Capacity: <span className="font-mono text-white tabular-nums">{knapsackCapacity}</span>
                  </label>
                  <input
                    id="dp-capacity-slider"
                    type="range"
                    min={3}
                    max={9}
                    value={knapsackCapacity}
                    onChange={(e) => setKnapsackCapacity(Number(e.target.value))}
                    className="h-1.5 w-24 cursor-pointer rounded-lg bg-zinc-900"
                  />
                </div>
                <button
                  type="submit"
                  className="h-9 rounded-lg bg-blue-600 px-4 text-xs font-semibold text-white whitespace-nowrap shadow-[0_3px_0_#1e3a8a] hover:bg-blue-500 cursor-pointer"
                >
                  Apply
                </button>
              </form>
            )}

            {subAlgo === 'lcs' && (
              <form
                onSubmit={handleApplyLcs}
                className="grid grid-cols-1 gap-3 sm:grid-cols-12 sm:items-end"
              >
                <div className="flex flex-col gap-1 sm:col-span-5">
                  <label htmlFor="dp-lcs-a" className="text-xs font-medium text-zinc-300">
                    String A (max 8 chars)
                  </label>
                  <input
                    id="dp-lcs-a"
                    type="text"
                    value={strAInput}
                    onChange={(e) => setStrAInput(e.target.value)}
                    className="h-9 rounded-lg border border-zinc-800 bg-black px-3 font-mono text-xs text-zinc-100 focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div className="flex flex-col gap-1 sm:col-span-5">
                  <label htmlFor="dp-lcs-b" className="text-xs font-medium text-zinc-300">
                    String B (max 8 chars)
                  </label>
                  <input
                    id="dp-lcs-b"
                    type="text"
                    value={strBInput}
                    onChange={(e) => setStrBInput(e.target.value)}
                    className="h-9 rounded-lg border border-zinc-800 bg-black px-3 font-mono text-xs text-zinc-100 focus:border-blue-500 focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className="h-9 w-full rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white whitespace-nowrap shadow-[0_3px_0_#1e3a8a] hover:bg-blue-500 cursor-pointer"
                  >
                    Align
                  </button>
                </div>
              </form>
            )}

            {subAlgo === 'minheap' && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                <form onSubmit={handleBuildHeap} className="flex flex-col gap-1 md:col-span-6">
                  <label htmlFor="heap-custom-list" className="text-xs font-medium text-zinc-300">
                    Build Min-Heap (1–15 numbers)
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="heap-custom-list"
                      type="text"
                      value={heapListInput}
                      onChange={(e) => setHeapListInput(e.target.value)}
                      className="h-9 flex-1 rounded-lg border border-zinc-800 bg-black px-3 font-mono text-xs text-zinc-100 focus:border-blue-500 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="h-9 rounded-lg bg-blue-600 px-3.5 text-xs font-semibold text-white whitespace-nowrap shadow-[0_3px_0_#1e3a8a] hover:bg-blue-500 cursor-pointer"
                    >
                      Heapify
                    </button>
                  </div>
                </form>

                <div className="flex flex-col gap-1 md:col-span-6">
                  <label htmlFor="heap-op-val" className="text-xs font-medium text-zinc-300">
                    Heap Operations (Root Min: {heapBase[0] ?? '∅'})
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <input
                      id="heap-op-val"
                      type="text"
                      value={heapValInput}
                      onChange={(e) => setHeapValInput(e.target.value)}
                      className="h-9 w-20 rounded-lg border border-zinc-800 bg-black px-3 font-mono text-xs text-zinc-100 focus:border-blue-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={handleHeapInsert}
                      className="h-9 rounded-lg bg-rose-600 px-3 text-xs font-semibold text-white whitespace-nowrap shadow-[0_3px_0_#881337] hover:bg-rose-500 cursor-pointer"
                    >
                      Insert
                    </button>
                    <button
                      type="button"
                      onClick={handleHeapExtract}
                      className="h-9 rounded-lg border border-zinc-800 bg-[#121216] px-3 text-xs font-semibold text-zinc-200 whitespace-nowrap hover:border-blue-500/60 hover:text-white cursor-pointer"
                    >
                      Extract Min
                    </button>
                  </div>
                </div>
              </div>
            )}

            {subAlgo === 'trie' && (
              <div className="grid grid-cols-1 gap-4 md:grid-cols-12">
                <form onSubmit={handleBuildTrie} className="flex flex-col gap-1 md:col-span-6">
                  <label htmlFor="trie-dict-list" className="text-xs font-medium text-zinc-300">
                    Dictionary Words (comma separated)
                  </label>
                  <div className="flex gap-2">
                    <input
                      id="trie-dict-list"
                      type="text"
                      value={trieListInput}
                      onChange={(e) => setTrieListInput(e.target.value)}
                      className="h-9 flex-1 rounded-lg border border-zinc-800 bg-black px-3 font-mono text-xs text-zinc-100 focus:border-blue-500 focus:outline-none"
                    />
                    <button
                      type="submit"
                      className="h-9 rounded-lg bg-blue-600 px-3.5 text-xs font-semibold text-white whitespace-nowrap shadow-[0_3px_0_#1e3a8a] hover:bg-blue-500 cursor-pointer"
                    >
                      Rebuild
                    </button>
                  </div>
                </form>

                <div className="flex flex-col gap-1 md:col-span-6">
                  <label htmlFor="trie-query-word" className="text-xs font-medium text-zinc-300">
                    Word to Insert or Search
                  </label>
                  <div className="flex flex-wrap gap-2">
                    <input
                      id="trie-query-word"
                      type="text"
                      value={trieWordInput}
                      onChange={(e) => setTrieWordInput(e.target.value)}
                      className="h-9 w-28 rounded-lg border border-zinc-800 bg-black px-3 font-mono text-xs text-zinc-100 uppercase focus:border-blue-500 focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => handleTrieAction('insert')}
                      className="h-9 rounded-lg bg-rose-600 px-3 text-xs font-semibold text-white whitespace-nowrap shadow-[0_3px_0_#881337] hover:bg-rose-500 cursor-pointer"
                    >
                      Insert Word
                    </button>
                    <button
                      type="button"
                      onClick={() => handleTrieAction('search')}
                      className="h-9 rounded-lg border border-zinc-800 bg-[#121216] px-3 text-xs font-semibold text-zinc-200 whitespace-nowrap hover:border-blue-500/60 hover:text-white cursor-pointer"
                    >
                      Search Word
                    </button>
                  </div>
                </div>
              </div>
            )}

            {inputError && (
              <p role="alert" className="mt-2 text-xs text-rose-400">
                {inputError}
              </p>
            )}
          </div>
        </section>

        {/* 2.5D Stage */}
        <section className="card-3d overflow-hidden rounded-xl border border-zinc-800/90 bg-[#09090B]/85">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/80 px-4 py-3">
            <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-300">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-rose-500" aria-hidden="true" />
                <span>Active / Swapping</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-blue-500" aria-hidden="true" />
                <span>Subproblem / Visited</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500" aria-hidden="true" />
                <span>Optimal / End Match</span>
              </span>
            </div>

            {currentStep.kind === 'grid' && (
              <span className="font-mono text-xs text-zinc-300 tabular-nums">
                Optimal Value:{' '}
                <strong className="text-emerald-400">{currentStep.optimalValue}</strong>
              </span>
            )}
          </div>

          <div className="border-b border-zinc-800/80 bg-[#050507] px-4 py-2.5">
            <p className="text-sm text-zinc-200">{currentStep.explanation}</p>
          </div>

          <div data-testid="dp-stage">
            {currentStep.kind === 'grid' && renderGridStage()}
            {currentStep.kind === 'heap' && renderHeapStage()}
            {currentStep.kind === 'trie' && renderTrieStage()}
          </div>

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
          algorithmInfo={ALGORITHM_METADATA[subAlgo]}
          activeLine={currentStep.activeLine}
          auxiliaryTitle={auxiliaryTitle}
          auxiliaryItems={auxiliaryItems}
        />
      </aside>
    </div>
  );
};
