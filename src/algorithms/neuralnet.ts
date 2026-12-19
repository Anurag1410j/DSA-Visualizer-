import {
  ActivationId,
  NeuralModeId,
  NeuralNeuron,
  NeuralStep,
  NeuralSynapse,
} from '../types/dsa';

export interface NeuralNetworkState {
  layerSizes: number[];
  neurons: NeuralNeuron[];
  synapses: NeuralSynapse[];
  epoch: number;
}

function round4(n: number): number {
  return Math.round(n * 10000) / 10000;
}

export function activate(z: number, fn: ActivationId): number {
  if (fn === 'sigmoid') return 1 / (1 + Math.exp(-Math.max(-15, Math.min(15, z))));
  if (fn === 'tanh') return Math.tanh(z);
  return Math.max(0, z);
}

export function activateDeriv(z: number, a: number, fn: ActivationId): number {
  if (fn === 'sigmoid') return a * (1 - a);
  if (fn === 'tanh') return 1 - a * a;
  return z > 0 ? 1 : 0;
}

export function createNeuralNetwork(layerSizes: number[]): NeuralNetworkState {
  const neurons: NeuralNeuron[] = [];
  const synapses: NeuralSynapse[] = [];

  // Deterministic, well-scaled Xavier-like initial weights
  let seed = 42;
  const nextRand = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  for (let l = 0; l < layerSizes.length; l++) {
    for (let i = 0; i < layerSizes[l]; i++) {
      neurons.push({
        id: `L${l}-N${i}`,
        layer: l,
        index: i,
        bias: l === 0 ? 0 : round4((nextRand() - 0.5) * 0.6),
        z: 0,
        activation: 0,
        delta: 0,
      });
    }
  }

  for (let l = 0; l < layerSizes.length - 1; l++) {
    const fanIn = layerSizes[l];
    const scale = Math.sqrt(2 / Math.max(1, fanIn));
    for (let i = 0; i < layerSizes[l]; i++) {
      for (let j = 0; j < layerSizes[l + 1]; j++) {
        const w = round4((nextRand() * 2 - 1) * scale);
        synapses.push({
          id: `L${l}-N${i}->L${l + 1}-N${j}`,
          fromId: `L${l}-N${i}`,
          toId: `L${l + 1}-N${j}`,
          weight: Math.abs(w) < 0.12 ? (w >= 0 ? 0.35 : -0.35) : w,
          lastGradient: 0,
        });
      }
    }
  }

  return {
    layerSizes,
    neurons,
    synapses,
    epoch: 0,
  };
}

function cloneNeurons(list: NeuralNeuron[]): NeuralNeuron[] {
  return list.map((n) => ({ ...n }));
}

function cloneSynapses(list: NeuralSynapse[]): NeuralSynapse[] {
  return list.map((s) => ({ ...s }));
}

export function generateNeuralSteps(
  initialState: NeuralNetworkState,
  inputs: number[],
  targets: number[],
  activation: ActivationId,
  learningRate: number,
  mode: NeuralModeId
): { steps: NeuralStep[]; finalState: NeuralNetworkState } {
  const neurons = cloneNeurons(initialState.neurons);
  const synapses = cloneSynapses(initialState.synapses);
  const neuronMap = new Map(neurons.map((n) => [n.id, n]));
  const layerCount = initialState.layerSizes.length;
  const steps: NeuralStep[] = [];

  const paddedInputs = Array.from(
    { length: initialState.layerSizes[0] },
    (_, i) => inputs[i] ?? 0
  );
  const outputLayerSize = initialState.layerSizes[layerCount - 1];
  const paddedTargets = Array.from(
    { length: outputLayerSize },
    (_, i) => targets[i] ?? 0
  );

  // Set input layer
  for (let i = 0; i < paddedInputs.length; i++) {
    const n = neuronMap.get(`L0-N${i}`)!;
    n.z = paddedInputs[i];
    n.activation = paddedInputs[i];
    n.delta = 0;
  }

  const getOutputs = () =>
    Array.from({ length: outputLayerSize }, (_, i) =>
      round4(neuronMap.get(`L${layerCount - 1}-N${i}`)!.activation)
    );

  const computeLoss = () => {
    const outs = getOutputs();
    let sum = 0;
    for (let k = 0; k < outs.length; k++) {
      const diff = outs[k] - paddedTargets[k];
      sum += 0.5 * diff * diff;
    }
    return round4(sum);
  };

  steps.push({
    neurons: cloneNeurons(neurons),
    synapses: cloneSynapses(synapses),
    activeLayer: 0,
    activeNeuronId: null,
    activeSynapseIds: [],
    phase: 'init',
    loss: 0,
    outputs: getOutputs(),
    targets: paddedTargets,
    epoch: initialState.epoch,
    activeLine: 0,
    explanation: `Load input vector [${paddedInputs.join(', ')}] into Layer 0 (${activation.toUpperCase()} activation).`,
    auxiliaryItems: paddedInputs.map((v, i) => `x${i}=${v}`),
  });

  // Forward Propagation
  for (let l = 1; l < layerCount; l++) {
    const count = initialState.layerSizes[l];
    for (let j = 0; j < count; j++) {
      const targetNeuron = neuronMap.get(`L${l}-N${j}`)!;
      const incoming = synapses.filter((s) => s.toId === targetNeuron.id);
      let z = targetNeuron.bias;
      for (const syn of incoming) {
        const src = neuronMap.get(syn.fromId)!;
        z += syn.weight * src.activation;
      }
      targetNeuron.z = round4(z);
      targetNeuron.activation = round4(activate(z, activation));

      steps.push({
        neurons: cloneNeurons(neurons),
        synapses: cloneSynapses(synapses),
        activeLayer: l,
        activeNeuronId: targetNeuron.id,
        activeSynapseIds: incoming.map((s) => s.id),
        phase: 'forward',
        loss: 0,
        outputs: getOutputs(),
        targets: paddedTargets,
        epoch: initialState.epoch,
        activeLine: 2,
        explanation: `Layer ${l} neuron ${j}: z = ${targetNeuron.z} → ${activation}(z) = ${targetNeuron.activation}.`,
        auxiliaryItems: [
          `z = ${targetNeuron.z}`,
          `bias = ${targetNeuron.bias}`,
          `a = ${targetNeuron.activation}`,
        ],
      });
    }
  }

  const forwardLoss = computeLoss();
  const outs = getOutputs();
  steps.push({
    neurons: cloneNeurons(neurons),
    synapses: cloneSynapses(synapses),
    activeLayer: layerCount - 1,
    activeNeuronId: null,
    activeSynapseIds: [],
    phase: 'loss',
    loss: forwardLoss,
    outputs: outs,
    targets: paddedTargets,
    epoch: initialState.epoch,
    activeLine: 3,
    explanation: `Forward pass output = [${outs.join(', ')}] vs target [${paddedTargets.join(', ')}] → MSE Loss = ${forwardLoss}.`,
    auxiliaryItems: outs.map((o, i) => `ŷ${i}=${o} (target ${paddedTargets[i]})`),
  });

  if (mode === 'forward') {
    return {
      steps,
      finalState: {
        layerSizes: initialState.layerSizes,
        neurons: cloneNeurons(neurons),
        synapses: cloneSynapses(synapses),
        epoch: initialState.epoch,
      },
    };
  }

  // Backpropagation: Output layer deltas
  for (let k = 0; k < outputLayerSize; k++) {
    const outNeuron = neuronMap.get(`L${layerCount - 1}-N${k}`)!;
    const err = outNeuron.activation - paddedTargets[k];
    const deriv = activateDeriv(outNeuron.z, outNeuron.activation, activation);
    outNeuron.delta = round4(err * deriv);
  }

  const outIncoming = synapses.filter((s) =>
    s.toId.startsWith(`L${layerCount - 1}-`)
  );
  steps.push({
    neurons: cloneNeurons(neurons),
    synapses: cloneSynapses(synapses),
    activeLayer: layerCount - 1,
    activeNeuronId: null,
    activeSynapseIds: outIncoming.map((s) => s.id),
    phase: 'backward',
    loss: forwardLoss,
    outputs: outs,
    targets: paddedTargets,
    epoch: initialState.epoch,
    activeLine: 4,
    explanation: `Output error gradients δ computed: [${Array.from(
      { length: outputLayerSize },
      (_, k) => neuronMap.get(`L${layerCount - 1}-N${k}`)!.delta
    ).join(', ')}].`,
    auxiliaryItems: Array.from(
      { length: outputLayerSize },
      (_, k) => `δ_out${k}=${neuronMap.get(`L${layerCount - 1}-N${k}`)!.delta}`
    ),
  });

  // Hidden layer deltas backward
  for (let l = layerCount - 2; l >= 1; l--) {
    const count = initialState.layerSizes[l];
    const layerSynapses: string[] = [];
    for (let i = 0; i < count; i++) {
      const hidden = neuronMap.get(`L${l}-N${i}`)!;
      const outgoing = synapses.filter((s) => s.fromId === hidden.id);
      let weightedErr = 0;
      for (const syn of outgoing) {
        layerSynapses.push(syn.id);
        const nextNeuron = neuronMap.get(syn.toId)!;
        weightedErr += syn.weight * nextNeuron.delta;
      }
      const deriv = activateDeriv(hidden.z, hidden.activation, activation);
      hidden.delta = round4(weightedErr * deriv);
    }

    steps.push({
      neurons: cloneNeurons(neurons),
      synapses: cloneSynapses(synapses),
      activeLayer: l,
      activeNeuronId: null,
      activeSynapseIds: layerSynapses,
      phase: 'backward',
      loss: forwardLoss,
      outputs: outs,
      targets: paddedTargets,
      epoch: initialState.epoch,
      activeLine: 5,
      explanation: `Backpropagate error signal into Hidden Layer ${l} using weighted downstream δ values.`,
      auxiliaryItems: Array.from(
        { length: count },
        (_, i) => `δ_L${l}N${i}=${neuronMap.get(`L${l}-N${i}`)!.delta}`
      ),
    });
  }

  // Weight & bias updates
  for (const syn of synapses) {
    const fromN = neuronMap.get(syn.fromId)!;
    const toN = neuronMap.get(syn.toId)!;
    const grad = round4(toN.delta * fromN.activation);
    syn.lastGradient = grad;
    syn.weight = round4(syn.weight - learningRate * grad);
  }
  for (const n of neurons) {
    if (n.layer > 0) {
      n.bias = round4(n.bias - learningRate * n.delta);
    }
  }

  // Quick post-update forward evaluation for updated loss readout
  for (let l = 1; l < layerCount; l++) {
    for (let j = 0; j < initialState.layerSizes[l]; j++) {
      const targetNeuron = neuronMap.get(`L${l}-N${j}`)!;
      const incoming = synapses.filter((s) => s.toId === targetNeuron.id);
      let z = targetNeuron.bias;
      for (const syn of incoming) {
        z += syn.weight * neuronMap.get(syn.fromId)!.activation;
      }
      targetNeuron.z = round4(z);
      targetNeuron.activation = round4(activate(z, activation));
    }
  }
  const nextEpoch = initialState.epoch + 1;
  const newLoss = computeLoss();

  steps.push({
    neurons: cloneNeurons(neurons),
    synapses: cloneSynapses(synapses),
    activeLayer: null,
    activeNeuronId: null,
    activeSynapseIds: synapses.map((s) => s.id),
    phase: 'update',
    loss: newLoss,
    outputs: getOutputs(),
    targets: paddedTargets,
    epoch: nextEpoch,
    activeLine: 5,
    explanation: `Epoch ${nextEpoch} complete (η=${learningRate}): updated ${synapses.length} weights. Loss shifted ${forwardLoss} → ${newLoss}.`,
    auxiliaryItems: synapses.slice(0, 6).map((s) => `${s.id.replace(/->/g, '→')}:${s.weight}`),
  });

  return {
    steps,
    finalState: {
      layerSizes: initialState.layerSizes,
      neurons: cloneNeurons(neurons),
      synapses: cloneSynapses(synapses),
      epoch: nextEpoch,
    },
  };
}

export function trainNeuralEpochs(
  initialState: NeuralNetworkState,
  inputs: number[],
  targets: number[],
  activation: ActivationId,
  learningRate: number,
  epochs: number
): NeuralNetworkState {
  let state = initialState;
  for (let e = 0; e < epochs; e++) {
    const res = generateNeuralSteps(
      state,
      inputs,
      targets,
      activation,
      learningRate,
      'backprop'
    );
    state = res.finalState;
  }
  return state;
}
