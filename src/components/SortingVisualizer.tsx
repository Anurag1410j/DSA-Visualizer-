import React, { useEffect, useMemo, useState } from 'react';
import { Shuffle } from 'lucide-react';
import { ALGORITHM_METADATA } from '../algorithms/metadata';
import { generateSortingSteps } from '../algorithms/sorting';
import { SortingAlgorithmId } from '../types/dsa';
import { parseNumberArrayInput } from '../utils/parsers';
import { InspectorPanel } from './InspectorPanel';
import { PlaybackBar } from './PlaybackBar';

const SORT_ALGORITHMS: { id: SortingAlgorithmId; label: string }[] = [
  { id: 'bubble', label: 'Bubble Sort' },
  { id: 'selection', label: 'Selection Sort' },
  { id: 'insertion', label: 'Insertion Sort' },
  { id: 'merge', label: 'Merge Sort' },
  { id: 'quick', label: 'Quick Sort' },
  { id: 'heap', label: 'Heap Sort' },
];

const INITIAL_ARRAY = [54, 21, 86, 14, 72, 38, 95, 29, 63, 11, 47, 81];

function generateRandomArray(size: number): number[] {
  return Array.from({ length: size }, () => Math.floor(Math.random() * 90) + 10);
}

interface PillarTheme {
  front: string;
  top: string;
  side: string;
  glow: string;
}

const PILLAR_THEMES: Record<
  'swapping' | 'pivot' | 'comparing' | 'sorted' | 'range' | 'idle',
  PillarTheme
> = {
  swapping: {
    front: 'linear-gradient(180deg, #FB7185 0%, #E11D48 50%, #9F1239 100%)',
    top: '#FDA4AF',
    side: '#881337',
    glow: '0 10px 24px rgba(225, 29, 72, 0.45)',
  },
  pivot: {
    front: 'linear-gradient(180deg, #FCD34D 0%, #F59E0B 50%, #B45309 100%)',
    top: '#FDE68A',
    side: '#92400E',
    glow: '0 10px 22px rgba(245, 158, 11, 0.4)',
  },
  comparing: {
    front: 'linear-gradient(180deg, #60A5FA 0%, #2563EB 55%, #1E3A8A 100%)',
    top: '#93C5FD',
    side: '#172554',
    glow: '0 10px 22px rgba(59, 130, 246, 0.4)',
  },
  sorted: {
    front: 'linear-gradient(180deg, #34D399 0%, #10B981 55%, #065F46 100%)',
    top: '#6EE7B7',
    side: '#064E3B',
    glow: '0 8px 18px rgba(16, 185, 129, 0.35)',
  },
  range: {
    front: 'linear-gradient(180deg, #52525B 0%, #3F3F46 55%, #27272A 100%)',
    top: '#71717A',
    side: '#18181B',
    glow: '0 8px 14px rgba(0, 0, 0, 0.7)',
  },
  idle: {
    front: 'linear-gradient(180deg, #3F3F46 0%, #27272A 55%, #18181B 100%)',
    top: '#52525B',
    side: '#09090B',
    glow: '0 8px 14px rgba(0, 0, 0, 0.7)',
  },
};

export const SortingVisualizer: React.FC = () => {
  const [algorithm, setAlgorithm] = useState<SortingAlgorithmId>('quick');
  const [baseArray, setBaseArray] = useState<number[]>(INITIAL_ARRAY);
  const [arraySize, setArraySize] = useState<number>(INITIAL_ARRAY.length);
  const [customInput, setCustomInput] = useState<string>(INITIAL_ARRAY.join(', '));
  const [inputError, setInputError] = useState<string | null>(null);

  const [stepIndex, setStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1.5);

  const steps = useMemo(
    () => generateSortingSteps(baseArray, algorithm),
    [baseArray, algorithm]
  );

  const currentStep = steps[Math.min(stepIndex, steps.length - 1)] || steps[0];

  useEffect(() => {
    setStepIndex(0);
    setIsPlaying(false);
  }, [algorithm, baseArray]);

  useEffect(() => {
    if (!isPlaying) return;
    if (stepIndex >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const delayMs = Math.max(35, Math.round(420 / speed));
    const timer = window.setTimeout(() => {
      setStepIndex((prev) => Math.min(prev + 1, steps.length - 1));
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, stepIndex, steps.length, speed]);

  const handleApplyCustom = (e: React.FormEvent) => {
    e.preventDefault();
    const res = parseNumberArrayInput(customInput, {
      minLen: 2,
      maxLen: 36,
      minVal: 1,
      maxVal: 999,
    });
    if (!res.ok || !res.value) {
      setInputError(res.error || 'Invalid input');
      return;
    }
    setInputError(null);
    setIsPlaying(false);
    setBaseArray(res.value);
    setArraySize(res.value.length);
  };

  const applyPreset = (mode: 'random' | 'reversed' | 'nearly') => {
    setInputError(null);
    setIsPlaying(false);
    let next: number[];
    if (mode === 'random') {
      next = generateRandomArray(arraySize);
    } else if (mode === 'reversed') {
      next = Array.from(
        { length: arraySize },
        (_, i) => Math.round(95 - (i * 80) / Math.max(1, arraySize - 1))
      );
    } else {
      next = Array.from(
        { length: arraySize },
        (_, i) => Math.round(15 + (i * 80) / Math.max(1, arraySize - 1))
      );
      if (next.length >= 4) {
        [next[1], next[2]] = [next[2], next[1]];
        [next[next.length - 2], next[next.length - 1]] = [
          next[next.length - 1],
          next[next.length - 2],
        ];
      }
    }
    setBaseArray(next);
    setCustomInput(next.join(', '));
  };

  const handleSizeChange = (nextSize: number) => {
    setArraySize(nextSize);
    setInputError(null);
    setIsPlaying(false);
    const next = generateRandomArray(nextSize);
    setBaseArray(next);
    setCustomInput(next.join(', '));
  };

  const handleTogglePlay = () => {
    if (stepIndex >= steps.length - 1) {
      setStepIndex(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((prev) => !prev);
    }
  };

  const maxVal = Math.max(...currentStep.array, 1);
  const showLabels = currentStep.array.length <= 24;
  const extrudePx = currentStep.array.length > 22 ? 4 : 7;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Main Interactive Stage */}
      <div className="flex flex-col gap-5 lg:col-span-8">
        {/* Algorithm Selector & Controls Strip */}
        <section className="card-3d rounded-xl border border-zinc-800/90 bg-[#09090B]/85 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Sorting algorithms"
              className="flex flex-wrap items-center gap-1.5"
            >
              {SORT_ALGORITHMS.map((item) => {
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
                onClick={() => applyPreset('random')}
                className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#121216] px-3 py-2 text-xs font-medium text-zinc-200 whitespace-nowrap hover:border-blue-500/60 hover:text-white cursor-pointer"
              >
                <Shuffle className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
                <span>Randomize</span>
              </button>
              <button
                type="button"
                onClick={() => applyPreset('reversed')}
                className="rounded-lg border border-zinc-800 bg-[#121216] px-3 py-2 text-xs font-medium text-zinc-300 whitespace-nowrap hover:text-white cursor-pointer"
              >
                Reversed
              </button>
              <button
                type="button"
                onClick={() => applyPreset('nearly')}
                className="rounded-lg border border-zinc-800 bg-[#121216] px-3 py-2 text-xs font-medium text-zinc-300 whitespace-nowrap hover:text-white cursor-pointer"
              >
                Nearly Sorted
              </button>
            </div>
          </div>

          {/* Custom Array Input & Size Slider */}
          <div className="mt-4 flex flex-col gap-3 border-t border-zinc-800/80 pt-3.5 sm:flex-row sm:items-end">
            <form onSubmit={handleApplyCustom} className="flex flex-1 flex-col gap-1.5">
              <label
                htmlFor="sort-custom-array"
                className="text-xs font-medium text-zinc-300"
              >
                Custom Array (2–36 integers, comma separated)
              </label>
              <div className="flex gap-2">
                <input
                  id="sort-custom-array"
                  type="text"
                  value={customInput}
                  onChange={(e) => setCustomInput(e.target.value)}
                  placeholder="e.g. 54, 21, 86, 14, 72, 38"
                  className="h-10 flex-1 rounded-lg border border-zinc-800 bg-black px-3 font-mono text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-blue-500 focus:outline-none"
                />
                <button
                  type="submit"
                  className="h-10 rounded-lg bg-blue-600 px-4 text-xs font-semibold text-white whitespace-nowrap shrink-0 shadow-[0_3px_0_#1e3a8a] transition-colors hover:bg-blue-500 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-400"
                >
                  Apply
                </button>
              </div>
              {inputError && (
                <p role="alert" className="text-xs text-rose-400">
                  {inputError}
                </p>
              )}
            </form>

            <div className="flex items-center gap-3 sm:pb-2 shrink-0">
              <label
                htmlFor="sort-size-slider"
                className="text-xs font-medium text-zinc-300 whitespace-nowrap"
              >
                Size: <span className="font-mono text-white tabular-nums">{arraySize}</span>
              </label>
              <input
                id="sort-size-slider"
                type="range"
                min={5}
                max={32}
                value={arraySize}
                onChange={(e) => handleSizeChange(Number(e.target.value))}
                className="h-1.5 w-28 cursor-pointer rounded-lg bg-zinc-900"
              />
            </div>
          </div>
        </section>

        {/* 2.5D Extruded Visual Stage Container */}
        <section className="card-3d overflow-hidden rounded-xl border border-zinc-800/90 bg-[#09090B]/85">
          {/* Stage Top Meta & Legend */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/80 px-4 py-3">
            <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-300">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-blue-500" aria-hidden="true" />
                <span>Comparing</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-rose-500" aria-hidden="true" />
                <span>Swapping / Writing</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-amber-400" aria-hidden="true" />
                <span>Pivot / Key</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500" aria-hidden="true" />
                <span>Sorted</span>
              </span>
            </div>

            <div className="flex items-center gap-4 font-mono text-xs text-zinc-400 tabular-nums">
              <span>
                Comparisons:{' '}
                <strong className="text-zinc-100">{currentStep.comparisons}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Swaps / Writes:{' '}
                <strong className="text-zinc-100">{currentStep.swaps}</strong>
              </span>
            </div>
          </div>

          {/* Step Narration Banner */}
          <div className="border-b border-zinc-800/80 bg-[#050507] px-4 py-2.5">
            <p className="text-sm text-zinc-200">{currentStep.explanation}</p>
          </div>

          {/* 2.5D Isometric-Extruded Bar Chart Stage */}
          <div
            data-testid="sorting-stage"
            className="web-canvas-bg relative flex h-[370px] items-end justify-center gap-2 px-5 pt-10 pb-7 sm:gap-3 sm:px-7"
          >
            {/* Ground floor horizon highlight */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-x-6 bottom-[46px] h-px bg-gradient-to-r from-transparent via-zinc-700/60 to-transparent"
            />

            {currentStep.array.map((val, idx) => {
              const isSwapping = currentStep.swapping.includes(idx);
              const isComparing = currentStep.comparing.includes(idx);
              const isPivot = currentStep.pivot === idx;
              const isSorted = currentStep.sorted.includes(idx);
              const inRange =
                currentStep.range &&
                idx >= currentStep.range[0] &&
                idx <= currentStep.range[1];

              const theme = isSwapping
                ? PILLAR_THEMES.swapping
                : isPivot
                ? PILLAR_THEMES.pivot
                : isComparing
                ? PILLAR_THEMES.comparing
                : isSorted
                ? PILLAR_THEMES.sorted
                : inRange
                ? PILLAR_THEMES.range
                : PILLAR_THEMES.idle;

              const heightPct = Math.max(10, Math.round((val / maxVal) * 86));

              return (
                <div
                  key={idx}
                  className="relative flex h-full flex-1 flex-col items-center justify-end"
                >
                  {showLabels && (
                    <span className="mb-2.5 font-mono text-[11px] font-bold text-zinc-100 tabular-nums drop-shadow">
                      {val}
                    </span>
                  )}

                  {/* 3D Extruded Pillar Container */}
                  <div
                    className="relative w-full max-w-[44px] transition-all duration-150"
                    style={{
                      height: `${heightPct}%`,
                      background: theme.front,
                      boxShadow: theme.glow,
                      borderBottom: '2px solid rgba(0,0,0,0.45)',
                    }}
                    aria-label={`Index ${idx}: value ${val}`}
                  >
                    {/* 3D Top Bevel Face */}
                    <div
                      aria-hidden="true"
                      style={{
                        height: `${extrudePx}px`,
                        top: `-${extrudePx}px`,
                        left: `${Math.round(extrudePx * 0.5)}px`,
                        background: theme.top,
                        transform: 'skewX(-45deg)',
                      }}
                      className="pointer-events-none absolute inset-x-0 origin-bottom"
                    />
                    {/* 3D Right Extrusion Face */}
                    <div
                      aria-hidden="true"
                      style={{
                        width: `${extrudePx}px`,
                        right: `-${extrudePx}px`,
                        top: `-${Math.round(extrudePx * 0.5)}px`,
                        background: theme.side,
                        transform: 'skewY(-45deg)',
                      }}
                      className="pointer-events-none absolute inset-y-0 origin-left"
                    />
                    {/* Subtle vertical specular edge */}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-y-0 left-0 w-px bg-white/30"
                    />
                  </div>

                  {showLabels && (
                    <span className="mt-2 font-mono text-[10px] font-medium text-zinc-500 tabular-nums">
                      [{idx}]
                    </span>
                  )}
                </div>
              );
            })}
          </div>

          {/* Playback Toolbar */}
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
          activeLine={currentStep.activeLine}
          auxiliaryTitle="Active Array Snapshot"
          auxiliaryItems={currentStep.array.map(String)}
        />
      </aside>
    </div>
  );
};
