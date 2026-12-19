import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createNeuralNetwork,
  generateNeuralSteps,
  trainNeuralEpochs,
} from './neuralnet';

test('Neural network forward propagation produces bounded sigmoid output', () => {
  const net = createNeuralNetwork([2, 3, 1]);
  const { steps } = generateNeuralSteps(net, [0.8, 0.2], [1], 'sigmoid', 0.5, 'forward');
  const last = steps[steps.length - 1];
  assert.equal(last.outputs.length, 1);
  assert.ok(last.outputs[0] > 0 && last.outputs[0] < 1);
  assert.ok(last.loss >= 0);
});

test('Backpropagation updates weights and multi-epoch training reduces loss', () => {
  const net = createNeuralNetwork([2, 3, 1]);
  const before = generateNeuralSteps(net, [0.9, 0.1], [1], 'sigmoid', 0.6, 'forward');
  const initialLoss = before.steps[before.steps.length - 1].loss;

  const trained = trainNeuralEpochs(net, [0.9, 0.1], [1], 'sigmoid', 0.6, 15);
  const after = generateNeuralSteps(trained, [0.9, 0.1], [1], 'sigmoid', 0.6, 'forward');
  const finalLoss = after.steps[after.steps.length - 1].loss;

  assert.equal(trained.epoch, 15);
  assert.ok(finalLoss < initialLoss, `Expected loss ${finalLoss} < ${initialLoss}`);
});
