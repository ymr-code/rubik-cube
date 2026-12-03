
import { EDGE_NAMES } from '../model/cubeState';
import type { Face } from '../model/edgeQueries';

export type ReferenceFace = 'F' | 'R' | 'B' | 'L';

const FACES: Face[] = ['U', 'D', 'F', 'B', 'R', 'L'];

// For each reference face: local face -> global face.
const TO_GLOBAL: Record<ReferenceFace, Record<Face, Face>> = {
    F: { U: 'U', D: 'D', F: 'F', B: 'B', R: 'R', L: 'L' },
    R: { U: 'U', D: 'D', F: 'R', B: 'L', R: 'B', L: 'F' },
    B: { U: 'U', D: 'D', F: 'B', B: 'F', R: 'L', L: 'R' },
    L: { U: 'U', D: 'D', F: 'L', B: 'R', R: 'F', L: 'B' }
};

function invert(map: Record<Face, Face>): Record<Face, Face> {
    return Object.fromEntries(FACES.map(face => [map[face], face])) as Record<Face, Face>;
}

const TO_LOCAL = Object.fromEntries(
    Object.entries(TO_GLOBAL).map(([ref, map]) => [ref, invert(map)])
) as Record<ReferenceFace, Record<Face, Face>>;

const edgeKey = (faces: string) => [...faces].sort().join('');

const EDGE_INDEX = new Map<string, number>(
    EDGE_NAMES.map((name, i): [string, number] => [edgeKey(name), i])
);

const MOVE_PATTERN = /^([UDFBRL])(['2]?)$/;

export class CoordinateTransformer {

    private reference: ReferenceFace;

    constructor(reference: ReferenceFace = 'F') {
        this.reference = reference;
    }

    public setReferenceFace(face: ReferenceFace): void {
        this.reference = face;
    }

    public toGlobalFace(face: Face): Face {
        return TO_GLOBAL[this.reference][face];
    }

    public toLocalFace(face: Face): Face {
        return TO_LOCAL[this.reference][face];
    }

    public toGlobalMove(move: string): string {
        const match = MOVE_PATTERN.exec(move);
        if (!match) throw new Error(`Invalid move: ${move}`);

        return this.toGlobalFace(match[1] as Face) + match[2];
    }

    public toGlobalEdgePosition(localPosition: number): number {
        return this.mapEdgePosition(localPosition, face => this.toGlobalFace(face));
    }

    public toLocalEdgePosition(globalPosition: number): number {
        return this.mapEdgePosition(globalPosition, face => this.toLocalFace(face));
    }

    private mapEdgePosition(position: number, mapFace: (face: Face) => Face): number {
        const name = EDGE_NAMES[position];
        if (!name) throw new Error(`Invalid edge position: ${position}`);

        const mapped = [...name].map(face => mapFace(face as Face)).join('');
        const index = EDGE_INDEX.get(edgeKey(mapped));
        if (index === undefined) throw new Error(`Invalid edge: ${mapped}`);

        return index;
    }
}