import {
  GraphAlgorithmId,
  GraphEdge,
  GraphNode,
  GraphStep,
} from '../types/dsa';

interface AdjEntry {
  to: string;
  weight: number;
  edgeId: string;
}

function buildAdjacency(
  nodes: GraphNode[],
  edges: GraphEdge[],
  directed: boolean
): Record<string, AdjEntry[]> {
  const adj: Record<string, AdjEntry[]> = {};
  for (const node of nodes) {
    adj[node.id] = [];
  }
  for (const edge of edges) {
    if (adj[edge.source]) {
      adj[edge.source].push({
        to: edge.target,
        weight: edge.weight,
        edgeId: edge.id,
      });
    }
    if (!directed && adj[edge.target]) {
      adj[edge.target].push({
        to: edge.source,
        weight: edge.weight,
        edgeId: edge.id,
      });
    }
  }
  for (const id of Object.keys(adj)) {
    adj[id].sort((a, b) => a.to.localeCompare(b.to));
  }
  return adj;
}

function reconstructPath(
  startId: string,
  targetId: string | null,
  predecessors: Record<string, string | null>,
  edgeLookup: Record<string, string>
): { pathNodeIds: string[]; pathEdgeIds: string[] } {
  if (!targetId) return { pathNodeIds: [], pathEdgeIds: [] };
  if (startId === targetId) return { pathNodeIds: [startId], pathEdgeIds: [] };
  if (!predecessors[targetId]) return { pathNodeIds: [], pathEdgeIds: [] };

  const pathNodeIds: string[] = [];
  const pathEdgeIds: string[] = [];
  let curr: string | null = targetId;
  const guard = new Set<string>();

  while (curr && !guard.has(curr)) {
    guard.add(curr);
    pathNodeIds.unshift(curr);
    const prev: string | null = predecessors[curr] ?? null;
    if (prev) {
      const eId = edgeLookup[`${prev}->${curr}`] || edgeLookup[`${curr}->${prev}`];
      if (eId) pathEdgeIds.unshift(eId);
    }
    curr = prev;
  }

  if (pathNodeIds[0] !== startId) {
    return { pathNodeIds: [], pathEdgeIds: [] };
  }
  return { pathNodeIds, pathEdgeIds };
}

export function generateGraphSteps(
  nodes: GraphNode[],
  edges: GraphEdge[],
  algorithm: GraphAlgorithmId,
  startId: string,
  targetId: string | null,
  directed: boolean
): GraphStep[] {
  if (nodes.length === 0 || !nodes.some((n) => n.id === startId)) {
    return [];
  }

  const adj = buildAdjacency(nodes, edges, directed);
  const edgeLookup: Record<string, string> = {};
  for (const e of edges) {
    edgeLookup[`${e.source}->${e.target}`] = e.id;
    if (!directed) {
      edgeLookup[`${e.target}->${e.source}`] = e.id;
    }
  }

  switch (algorithm) {
    case 'bfs':
      return bfsSteps(nodes, adj, edgeLookup, startId, targetId);
    case 'dfs':
      return dfsSteps(nodes, adj, edgeLookup, startId, targetId);
    case 'dijkstra':
      return dijkstraSteps(nodes, adj, edgeLookup, startId, targetId);
    case 'astar':
      return astarSteps(nodes, adj, edgeLookup, startId, targetId);
  }
}

function bfsSteps(
  nodes: GraphNode[],
  adj: Record<string, AdjEntry[]>,
  edgeLookup: Record<string, string>,
  startId: string,
  targetId: string | null
): GraphStep[] {
  const steps: GraphStep[] = [];
  const visited = new Set<string>([startId]);
  const visitedOrder: string[] = [];
  const queue: string[] = [startId];
  const predecessors: Record<string, string | null> = {};
  const distances: Record<string, number> = {};
  for (const n of nodes) {
    predecessors[n.id] = null;
    distances[n.id] = n.id === startId ? 0 : Infinity;
  }

  steps.push({
    currentNodeId: null,
    activeEdgeId: null,
    visitedNodeIds: [],
    frontierNodeIds: [...queue],
    pathNodeIds: [],
    pathEdgeIds: [],
    distances: { ...distances },
    predecessors: { ...predecessors },
    structureLabel: 'FIFO Queue',
    structureItems: [...queue],
    activeLine: 0,
    explanation: `Enqueue start node ${startId} and mark it visited (distance 0 hops).`,
    targetReached: false,
  });

  while (queue.length > 0) {
    const u = queue.shift()!;
    visitedOrder.push(u);

    steps.push({
      currentNodeId: u,
      activeEdgeId: null,
      visitedNodeIds: [...visitedOrder],
      frontierNodeIds: [...queue],
      pathNodeIds: [],
      pathEdgeIds: [],
      distances: { ...distances },
      predecessors: { ...predecessors },
      structureLabel: 'FIFO Queue',
      structureItems: [...queue],
      activeLine: 2,
      explanation: `Dequeue node ${u} (hop distance ${distances[u]}).`,
      targetReached: false,
    });

    if (targetId && u === targetId) {
      const { pathNodeIds, pathEdgeIds } = reconstructPath(
        startId,
        targetId,
        predecessors,
        edgeLookup
      );
      steps.push({
        currentNodeId: u,
        activeEdgeId: null,
        visitedNodeIds: [...visitedOrder],
        frontierNodeIds: [...queue],
        pathNodeIds,
        pathEdgeIds,
        distances: { ...distances },
        predecessors: { ...predecessors },
        structureLabel: 'FIFO Queue',
        structureItems: [...queue],
        activeLine: 3,
        explanation: `Reached target ${targetId} in ${distances[u]} hop(s): ${pathNodeIds.join(' → ')}.`,
        targetReached: true,
      });
      return steps;
    }

    for (const edge of adj[u] || []) {
      if (!visited.has(edge.to)) {
        visited.add(edge.to);
        predecessors[edge.to] = u;
        distances[edge.to] = distances[u] + 1;
        queue.push(edge.to);

        steps.push({
          currentNodeId: u,
          activeEdgeId: edge.edgeId,
          visitedNodeIds: [...visitedOrder],
          frontierNodeIds: [...queue],
          pathNodeIds: [],
          pathEdgeIds: [],
          distances: { ...distances },
          predecessors: { ...predecessors },
          structureLabel: 'FIFO Queue',
          structureItems: [...queue],
          activeLine: 5,
          explanation: `Discover unvisited neighbor ${edge.to} from ${u}; set parent[${edge.to}] = ${u} and enqueue.`,
          targetReached: false,
        });
      }
    }
  }

  steps.push({
    currentNodeId: null,
    activeEdgeId: null,
    visitedNodeIds: [...visitedOrder],
    frontierNodeIds: [],
    pathNodeIds: [],
    pathEdgeIds: [],
    distances: { ...distances },
    predecessors: { ...predecessors },
    structureLabel: 'FIFO Queue',
    structureItems: [],
    activeLine: 1,
    explanation: targetId
      ? `Queue exhausted — target ${targetId} is unreachable from ${startId}.`
      : `BFS complete! Visited ${visitedOrder.length} reachable node(s): ${visitedOrder.join(' → ')}.`,
    targetReached: false,
  });

  return steps;
}

function dfsSteps(
  nodes: GraphNode[],
  adj: Record<string, AdjEntry[]>,
  edgeLookup: Record<string, string>,
  startId: string,
  targetId: string | null
): GraphStep[] {
  const steps: GraphStep[] = [];
  const visited = new Set<string>();
  const visitedOrder: string[] = [];
  const stack: string[] = [startId];
  const predecessors: Record<string, string | null> = {};
  const distances: Record<string, number> = {};
  for (const n of nodes) {
    predecessors[n.id] = null;
    distances[n.id] = n.id === startId ? 0 : Infinity;
  }

  steps.push({
    currentNodeId: null,
    activeEdgeId: null,
    visitedNodeIds: [],
    frontierNodeIds: [...stack],
    pathNodeIds: [],
    pathEdgeIds: [],
    distances: { ...distances },
    predecessors: { ...predecessors },
    structureLabel: 'LIFO Stack',
    structureItems: [...stack],
    activeLine: 0,
    explanation: `Push start node ${startId} onto the DFS stack.`,
    targetReached: false,
  });

  while (stack.length > 0) {
    const u = stack.pop()!;
    if (visited.has(u)) continue;

    visited.add(u);
    visitedOrder.push(u);

    const parent = predecessors[u];
    const incomingEdge = parent ? edgeLookup[`${parent}->${u}`] : null;
    if (parent && distances[parent] !== Infinity) {
      distances[u] = distances[parent] + 1;
    }

    steps.push({
      currentNodeId: u,
      activeEdgeId: incomingEdge ?? null,
      visitedNodeIds: [...visitedOrder],
      frontierNodeIds: [...stack],
      pathNodeIds: [],
      pathEdgeIds: [],
      distances: { ...distances },
      predecessors: { ...predecessors },
      structureLabel: 'LIFO Stack',
      structureItems: [...stack],
      activeLine: 2,
      explanation: `Pop and visit node ${u}.`,
      targetReached: false,
    });

    if (targetId && u === targetId) {
      const { pathNodeIds, pathEdgeIds } = reconstructPath(
        startId,
        targetId,
        predecessors,
        edgeLookup
      );
      steps.push({
        currentNodeId: u,
        activeEdgeId: null,
        visitedNodeIds: [...visitedOrder],
        frontierNodeIds: [...stack],
        pathNodeIds,
        pathEdgeIds,
        distances: { ...distances },
        predecessors: { ...predecessors },
        structureLabel: 'LIFO Stack',
        structureItems: [...stack],
        activeLine: 3,
        explanation: `Found target ${targetId} along DFS branch: ${pathNodeIds.join(' → ')}.`,
        targetReached: true,
      });
      return steps;
    }

    const neighbors = [...(adj[u] || [])].reverse();
    const pushed: string[] = [];
    for (const edge of neighbors) {
      if (!visited.has(edge.to)) {
        if (predecessors[edge.to] === null && edge.to !== startId) {
          predecessors[edge.to] = u;
        }
        stack.push(edge.to);
        pushed.push(edge.to);
      }
    }

    if (pushed.length > 0) {
      steps.push({
        currentNodeId: u,
        activeEdgeId: null,
        visitedNodeIds: [...visitedOrder],
        frontierNodeIds: [...stack],
        pathNodeIds: [],
        pathEdgeIds: [],
        distances: { ...distances },
        predecessors: { ...predecessors },
        structureLabel: 'LIFO Stack',
        structureItems: [...stack],
        activeLine: 4,
        explanation: `Push unvisited neighbors of ${u} onto stack: [${pushed.join(', ')}].`,
        targetReached: false,
      });
    }
  }

  steps.push({
    currentNodeId: null,
    activeEdgeId: null,
    visitedNodeIds: [...visitedOrder],
    frontierNodeIds: [],
    pathNodeIds: [],
    pathEdgeIds: [],
    distances: { ...distances },
    predecessors: { ...predecessors },
    structureLabel: 'LIFO Stack',
    structureItems: [],
    activeLine: 1,
    explanation: targetId
      ? `DFS finished — target ${targetId} is unreachable from ${startId}.`
      : `DFS complete! Visit order: ${visitedOrder.join(' → ')}.`,
    targetReached: false,
  });

  return steps;
}

function dijkstraSteps(
  nodes: GraphNode[],
  adj: Record<string, AdjEntry[]>,
  edgeLookup: Record<string, string>,
  startId: string,
  targetId: string | null
): GraphStep[] {
  const steps: GraphStep[] = [];
  const distances: Record<string, number> = {};
  const predecessors: Record<string, string | null> = {};
  const settled = new Set<string>();
  const visitedOrder: string[] = [];

  for (const n of nodes) {
    distances[n.id] = n.id === startId ? 0 : Infinity;
    predecessors[n.id] = null;
  }

  const pq: { id: string; dist: number }[] = [{ id: startId, dist: 0 }];

  const formatPq = () => {
    const bestByNode = new Map<string, number>();
    for (const item of pq) {
      if (settled.has(item.id) || item.dist > distances[item.id]) continue;
      const existing = bestByNode.get(item.id);
      if (existing === undefined || item.dist < existing) {
        bestByNode.set(item.id, item.dist);
      }
    }
    return Array.from(bestByNode.entries())
      .sort((a, b) => a[1] - b[1])
      .map(([id, dist]) => `${id}:${dist}`);
  };

  const getFrontierIds = () =>
    Array.from(
      new Set(
        pq
          .filter((p) => !settled.has(p.id) && p.dist <= distances[p.id])
          .map((p) => p.id)
      )
    );

  steps.push({
    currentNodeId: null,
    activeEdgeId: null,
    visitedNodeIds: [],
    frontierNodeIds: [startId],
    pathNodeIds: [],
    pathEdgeIds: [],
    distances: { ...distances },
    predecessors: { ...predecessors },
    structureLabel: 'Priority Queue',
    structureItems: formatPq(),
    activeLine: 0,
    explanation: `Set dist[${startId}] = 0 and all others = ∞. Push (${startId}, 0) to Priority Queue.`,
    targetReached: false,
  });

  while (pq.length > 0) {
    pq.sort((a, b) => a.dist - b.dist);
    const { id: u, dist: d } = pq.shift()!;
    if (settled.has(u) || d > distances[u]) continue;

    settled.add(u);
    visitedOrder.push(u);

    steps.push({
      currentNodeId: u,
      activeEdgeId: null,
      visitedNodeIds: [...visitedOrder],
      frontierNodeIds: getFrontierIds(),
      pathNodeIds: [],
      pathEdgeIds: [],
      distances: { ...distances },
      predecessors: { ...predecessors },
      structureLabel: 'Priority Queue',
      structureItems: formatPq(),
      activeLine: 2,
      explanation: `Pop minimum-cost node ${u} (shortest distance ${distances[u]} finalized).`,
      targetReached: false,
    });

    if (targetId && u === targetId) {
      const { pathNodeIds, pathEdgeIds } = reconstructPath(
        startId,
        targetId,
        predecessors,
        edgeLookup
      );
      steps.push({
        currentNodeId: u,
        activeEdgeId: null,
        visitedNodeIds: [...visitedOrder],
        frontierNodeIds: [],
        pathNodeIds,
        pathEdgeIds,
        distances: { ...distances },
        predecessors: { ...predecessors },
        structureLabel: 'Priority Queue',
        structureItems: formatPq(),
        activeLine: 3,
        explanation: `Optimal path to ${targetId} found! Total cost = ${distances[targetId]} (${pathNodeIds.join(' → ')}).`,
        targetReached: true,
      });
      return steps;
    }

    for (const edge of adj[u] || []) {
      if (settled.has(edge.to)) continue;
      const newDist = distances[u] + edge.weight;
      const oldDistStr =
        distances[edge.to] === Infinity ? '∞' : String(distances[edge.to]);

      if (newDist < distances[edge.to]) {
        distances[edge.to] = newDist;
        predecessors[edge.to] = u;
        pq.push({ id: edge.to, dist: newDist });

        steps.push({
          currentNodeId: u,
          activeEdgeId: edge.edgeId,
          visitedNodeIds: [...visitedOrder],
          frontierNodeIds: getFrontierIds(),
          pathNodeIds: [],
          pathEdgeIds: [],
          distances: { ...distances },
          predecessors: { ...predecessors },
          structureLabel: 'Priority Queue',
          structureItems: formatPq(),
          activeLine: 6,
          explanation: `Relax (${u} → ${edge.to}, w=${edge.weight}): ${distances[u]} + ${edge.weight} = ${newDist} < ${oldDistStr}. Updated dist[${edge.to}]!`,
          targetReached: false,
        });
      } else {
        steps.push({
          currentNodeId: u,
          activeEdgeId: edge.edgeId,
          visitedNodeIds: [...visitedOrder],
          frontierNodeIds: getFrontierIds(),
          pathNodeIds: [],
          pathEdgeIds: [],
          distances: { ...distances },
          predecessors: { ...predecessors },
          structureLabel: 'Priority Queue',
          structureItems: formatPq(),
          activeLine: 5,
          explanation: `Check (${u} → ${edge.to}, w=${edge.weight}): ${newDist} ≥ ${oldDistStr}, no relaxation needed.`,
          targetReached: false,
        });
      }
    }
  }

  steps.push({
    currentNodeId: null,
    activeEdgeId: null,
    visitedNodeIds: [...visitedOrder],
    frontierNodeIds: [],
    pathNodeIds: [],
    pathEdgeIds: [],
    distances: { ...distances },
    predecessors: { ...predecessors },
    structureLabel: 'Priority Queue',
    structureItems: [],
    activeLine: 1,
    explanation: targetId
      ? `Dijkstra finished — target ${targetId} is unreachable from ${startId}.`
      : `Dijkstra complete — shortest paths from ${startId} computed for all reachable nodes.`,
    targetReached: false,
  });

  return steps;
}

function astarSteps(
  nodes: GraphNode[],
  adj: Record<string, AdjEntry[]>,
  edgeLookup: Record<string, string>,
  startId: string,
  targetId: string | null
): GraphStep[] {
  const effectiveTarget = targetId || nodes[nodes.length - 1].id;
  const nodeMap = new Map(nodes.map((n) => [n.id, n]));
  const targetNode = nodeMap.get(effectiveTarget);

  const heuristic = (id: string): number => {
    const a = nodeMap.get(id);
    if (!a || !targetNode) return 0;
    const dx = a.x - targetNode.x;
    const dy = a.y - targetNode.y;
    // Scaled gently so straight-line distance stays admissible with small integer weights
    return Math.round((Math.sqrt(dx * dx + dy * dy) / 70) * 10) / 10;
  };

  const gScore: Record<string, number> = {};
  const fScore: Record<string, number> = {};
  const predecessors: Record<string, string | null> = {};
  for (const n of nodes) {
    gScore[n.id] = n.id === startId ? 0 : Infinity;
    fScore[n.id] = n.id === startId ? heuristic(startId) : Infinity;
    predecessors[n.id] = null;
  }

  const closed = new Set<string>();
  const visitedOrder: string[] = [];
  const openSet: { id: string; f: number }[] = [{ id: startId, f: fScore[startId] }];
  const steps: GraphStep[] = [];

  const formatOpen = () => {
    const bestByNode = new Map<string, number>();
    for (const item of openSet) {
      if (closed.has(item.id) || item.f > fScore[item.id]) continue;
      const existing = bestByNode.get(item.id);
      if (existing === undefined || item.f < existing) {
        bestByNode.set(item.id, item.f);
      }
    }
    return Array.from(bestByNode.entries())
      .sort((a, b) => a[1] - b[1])
      .map(([id, f]) => `${id}:f=${f}`);
  };

  const getOpenFrontierIds = () =>
    Array.from(
      new Set(
        openSet
          .filter((o) => !closed.has(o.id) && o.f <= fScore[o.id])
          .map((o) => o.id)
      )
    );

  steps.push({
    currentNodeId: null,
    activeEdgeId: null,
    visitedNodeIds: [],
    frontierNodeIds: [startId],
    pathNodeIds: [],
    pathEdgeIds: [],
    distances: { ...gScore },
    fScores: { ...fScore },
    predecessors: { ...predecessors },
    structureLabel: 'Open Set (f = g + h)',
    structureItems: formatOpen(),
    activeLine: 0,
    explanation: `Initialize A* from ${startId} to ${effectiveTarget}: g[${startId}]=0, h=${fScore[startId]}.`,
    targetReached: false,
  });

  while (openSet.length > 0) {
    openSet.sort((a, b) => a.f - b.f);
    const { id: u, f } = openSet.shift()!;
    if (closed.has(u) || f > fScore[u]) continue;

    closed.add(u);
    visitedOrder.push(u);

    steps.push({
      currentNodeId: u,
      activeEdgeId: null,
      visitedNodeIds: [...visitedOrder],
      frontierNodeIds: getOpenFrontierIds(),
      pathNodeIds: [],
      pathEdgeIds: [],
      distances: { ...gScore },
      fScores: { ...fScore },
      predecessors: { ...predecessors },
      structureLabel: 'Open Set (f = g + h)',
      structureItems: formatOpen(),
      activeLine: 2,
      explanation: `Expand lowest f-score node ${u} (g=${gScore[u]}, f=${fScore[u]}).`,
      targetReached: false,
    });

    if (u === effectiveTarget) {
      const { pathNodeIds, pathEdgeIds } = reconstructPath(
        startId,
        effectiveTarget,
        predecessors,
        edgeLookup
      );
      steps.push({
        currentNodeId: u,
        activeEdgeId: null,
        visitedNodeIds: [...visitedOrder],
        frontierNodeIds: [],
        pathNodeIds,
        pathEdgeIds,
        distances: { ...gScore },
        fScores: { ...fScore },
        predecessors: { ...predecessors },
        structureLabel: 'Open Set (f = g + h)',
        structureItems: formatOpen(),
        activeLine: 3,
        explanation: `A* reached ${effectiveTarget}! Path cost = ${gScore[effectiveTarget]} (${pathNodeIds.join(' → ')}).`,
        targetReached: true,
      });
      return steps;
    }

    for (const edge of adj[u] || []) {
      if (closed.has(edge.to)) continue;
      const tentativeG = gScore[u] + edge.weight;
      if (tentativeG < gScore[edge.to]) {
        gScore[edge.to] = tentativeG;
        const h = heuristic(edge.to);
        fScore[edge.to] = Math.round((tentativeG + h) * 10) / 10;
        predecessors[edge.to] = u;
        openSet.push({ id: edge.to, f: fScore[edge.to] });

        steps.push({
          currentNodeId: u,
          activeEdgeId: edge.edgeId,
          visitedNodeIds: [...visitedOrder],
          frontierNodeIds: getOpenFrontierIds(),
          pathNodeIds: [],
          pathEdgeIds: [],
          distances: { ...gScore },
          fScores: { ...fScore },
          predecessors: { ...predecessors },
          structureLabel: 'Open Set (f = g + h)',
          structureItems: formatOpen(),
          activeLine: 6,
          explanation: `Update ${edge.to} via ${u}: g=${tentativeG}, h=${h} → f=${fScore[edge.to]}.`,
          targetReached: false,
        });
      }
    }
  }

  steps.push({
    currentNodeId: null,
    activeEdgeId: null,
    visitedNodeIds: [...visitedOrder],
    frontierNodeIds: [],
    pathNodeIds: [],
    pathEdgeIds: [],
    distances: { ...gScore },
    fScores: { ...fScore },
    predecessors: { ...predecessors },
    structureLabel: 'Open Set (f = g + h)',
    structureItems: [],
    activeLine: 1,
    explanation: `Open set empty — ${effectiveTarget} is unreachable from ${startId}.`,
    targetReached: false,
  });

  return steps;
}
