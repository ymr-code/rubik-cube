export interface CubeState {
    cp: number[]; // Corner permutation
    co: number[]; // Corner orientation
    ep: number[]; // Edge permutation
    eo: number[]; // Edge orientation
}

export const solvedCube: CubeState = {
    cp: [0, 1, 2, 3, 4, 5, 6, 7],
    co: [0, 0, 0, 0, 0, 0, 0, 0],

    ep: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
    eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
};


export const CORNER_NAMES = [
    "URF", "UFL", "ULB", "UBR",
    "DFR", "DLF", "DBL", "DRB"
];

export const EDGE_NAMES = [
    "UR", "UF", "UL", "UB",
    "DR", "DF", "DL", "DB",
    "FR", "FL", "BL", "BR"
];