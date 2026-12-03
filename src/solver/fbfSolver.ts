import { EDGE_NAMES, type CubeState } from '../model/cubeState';
import { applyMove } from '../model/moveEngine';
import { stickerFace } from '../model/edgeQueries';
import { CoordinateTransformer, type ReferenceFace } from './coordinateTransformer';

const CROSS_EDGES = [0, 1, 2, 3]; // UR, UF, UL, UB (white on U)
const REFERENCE_FACES: ReferenceFace[] = ['F', 'R', 'B', 'L'];

// Priority of the target's local position, and the local moves that bring it to FR.
const PRIORITY = ['FR', 'UF', 'DF', 'FL'];
const PREPARATION: Record<string, string[]> = {
    FR: [],
    UF: ['F'],
    DF: ["F'"],
    FL: ['F2']
};

// Target at local FR, its home slot at local UF.
const INSERT_WHITE_FRONT = ["U'", 'R', 'U'];
const INSERT_WHITE_RIGHT = ["F'"];

const U_TURNS: string[][] = [[], ['U'], ['U2'], ["U'"]];
const uTurns = (quarters: number) => U_TURNS[((quarters % 4) + 4) % 4];

const QUARTERS: Record<string, number> = { '': 1, '2': 2, "'": 3 };
const SUFFIX = ['', '', '2', "'"];

interface Target {
    edgeId: number;
    reference: ReferenceFace;
    position: string; // local position under that reference
}

export class FBFSolver {

    private state: CubeState;
    private solution: string[] = [];
    private frame = new CoordinateTransformer();
    private solvedEdges = new Set<number>();

    constructor(initialState: CubeState) {
        this.state = structuredClone(initialState);
    }

    public getSolution(): string[] {
        return [...this.solution];
    }

    public solveCross(): void {
        this.solvedEdges = new Set(CROSS_EDGES.filter(id => this.isSolved(id)));

        while (this.solvedEdges.size < CROSS_EDGES.length) {
            this.solveEdge(this.pickTarget());
        }
    }

    // Best (edge, reference face) pair by position priority, then edge id.
    private pickTarget(): Target {
        let best: Target | undefined;
        let bestPriority = Infinity;

        for (const edgeId of CROSS_EDGES) {
            if (this.solvedEdges.has(edgeId)) continue;

            for (const reference of REFERENCE_FACES) {
                const position = this.localPosition(edgeId, reference);
                const priority = PRIORITY.indexOf(position);

                if (priority !== -1 && priority < bestPriority) {
                    best = { edgeId, reference, position };
                    bestPriority = priority;
                }
            }
        }

        if (!best) throw new Error('No target found');
        return best;
    }

    private solveEdge({ edgeId, reference, position }: Target): void {
        this.frame.setReferenceFace(reference);

        // Turn the U layer so the target's home slot is at local UF.
        const align = 1 - this.frame.toLocalEdgePosition(edgeId);
        const inULayer = position === 'UF';

        // A target in the U layer has to leave it before the layer is turned.
        if (inULayer) this.apply(PREPARATION[position]);
        this.apply(uTurns(align));
        if (!inULayer) this.apply(PREPARATION[position]);

        this.apply(this.insertion(edgeId));
        this.apply(uTurns(-align));

        this.solvedEdges.add(edgeId);
        this.checkCross();
    }

    private insertion(edgeId: number): string[] {
        const face = this.frame.toLocalFace(stickerFace(this.state, edgeId));

        if (face === 'F') return INSERT_WHITE_FRONT;
        if (face === 'R') return INSERT_WHITE_RIGHT;

        throw new Error(`Edge ${EDGE_NAMES[edgeId]} not at FR: white is on local ${face}`);
    }

    private localPosition(edgeId: number, reference: ReferenceFace): string {
        this.frame.setReferenceFace(reference);
        const globalPosition = this.state.ep.indexOf(edgeId);

        return EDGE_NAMES[this.frame.toLocalEdgePosition(globalPosition)];
    }

    private apply(localMoves: string[]): void {
        for (const move of localMoves) {
            const globalMove = this.frame.toGlobalMove(move);

            this.record(globalMove);
            this.state = applyMove(this.state, globalMove);
        }
    }

    // Adds a move to the solution, merging it with a previous move of the same face.
    private record(move: string): void {
        const last = this.solution.at(-1);

        if (!last || last[0] !== move[0]) {
            this.solution.push(move);
            return;
        }

        this.solution.pop();
        const quarters = (QUARTERS[last.slice(1)] + QUARTERS[move.slice(1)]) % 4;
        if (quarters) this.solution.push(move[0] + SUFFIX[quarters]);
    }

    private isSolved(edgeId: number): boolean {
        const position = this.state.ep.indexOf(edgeId);
        return position === edgeId && this.state.eo[position] === 0;
    }

    // DEBUG: target solved and earlier edges preserved. Remove when trusted.
    private checkCross(): void {
        for (const id of this.solvedEdges) {
            if (!this.isSolved(id)) {
                throw new Error(
                    `Edge ${EDGE_NAMES[id]} is not solved. Moves: ${this.solution.join(' ')}`
                );
            }
        }
    }
}