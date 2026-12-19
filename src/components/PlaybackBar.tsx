import React from 'react';
import {
  Pause,
  Play,
  RotateCcw,
  SkipBack,
  SkipForward,
} from 'lucide-react';

interface PlaybackBarProps {
  isPlaying: boolean;
  currentStep: number;
  totalSteps: number;
  speed: number;
  onTogglePlay: () => void;
  onStepBack: () => void;
  onStepForward: () => void;
  onReset: () => void;
  onSeek: (stepIndex: number) => void;
  onSpeedChange: (speed: number) => void;
}

export const PlaybackBar: React.FC<PlaybackBarProps> = ({
  isPlaying,
  currentStep,
  totalSteps,
  speed,
  onTogglePlay,
  onStepBack,
  onStepForward,
  onReset,
  onSeek,
  onSpeedChange,
}) => {
  const maxIndex = Math.max(0, totalSteps - 1);
  const atStart = currentStep <= 0;
  const atEnd = currentStep >= maxIndex;

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-t border-zinc-800/80 bg-[#09090B]/95 px-4 py-3.5">
      {/* Transport Controls */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onReset}
          aria-label="Reset visualization"
          title="Reset to step 0"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-800 bg-[#121216] text-zinc-300 shadow-[0_3px_0_#000000] transition-all hover:border-zinc-700 hover:bg-[#1C1C22] hover:text-white active:translate-y-[1px] cursor-pointer focus-visible:outline-2 focus-visible:outline-rose-500"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onStepBack}
          disabled={atStart}
          aria-label="Step back"
          title="Previous step"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-800 bg-[#121216] text-zinc-300 shadow-[0_3px_0_#000000] transition-all hover:border-zinc-700 hover:bg-[#1C1C22] hover:text-white active:translate-y-[1px] disabled:opacity-40 disabled:cursor-not-allowed disabled:active:translate-y-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-rose-500"
        >
          <SkipBack className="h-4 w-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={onTogglePlay}
          className="inline-flex h-10 items-center gap-2 rounded-lg bg-gradient-to-b from-rose-500 to-rose-600 px-5 text-sm font-semibold text-white whitespace-nowrap shrink-0 shadow-[0_3px_0_#881337,0_8px_18px_rgba(225,29,72,0.3)] transition-all hover:from-rose-400 hover:to-rose-500 active:translate-y-[1px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-rose-400"
        >
          {isPlaying ? (
            <>
              <Pause className="h-4 w-4" aria-hidden="true" />
              <span>Pause</span>
            </>
          ) : (
            <>
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>{atEnd ? 'Replay' : 'Play'}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={onStepForward}
          disabled={atEnd}
          aria-label="Step forward"
          title="Next step"
          className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-zinc-800 bg-[#121216] text-zinc-300 shadow-[0_3px_0_#000000] transition-all hover:border-zinc-700 hover:bg-[#1C1C22] hover:text-white active:translate-y-[1px] disabled:opacity-40 disabled:cursor-not-allowed disabled:active:translate-y-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-rose-500"
        >
          <SkipForward className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Step Scrubber */}
      <div className="flex min-w-[180px] flex-1 items-center gap-3">
        <label htmlFor="step-scrubber" className="sr-only">
          Timeline step scrubber
        </label>
        <input
          id="step-scrubber"
          type="range"
          min={0}
          max={maxIndex}
          value={Math.min(currentStep, maxIndex)}
          onChange={(e) => onSeek(Number(e.target.value))}
          disabled={maxIndex === 0}
          className="h-1.5 w-full cursor-pointer rounded-lg bg-zinc-900"
        />
        <span className="font-mono text-xs text-zinc-400 tabular-nums whitespace-nowrap shrink-0">
          {totalSteps > 0 ? `${currentStep + 1} / ${totalSteps}` : '0 / 0'}
        </span>
      </div>

      {/* Speed Slider */}
      <div className="flex items-center gap-3 shrink-0">
        <label
          htmlFor="speed-slider"
          className="text-xs font-medium text-zinc-400 whitespace-nowrap"
        >
          Speed: <span className="font-mono text-zinc-200 tabular-nums">{speed}x</span>
        </label>
        <input
          id="speed-slider"
          type="range"
          min={0.25}
          max={4}
          step={0.25}
          value={speed}
          onChange={(e) => onSpeedChange(Number(e.target.value))}
          className="h-1.5 w-24 cursor-pointer rounded-lg bg-zinc-900"
        />
      </div>
    </div>
  );
};
