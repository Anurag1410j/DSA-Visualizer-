import React, { useEffect, useMemo, useRef, useState } from 'react';
import { GitCommitHorizontal, MousePointer, PlusCircle, Trash2 } from 'lucide-react';
import { ALGORITHM_METADATA } from '../algorithms/metadata';
import { generateGraphSteps } from '../algorithms/graphs';
import { GraphAlgorithmId, GraphEdge, GraphNode } from '../types/dsa';
import { parseEdgeListInput } from '../utils/parsers';
import { InspectorPanel } from './InspectorPanel';
import { PlaybackBar } from './PlaybackBar';

type EditMode = 'move' | 'addNode' | 'addEdge' | 'delete';

const GRAPH_ALGORITHMS: { id: GraphAlgorithmId; label: string }[] = [
  { id: 'bfs', label: 'BFS' },
  { id: 'dfs', label: 'DFS' },
  { id: 'dijkstra', label: "Dijkstra's" },
  { id: 'astar', label: 'A* Search' },
];

const PRESETS: Record<
  'city' | 'diamond' | 'islands',
  { nodes: GraphNode[]; edges: GraphEdge[]; edgeText: string }
> = {
  city: {
    nodes: [
      { id: 'A', label: 'A', x: 110, y: 220 },
      { id: 'B', label: 'B', x: 260, y: 95 },
      { id: 'C', label: 'C', x: 260, y: 345 },
      { id: 'D', label: 'D', x: 450, y: 120 },
      { id: 'E', label: 'E', x: 450, y: 320 },
      { id: 'F', label: 'F', x: 640, y: 220 },
    ],
    edges: [
      { id: 'e1', source: 'A', target: 'B', weight: 4 },
      { id: 'e2', source: 'A', target: 'C', weight: 2 },
      { id: 'e3', source: 'B', target: 'C', weight: 1 },
      { id: 'e4', source: 'B', target: 'D', weight: 5 },
      { id: 'e5', source: 'C', target: 'E', weight: 8 },
      { id: 'e6', source: 'D', target: 'E', weight: 2 },
      { id: 'e7', source: 'D', target: 'F', weight: 6 },
      { id: 'e8', source: 'E', target: 'F', weight: 3 },
    ],
    edgeText: 'A-B:4, A-C:2, B-C:1, B-D:5, C-E:8, D-E:2, D-F:6, E-F:3',
  },
  diamond: {
    nodes: [
      { id: 'A', label: 'A', x: 110, y: 220 },
      { id: 'B', label: 'B', x: 375, y: 80 },
      { id: 'C', label: 'C', x: 375, y: 220 },
      { id: 'D', label: 'D', x: 375, y: 360 },
      { id: 'E', label: 'E', x: 640, y: 220 },
    ],
    edges: [
      { id: 'd1', source: 'A', target: 'B', weight: 2 },
      { id: 'd2', source: 'A', target: 'C', weight: 6 },
      { id: 'd3', source: 'A', target: 'D', weight: 4 },
      { id: 'd4', source: 'B', target: 'C', weight: 3 },
      { id: 'd5', source: 'B', target: 'E', weight: 9 },
      { id: 'd6', source: 'C', target: 'E', weight: 2 },
      { id: 'd7', source: 'D', target: 'E', weight: 7 },
    ],
    edgeText: 'A-B:2, A-C:6, A-D:4, B-C:3, B-E:9, C-E:2, D-E:7',
  },
  islands: {
    nodes: [
      { id: 'A', label: 'A', x: 130, y: 130 },
      { id: 'B', label: 'B', x: 290, y: 110 },
      { id: 'C', label: 'C', x: 210, y: 290 },
      { id: 'D', label: 'D', x: 500, y: 130 },
      { id: 'E', label: 'E', x: 630, y: 240 },
      { id: 'F', label: 'F', x: 490, y: 330 },
    ],
    edges: [
      { id: 'i1', source: 'A', target: 'B', weight: 3 },
      { id: 'i2', source: 'B', target: 'C', weight: 4 },
      { id: 'i3', source: 'C', target: 'A', weight: 5 },
      { id: 'i4', source: 'D', target: 'E', weight: 2 },
      { id: 'i5', source: 'E', target: 'F', weight: 3 },
    ],
    edgeText: 'A-B:3, B-C:4, C-A:5, D-E:2, E-F:3',
  },
};

export const GraphVisualizer: React.FC = () => {
  const [algorithm, setAlgorithm] = useState<GraphAlgorithmId>('dijkstra');
  const [nodes, setNodes] = useState<GraphNode[]>(PRESETS.city.nodes);
  const [edges, setEdges] = useState<GraphEdge[]>(PRESETS.city.edges);
  const [directed, setDirected] = useState<boolean>(false);
  const [startId, setStartId] = useState<string>('A');
  const [targetId, setTargetId] = useState<string>('F');

  const [editMode, setEditMode] = useState<EditMode>('move');
  const [edgeSourceId, setEdgeSourceId] = useState<string | null>(null);
  const [edgeWeight, setEdgeWeight] = useState<number>(4);
  const [edgeListInput, setEdgeListInput] = useState<string>(PRESETS.city.edgeText);
  const [inputError, setInputError] = useState<string | null>(null);

  const [draggingId, setDraggingId] = useState<string | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);

  const [stepIndex, setStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1);

  const effectiveTarget =
    targetId === '' ? null : nodes.some((n) => n.id === targetId) ? targetId : null;

  const steps = useMemo(
    () =>
      generateGraphSteps(
        nodes,
        edges,
        algorithm,
        nodes.some((n) => n.id === startId) ? startId : nodes[0]?.id ?? '',
        effectiveTarget,
        directed
      ),
    [nodes, edges, algorithm, startId, effectiveTarget, directed]
  );

  const currentStep = steps[Math.min(stepIndex, steps.length - 1)] || null;

  useEffect(() => {
    setStepIndex(0);
    setIsPlaying(false);
  }, [algorithm, startId, targetId, directed, nodes.length, edges.length]);

  useEffect(() => {
    if (!isPlaying) return;
    if (stepIndex >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const delayMs = Math.max(120, Math.round(720 / speed));
    const timer = window.setTimeout(() => {
      setStepIndex((prev) => Math.min(prev + 1, steps.length - 1));
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, stepIndex, steps.length, speed]);

  const toSvgCoords = (clientX: number, clientY: number) => {
    const svg = svgRef.current;
    if (!svg) return { x: 380, y: 220 };
    const rect = svg.getBoundingClientRect();
    const x = Math.round(((clientX - rect.left) / rect.width) * 760);
    const y = Math.round(((clientY - rect.top) / rect.height) * 440);
    return {
      x: Math.max(36, Math.min(724, x)),
      y: Math.max(36, Math.min(404, y)),
    };
  };

  const getNextNodeLabel = () => {
    const existing = new Set(nodes.map((n) => n.id));
    for (let i = 0; i < 26; i++) {
      const letter = String.fromCharCode(65 + i);
      if (!existing.has(letter)) return letter;
    }
    return `N${nodes.length + 1}`;
  };

  const handleSvgClick = (e: React.MouseEvent<SVGSVGElement>) => {
    if (editMode !== 'addNode') return;
    if ((e.target as Element).closest('[data-graph-node]')) return;
    const { x, y } = toSvgCoords(e.clientX, e.clientY);
    const label = getNextNodeLabel();
    setNodes((prev) => [...prev, { id: label, label, x, y }]);
    if (nodes.length === 0) setStartId(label);
  };

  const handleNodeMouseDown = (
    e: React.MouseEvent,
    nodeId: string
  ) => {
    e.stopPropagation();
    if (editMode === 'move') {
      setDraggingId(nodeId);
      return;
    }
    if (editMode === 'delete') {
      const remaining = nodes.filter((n) => n.id !== nodeId);
      setNodes(remaining);
      setEdges((prev) =>
        prev.filter((edge) => edge.source !== nodeId && edge.target !== nodeId)
      );
      if (startId === nodeId && remaining.length > 0) setStartId(remaining[0].id);
      if (targetId === nodeId) setTargetId('');
      return;
    }
    if (editMode === 'addEdge') {
      if (!edgeSourceId) {
        setEdgeSourceId(nodeId);
      } else if (edgeSourceId === nodeId) {
        setEdgeSourceId(null);
      } else {
        const exists = edges.some(
          (ed) =>
            (ed.source === edgeSourceId && ed.target === nodeId) ||
            (!directed && ed.source === nodeId && ed.target === edgeSourceId)
        );
        if (!exists) {
          setEdges((prev) => [
            ...prev,
            {
              id: `e-${edgeSourceId}-${nodeId}-${Date.now()}`,
              source: edgeSourceId,
              target: nodeId,
              weight: Math.max(1, Math.min(99, edgeWeight || 1)),
            },
          ]);
        }
        setEdgeSourceId(null);
      }
    }
  };

  const handleSvgMouseMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!draggingId || editMode !== 'move') return;
    const { x, y } = toSvgCoords(e.clientX, e.clientY);
    setNodes((prev) =>
      prev.map((n) => (n.id === draggingId ? { ...n, x, y } : n))
    );
  };

  const handleSvgMouseUp = () => {
    setDraggingId(null);
  };

  const handleEdgeClick = (e: React.MouseEvent, edgeId: string) => {
    e.stopPropagation();
    if (editMode === 'delete') {
      setEdges((prev) => prev.filter((ed) => ed.id !== edgeId));
    }
  };

  const handleApplyEdgeList = (e: React.FormEvent) => {
    e.preventDefault();
    const res = parseEdgeListInput(edgeListInput);
    if (!res.ok || !res.value) {
      setInputError(res.error || 'Invalid edge list.');
      return;
    }
    setInputError(null);
    setNodes(res.value.nodes);
    setEdges(res.value.edges);
    setStartId(res.value.nodes[0]?.id ?? '');
    setTargetId(res.value.nodes[res.value.nodes.length - 1]?.id ?? '');
    setStepIndex(0);
    setIsPlaying(false);
  };

  const loadPreset = (key: 'city' | 'diamond' | 'islands') => {
    const preset = PRESETS[key];
    setInputError(null);
    setNodes(preset.nodes);
    setEdges(preset.edges);
    setEdgeListInput(preset.edgeText);
    setStartId(preset.nodes[0].id);
    setTargetId(preset.nodes[preset.nodes.length - 1].id);
    setEdgeSourceId(null);
  };

  const handleTogglePlay = () => {
    if (stepIndex >= steps.length - 1) {
      setStepIndex(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((prev) => !prev);
    }
  };

  const nodeById = useMemo(
    () => new Map(nodes.map((n) => [n.id, n])),
    [nodes]
  );

  const distanceTable = (
    <div>
      <h3 className="mb-2.5 text-xs font-semibold tracking-wide text-zinc-300 uppercase">
        Distances & Predecessors
      </h3>
      <div className="max-h-48 overflow-auto rounded-lg border border-zinc-800 bg-black">
        <table className="w-full text-left font-mono text-xs">
          <thead>
            <tr className="border-b border-zinc-800 text-zinc-400">
              <th className="px-3 py-2 font-medium">Node</th>
              <th className="px-3 py-2 font-medium">Dist</th>
              <th className="px-3 py-2 font-medium">Via</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/70">
            {nodes.map((node) => {
              const dist = currentStep?.distances[node.id];
              const via = currentStep?.predecessors[node.id];
              const distLabel =
                dist === undefined || dist === Infinity ? '∞' : String(dist);
              return (
                <tr key={node.id}>
                  <td className="px-3 py-1.5 font-semibold text-white">
                    {node.label}
                  </td>
                  <td className="px-3 py-1.5 text-blue-300 tabular-nums">
                    {distLabel}
                  </td>
                  <td className="px-3 py-1.5 text-zinc-400">{via ?? '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Interactive Stage */}
      <div className="flex flex-col gap-5 lg:col-span-8">
        <section className="card-3d rounded-xl border border-zinc-800/90 bg-[#09090B]/85 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Graph algorithms"
              className="flex flex-wrap items-center gap-1.5"
            >
              {GRAPH_ALGORITHMS.map((item) => {
                const active = algorithm === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setAlgorithm(item.id)}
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
                onClick={() => loadPreset('city')}
                className="rounded-lg border border-zinc-800 bg-[#121216] px-3 py-2 text-xs font-medium text-zinc-300 whitespace-nowrap hover:text-white cursor-pointer"
              >
                City Network
              </button>
              <button
                type="button"
                onClick={() => loadPreset('diamond')}
                className="rounded-lg border border-zinc-800 bg-[#121216] px-3 py-2 text-xs font-medium text-zinc-300 whitespace-nowrap hover:text-white cursor-pointer"
              >
                Weighted Diamond
              </button>
              <button
                type="button"
                onClick={() => loadPreset('islands')}
                className="rounded-lg border border-zinc-800 bg-[#121216] px-3 py-2 text-xs font-medium text-zinc-300 whitespace-nowrap hover:text-white cursor-pointer"
              >
                Islands
              </button>
            </div>
          </div>

          {/* Start/Target, Directed Toggle, and Interactive Canvas Edit Toolbar */}
          <div className="mt-4 flex flex-wrap items-end justify-between gap-4 border-t border-zinc-800/80 pt-3.5">
            <div className="flex flex-wrap items-end gap-3">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="graph-start-select"
                  className="text-xs font-medium text-zinc-300"
                >
                  Start Node
                </label>
                <select
                  id="graph-start-select"
                  value={startId}
                  onChange={(e) => setStartId(e.target.value)}
                  className="h-9 rounded-lg border border-zinc-800 bg-black px-2.5 font-mono text-xs text-white focus:border-blue-500 focus:outline-none"
                >
                  {nodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex flex-col gap-1">
                <label
                  htmlFor="graph-target-select"
                  className="text-xs font-medium text-zinc-300"
                >
                  Target Node
                </label>
                <select
                  id="graph-target-select"
                  value={targetId}
                  onChange={(e) => setTargetId(e.target.value)}
                  className="h-9 rounded-lg border border-zinc-800 bg-black px-2.5 font-mono text-xs text-white focus:border-blue-500 focus:outline-none"
                >
                  <option value="">All Nodes</option>
                  {nodes.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.label}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                onClick={() => setDirected((d) => !d)}
                aria-pressed={directed}
                className={`h-9 rounded-lg border px-3 text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer ${
                  directed
                    ? 'border-blue-500 bg-blue-600/20 text-blue-200'
                    : 'border-zinc-800 bg-[#121216] text-zinc-300 hover:text-white'
                }`}
              >
                {directed ? 'Directed' : 'Undirected'}
              </button>
            </div>

            {/* Canvas Edit Tools */}
            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setEditMode('move');
                  setEdgeSourceId(null);
                }}
                className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium cursor-pointer ${
                  editMode === 'move'
                    ? 'bg-blue-600 text-white shadow-[0_3px_0_#1e3a8a]'
                    : 'bg-[#121216] text-zinc-300 hover:text-white'
                }`}
              >
                <MousePointer className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Move</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditMode('addNode');
                  setEdgeSourceId(null);
                }}
                className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium cursor-pointer ${
                  editMode === 'addNode'
                    ? 'bg-blue-600 text-white shadow-[0_3px_0_#1e3a8a]'
                    : 'bg-[#121216] text-zinc-300 hover:text-white'
                }`}
              >
                <PlusCircle className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add Node</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setEditMode('addEdge');
                  setEdgeSourceId(null);
                }}
                className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium cursor-pointer ${
                  editMode === 'addEdge'
                    ? 'bg-blue-600 text-white shadow-[0_3px_0_#1e3a8a]'
                    : 'bg-[#121216] text-zinc-300 hover:text-white'
                }`}
              >
                <GitCommitHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add Edge</span>
              </button>
              {editMode === 'addEdge' && (
                <label className="flex items-center gap-1.5 text-xs text-zinc-300">
                  <span>W:</span>
                  <input
                    type="number"
                    min={1}
                    max={99}
                    value={edgeWeight}
                    onChange={(e) => setEdgeWeight(Number(e.target.value))}
                    aria-label="New edge weight"
                    className="h-9 w-14 rounded-lg border border-zinc-800 bg-black px-2 font-mono text-xs text-white"
                  />
                </label>
              )}
              <button
                type="button"
                onClick={() => {
                  setEditMode('delete');
                  setEdgeSourceId(null);
                }}
                className={`inline-flex h-9 items-center gap-1.5 rounded-lg px-2.5 text-xs font-medium cursor-pointer ${
                  editMode === 'delete'
                    ? 'bg-rose-600 text-white shadow-[0_3px_0_#881337]'
                    : 'bg-[#121216] text-zinc-300 hover:text-white'
                }`}
              >
                <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Delete</span>
              </button>
            </div>
          </div>

          {/* Custom Edge List Input */}
          <form
            onSubmit={handleApplyEdgeList}
            className="mt-3.5 flex flex-col gap-1.5 border-t border-zinc-800/80 pt-3.5"
          >
            <label
              htmlFor="graph-custom-edges"
              className="text-xs font-medium text-zinc-300"
            >
              Custom Edge List (format: Source-Target:Weight)
            </label>
            <div className="flex gap-2">
              <input
                id="graph-custom-edges"
                type="text"
                value={edgeListInput}
                onChange={(e) => setEdgeListInput(e.target.value)}
                placeholder="A-B:4, A-C:2, B-D:5"
                className="h-10 flex-1 rounded-lg border border-zinc-800 bg-black px-3 font-mono text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-blue-500 focus:outline-none"
              />
              <button
                type="submit"
                className="h-10 rounded-lg bg-blue-600 px-4 text-xs font-semibold text-white whitespace-nowrap shrink-0 shadow-[0_3px_0_#1e3a8a] transition-colors hover:bg-blue-500 cursor-pointer"
              >
                Apply Graph
              </button>
            </div>
            {inputError && (
              <p role="alert" className="text-xs text-rose-400">
                {inputError}
              </p>
            )}
          </form>
        </section>

        {/* Visual Stage */}
        <section className="card-3d overflow-hidden rounded-xl border border-zinc-800/90 bg-[#09090B]/85">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/80 px-4 py-3">
            <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-300">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500" aria-hidden="true" />
                <span>Current / Relaxing</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" aria-hidden="true" />
                <span>Frontier</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-blue-500" aria-hidden="true" />
                <span>Visited</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" aria-hidden="true" />
                <span>Shortest Path</span>
              </span>
            </div>

            <span className="text-xs text-zinc-400">
              {editMode === 'move' && 'Drag nodes to rearrange'}
              {editMode === 'addNode' && 'Click empty canvas to place node'}
              {editMode === 'addEdge' &&
                (edgeSourceId
                  ? `Select destination node from ${edgeSourceId}`
                  : 'Click source node, then target node')}
              {editMode === 'delete' && 'Click any node or edge to delete'}
            </span>
          </div>

          <div className="border-b border-zinc-800/80 bg-[#050507] px-4 py-2.5">
            <p className="text-sm text-zinc-200">
              {currentStep?.explanation ?? 'Add nodes and edges to run traversal.'}
            </p>
          </div>

          {/* 2.5D Volumetric Sphere SVG Network */}
          <div data-testid="graph-stage" className="web-canvas-bg p-2">
            <svg
              ref={svgRef}
              viewBox="0 0 760 440"
              onClick={handleSvgClick}
              onMouseMove={handleSvgMouseMove}
              onMouseUp={handleSvgMouseUp}
              onMouseLeave={handleSvgMouseUp}
              className={`h-[410px] w-full select-none ${
                editMode === 'addNode' ? 'cursor-crosshair' : 'cursor-default'
              }`}
              role="img"
              aria-label="Interactive 2.5D graph network visualization"
            >
              <defs>
                <filter id="graph-orb-shadow" x="-35%" y="-35%" width="170%" height="170%">
                  <feDropShadow dx="0" dy="8" stdDeviation="5" floodColor="#000000" floodOpacity="0.65" />
                </filter>
                <radialGradient id="g-sphere-idle" cx="35%" cy="28%" r="68%">
                  <stop offset="0%" stopColor="#52525B" />
                  <stop offset="48%" stopColor="#18181B" />
                  <stop offset="100%" stopColor="#050507" />
                </radialGradient>
                <radialGradient id="g-sphere-active" cx="35%" cy="28%" r="68%">
                  <stop offset="0%" stopColor="#FDA4AF" />
                  <stop offset="40%" stopColor="#E11D48" />
                  <stop offset="100%" stopColor="#6B0B25" />
                </radialGradient>
                <radialGradient id="g-sphere-amber" cx="35%" cy="28%" r="68%">
                  <stop offset="0%" stopColor="#FDE68A" />
                  <stop offset="42%" stopColor="#F59E0B" />
                  <stop offset="100%" stopColor="#78350F" />
                </radialGradient>
                <radialGradient id="g-sphere-blue" cx="35%" cy="28%" r="68%">
                  <stop offset="0%" stopColor="#93C5FD" />
                  <stop offset="42%" stopColor="#2563EB" />
                  <stop offset="100%" stopColor="#132559" />
                </radialGradient>
                <radialGradient id="g-sphere-path" cx="35%" cy="28%" r="68%">
                  <stop offset="0%" stopColor="#6EE7B7" />
                  <stop offset="42%" stopColor="#10B981" />
                  <stop offset="100%" stopColor="#043E2E" />
                </radialGradient>
                <marker
                  id="arrow-default"
                  viewBox="0 0 10 10"
                  refX="24"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#64748B" />
                </marker>
                <marker
                  id="arrow-active"
                  viewBox="0 0 10 10"
                  refX="24"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#FB7185" />
                </marker>
                <marker
                  id="arrow-path"
                  viewBox="0 0 10 10"
                  refX="24"
                  refY="5"
                  markerWidth="6"
                  markerHeight="6"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1 L 10 5 L 0 9 z" fill="#34D399" />
                </marker>
              </defs>

              {/* Edges with subtle ground depth shadow */}
              {edges.map((edge) => {
                const s = nodeById.get(edge.source);
                const t = nodeById.get(edge.target);
                if (!s || !t) return null;

                const isPath = currentStep?.pathEdgeIds.includes(edge.id);
                const isActive = currentStep?.activeEdgeId === edge.id;

                const stroke = isPath
                  ? '#34D399'
                  : isActive
                  ? '#FB7185'
                  : '#475569';
                const markerEnd = directed
                  ? isPath
                    ? 'url(#arrow-path)'
                    : isActive
                    ? 'url(#arrow-active)'
                    : 'url(#arrow-default)'
                  : undefined;

                const midX = (s.x + t.x) / 2;
                const midY = (s.y + t.y) / 2;

                return (
                  <g
                    key={edge.id}
                    onClick={(e) => handleEdgeClick(e, edge.id)}
                    className={editMode === 'delete' ? 'cursor-pointer' : ''}
                  >
                    <line
                      x1={s.x}
                      y1={s.y}
                      x2={t.x}
                      y2={t.y}
                      stroke="transparent"
                      strokeWidth={16}
                    />
                    <line
                      x1={s.x}
                      y1={s.y + 4}
                      x2={t.x}
                      y2={t.y + 4}
                      stroke="rgba(0,0,0,0.55)"
                      strokeWidth={isPath ? 5.5 : 4.5}
                      strokeLinecap="round"
                    />
                    <line
                      x1={s.x}
                      y1={s.y}
                      x2={t.x}
                      y2={t.y}
                      stroke={stroke}
                      strokeWidth={isPath ? 3.8 : isActive ? 3.2 : 2.2}
                      markerEnd={markerEnd}
                      className="transition-colors duration-200"
                    />
                    {(algorithm === 'dijkstra' ||
                      algorithm === 'astar' ||
                      edge.weight !== 1) && (
                      <g transform={`translate(${midX}, ${midY})`}>
                        <rect
                          x={-12}
                          y={-10}
                          width={24}
                          height={21}
                          rx={5}
                          fill="#050507"
                          stroke={isPath ? '#10B981' : isActive ? '#E11D48' : '#3F3F46'}
                          strokeWidth={1.2}
                        />
                        <text
                          textAnchor="middle"
                          dy="0.35em"
                          fill={isPath ? '#6EE7B7' : '#F1F5F9'}
                          className="font-mono text-[11px] font-bold"
                        >
                          {edge.weight}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

              {/* 3D Lit Volumetric Nodes */}
              {nodes.map((node) => {
                const isPath = currentStep?.pathNodeIds.includes(node.id);
                const isCurrent = currentStep?.currentNodeId === node.id;
                const isVisited = currentStep?.visitedNodeIds.includes(node.id);
                const isFrontier = currentStep?.frontierNodeIds.includes(node.id);
                const isSelectedSource = edgeSourceId === node.id;

                let fill = 'url(#g-sphere-idle)';
                let ringStroke = '#64748B';
                let r = 23;

                if (isSelectedSource || isCurrent) {
                  fill = 'url(#g-sphere-active)';
                  ringStroke = '#FDA4AF';
                  r = 25;
                } else if (isPath) {
                  fill = 'url(#g-sphere-path)';
                  ringStroke = '#6EE7B7';
                  r = 25;
                } else if (isFrontier) {
                  fill = 'url(#g-sphere-amber)';
                  ringStroke = '#FDE68A';
                  r = 24;
                } else if (isVisited) {
                  fill = 'url(#g-sphere-blue)';
                  ringStroke = '#93C5FD';
                }

                const dist = currentStep?.distances[node.id];
                const distText =
                  dist !== undefined && dist !== Infinity ? `d=${dist}` : '';

                return (
                  <g
                    key={node.id}
                    data-graph-node={node.id}
                    transform={`translate(${node.x}, ${node.y})`}
                    filter="url(#graph-orb-shadow)"
                    onMouseDown={(e) => handleNodeMouseDown(e, node.id)}
                    className={
                      editMode === 'move' ? 'cursor-grab active:cursor-grabbing' : 'cursor-pointer'
                    }
                  >
                    <circle
                      r={r + 2.5}
                      fill="none"
                      stroke={ringStroke}
                      strokeOpacity={isCurrent || isPath || isSelectedSource ? 0.95 : 0.48}
                      strokeWidth={isCurrent || isPath || isSelectedSource ? 2.2 : 1.3}
                    />
                    <circle
                      r={r}
                      fill={fill}
                      stroke="rgba(255,255,255,0.2)"
                      strokeWidth={1}
                    />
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
                      className="font-mono text-sm font-bold"
                      style={{ textShadow: '0 1px 3px rgba(0,0,0,0.85)' }}
                    >
                      {node.label}
                    </text>

                    {(node.id === startId || node.id === targetId) && (
                      <text
                        y={-31}
                        textAnchor="middle"
                        fill={node.id === startId ? '#60A5FA' : '#34D399'}
                        className="font-mono text-[10px] font-bold"
                      >
                        {node.id === startId && node.id === targetId
                          ? 'START/TARGET'
                          : node.id === startId
                          ? 'START'
                          : 'TARGET'}
                      </text>
                    )}

                    {distText && (
                      <text
                        y={38}
                        textAnchor="middle"
                        fill="#CBD5E1"
                        className="font-mono text-[10px] font-semibold"
                      >
                        {distText}
                      </text>
                    )}
                  </g>
                );
              })}
            </svg>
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
          algorithmInfo={ALGORITHM_METADATA[algorithm]}
          activeLine={currentStep?.activeLine ?? 0}
          auxiliaryTitle={currentStep?.structureLabel ?? 'Frontier'}
          auxiliaryItems={currentStep?.structureItems ?? []}
          extraSection={distanceTable}
        />
      </aside>
    </div>
  );
};
