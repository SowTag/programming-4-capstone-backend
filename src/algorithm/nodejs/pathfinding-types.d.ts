import type { Point as Node } from '../../types/point';

export type GetNeighborsFn = (node: Node) => Node[];

export type CostFn = (a: Node, b: Node) => number;

export type HeuristicFn = (a: Node, b: Node) => number;

export interface PathfindingStats {
    nodesVisited: number;
    timeTakenMs: number;
    pathLength: number;
    totalCost: number;
}

export interface PathfindingResult {
    path: Node[] | null;
    stats: PathfindingStats;
}
