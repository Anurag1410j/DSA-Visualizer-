import { SortingAlgorithmId, SortingStep } from '../types/dsa';

export function generateSortingSteps(
  inputArray: number[],
  algorithm: SortingAlgorithmId
): SortingStep[] {
  const arr = [...inputArray];
  switch (algorithm) {
    case 'bubble':
      return bubbleSortSteps(arr);
    case 'selection':
      return selectionSortSteps(arr);
    case 'insertion':
      return insertionSortSteps(arr);
    case 'merge':
      return mergeSortSteps(arr);
    case 'quick':
      return quickSortSteps(arr);
    case 'heap':
      return heapSortSteps(arr);
  }
}

function bubbleSortSteps(arr: number[]): SortingStep[] {
  const steps: SortingStep[] = [];
  const n = arr.length;
  const sorted = new Set<number>();
  let comparisons = 0;
  let swaps = 0;

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: [],
    pivot: null,
    activeLine: 0,
    explanation: `Starting Bubble Sort on ${n} elements.`,
    comparisons,
    swaps,
  });

  for (let i = 0; i < n - 1; i++) {
    let swapped = false;
    for (let j = 0; j < n - i - 1; j++) {
      comparisons++;
      steps.push({
        array: [...arr],
        comparing: [j, j + 1],
        swapping: [],
        sorted: Array.from(sorted),
        pivot: null,
        activeLine: 3,
        explanation: `Compare index ${j} (${arr[j]}) and index ${j + 1} (${arr[j + 1]}).`,
        comparisons,
        swaps,
      });

      if (arr[j] > arr[j + 1]) {
        [arr[j], arr[j + 1]] = [arr[j + 1], arr[j]];
        swaps++;
        swapped = true;
        steps.push({
          array: [...arr],
          comparing: [],
          swapping: [j, j + 1],
          sorted: Array.from(sorted),
          pivot: null,
          activeLine: 4,
          explanation: `${arr[j + 1]} > ${arr[j]}: swap indices ${j} and ${j + 1}.`,
          comparisons,
          swaps,
        });
      }
    }
    sorted.add(n - 1 - i);
    if (!swapped) {
      for (let k = 0; k < n; k++) sorted.add(k);
      steps.push({
        array: [...arr],
        comparing: [],
        swapping: [],
        sorted: Array.from(sorted),
        pivot: null,
        activeLine: 6,
        explanation: 'No swaps in this pass — array is already sorted early!',
        comparisons,
        swaps,
      });
      return steps;
    }
  }

  for (let k = 0; k < n; k++) sorted.add(k);
  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: Array.from(sorted),
    pivot: null,
    activeLine: 6,
    explanation: 'Bubble Sort complete — all elements are in sorted order.',
    comparisons,
    swaps,
  });

  return steps;
}

function selectionSortSteps(arr: number[]): SortingStep[] {
  const steps: SortingStep[] = [];
  const n = arr.length;
  const sorted: number[] = [];
  let comparisons = 0;
  let swaps = 0;

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: [],
    pivot: null,
    activeLine: 0,
    explanation: `Starting Selection Sort on ${n} elements.`,
    comparisons,
    swaps,
  });

  for (let i = 0; i < n - 1; i++) {
    let minIdx = i;
    steps.push({
      array: [...arr],
      comparing: [],
      swapping: [],
      sorted: [...sorted],
      pivot: minIdx,
      activeLine: 1,
      explanation: `Pass ${i + 1}: assume minimum is at index ${i} (${arr[i]}).`,
      comparisons,
      swaps,
    });

    for (let j = i + 1; j < n; j++) {
      comparisons++;
      steps.push({
        array: [...arr],
        comparing: [j],
        swapping: [],
        sorted: [...sorted],
        pivot: minIdx,
        activeLine: 3,
        explanation: `Compare index ${j} (${arr[j]}) with current minimum index ${minIdx} (${arr[minIdx]}).`,
        comparisons,
        swaps,
      });

      if (arr[j] < arr[minIdx]) {
        minIdx = j;
        steps.push({
          array: [...arr],
          comparing: [],
          swapping: [],
          sorted: [...sorted],
          pivot: minIdx,
          activeLine: 4,
          explanation: `Found smaller value ${arr[minIdx]} at index ${minIdx}; updating minimum.`,
          comparisons,
          swaps,
        });
      }
    }

    if (minIdx !== i) {
      [arr[i], arr[minIdx]] = [arr[minIdx], arr[i]];
      swaps++;
      steps.push({
        array: [...arr],
        comparing: [],
        swapping: [i, minIdx],
        sorted: [...sorted],
        pivot: null,
        activeLine: 6,
        explanation: `Swap minimum ${arr[i]} into sorted position ${i}.`,
        comparisons,
        swaps,
      });
    }
    sorted.push(i);
  }

  sorted.push(n - 1);
  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: [...sorted],
    pivot: null,
    activeLine: 6,
    explanation: 'Selection Sort complete — every position holds its minimum element.',
    comparisons,
    swaps,
  });

  return steps;
}

function insertionSortSteps(arr: number[]): SortingStep[] {
  const steps: SortingStep[] = [];
  const n = arr.length;
  let comparisons = 0;
  let swaps = 0;

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: [0],
    pivot: null,
    activeLine: 0,
    explanation: `Index 0 (${arr[0]}) forms an initial sorted prefix of length 1.`,
    comparisons,
    swaps,
  });

  for (let i = 1; i < n; i++) {
    const key = arr[i];
    let j = i - 1;
    const prefixSorted = Array.from({ length: i }, (_, idx) => idx);

    steps.push({
      array: [...arr],
      comparing: [],
      swapping: [],
      sorted: prefixSorted,
      pivot: i,
      activeLine: 1,
      explanation: `Select key = ${key} at index ${i} to insert into sorted prefix [0..${i - 1}].`,
      comparisons,
      swaps,
    });

    while (j >= 0) {
      comparisons++;
      steps.push({
        array: [...arr],
        comparing: [j, j + 1],
        swapping: [],
        sorted: prefixSorted,
        pivot: j + 1,
        activeLine: 3,
        explanation: `Compare key (${key}) with arr[${j}] (${arr[j]}).`,
        comparisons,
        swaps,
      });

      if (arr[j] > key) {
        arr[j + 1] = arr[j];
        arr[j] = key;
        swaps++;
        steps.push({
          array: [...arr],
          comparing: [],
          swapping: [j, j + 1],
          sorted: prefixSorted,
          pivot: j,
          activeLine: 4,
          explanation: `${arr[j + 1]} > ${key}: shift ${arr[j + 1]} right to index ${j + 1}.`,
          comparisons,
          swaps,
        });
        j--;
      } else {
        break;
      }
    }

    steps.push({
      array: [...arr],
      comparing: [],
      swapping: [],
      sorted: Array.from({ length: i + 1 }, (_, idx) => idx),
      pivot: null,
      activeLine: 6,
      explanation: `Placed key ${key} at index ${j + 1}. Sorted prefix is now [0..${i}].`,
      comparisons,
      swaps,
    });
  }

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: Array.from({ length: n }, (_, idx) => idx),
    pivot: null,
    activeLine: 6,
    explanation: 'Insertion Sort complete!',
    comparisons,
    swaps,
  });

  return steps;
}

function mergeSortSteps(arr: number[]): SortingStep[] {
  const steps: SortingStep[] = [];
  let comparisons = 0;
  let swaps = 0;
  const n = arr.length;

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: [],
    pivot: null,
    range: [0, n - 1],
    activeLine: 0,
    explanation: `Starting Merge Sort on subarray [0..${n - 1}].`,
    comparisons,
    swaps,
  });

  function merge(left: number, mid: number, right: number) {
    const leftPart = arr.slice(left, mid + 1);
    const rightPart = arr.slice(mid + 1, right + 1);
    let i = 0;
    let j = 0;
    let k = left;

    steps.push({
      array: [...arr],
      comparing: [],
      swapping: [],
      sorted: [],
      pivot: mid,
      range: [left, right],
      activeLine: 5,
      explanation: `Merging sorted halves [${left}..${mid}] and [${mid + 1}..${right}].`,
      comparisons,
      swaps,
    });

    while (i < leftPart.length && j < rightPart.length) {
      comparisons++;
      steps.push({
        array: [...arr],
        comparing: [left + i, mid + 1 + j],
        swapping: [],
        sorted: [],
        pivot: mid,
        range: [left, right],
        activeLine: 5,
        explanation: `Compare left value ${leftPart[i]} with right value ${rightPart[j]}.`,
        comparisons,
        swaps,
      });

      if (leftPart[i] <= rightPart[j]) {
        arr[k] = leftPart[i];
        i++;
      } else {
        arr[k] = rightPart[j];
        j++;
      }
      swaps++;
      const isFinalMerge = left === 0 && right === n - 1;
      steps.push({
        array: [...arr],
        comparing: [],
        swapping: [k],
        sorted: isFinalMerge ? Array.from({ length: k + 1 }, (_, idx) => idx) : [],
        pivot: null,
        range: [left, right],
        activeLine: 5,
        explanation: `Write ${arr[k]} into index ${k}.`,
        comparisons,
        swaps,
      });
      k++;
    }

    while (i < leftPart.length) {
      arr[k] = leftPart[i];
      swaps++;
      const isFinalMerge = left === 0 && right === n - 1;
      steps.push({
        array: [...arr],
        comparing: [],
        swapping: [k],
        sorted: isFinalMerge ? Array.from({ length: k + 1 }, (_, idx) => idx) : [],
        pivot: null,
        range: [left, right],
        activeLine: 5,
        explanation: `Copy remaining left element ${arr[k]} into index ${k}.`,
        comparisons,
        swaps,
      });
      i++;
      k++;
    }

    while (j < rightPart.length) {
      arr[k] = rightPart[j];
      swaps++;
      const isFinalMerge = left === 0 && right === n - 1;
      steps.push({
        array: [...arr],
        comparing: [],
        swapping: [k],
        sorted: isFinalMerge ? Array.from({ length: k + 1 }, (_, idx) => idx) : [],
        pivot: null,
        range: [left, right],
        activeLine: 5,
        explanation: `Copy remaining right element ${arr[k]} into index ${k}.`,
        comparisons,
        swaps,
      });
      j++;
      k++;
    }
  }

  function sort(left: number, right: number) {
    if (left >= right) return;
    const mid = Math.floor((left + right) / 2);
    steps.push({
      array: [...arr],
      comparing: [],
      swapping: [],
      sorted: [],
      pivot: mid,
      range: [left, right],
      activeLine: 2,
      explanation: `Split [${left}..${right}] at midpoint ${mid}.`,
      comparisons,
      swaps,
    });
    sort(left, mid);
    sort(mid + 1, right);
    merge(left, mid, right);
  }

  sort(0, n - 1);

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: Array.from({ length: n }, (_, idx) => idx),
    pivot: null,
    range: null,
    activeLine: 5,
    explanation: 'Merge Sort complete — all subarrays merged in sorted order.',
    comparisons,
    swaps,
  });

  return steps;
}

function quickSortSteps(arr: number[]): SortingStep[] {
  const steps: SortingStep[] = [];
  const sorted = new Set<number>();
  let comparisons = 0;
  let swaps = 0;
  const n = arr.length;

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: [],
    pivot: null,
    range: [0, n - 1],
    activeLine: 0,
    explanation: `Starting Quick Sort on range [0..${n - 1}].`,
    comparisons,
    swaps,
  });

  function partition(low: number, high: number): number {
    const pivotVal = arr[high];
    let i = low - 1;

    steps.push({
      array: [...arr],
      comparing: [],
      swapping: [],
      sorted: Array.from(sorted),
      pivot: high,
      range: [low, high],
      activeLine: 2,
      explanation: `Choose pivot ${pivotVal} at index ${high} for partition [${low}..${high}].`,
      comparisons,
      swaps,
    });

    for (let j = low; j < high; j++) {
      comparisons++;
      steps.push({
        array: [...arr],
        comparing: [j, high],
        swapping: [],
        sorted: Array.from(sorted),
        pivot: high,
        range: [low, high],
        activeLine: 4,
        explanation: `Compare arr[${j}] (${arr[j]}) with pivot (${pivotVal}).`,
        comparisons,
        swaps,
      });

      if (arr[j] <= pivotVal) {
        i++;
        if (i !== j) {
          [arr[i], arr[j]] = [arr[j], arr[i]];
          swaps++;
          steps.push({
            array: [...arr],
            comparing: [],
            swapping: [i, j],
            sorted: Array.from(sorted),
            pivot: high,
            range: [low, high],
            activeLine: 4,
            explanation: `${arr[i]} ≤ ${pivotVal}: swap index ${i} and ${j} into left partition.`,
            comparisons,
            swaps,
          });
        }
      }
    }

    const pivotFinal = i + 1;
    if (pivotFinal !== high) {
      [arr[pivotFinal], arr[high]] = [arr[high], arr[pivotFinal]];
      swaps++;
    }
    sorted.add(pivotFinal);
    steps.push({
      array: [...arr],
      comparing: [],
      swapping: [pivotFinal, high],
      sorted: Array.from(sorted),
      pivot: pivotFinal,
      range: [low, high],
      activeLine: 5,
      explanation: `Place pivot ${pivotVal} into its final sorted index ${pivotFinal}.`,
      comparisons,
      swaps,
    });

    return pivotFinal;
  }

  function quickSort(low: number, high: number) {
    if (low < high) {
      const p = partition(low, high);
      quickSort(low, p - 1);
      quickSort(p + 1, high);
    } else if (low === high && low >= 0 && low < n) {
      sorted.add(low);
    }
  }

  quickSort(0, n - 1);
  for (let k = 0; k < n; k++) sorted.add(k);

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: Array.from(sorted),
    pivot: null,
    range: null,
    activeLine: 6,
    explanation: 'Quick Sort complete — all pivots and partitions sorted!',
    comparisons,
    swaps,
  });

  return steps;
}

function heapSortSteps(arr: number[]): SortingStep[] {
  const steps: SortingStep[] = [];
  const n = arr.length;
  const sorted: number[] = [];
  let comparisons = 0;
  let swaps = 0;

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: [],
    pivot: null,
    activeLine: 0,
    explanation: 'Phase 1: Build a Max-Heap so the largest element sits at index 0.',
    comparisons,
    swaps,
  });

  function siftDown(heapSize: number, root: number) {
    let largest = root;
    const left = 2 * root + 1;
    const right = 2 * root + 2;

    if (left < heapSize) {
      comparisons++;
      steps.push({
        array: [...arr],
        comparing: [largest, left],
        swapping: [],
        sorted: [...sorted],
        pivot: root,
        activeLine: 4,
        explanation: `Compare root index ${root} (${arr[largest]}) with left child ${left} (${arr[left]}).`,
        comparisons,
        swaps,
      });
      if (arr[left] > arr[largest]) {
        largest = left;
      }
    }

    if (right < heapSize) {
      comparisons++;
      steps.push({
        array: [...arr],
        comparing: [largest, right],
        swapping: [],
        sorted: [...sorted],
        pivot: root,
        activeLine: 4,
        explanation: `Compare current max (${arr[largest]}) with right child ${right} (${arr[right]}).`,
        comparisons,
        swaps,
      });
      if (arr[right] > arr[largest]) {
        largest = right;
      }
    }

    if (largest !== root) {
      [arr[root], arr[largest]] = [arr[largest], arr[root]];
      swaps++;
      steps.push({
        array: [...arr],
        comparing: [],
        swapping: [root, largest],
        sorted: [...sorted],
        pivot: largest,
        activeLine: 5,
        explanation: `Swap ${arr[largest]} and ${arr[root]} to restore Max-Heap property.`,
        comparisons,
        swaps,
      });
      siftDown(heapSize, largest);
    }
  }

  for (let i = Math.floor(n / 2) - 1; i >= 0; i--) {
    siftDown(n, i);
  }

  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: [],
    pivot: 0,
    activeLine: 1,
    explanation: `Max-Heap built! Root index 0 holds maximum value ${arr[0]}.`,
    comparisons,
    swaps,
  });

  for (let end = n - 1; end > 0; end--) {
    [arr[0], arr[end]] = [arr[end], arr[0]];
    swaps++;
    sorted.push(end);
    steps.push({
      array: [...arr],
      comparing: [],
      swapping: [0, end],
      sorted: [...sorted],
      pivot: null,
      activeLine: 2,
      explanation: `Extract heap max ${arr[end]} into sorted index ${end}, then sift down root.`,
      comparisons,
      swaps,
    });
    siftDown(end, 0);
  }

  sorted.push(0);
  steps.push({
    array: [...arr],
    comparing: [],
    swapping: [],
    sorted: Array.from({ length: n }, (_, idx) => idx),
    pivot: null,
    activeLine: 2,
    explanation: 'Heap Sort complete — all elements extracted in ascending order.',
    comparisons,
    swaps,
  });

  return steps;
}
