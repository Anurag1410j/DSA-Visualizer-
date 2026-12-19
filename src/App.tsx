import { useState } from 'react';
import { ALGORITHM_METADATA } from './algorithms/metadata';
import { BigOModal } from './components/BigOModal';
import { DpStructuresVisualizer } from './components/DpStructuresVisualizer';
import { GraphVisualizer } from './components/GraphVisualizer';
import { Navbar } from './components/Navbar';
import { NeuralNetVisualizer } from './components/NeuralNetVisualizer';
import { SearchingVisualizer } from './components/SearchingVisualizer';
import { SortingVisualizer } from './components/SortingVisualizer';
import { SpiderWatermark } from './components/SpiderWatermark';
import { TreeVisualizer } from './components/TreeVisualizer';
import { VisualizerCategory } from './types/dsa';

const CATEGORY_HEADINGS: Record<
  VisualizerCategory,
  {
    title: string;
    subtitle: string;
    moduleTag: string;
    countLabel: string;
    interactionHint: string;
  }
> = {
  sorting: {
    title: 'Sorting Algorithms',
    subtitle:
      'Compare element swaps, partition pivots, and divide-and-conquer merges with extruded 3D-style pillars.',
    moduleTag: '6 Sort Algorithms',
    countLabel: 'O(n log n) – O(n²)',
    interactionHint: 'Custom Array · Size Slider',
  },
  searching: {
    title: 'Searching Algorithms',
    subtitle:
      'Trace pointer bounds, midpoint probes, and search-space elimination across tactile 3D-beveled blocks.',
    moduleTag: '4 Search Modes',
    countLabel: 'O(1) – O(n)',
    interactionHint: 'Custom Target · Auto-Sort',
  },
  trees: {
    title: 'Binary Search Trees',
    subtitle:
      'Watch recursive DFS traversals, level-order queues, and live BST insertions or deletions on 3D-shaded nodes.',
    moduleTag: '7 BST Operations',
    countLabel: 'O(log n) Balanced',
    interactionHint: 'Insert · Search · Delete',
  },
  graphs: {
    title: 'Graph Traversal & Pathfinding',
    subtitle:
      'Drag nodes directly on the canvas and compare BFS, DFS, Dijkstra relaxation, and A* heuristics.',
    moduleTag: '4 Pathfinders',
    countLabel: 'O((V + E) log V)',
    interactionHint: 'Drag Nodes · Add Edges',
  },
  neuralnet: {
    title: 'Neural Network Studio',
    subtitle:
      'Step through forward propagation, backpropagation gradients, and multi-epoch SGD training in real time.',
    moduleTag: 'Forward + Backprop',
    countLabel: 'Chain-Rule SGD',
    interactionHint: 'Click Neurons · Train SGD',
  },
  dp: {
    title: 'Dynamic Programming & Heaps',
    subtitle:
      'Inspect 2D tabulation grids, binary Min-Heap sifts, and Trie prefix trees with tactile 3D depth.',
    moduleTag: 'Knapsack · LCS · Heap · Trie',
    countLabel: '2D DP & O(log n)',
    interactionHint: 'Strings · Heapify · Words',
  },
};

const TOTAL_ALGORITHMS = Object.keys(ALGORITHM_METADATA).length;

export default function App() {
  const [activeCategory, setActiveCategory] =
    useState<VisualizerCategory>('sorting');
  const [bigOOpen, setBigOOpen] = useState<boolean>(false);

  const heading = CATEGORY_HEADINGS[activeCategory];

  const handleSelectCategory = (cat: VisualizerCategory) => {
    setActiveCategory(cat);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  return (
    <div id="top" className="relative min-h-screen bg-black text-zinc-100 flex flex-col">
      <SpiderWatermark />

      <Navbar
        activeCategory={activeCategory}
        onSelectCategory={handleSelectCategory}
        onOpenBigO={() => setBigOOpen(true)}
      />

      <main className="relative z-10 mx-auto w-full max-w-[1440px] flex-1 px-4 py-6 pb-10 sm:px-6">
        {/* Bold Dashboard Header & Telemetry Strip */}
        <div className="mb-6 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <h1 className="font-display text-3xl font-bold tracking-tight text-white uppercase sm:text-4xl text-balance">
              {heading.title}
            </h1>
            <p className="text-sm text-zinc-400 max-w-3xl">
              {heading.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3.5 lg:grid-cols-4">
            <div className="card-3d rounded-xl border border-zinc-800/90 bg-[#09090B]/88 px-4 py-3.5 transition-colors hover:border-zinc-700">
              <span className="text-xs font-medium text-zinc-400">Active Module</span>
              <p className="mt-1 font-display text-base font-bold text-white">
                {heading.moduleTag}
              </p>
            </div>
            <div className="card-3d rounded-xl border border-zinc-800/90 bg-[#09090B]/88 px-4 py-3.5 transition-colors hover:border-rose-500/40">
              <span className="text-xs font-medium text-zinc-400">Complexity Span</span>
              <p className="mt-1 font-mono text-base font-bold text-rose-400 tabular-nums">
                {heading.countLabel}
              </p>
            </div>
            <div className="card-3d rounded-xl border border-zinc-800/90 bg-[#09090B]/88 px-4 py-3.5 transition-colors hover:border-blue-500/40">
              <span className="text-xs font-medium text-zinc-400">Algorithm Suite</span>
              <p className="mt-1 font-display text-base font-bold text-blue-400 tabular-nums">
                {TOTAL_ALGORITHMS} Interactive Modes
              </p>
            </div>
            <div className="card-3d rounded-xl border border-zinc-800/90 bg-[#09090B]/88 px-4 py-3.5 transition-colors hover:border-emerald-500/40">
              <span className="text-xs font-medium text-zinc-400">Interactive Tools</span>
              <p className="mt-1 font-display text-base font-bold text-emerald-400">
                {heading.interactionHint}
              </p>
            </div>
          </div>
        </div>

        <div role="tabpanel" aria-label={heading.title}>
          {activeCategory === 'sorting' && <SortingVisualizer />}
          {activeCategory === 'searching' && <SearchingVisualizer />}
          {activeCategory === 'trees' && <TreeVisualizer />}
          {activeCategory === 'graphs' && <GraphVisualizer />}
          {activeCategory === 'neuralnet' && <NeuralNetVisualizer />}
          {activeCategory === 'dp' && <DpStructuresVisualizer />}
        </div>
      </main>

      <BigOModal isOpen={bigOOpen} onClose={() => setBigOOpen(false)} />
    </div>
  );
}
