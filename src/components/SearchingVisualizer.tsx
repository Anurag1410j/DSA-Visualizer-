import React, { useEffect, useMemo, useState } from 'react';
import { Shuffle } from 'lucide-react';
import { ALGORITHM_METADATA } from '../algorithms/metadata';
import { generateSearchSteps } from '../algorithms/searching';
import { SearchingAlgorithmId } from '../types/dsa';
import { parseNumberArrayInput, parseSingleInteger } from '../utils/parsers';
import { InspectorPanel } from './InspectorPanel';
import { PlaybackBar } from './PlaybackBar';

const SEARCH_ALGORITHMS: { id: SearchingAlgorithmId; label: string }[] = [
  { id: 'linear', label: 'Linear Search' },
  { id: 'binary', label: 'Binary Search' },
  { id: 'jump', label: 'Jump Search' },
  { id: 'interpolation', label: 'Interpolation Search' },
];

const INITIAL_SEARCH_ARRAY = [8, 15, 23, 34, 42, 56, 67, 74, 88, 95, 108, 124];
const INITIAL_TARGET = 67;

export const SearchingVisualizer: React.FC = () => {
  const [algorithm, setAlgorithm] = useState<SearchingAlgorithmId>('binary');
  const [baseArray, setBaseArray] = useState<number[]>(INITIAL_SEARCH_ARRAY);
  const [target, setTarget] = useState<number>(INITIAL_TARGET);

  const [arrayInput, setArrayInput] = useState<string>(INITIAL_SEARCH_ARRAY.join(', '));
  const [targetInput, setTargetInput] = useState<string>(String(INITIAL_TARGET));
  const [inputError, setInputError] = useState<string | null>(null);

  const [stepIndex, setStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1);

  const steps = useMemo(
    () => generateSearchSteps(baseArray, target, algorithm),
    [baseArray, target, algorithm]
  );

  const currentStep = steps[Math.min(stepIndex, steps.length - 1)] || steps[0];

  const wasAutoSorted = useMemo(() => {
    if (algorithm === 'linear') return false;
    for (let i = 1; i < baseArray.length; i++) {
      if (baseArray[i] < baseArray[i - 1]) return true;
    }
    return false;
  }, [algorithm, baseArray]);

  useEffect(() => {
    setStepIndex(0);
    setIsPlaying(false);
  }, [algorithm, baseArray, target]);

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

  const handleApplyInputs = (e: React.FormEvent) => {
    e.preventDefault();
    const arrRes = parseNumberArrayInput(arrayInput, {
      minLen: 2,
      maxLen: 20,
      minVal: -999,
      maxVal: 999,
    });
    if (!arrRes.ok || !arrRes.value) {
      setInputError(arrRes.error || 'Invalid array input.');
      return;
    }
    const tgtRes = parseSingleInteger(targetInput, -999, 999);
    if (!tgtRes.ok || tgtRes.value === undefined) {
      setInputError(tgtRes.error || 'Enter a valid whole number target.');
      return;
    }

    setInputError(null);
    setIsPlaying(false);
    setBaseArray(arrRes.value);
    setTarget(tgtRes.value);
  };

  const handleRandomize = () => {
    setInputError(null);
    setIsPlaying(false);
    const len = 12;
    const nums = Array.from({ length: len }, () => Math.floor(Math.random() * 140) + 5);
    if (algorithm !== 'linear') {
      nums.sort((a, b) => a - b);
    }
    const pickExisting = Math.random() > 0.2;
    const nextTarget = pickExisting
      ? nums[Math.floor(Math.random() * nums.length)]
      : Math.floor(Math.random() * 140) + 5;

    setBaseArray(nums);
    setTarget(nextTarget);
    setArrayInput(nums.join(', '));
    setTargetInput(String(nextTarget));
  };

  const handleTogglePlay = () => {
    if (stepIndex >= steps.length - 1) {
      setStepIndex(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((prev) => !prev);
    }
  };

  const pointerBadges = (idx: number) => {
    const tags: string[] = [];
    if (currentStep.left === idx) tags.push('L');
    if (currentStep.mid === idx)
      tags.push(algorithm === 'interpolation' ? 'Probe' : 'Mid');
    if (currentStep.right === idx) tags.push('R');
    return tags;
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Interactive Stage */}
      <div className="flex flex-col gap-5 lg:col-span-8">
        <section className="card-3d rounded-xl border border-zinc-800/90 bg-[#09090B]/85 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div
              role="group"
              aria-label="Searching algorithms"
              className="flex flex-wrap items-center gap-1.5"
            >
              {SEARCH_ALGORITHMS.map((item) => {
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

            <button
              type="button"
              onClick={handleRandomize}
              className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#121216] px-3 py-2 text-xs font-medium text-zinc-200 whitespace-nowrap hover:border-blue-500/60 hover:text-white cursor-pointer"
            >
              <Shuffle className="h-3.5 w-3.5 text-blue-400" aria-hidden="true" />
              <span>Randomize</span>
            </button>
          </div>

          <form
            onSubmit={handleApplyInputs}
            className="mt-4 flex flex-col gap-3 border-t border-zinc-800/80 pt-3.5 sm:flex-row sm:items-end"
          >
            <div className="flex flex-1 flex-col gap-1.5">
              <label
                htmlFor="search-custom-array"
                className="text-xs font-medium text-zinc-300"
              >
                Custom Array (2–20 numbers)
              </label>
              <input
                id="search-custom-array"
                type="text"
                value={arrayInput}
                onChange={(e) => setArrayInput(e.target.value)}
                placeholder="8, 15, 23, 34, 42, 56"
                className="h-10 rounded-lg border border-zinc-800 bg-black px-3 font-mono text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1.5 sm:w-32">
              <label
                htmlFor="search-target-input"
                className="text-xs font-medium text-zinc-300"
              >
                Target Value
              </label>
              <input
                id="search-target-input"
                type="text"
                value={targetInput}
                onChange={(e) => setTargetInput(e.target.value)}
                placeholder="67"
                className="h-10 rounded-lg border border-zinc-800 bg-black px-3 font-mono text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="h-10 rounded-lg bg-blue-600 px-4 text-xs font-semibold text-white whitespace-nowrap shrink-0 shadow-[0_3px_0_#1e3a8a] transition-colors hover:bg-blue-500 cursor-pointer focus-visible:outline-2 focus-visible:outline-blue-400"
            >
              Apply
            </button>
          </form>

          {inputError && (
            <p role="alert" className="mt-2 text-xs text-rose-400">
              {inputError}
            </p>
          )}
          {wasAutoSorted && (
            <p className="mt-2 text-xs text-blue-300">
              Note: Input array was sorted automatically because{' '}
              {ALGORITHM_METADATA[algorithm].name} requires sorted order.
            </p>
          )}
        </section>

        {/* Stage */}
        <section className="card-3d overflow-hidden rounded-xl border border-zinc-800/90 bg-[#09090B]/85">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/80 px-4 py-3">
            <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-300">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-rose-500" aria-hidden="true" />
                <span>Inspecting</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-blue-500" aria-hidden="true" />
                <span>Active Range</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-emerald-500" aria-hidden="true" />
                <span>Found</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-xs bg-zinc-700" aria-hidden="true" />
                <span>Eliminated</span>
              </span>
            </div>

            <div className="flex items-center gap-4 font-mono text-xs text-zinc-400 tabular-nums">
              <span>
                Target: <strong className="text-white">{target}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Comparisons:{' '}
                <strong className="text-zinc-100">{currentStep.comparisons}</strong>
              </span>
            </div>
          </div>

          <div className="border-b border-zinc-800/80 bg-[#050507] px-4 py-2.5 flex items-center justify-between gap-3">
            <p className="text-sm text-zinc-200">{currentStep.explanation}</p>
            {currentStep.foundIndex !== null && (
              <span className="font-mono text-xs font-semibold text-emerald-400 whitespace-nowrap shrink-0">
                FOUND AT [{currentStep.foundIndex}]
              </span>
            )}
            {currentStep.notFound && (
              <span className="font-mono text-xs font-semibold text-rose-400 whitespace-nowrap shrink-0">
                NOT FOUND
              </span>
            )}
          </div>

          {/* 3D Tactile Keycap Block Array */}
          <div
            data-testid="searching-stage"
            className="web-canvas-bg flex min-h-[340px] flex-wrap items-center justify-center gap-3 px-6 py-12"
          >
            {currentStep.array.map((val, idx) => {
              const isFound = currentStep.foundIndex === idx;
              const isActive = currentStep.activeIndex === idx;
              const isEliminated = currentStep.eliminated.includes(idx);
              const isInWindow =
                currentStep.left !== null &&
                currentStep.right !== null &&
                idx >= currentStep.left &&
                idx <= currentStep.right;
              const pointers = pointerBadges(idx);

              let tileClass = 'tile-3d-idle border-zinc-700/80 text-zinc-100';
              if (isFound) {
                tileClass =
                  'tile-3d-emerald border-emerald-300 text-white -translate-y-1.5 scale-105';
              } else if (isActive) {
                tileClass =
                  'tile-3d-active border-rose-300 text-white -translate-y-1.5 scale-105';
              } else if (isEliminated) {
                tileClass =
                  'tile-3d-dim border-zinc-800/90 text-zinc-600 opacity-60 translate-y-0.5';
              } else if (isInWindow) {
                tileClass =
                  'tile-3d-blue border-blue-400/75 text-white -translate-y-0.5';
              }

              return (
                <div
                  key={`${idx}-${val}`}
                  className="flex flex-col items-center gap-2"
                >
                  <div
                    className={`flex h-16 w-16 flex-col items-center justify-center rounded-xl border transition-all duration-200 ${tileClass}`}
                  >
                    <span className="font-mono text-base font-bold tabular-nums drop-shadow">
                      {val}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-zinc-500 tabular-nums">
                    [{idx}]
                  </span>
                  <div className="h-5 flex items-center gap-1">
                    {pointers.map((p) => (
                      <span
                        key={p}
                        className={`font-mono text-[11px] font-bold ${
                          p === 'Mid' || p === 'Probe'
                            ? 'text-rose-400'
                            : 'text-blue-400'
                        }`}
                      >
                        {p}
                      </span>
                    ))}
                  </div>
                </div>
              );
            })}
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
          activeLine={currentStep.activeLine}
          auxiliaryTitle="Search Bounds State"
          auxiliaryItems={[
            `Target = ${target}`,
            `Left = ${currentStep.left ?? '—'}`,
            `Mid/Probe = ${currentStep.mid ?? '—'}`,
            `Right = ${currentStep.right ?? '—'}`,
          ]}
        />
      </aside>
    </div>
  );
};
