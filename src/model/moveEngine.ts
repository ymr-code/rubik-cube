import type { CubeState } from './cubeState';

interface MoveDefinition {
    cp: number[];
    co: number[];
    ep: number[];
    eo: number[];
}

const MOVES: Record<string, MoveDefinition> = {

    U: {
        cp: [3, 0, 1, 2, 4, 5, 6, 7],
        co: [0, 0, 0, 0, 0, 0, 0, 0],

        ep: [3, 0, 1, 2, 4, 5, 6, 7, 8, 9, 10, 11],
        eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    },

    R: {
        cp: [4, 1, 2, 0, 7, 5, 6, 3],
        co: [2, 0, 0, 1, 1, 0, 0, 2],

        ep: [8, 1, 2, 3, 11, 5, 6, 7, 4, 9, 10, 0],
        eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    },

    F: {
        cp: [1, 5, 2, 3, 0, 4, 6, 7],
        co: [1, 2, 0, 0, 2, 1, 0, 0],

        ep: [0, 9, 2, 3, 4, 8, 6, 7, 1, 5, 10, 11],
        eo: [0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0]
    },

    D: {
        cp: [0, 1, 2, 3, 5, 6, 7, 4],
        co: [0, 0, 0, 0, 0, 0, 0, 0],

        ep: [0, 1, 2, 3, 5, 6, 7, 4, 8, 9, 10, 11],
        eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    },

    L: {
        cp: [0, 2, 6, 3, 4, 1, 5, 7],
        co: [0, 1, 2, 0, 0, 2, 1, 0],

        ep: [0, 1, 10, 3, 4, 5, 9, 7, 8, 2, 6, 11],
        eo: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
    },

    B: {
        cp: [0, 1, 3, 7, 4, 5, 2, 6],
        co: [0, 0, 1, 2, 0, 0, 2, 1],

        ep: [0, 1, 2, 11, 4, 5, 6, 10, 8, 9, 3, 7],
        eo: [0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1]
    }
};

function applyPermutation(
    state: number[], permutation: number[]): number[] {
    const result: number[] = [];

    for (let i = 0; i < permutation.length; i++) {
        const fromIndex = permutation[i];
        result[i] = state[fromIndex];
    }

    return result;
}

function applyQuarterTurn(state: CubeState, move: MoveDefinition): CubeState {
    const nextCp = applyPermutation(state.cp, move.cp);
    const nextEp = applyPermutation(state.ep, move.ep);

    const movedCo = applyPermutation(state.co, move.cp);
    const nextCo: number[] = [];
    for (let i = 0; i < movedCo.length; i++) {
        nextCo[i] = (movedCo[i] + move.co[i]) % 3;
    }

    const movedEo = applyPermutation(state.eo, move.ep);
    const nextEo: number[] = [];
    for (let i = 0; i < movedEo.length; i++) {
        nextEo[i] = (movedEo[i] + move.eo[i]) % 2;
    }

    return {
        cp: nextCp,
        co: nextCo,
        ep: nextEp,
        eo: nextEo
    };
}

export function applyMove(
    state: CubeState,
    notation: string
): CubeState {

    const face = notation[0];
    const move = MOVES[face];

    if (!move || !["", "'", "2"].includes(notation.slice(1))) {
        throw new Error(`Invalid move: ${notation}`);
    }

    const turns = notation.includes("2")
        ? 2
        : notation.includes("'")
            ? 3
            : 1;

    let newState = state;

    for (let i = 0; i < turns; i++) {
        newState = applyQuarterTurn(newState, move);
    }

    return newState;
}