import React from 'react';
import { AlgorithmInfo } from '../types/dsa';

interface InspectorPanelProps {
  algorithmInfo: AlgorithmInfo;
  activeLine: number;
  auxiliaryTitle?: string;
  auxiliaryItems?: string[];
  extraSection?: React.ReactNode;
}

export const InspectorPanel: React.FC<InspectorPanelProps> = ({
  algorithmInfo,
  activeLine,
  auxiliaryTitle,
  auxiliaryItems,
  extraSection,
}) => {
  const clampedLine = Math.max(
    0,
    Math.min(activeLine, algorithmInfo.pseudocode.length - 1)
  );

  return (
    <div className="card-3d flex flex-col divide-y divide-zinc-800/80 rounded-xl border border-zinc-800/90 bg-[#09090B]/90">
      {/* Algorithm Concept & Complexity */}
      <section className="p-5">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="font-display text-lg font-semibold text-white">
            {algorithmInfo.name}
          </h2>
          <span className="text-xs font-medium text-blue-400 whitespace-nowrap shrink-0">
            {algorithmInfo.stableOrProperty}
          </span>
        </div>

        <p className="mt-2 text-sm leading-relaxed text-zinc-300">
          {algorithmInfo.summary}
        </p>

        {/* Clean Unboxed Complexity Row */}
        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2.5 border-t border-zinc-800/80 pt-3.5 text-xs sm:grid-cols-4 lg:grid-cols-2">
          <div>
            <dt className="text-zinc-400">Best Time</dt>
            <dd className="mt-0.5 font-mono font-semibold text-emerald-400 tabular-nums">
              {algorithmInfo.timeBest}
            </dd>
          </div>
          <div>
            <dt className="text-zinc-400">Average Time</dt>
            <dd className="mt-0.5 font-mono font-semibold text-zinc-100 tabular-nums">
              {algorithmInfo.timeAverage}
            </dd>
          </div>
          <div>
            <dt className="text-zinc-400">Worst Time</dt>
            <dd className="mt-0.5 font-mono font-semibold text-rose-400 tabular-nums">
              {algorithmInfo.timeWorst}
            </dd>
          </div>
          <div>
            <dt className="text-zinc-400">Space</dt>
            <dd className="mt-0.5 font-mono font-semibold text-blue-400 tabular-nums">
              {algorithmInfo.space}
            </dd>
          </div>
        </dl>

        <p className="mt-3.5 border-t border-zinc-800/80 pt-3 text-xs leading-relaxed text-zinc-400">
          <span className="font-semibold text-zinc-200">Key takeaway: </span>
          {algorithmInfo.keyInsight}
        </p>
      </section>

      {/* Live Pseudocode Execution Trace */}
      <section className="p-5">
        <div className="mb-2.5 flex items-center justify-between">
          <h3 className="text-xs font-semibold tracking-wide text-zinc-300 uppercase">
            Live Code Trace
          </h3>
          <span className="font-mono text-xs text-zinc-400 tabular-nums">
            Line {clampedLine + 1} / {algorithmInfo.pseudocode.length}
          </span>
        </div>
        <pre className="overflow-x-auto rounded-lg border border-zinc-800/90 bg-black p-3 font-mono text-xs leading-6">
          {algorithmInfo.pseudocode.map((line, idx) => {
            const isActive = idx === clampedLine;
            return (
              <div
                key={idx}
                className={`flex items-center gap-3 rounded px-2 transition-colors ${
                  isActive
                    ? 'border border-rose-500/35 bg-rose-600/20 text-white font-medium'
                    : 'border border-transparent text-zinc-400'
                }`}
              >
                <span className="w-4 shrink-0 select-none text-right text-[11px] text-zinc-600 tabular-nums">
                  {idx + 1}
                </span>
                <span className="whitespace-pre-wrap break-words">{line}</span>
              </div>
            );
          })}
        </pre>
      </section>

      {/* Live Auxiliary Data Structure (Queue / Stack / Path) */}
      {auxiliaryTitle && (
        <section className="p-5">
          <div className="mb-2 flex items-center justify-between">
            <h3 className="text-xs font-semibold tracking-wide text-zinc-300 uppercase">
              {auxiliaryTitle}
            </h3>
            <span className="font-mono text-xs text-zinc-400 tabular-nums">
              {auxiliaryItems?.length ?? 0} item(s)
            </span>
          </div>
          {auxiliaryItems && auxiliaryItems.length > 0 ? (
            <div className="flex flex-wrap gap-1.5 font-mono text-xs">
              {auxiliaryItems.map((item, idx) => (
                <span
                  key={`${item}-${idx}`}
                  className="rounded-md border border-zinc-800 bg-[#121216] px-2.5 py-1 text-zinc-100 shadow-[0_2px_0_#000000] tabular-nums"
                >
                  {item}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-zinc-500">Empty</p>
          )}
        </section>
      )}

      {extraSection && <section className="p-5">{extraSection}</section>}
    </div>
  );
};
