import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { ALGORITHM_METADATA } from '../algorithms/metadata';

interface BigOModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const BigOModal: React.FC<BigOModalProps> = ({ isOpen, onClose }) => {
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const allAlgos = Object.values(ALGORITHM_METADATA);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="bigo-modal-title"
      onClick={onClose}
    >
      <div
        className="max-h-[85vh] w-full max-w-4xl overflow-hidden rounded-xl border border-zinc-800 bg-[#09090B] shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-zinc-800 px-6 py-4">
          <div>
            <h2
              id="bigo-modal-title"
              className="font-display text-xl font-bold text-white"
            >
              Algorithm Complexity Reference
            </h2>
            <p className="mt-0.5 text-xs text-zinc-400">
              Time and space complexity across Sorting, Searching, Trees, Graphs, Neural Networks, and DP & Heaps.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close complexity guide"
            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-800 bg-[#121216] text-zinc-300 hover:text-white cursor-pointer focus-visible:outline-2 focus-visible:outline-rose-500"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="overflow-auto p-6">
          <table className="w-full border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-zinc-800 text-zinc-400">
                <th className="py-2.5 pr-4 font-semibold">Category</th>
                <th className="py-2.5 pr-4 font-semibold">Algorithm</th>
                <th className="py-2.5 pr-4 font-semibold">Best</th>
                <th className="py-2.5 pr-4 font-semibold">Average</th>
                <th className="py-2.5 pr-4 font-semibold">Worst</th>
                <th className="py-2.5 pr-4 font-semibold">Space</th>
                <th className="py-2.5 font-semibold">Notes</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/70">
              {allAlgos.map((algo) => (
                <tr key={algo.id} className="hover:bg-zinc-900/60">
                  <td className="py-2.5 pr-4 capitalize text-zinc-400">
                    {algo.category}
                  </td>
                  <td className="py-2.5 pr-4 font-semibold text-white whitespace-nowrap">
                    {algo.name}
                  </td>
                  <td className="py-2.5 pr-4 font-mono text-emerald-400 tabular-nums whitespace-nowrap">
                    {algo.timeBest}
                  </td>
                  <td className="py-2.5 pr-4 font-mono text-zinc-200 tabular-nums whitespace-nowrap">
                    {algo.timeAverage}
                  </td>
                  <td className="py-2.5 pr-4 font-mono text-rose-400 tabular-nums whitespace-nowrap">
                    {algo.timeWorst}
                  </td>
                  <td className="py-2.5 pr-4 font-mono text-blue-400 tabular-nums whitespace-nowrap">
                    {algo.space}
                  </td>
                  <td className="py-2.5 text-zinc-400">
                    {algo.stableOrProperty}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
