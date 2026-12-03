
import { describe, it, expect } from 'vitest';
import { solvedCube, type CubeState } from '../src/model/cubeState';
import { applyMove } from '../src/model/moveEngine';

function invertMove(move: string): string {
    if (move.endsWith('2')) return move;
    if (move.endsWith("'")) return move[0];
    return `${move}'`;
}

function applyMoves(state: CubeState, moves: string[]): CubeState {
    let result = state;

    for (const move of moves) {
        result = applyMove(result, move);
    }

    return result;
}

describe('Move Sequence Tests', () => {

    it('a move sequence followed by its inverse should solve the cube', () => {
        const moves = ['R', 'U', 'F2', "L'", 'D', 'B'];

        const inverseMoves = moves
            .slice()
            .reverse()
            .map(invertMove);

        let state = applyMoves(solvedCube, moves);
        state = applyMoves(state, inverseMoves);

        expect(state).toEqual(solvedCube);
    });

});
