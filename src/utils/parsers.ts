import { GraphEdge, GraphNode } from '../types/dsa';

export interface ParseResult<T> {
  ok: boolean;
  value?: T;
  error?: string;
}

export function parseNumberArrayInput(
  raw: string,
  options: { minLen?: number; maxLen?: number; minVal?: number; maxVal?: number } = {}
): ParseResult<number[]> {
  const { minLen = 2, maxLen = 36, minVal = 1, maxVal = 999 } = options;
  const trimmed = raw.trim();
  if (!trimmed) {
    return { ok: false, error: 'Enter comma-separated numbers (e.g. 42, 17, 89, 5, 63).' };
  }

  const tokens = trimmed
    .split(/[\s,]+/)
    .map((t) => t.trim())
    .filter(Boolean);

  if (tokens.length < minLen) {
    return { ok: false, error: `Please enter at least ${minLen} numbers.` };
  }
  if (tokens.length > maxLen) {
    return { ok: false, error: `Maximum ${maxLen} numbers allowed for clear visualization.` };
  }

  const parsed: number[] = [];
  for (const token of tokens) {
    if (!/^-?\d+$/.test(token)) {
      return { ok: false, error: `"${token}" is not a valid whole number.` };
    }
    const num = Number(token);
    if (num < minVal || num > maxVal) {
      return { ok: false, error: `Values must be between ${minVal} and ${maxVal}.` };
    }
    parsed.push(num);
  }

  return { ok: true, value: parsed };
}

export function parseSingleInteger(
  raw: string,
  minVal = -999,
  maxVal = 999
): ParseResult<number> {
  const trimmed = raw.trim();
  if (!trimmed || !/^-?\d+$/.test(trimmed)) {
    return { ok: false, error: 'Enter a valid whole number.' };
  }
  const num = Number(trimmed);
  if (num < minVal || num > maxVal) {
    return { ok: false, error: `Value must be between ${minVal} and ${maxVal}.` };
  }
  return { ok: true, value: num };
}

export function parseEdgeListInput(
  raw: string
): ParseResult<{ nodes: GraphNode[]; edges: GraphEdge[] }> {
  const trimmed = raw.trim();
  if (!trimmed) {
    return {
      ok: false,
      error: 'Enter edges like: A-B:4, A-C:2, B-D:5, C-D:1',
    };
  }

  const parts = trimmed
    .split(/[\n,]+/)
    .map((p) => p.trim())
    .filter(Boolean);

  if (parts.length === 0) {
    return { ok: false, error: 'No valid edges found.' };
  }

  const nodeLabelsSet = new Set<string>();
  const rawEdges: { source: string; target: string; weight: number }[] = [];

  for (const part of parts) {
    const match = part.match(/^([A-Za-z0-9]+)\s*[-–>]\s*([A-Za-z0-9]+)(?:\s*[:=]\s*(\d+))?$/);
    if (!match) {
      return {
        ok: false,
        error: `Invalid edge "${part}". Use format A-B:4 or A-B.`,
      };
    }
    const source = match[1].toUpperCase();
    const target = match[2].toUpperCase();
    const weight = match[3] ? Number(match[3]) : 1;

    if (source === target) {
      return { ok: false, error: `Self-loop "${source}-${target}" is not supported.` };
    }
    if (weight < 1 || weight > 99) {
      return { ok: false, error: `Edge weight must be between 1 and 99.` };
    }

    nodeLabelsSet.add(source);
    nodeLabelsSet.add(target);
    rawEdges.push({ source, target, weight });
  }

  const labels = Array.from(nodeLabelsSet);
  if (labels.length > 14) {
    return { ok: false, error: 'Maximum 14 nodes allowed in custom edge input.' };
  }

  // Arrange nodes cleanly on a circle within a 760x440 SVG coordinate space
  const cx = 380;
  const cy = 220;
  const rx = 250;
  const ry = 155;
  const nodes: GraphNode[] = labels.map((label, idx) => {
    const angle = (2 * Math.PI * idx) / labels.length - Math.PI / 2;
    return {
      id: label,
      label,
      x: Math.round(cx + rx * Math.cos(angle)),
      y: Math.round(cy + ry * Math.sin(angle)),
    };
  });

  const seenEdges = new Set<string>();
  const edges: GraphEdge[] = [];
  for (const edge of rawEdges) {
    const edgeKey = `${edge.source}->${edge.target}`;
    if (!seenEdges.has(edgeKey)) {
      seenEdges.add(edgeKey);
      edges.push({
        id: `e-${edge.source}-${edge.target}-${edges.length}`,
        source: edge.source,
        target: edge.target,
        weight: edge.weight,
      });
    }
  }

  return { ok: true, value: { nodes, edges } };
}
