import React, { useEffect, useMemo, useState } from 'react';
import { RotateCcw, Zap } from 'lucide-react';
import { ALGORITHM_METADATA } from '../algorithms/metadata';
import {
  createNeuralNetwork,
  generateNeuralSteps,
  NeuralNetworkState,
  trainNeuralEpochs,
} from '../algorithms/neuralnet';
import { ActivationId, NeuralModeId } from '../types/dsa';
import { InspectorPanel } from './InspectorPanel';
import { PlaybackBar } from './PlaybackBar';

const ARCH_PRESETS: {
  id: string;
  label: string;
  layers: number[];
  defaultInputs: string;
  defaultTargets: string;
}[] = [
  {
    id: '2-3-1',
    label: '2 → 3 → 1',
    layers: [2, 3, 1],
    defaultInputs: '0.8, 0.2',
    defaultTargets: '1.0',
  },
  {
    id: '3-4-2',
    label: '3 → 4 → 2',
    layers: [3, 4, 2],
    defaultInputs: '0.9, 0.3, 0.6',
    defaultTargets: '0.9, 0.1',
  },
  {
    id: '2-4-3-1',
    label: '2 → 4 → 3 → 1',
    layers: [2, 4, 3, 1],
    defaultInputs: '0.75, 0.35',
    defaultTargets: '0.85',
  },
];

const ACTIVATIONS: { id: ActivationId; label: string }[] = [
  { id: 'sigmoid', label: 'Sigmoid' },
  { id: 'relu', label: 'ReLU' },
  { id: 'tanh', label: 'Tanh' },
];

function parseFloatList(raw: string, expectedLen: number): number[] | null {
  const parts = raw
    .split(/[\s,]+/)
    .map((s) => s.trim())
    .filter(Boolean);
  if (parts.length === 0 || parts.length > 6) return null;
  const nums = parts.map(Number);
  if (nums.some((n) => !Number.isFinite(n) || n < -10 || n > 10)) return null;
  return Array.from({ length: expectedLen }, (_, i) => nums[i] ?? 0);
}

export const NeuralNetVisualizer: React.FC = () => {
  const [archId, setArchId] = useState<string>('2-3-1');
  const [mode, setMode] = useState<NeuralModeId>('backprop');
  const [activation, setActivation] = useState<ActivationId>('sigmoid');
  const [learningRate, setLearningRate] = useState<number>(0.45);

  const [networkState, setNetworkState] = useState<NeuralNetworkState>(() =>
    createNeuralNetwork([2, 3, 1])
  );
  const [inputsText, setInputsText] = useState<string>('0.8, 0.2');
  const [targetsText, setTargetsText] = useState<string>('1.0');
  const [inputs, setInputs] = useState<number[]>([0.8, 0.2]);
  const [targets, setTargets] = useState<number[]>([1.0]);
  const [inputError, setInputError] = useState<string | null>(null);

  const [selectedNeuronId, setSelectedNeuronId] = useState<string>('L1-N0');
  const [stepIndex, setStepIndex] = useState<number>(0);
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [speed, setSpeed] = useState<number>(1);

  const { steps } = useMemo(
    () =>
      generateNeuralSteps(
        networkState,
        inputs,
        targets,
        activation,
        learningRate,
        mode
      ),
    [networkState, inputs, targets, activation, learningRate, mode]
  );

  const currentStep = steps[Math.min(stepIndex, steps.length - 1)] || steps[0];

  useEffect(() => {
    setStepIndex(0);
    setIsPlaying(false);
  }, [archId, mode, activation, inputs, targets]);

  useEffect(() => {
    if (!isPlaying) return;
    if (stepIndex >= steps.length - 1) {
      setIsPlaying(false);
      return;
    }
    const delayMs = Math.max(140, Math.round(700 / speed));
    const timer = window.setTimeout(() => {
      setStepIndex((prev) => Math.min(prev + 1, steps.length - 1));
    }, delayMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, stepIndex, steps.length, speed]);

  const handleSelectArch = (presetId: string) => {
    const preset = ARCH_PRESETS.find((p) => p.id === presetId) ?? ARCH_PRESETS[0];
    setArchId(preset.id);
    setInputError(null);
    const fresh = createNeuralNetwork(preset.layers);
    setNetworkState(fresh);
    setInputsText(preset.defaultInputs);
    setTargetsText(preset.defaultTargets);
    setInputs(
      parseFloatList(preset.defaultInputs, preset.layers[0]) ??
        Array(preset.layers[0]).fill(0.5)
    );
    setTargets(
      parseFloatList(preset.defaultTargets, preset.layers[preset.layers.length - 1]) ??
        [1]
    );
    setSelectedNeuronId('L1-N0');
    setStepIndex(0);
    setIsPlaying(false);
  };

  const handleApplyVectors = (e: React.FormEvent) => {
    e.preventDefault();
    const inLen = networkState.layerSizes[0];
    const outLen = networkState.layerSizes[networkState.layerSizes.length - 1];
    const parsedIn = parseFloatList(inputsText, inLen);
    const parsedTgt = parseFloatList(targetsText, outLen);
    if (!parsedIn || !parsedTgt) {
      setInputError('Enter valid numeric vectors between -10 and 10.');
      return;
    }
    setInputError(null);
    setInputs(parsedIn);
    setTargets(parsedTgt);
  };

  const handleTrainBatch = () => {
    setIsPlaying(false);
    const trained = trainNeuralEpochs(
      networkState,
      inputs,
      targets,
      activation,
      learningRate,
      10
    );
    const preview = generateNeuralSteps(
      trained,
      inputs,
      targets,
      activation,
      learningRate,
      mode
    );
    const lossIdx = preview.steps.findIndex((s) => s.phase === 'loss');
    setNetworkState(trained);
    setStepIndex(lossIdx >= 0 ? lossIdx : preview.steps.length - 1);
  };

  const handleResetWeights = () => {
    setIsPlaying(false);
    const preset = ARCH_PRESETS.find((p) => p.id === archId) ?? ARCH_PRESETS[0];
    setNetworkState(createNeuralNetwork(preset.layers));
    setStepIndex(0);
  };

  const handleTogglePlay = () => {
    if (stepIndex >= steps.length - 1) {
      setStepIndex(0);
      setIsPlaying(true);
    } else {
      setIsPlaying((prev) => !prev);
    }
  };

  // Compute crisp 2D SVG layout coordinates
  const layout = useMemo(() => {
    const layerSizes = networkState.layerSizes;
    const numLayers = layerSizes.length;
    const width = 760;
    const height = 400;
    const padX = 110;
    const stepX = numLayers > 1 ? (width - padX * 2) / (numLayers - 1) : 0;

    const coords = new Map<string, { x: number; y: number }>();
    for (let l = 0; l < numLayers; l++) {
      const count = layerSizes[l];
      const usableH = 290;
      const stepY = count > 1 ? usableH / (count - 1) : 0;
      const startY = count === 1 ? 205 : 65 + (290 - (count - 1) * stepY) / 2;
      const x = numLayers === 1 ? width / 2 : padX + l * stepX;

      for (let i = 0; i < count; i++) {
        coords.set(`L${l}-N${i}`, { x, y: startY + i * stepY });
      }
    }

    const layerHeaders = layerSizes.map((_, l) => ({
      x: numLayers === 1 ? width / 2 : padX + l * stepX,
      label:
        l === 0
          ? 'Input Layer'
          : l === numLayers - 1
          ? 'Output Layer'
          : `Hidden Layer ${l}`,
    }));

    return { coords, layerHeaders };
  }, [networkState.layerSizes]);

  const activeSynapseSet = new Set(currentStep.activeSynapseIds);
  const inspectedNeuron =
    currentStep.neurons.find((n) => n.id === selectedNeuronId) ??
    currentStep.neurons[0];

  const metricsSection = (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2.5 text-xs">
        <div className="rounded-lg border border-zinc-800 bg-black p-2.5">
          <span className="text-zinc-400">Epoch</span>
          <p className="mt-0.5 font-mono text-sm font-bold text-white tabular-nums">
            {currentStep.epoch}
          </p>
        </div>
        <div className="rounded-lg border border-zinc-800 bg-black p-2.5">
          <span className="text-zinc-400">MSE Loss</span>
          <p className="mt-0.5 font-mono text-sm font-bold text-rose-400 tabular-nums">
            {currentStep.loss.toFixed(4)}
          </p>
        </div>
      </div>

      {inspectedNeuron && (
        <div className="rounded-lg border border-zinc-800 bg-black p-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-amber-300">
              Selected Neuron ({inspectedNeuron.id})
            </span>
            <span className="text-zinc-500">Click any neuron</span>
          </div>
          <div className="mt-2 grid grid-cols-2 gap-2 font-mono text-xs tabular-nums">
            <div>
              <span className="text-zinc-500">z = </span>
              <span className="text-zinc-100">{inspectedNeuron.z.toFixed(4)}</span>
            </div>
            <div>
              <span className="text-zinc-500">a = </span>
              <span className="text-emerald-400">{inspectedNeuron.activation.toFixed(4)}</span>
            </div>
            <div>
              <span className="text-zinc-500">bias = </span>
              <span className="text-blue-300">{inspectedNeuron.bias.toFixed(4)}</span>
            </div>
            <div>
              <span className="text-zinc-500">δ = </span>
              <span className="text-rose-400">{inspectedNeuron.delta.toFixed(4)}</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left Interactive Stage */}
      <div className="flex flex-col gap-5 lg:col-span-8">
        <section className="card-3d rounded-xl border border-zinc-800/90 bg-[#09090B]/85 p-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Neural mode">
              <button
                type="button"
                onClick={() => setMode('forward')}
                className={`rounded-lg px-3 py-2 text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
                  mode === 'forward'
                    ? 'bg-rose-600 text-white shadow-[0_3px_0_#881337]'
                    : 'bg-[#121216] text-zinc-300 hover:text-white'
                }`}
              >
                Forward Pass
              </button>
              <button
                type="button"
                onClick={() => setMode('backprop')}
                className={`rounded-lg px-3 py-2 text-xs font-semibold whitespace-nowrap cursor-pointer transition-all ${
                  mode === 'backprop'
                    ? 'bg-rose-600 text-white shadow-[0_3px_0_#881337]'
                    : 'bg-[#121216] text-zinc-300 hover:text-white'
                }`}
              >
                Backprop + SGD
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {ARCH_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => handleSelectArch(p.id)}
                  className={`rounded-lg border px-2.5 py-1.5 font-mono text-xs font-semibold whitespace-nowrap cursor-pointer ${
                    archId === p.id
                      ? 'border-blue-500 bg-blue-600/20 text-blue-200'
                      : 'border-zinc-800 bg-[#121216] text-zinc-300 hover:text-white'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-end justify-between gap-4 border-t border-zinc-800/80 pt-3.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-zinc-300">Activation:</span>
              {ACTIVATIONS.map((act) => (
                <button
                  key={act.id}
                  type="button"
                  onClick={() => setActivation(act.id)}
                  className={`rounded-lg px-2.5 py-1.5 text-xs font-semibold cursor-pointer ${
                    activation === act.id
                      ? 'bg-blue-600 text-white shadow-[0_2px_0_#1e3a8a]'
                      : 'bg-[#121216] text-zinc-300 hover:text-white'
                  }`}
                >
                  {act.label}
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <label
                htmlFor="nn-lr-slider"
                className="text-xs font-medium text-zinc-300 whitespace-nowrap"
              >
                LR (η):{' '}
                <span className="font-mono text-white tabular-nums">
                  {learningRate.toFixed(2)}
                </span>
              </label>
              <input
                id="nn-lr-slider"
                type="range"
                min={0.05}
                max={1.2}
                step={0.05}
                value={learningRate}
                onChange={(e) => setLearningRate(Number(e.target.value))}
                className="h-1.5 w-24 cursor-pointer rounded-lg bg-zinc-900"
              />
              <button
                type="button"
                onClick={handleTrainBatch}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-emerald-600 px-3 text-xs font-semibold text-white whitespace-nowrap shadow-[0_3px_0_#064e3b] hover:bg-emerald-500 cursor-pointer"
              >
                <Zap className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Train 10 Epochs</span>
              </button>
              <button
                type="button"
                onClick={handleResetWeights}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-zinc-800 bg-[#121216] px-3 text-xs font-medium text-zinc-200 whitespace-nowrap hover:text-white cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5 text-zinc-400" aria-hidden="true" />
                <span>Reset Weights</span>
              </button>
            </div>
          </div>

          <form
            onSubmit={handleApplyVectors}
            className="mt-3.5 grid grid-cols-1 gap-3 border-t border-zinc-800/80 pt-3.5 sm:grid-cols-12 sm:items-end"
          >
            <div className="flex flex-col gap-1 sm:col-span-5">
              <label htmlFor="nn-inputs" className="text-xs font-medium text-zinc-300">
                Input Vector ({networkState.layerSizes[0]} values)
              </label>
              <input
                id="nn-inputs"
                type="text"
                value={inputsText}
                onChange={(e) => setInputsText(e.target.value)}
                className="h-9 rounded-lg border border-zinc-800 bg-black px-3 font-mono text-xs text-zinc-100 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="flex flex-col gap-1 sm:col-span-5">
              <label htmlFor="nn-targets" className="text-xs font-medium text-zinc-300">
                Target Vector ({networkState.layerSizes[networkState.layerSizes.length - 1]} values)
              </label>
              <input
                id="nn-targets"
                type="text"
                value={targetsText}
                onChange={(e) => setTargetsText(e.target.value)}
                className="h-9 rounded-lg border border-zinc-800 bg-black px-3 font-mono text-xs text-zinc-100 focus:border-blue-500 focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <button
                type="submit"
                className="h-9 w-full rounded-lg bg-blue-600 px-3 text-xs font-semibold text-white whitespace-nowrap shadow-[0_3px_0_#1e3a8a] hover:bg-blue-500 cursor-pointer"
              >
                Apply
              </button>
            </div>
          </form>

          {inputError && (
            <p role="alert" className="mt-2 text-xs text-rose-400">
              {inputError}
            </p>
          )}
        </section>

        {/* 2.5D Neural Network Stage */}
        <section className="card-3d overflow-hidden rounded-xl border border-zinc-800/90 bg-[#09090B]/85">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800/80 px-4 py-3">
            <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-300">
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-blue-500" aria-hidden="true" />
                <span>Positive Weight (+)</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500" aria-hidden="true" />
                <span>Negative Weight / Backprop</span>
              </span>
              <span className="inline-flex items-center gap-1.5">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-500" aria-hidden="true" />
                <span>Output Layer</span>
              </span>
            </div>

            <div className="flex items-center gap-4 font-mono text-xs text-zinc-300 tabular-nums">
              <span>
                Epoch <strong className="text-white">{currentStep.epoch}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Loss <strong className="text-rose-400">{currentStep.loss.toFixed(4)}</strong>
              </span>
            </div>
          </div>

          <div className="border-b border-zinc-800/80 bg-[#050507] px-4 py-2.5">
            <p className="text-sm text-zinc-200">{currentStep.explanation}</p>
          </div>

          {/* 2.5D Volumetric Neural Network SVG */}
          <div data-testid="neural-stage" className="web-canvas-bg p-3">
            <svg
              viewBox="0 0 760 400"
              className="h-[395px] w-full select-none"
              role="img"
              aria-label="2.5D Neural Network forward and backpropagation diagram"
            >
              <defs>
                <filter id="nn-orb-shadow" x="-35%" y="-35%" width="170%" height="170%">
                  <feDropShadow dx="0" dy="7" stdDeviation="5" floodColor="#000000" floodOpacity="0.65" />
                </filter>
                <radialGradient id="nn-sphere-input" cx="35%" cy="28%" r="68%">
                  <stop offset="0%" stopColor="#93C5FD" />
                  <stop offset="45%" stopColor="#2563EB" />
                  <stop offset="100%" stopColor="#132559" />
                </radialGradient>
                <radialGradient id="nn-sphere-hidden" cx="35%" cy="28%" r="68%">
                  <stop offset="0%" stopColor="#52525B" />
                  <stop offset="48%" stopColor="#18181B" />
                  <stop offset="100%" stopColor="#050507" />
                </radialGradient>
                <radialGradient id="nn-sphere-active" cx="35%" cy="28%" r="68%">
                  <stop offset="0%" stopColor="#FDA4AF" />
                  <stop offset="40%" stopColor="#E11D48" />
                  <stop offset="100%" stopColor="#6B0B25" />
                </radialGradient>
                <radialGradient id="nn-sphere-output" cx="35%" cy="28%" r="68%">
                  <stop offset="0%" stopColor="#6EE7B7" />
                  <stop offset="42%" stopColor="#10B981" />
                  <stop offset="100%" stopColor="#043E2E" />
                </radialGradient>
              </defs>

              {/* Layer Column Headers */}
              {layout.layerHeaders.map((lh) => (
                <text
                  key={lh.label}
                  x={lh.x}
                  y={24}
                  textAnchor="middle"
                  fill="#94A3B8"
                  className="font-display text-xs font-bold uppercase tracking-wider"
                >
                  {lh.label}
                </text>
              ))}

              {/* Curved 3D-lit Synapses */}
              {currentStep.synapses.map((syn) => {
                const p1 = layout.coords.get(syn.fromId);
                const p2 = layout.coords.get(syn.toId);
                if (!p1 || !p2) return null;

                const isActive = activeSynapseSet.has(syn.id);
                const positive = syn.weight >= 0;
                const stroke = isActive
                  ? currentStep.phase === 'backward'
                    ? '#FB7185'
                    : '#60A5FA'
                  : positive
                  ? '#3B82F6'
                  : '#E11D48';
                const strokeWidth = Math.min(5.5, 1.5 + Math.abs(syn.weight) * 2.2) + (isActive ? 1.1 : 0);

                const cx = (p1.x + p2.x) / 2;
                const d = `M ${p1.x} ${p1.y} C ${cx} ${p1.y}, ${cx} ${p2.y}, ${p2.x} ${p2.y}`;

                // Label near 38% along curve to prevent overlapping dense centers
                const t = 0.36;
                const mt = 1 - t;
                const lx =
                  mt * mt * mt * p1.x +
                  3 * mt * mt * t * cx +
                  3 * mt * t * t * cx +
                  t * t * t * p2.x;
                const ly =
                  mt * mt * mt * p1.y +
                  3 * mt * mt * t * p1.y +
                  3 * mt * t * t * p2.y +
                  t * t * t * p2.y;

                return (
                  <g key={syn.id}>
                    <path
                      d={d}
                      fill="none"
                      stroke="rgba(0,0,0,0.45)"
                      strokeWidth={strokeWidth + 2}
                      transform="translate(0, 3)"
                    />
                    <path
                      d={d}
                      fill="none"
                      stroke={stroke}
                      strokeOpacity={isActive ? 0.95 : 0.68}
                      strokeWidth={strokeWidth}
                      strokeLinecap="round"
                    />
                    {currentStep.synapses.length <= 12 && (
                      <g transform={`translate(${lx}, ${ly})`}>
                        <rect
                          x={-18}
                          y={-9}
                          width={36}
                          height={18}
                          rx={4}
                          fill="#050507"
                          stroke={isActive ? stroke : '#3F3F46'}
                          strokeWidth={1}
                        />
                        <text
                          textAnchor="middle"
                          dy="0.34em"
                          fill={positive ? '#93C5FD' : '#FDA4AF'}
                          className="font-mono text-[10px] font-semibold"
                        >
                          {syn.weight.toFixed(2)}
                        </text>
                      </g>
                    )}
                  </g>
                );
              })}

              {/* 3D Shaded Clickable Neuron Orbs */}
              {currentStep.neurons.map((n) => {
                const pos = layout.coords.get(n.id);
                if (!pos) return null;

                const numLayers = networkState.layerSizes.length;
                const isInput = n.layer === 0;
                const isOutput = n.layer === numLayers - 1;
                const isActiveNeuron = currentStep.activeNeuronId === n.id;
                const isActiveLayer = currentStep.activeLayer === n.layer;
                const isSelected = selectedNeuronId === n.id;

                let fill = 'url(#nn-sphere-hidden)';
                let ringStroke = '#64748B';

                if (isActiveNeuron || (isActiveLayer && currentStep.phase === 'backward')) {
                  fill = 'url(#nn-sphere-active)';
                  ringStroke = '#FDA4AF';
                } else if (isOutput) {
                  fill = 'url(#nn-sphere-output)';
                  ringStroke = '#6EE7B7';
                } else if (isInput || isActiveLayer) {
                  fill = 'url(#nn-sphere-input)';
                  ringStroke = '#93C5FD';
                }

                if (isSelected) {
                  ringStroke = '#FBBF24';
                }

                const r = isActiveNeuron || isSelected ? 27 : 25;
                const tag = isInput
                  ? `x${n.index}`
                  : isOutput
                  ? `ŷ${n.index}`
                  : `h${n.layer}.${n.index}`;

                return (
                  <g
                    key={n.id}
                    transform={`translate(${pos.x}, ${pos.y})`}
                    filter="url(#nn-orb-shadow)"
                    role="button"
                    tabIndex={0}
                    aria-label={`Select neuron ${n.id}`}
                    onClick={() => setSelectedNeuronId(n.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setSelectedNeuronId(n.id);
                      }
                    }}
                    className="cursor-pointer focus:outline-none"
                  >
                    <circle
                      r={r + 3.5}
                      fill="none"
                      stroke={ringStroke}
                      strokeOpacity={isSelected || isActiveNeuron ? 0.95 : 0.45}
                      strokeWidth={isSelected || isActiveNeuron ? 2.5 : 1.4}
                    />
                    <circle
                      r={r}
                      fill={fill}
                      stroke="rgba(255,255,255,0.22)"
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
                      dy="0.34em"
                      fill="#FFFFFF"
                      className="font-mono text-xs font-bold"
                      style={{ textShadow: '0 1px 3px rgba(0,0,0,0.85)' }}
                    >
                      {n.activation.toFixed(2)}
                    </text>
                    <text
                      y={r + 15}
                      textAnchor="middle"
                      fill="#CBD5E1"
                      className="font-mono text-[10px] font-semibold"
                    >
                      {tag}
                    </text>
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
          algorithmInfo={ALGORITHM_METADATA[mode]}
          activeLine={currentStep.activeLine}
          auxiliaryTitle="Signal & Gradient Readout"
          auxiliaryItems={currentStep.auxiliaryItems}
          extraSection={metricsSection}
        />
      </aside>
    </div>
  );
};
