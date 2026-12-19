import { SearchingAlgorithmId, SearchStep } from '../types/dsa';

export function generateSearchSteps(
  inputArray: number[],
  target: number,
  algorithm: SearchingAlgorithmId
): SearchStep[] {
  const arr =
    algorithm === 'linear'
      ? [...inputArray]
      : [...inputArray].sort((a, b) => a - b);

  switch (algorithm) {
    case 'linear':
      return linearSearchSteps(arr, target);
    case 'binary':
      return binarySearchSteps(arr, target);
    case 'jump':
      return jumpSearchSteps(arr, target);
    case 'interpolation':
      return interpolationSearchSteps(arr, target);
  }
}

function linearSearchSteps(arr: number[], target: number): SearchStep[] {
  const steps: SearchStep[] = [];
  const checked: number[] = [];
  let comparisons = 0;

  steps.push({
    array: arr,
    target,
    activeIndex: null,
    left: 0,
    right: arr.length - 1,
    mid: null,
    eliminated: [],
    checked: [],
    foundIndex: null,
    notFound: false,
    activeLine: 0,
    explanation: `Starting Linear Search for target ${target} across ${arr.length} items.`,
    comparisons,
  });

  for (let i = 0; i < arr.length; i++) {
    comparisons++;
    steps.push({
      array: arr,
      target,
      activeIndex: i,
      left: i,
      right: arr.length - 1,
      mid: null,
      eliminated: [],
      checked: [...checked],
      foundIndex: null,
      notFound: false,
      activeLine: 1,
      explanation: `Check index ${i}: is ${arr[i]} equal to ${target}?`,
      comparisons,
    });

    if (arr[i] === target) {
      steps.push({
        array: arr,
        target,
        activeIndex: i,
        left: null,
        right: null,
        mid: null,
        eliminated: [],
        checked: [...checked],
        foundIndex: i,
        notFound: false,
        activeLine: 3,
        explanation: `Match! Found target ${target} at index ${i} after ${comparisons} comparisons.`,
        comparisons,
      });
      return steps;
    }

    checked.push(i);
  }

  steps.push({
    array: arr,
    target,
    activeIndex: null,
    left: null,
    right: null,
    mid: null,
    eliminated: Array.from({ length: arr.length }, (_, idx) => idx),
    checked: [...checked],
    foundIndex: null,
    notFound: true,
    activeLine: 4,
    explanation: `Reached end of array — target ${target} was not found.`,
    comparisons,
  });

  return steps;
}

function binarySearchSteps(arr: number[], target: number): SearchStep[] {
  const steps: SearchStep[] = [];
  let left = 0;
  let right = arr.length - 1;
  const eliminated = new Set<number>();
  const checked: number[] = [];
  let comparisons = 0;

  steps.push({
    array: arr,
    target,
    activeIndex: null,
    left,
    right,
    mid: null,
    eliminated: [],
    checked: [],
    foundIndex: null,
    notFound: false,
    activeLine: 0,
    explanation: `Initialize Binary Search bounds: left = 0, right = ${right} for target ${target}.`,
    comparisons,
  });

  while (left <= right) {
    const mid = Math.floor((left + right) / 2);
    comparisons++;

    steps.push({
      array: arr,
      target,
      activeIndex: mid,
      left,
      right,
      mid,
      eliminated: Array.from(eliminated),
      checked: [...checked],
      foundIndex: null,
      notFound: false,
      activeLine: 2,
      explanation: `Probe midpoint index ${mid} (${arr[mid]}) within [${left}..${right}].`,
      comparisons,
    });

    if (arr[mid] === target) {
      steps.push({
        array: arr,
        target,
        activeIndex: mid,
        left,
        right,
        mid,
        eliminated: Array.from(eliminated),
        checked: [...checked],
        foundIndex: mid,
        notFound: false,
        activeLine: 3,
        explanation: `Found target ${target} at index ${mid} in ${comparisons} comparison(s)!`,
        comparisons,
      });
      return steps;
    }

    checked.push(mid);
    if (arr[mid] < target) {
      for (let k = left; k <= mid; k++) eliminated.add(k);
      left = mid + 1;
      steps.push({
        array: arr,
        target,
        activeIndex: null,
        left,
        right,
        mid,
        eliminated: Array.from(eliminated),
        checked: [...checked],
        foundIndex: null,
        notFound: false,
        activeLine: 4,
        explanation: `${arr[mid]} < ${target}: discard left half [..${mid}], set left = ${left}.`,
        comparisons,
      });
    } else {
      for (let k = mid; k <= right; k++) eliminated.add(k);
      right = mid - 1;
      steps.push({
        array: arr,
        target,
        activeIndex: null,
        left,
        right,
        mid,
        eliminated: Array.from(eliminated),
        checked: [...checked],
        foundIndex: null,
        notFound: false,
        activeLine: 5,
        explanation: `${arr[mid]} > ${target}: discard right half [${mid}..], set right = ${right}.`,
        comparisons,
      });
    }
  }

  steps.push({
    array: arr,
    target,
    activeIndex: null,
    left,
    right,
    mid: null,
    eliminated: Array.from({ length: arr.length }, (_, idx) => idx),
    checked: [...checked],
    foundIndex: null,
    notFound: true,
    activeLine: 6,
    explanation: `Search interval collapsed (left > right) — target ${target} is not in the array.`,
    comparisons,
  });

  return steps;
}

function jumpSearchSteps(arr: number[], target: number): SearchStep[] {
  const steps: SearchStep[] = [];
  const n = arr.length;
  const blockSize = Math.max(1, Math.floor(Math.sqrt(n)));
  let step = blockSize;
  let prev = 0;
  const checked: number[] = [];
  const eliminated = new Set<number>();
  let comparisons = 0;

  steps.push({
    array: arr,
    target,
    activeIndex: null,
    left: 0,
    right: Math.min(step, n) - 1,
    mid: null,
    eliminated: [],
    checked: [],
    foundIndex: null,
    notFound: false,
    activeLine: 0,
    explanation: `Jump Search with block size √${n} ≈ ${blockSize}.`,
    comparisons,
  });

  while (prev < n) {
    const checkIdx = Math.min(step, n) - 1;
    comparisons++;
    steps.push({
      array: arr,
      target,
      activeIndex: checkIdx,
      left: prev,
      right: checkIdx,
      mid: checkIdx,
      eliminated: Array.from(eliminated),
      checked: [...checked],
      foundIndex: null,
      notFound: false,
      activeLine: 1,
      explanation: `Jump probe block end index ${checkIdx} (${arr[checkIdx]}) vs target ${target}.`,
      comparisons,
    });

    if (arr[checkIdx] >= target) {
      break;
    }

    for (let k = prev; k <= checkIdx; k++) eliminated.add(k);
    checked.push(checkIdx);
    prev = step;
    step += blockSize;

    if (prev >= n) {
      steps.push({
        array: arr,
        target,
        activeIndex: null,
        left: null,
        right: null,
        mid: null,
        eliminated: Array.from({ length: n }, (_, idx) => idx),
        checked: [...checked],
        foundIndex: null,
        notFound: true,
        activeLine: 3,
        explanation: `Jumped past the end of the array — target ${target} not found.`,
        comparisons,
      });
      return steps;
    }
  }

  const endBlock = Math.min(step, n) - 1;
  steps.push({
    array: arr,
    target,
    activeIndex: null,
    left: prev,
    right: endBlock,
    mid: null,
    eliminated: Array.from(eliminated),
    checked: [...checked],
    foundIndex: null,
    notFound: false,
    activeLine: 4,
    explanation: `Target could lie in block [${prev}..${endBlock}]. Scanning linearly inside this block.`,
    comparisons,
  });

  for (let i = prev; i <= endBlock; i++) {
    comparisons++;
    steps.push({
      array: arr,
      target,
      activeIndex: i,
      left: prev,
      right: endBlock,
      mid: null,
      eliminated: Array.from(eliminated),
      checked: [...checked],
      foundIndex: null,
      notFound: false,
      activeLine: 5,
      explanation: `Compare arr[${i}] (${arr[i]}) with target ${target}.`,
      comparisons,
    });

    if (arr[i] === target) {
      steps.push({
        array: arr,
        target,
        activeIndex: i,
        left: prev,
        right: endBlock,
        mid: null,
        eliminated: Array.from(eliminated),
        checked: [...checked],
        foundIndex: i,
        notFound: false,
        activeLine: 5,
        explanation: `Found target ${target} at index ${i}!`,
        comparisons,
      });
      return steps;
    }
    checked.push(i);
    eliminated.add(i);
    if (arr[i] > target) break;
  }

  steps.push({
    array: arr,
    target,
    activeIndex: null,
    left: null,
    right: null,
    mid: null,
    eliminated: Array.from({ length: n }, (_, idx) => idx),
    checked: [...checked],
    foundIndex: null,
    notFound: true,
    activeLine: 6,
    explanation: `Target ${target} not found inside block [${prev}..${endBlock}].`,
    comparisons,
  });

  return steps;
}

function interpolationSearchSteps(arr: number[], target: number): SearchStep[] {
  const steps: SearchStep[] = [];
  let low = 0;
  let high = arr.length - 1;
  const eliminated = new Set<number>();
  const checked: number[] = [];
  let comparisons = 0;

  steps.push({
    array: arr,
    target,
    activeIndex: null,
    left: low,
    right: high,
    mid: null,
    eliminated: [],
    checked: [],
    foundIndex: null,
    notFound: false,
    activeLine: 0,
    explanation: `Initialize Interpolation Search in [${low}..${high}] for target ${target}.`,
    comparisons,
  });

  while (low <= high && target >= arr[low] && target <= arr[high]) {
    if (low === high) {
      comparisons++;
      if (arr[low] === target) {
        steps.push({
          array: arr,
          target,
          activeIndex: low,
          left: low,
          right: high,
          mid: low,
          eliminated: Array.from(eliminated),
          checked: [...checked],
          foundIndex: low,
          notFound: false,
          activeLine: 2,
          explanation: `Single element remaining at index ${low} matches ${target}!`,
          comparisons,
        });
        return steps;
      }
      break;
    }

    const denom = arr[high] - arr[low];
    const pos =
      denom === 0
        ? low
        : low + Math.floor(((target - arr[low]) * (high - low)) / denom);

    comparisons++;
    steps.push({
      array: arr,
      target,
      activeIndex: pos,
      left: low,
      right: high,
      mid: pos,
      eliminated: Array.from(eliminated),
      checked: [...checked],
      foundIndex: null,
      notFound: false,
      activeLine: 1,
      explanation: `Interpolated probe index = ${pos} (value ${arr[pos]}) based on value ratio.`,
      comparisons,
    });

    if (arr[pos] === target) {
      steps.push({
        array: arr,
        target,
        activeIndex: pos,
        left: low,
        right: high,
        mid: pos,
        eliminated: Array.from(eliminated),
        checked: [...checked],
        foundIndex: pos,
        notFound: false,
        activeLine: 2,
        explanation: `Found target ${target} at index ${pos} in ${comparisons} probe(s)!`,
        comparisons,
      });
      return steps;
    }

    checked.push(pos);
    if (arr[pos] < target) {
      for (let k = low; k <= pos; k++) eliminated.add(k);
      low = pos + 1;
      steps.push({
        array: arr,
        target,
        activeIndex: null,
        left: low,
        right: high,
        mid: pos,
        eliminated: Array.from(eliminated),
        checked: [...checked],
        foundIndex: null,
        notFound: false,
        activeLine: 3,
        explanation: `${arr[pos]} < ${target}: move low bound up to ${low}.`,
        comparisons,
      });
    } else {
      for (let k = pos; k <= high; k++) eliminated.add(k);
      high = pos - 1;
      steps.push({
        array: arr,
        target,
        activeIndex: null,
        left: low,
        right: high,
        mid: pos,
        eliminated: Array.from(eliminated),
        checked: [...checked],
        foundIndex: null,
        notFound: false,
        activeLine: 4,
        explanation: `${arr[pos]} > ${target}: move high bound down to ${high}.`,
        comparisons,
      });
    }
  }

  steps.push({
    array: arr,
    target,
    activeIndex: null,
    left: low,
    right: high,
    mid: null,
    eliminated: Array.from({ length: arr.length }, (_, idx) => idx),
    checked: [...checked],
    foundIndex: null,
    notFound: true,
    activeLine: 5,
    explanation: `Target ${target} is outside remaining range or absent from the array.`,
    comparisons,
  });

  return steps;
}
