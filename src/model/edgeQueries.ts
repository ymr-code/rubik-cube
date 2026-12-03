import { EDGE_NAMES, type CubeState } from './cubeState';

export type Face = 'U' | 'D' | 'F' | 'B' | 'R' | 'L';

// Global face that the edge's primary sticker (the U/D colour, e.g. white) is on.
// eo 0 -> first letter of the position name, eo 1 -> second letter.
export function stickerFace(state: CubeState, edgeId: number): Face {
    const position = state.ep.indexOf(edgeId);
    return EDGE_NAMES[position][state.eo[position]] as Face;
}