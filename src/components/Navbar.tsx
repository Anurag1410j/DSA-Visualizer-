import React from 'react';
import { BookOpen } from 'lucide-react';
import { VisualizerCategory } from '../types/dsa';

interface NavbarProps {
  activeCategory: VisualizerCategory;
  onSelectCategory: (cat: VisualizerCategory) => void;
  onOpenBigO: () => void;
}

const CATEGORIES: { id: VisualizerCategory; label: string }[] = [
  { id: 'sorting', label: 'Sorting' },
  { id: 'searching', label: 'Searching' },
  { id: 'trees', label: 'Trees' },
  { id: 'graphs', label: 'Graphs' },
  { id: 'neuralnet', label: 'Neural Net' },
  { id: 'dp', label: 'DP & Heaps' },
];

export const Navbar: React.FC<NavbarProps> = ({
  activeCategory,
  onSelectCategory,
  onOpenBigO,
}) => {
  return (
    <header className="md:sticky md:top-0 z-30 border-b border-zinc-800/80 bg-black/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-[1440px] items-center justify-between gap-4 px-4 py-3 sm:gap-6 sm:px-6">
        {/* Zone 1: Single-line Brand Wordmark with Custom Spider Crest */}
        <a
          href="#top"
          onClick={(e) => {
            e.preventDefault();
            onSelectCategory('sorting');
          }}
          className="flex items-center gap-2.5 whitespace-nowrap shrink-0 text-xl font-bold tracking-tight text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rose-500 rounded-md"
        >
          <svg
            width="30"
            height="30"
            viewBox="0 0 36 36"
            fill="none"
            aria-hidden="true"
            className="shrink-0 drop-shadow-[0_2px_6px_rgba(225,29,72,0.35)]"
          >
            <polygon
              points="18,2 32,10 32,26 18,34 4,26 4,10"
              stroke="#E11D48"
              strokeWidth="1.6"
              fill="#09090B"
            />
            <polygon points="18,10 20.5,14 18,17.5 15.5,14" fill="#FB7185" />
            <polygon points="18,17.5 21,21.5 18,27 15,21.5" fill="#E11D48" />
            <path
              d="M15.8 14L11 9.5L9.5 6M15.4 16L9.5 14L7 10M15.5 18.5L9.5 21L7.5 26M16 21L12.5 26L11.5 30M20.2 14L25 9.5L26.5 6M20.6 16L26.5 14L29 10M20.5 18.5L26.5 21L28.5 26M20 21L23.5 26L24.5 30"
              stroke="#F8FAFC"
              strokeWidth="1.35"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <span className="font-display tracking-wide uppercase">
            Spider<span className="text-rose-500">DSA</span>
          </span>
        </a>

        {/* Zone 2: Category Tabs */}
        <nav
          role="tablist"
          aria-label="Algorithm categories"
          className="hidden md:flex items-center gap-5 lg:gap-7"
        >
          {CATEGORIES.map((cat) => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                role="tab"
                type="button"
                aria-selected={isActive}
                onClick={() => onSelectCategory(cat.id)}
                className={`relative py-1.5 font-display text-sm font-semibold tracking-wide uppercase whitespace-nowrap shrink-0 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-rose-500 rounded-sm ${
                  isActive
                    ? 'text-white'
                    : 'text-zinc-400 hover:text-zinc-100'
                }`}
              >
                {cat.label}
                {isActive && (
                  <span
                    aria-hidden="true"
                    className="absolute inset-x-0 -bottom-[14px] h-[2.5px] rounded-full bg-gradient-to-r from-rose-500 via-rose-400 to-blue-500"
                  />
                )}
              </button>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action */}
        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onOpenBigO}
            className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 bg-[#121216] px-3.5 py-2 text-xs font-semibold text-zinc-100 whitespace-nowrap shrink-0 shadow-[0_2px_0_#000000] transition-all hover:border-rose-500/60 hover:bg-[#1C1C22] active:translate-y-[1px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-500"
          >
            <BookOpen className="h-3.5 w-3.5 text-rose-400" aria-hidden="true" />
            <span>Big-O Guide</span>
          </button>
        </div>
      </div>

      {/* Mobile Tab Grid (below md breakpoint) */}
      <nav
        role="tablist"
        aria-label="Algorithm categories mobile"
        className="grid grid-cols-3 md:hidden border-t border-zinc-800/80 bg-[#050507]"
      >
        {CATEGORIES.map((cat) => {
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              role="tab"
              type="button"
              aria-selected={isActive}
              onClick={() => onSelectCategory(cat.id)}
              className={`py-2.5 text-center font-display text-xs font-semibold uppercase tracking-wide whitespace-nowrap transition-colors cursor-pointer ${
                isActive
                  ? 'border-b-2 border-rose-500 bg-rose-950/20 text-white'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </nav>
    </header>
  );
};
