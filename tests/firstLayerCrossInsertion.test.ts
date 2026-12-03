
import { describe, it, expect } from 'vitest';
import { solvedCube } from '../src/model/cubeState';
import { applyMove } from '../src/model/moveEngine';

function createTestState(orientation: number) {
    const state = {
        cp: [...solvedCube.cp],
        co: [...solvedCube.co],
        ep: [...solvedCube.ep],
        eo: [...solvedCube.eo]
    };

    // Move the white-green edge from UF to FR.
    [state.ep[1], state.ep[8]] = [state.ep[8], state.ep[1]];

    // Keep the edge orientation sum valid.
    state.eo[1] = orientation;
    state.eo[8] = orientation;

    return state;
}

function applySequence(
    initialState: ReturnType<typeof createTestState>,
    moves: string[]
) {
    let state = initialState;

    for (const move of moves) {
        state = applyMove(state, move);
    }

    return state;
}

describe('First Layer Cross - Edge Insertion', () => {

    it('should insert the edge when white faces Front', () => {
        const initialState = createTestState(0);

        const result = applySequence(initialState, ["U'", 'R']);

        expect(result.ep[1]).toBe(1);
        expect(result.eo[1]).toBe(0);

        // Previously solved cross edges must remain solved.
        expect(result.ep[0]).toBe(0);
        expect(result.ep[2]).toBe(2);
        expect(result.ep[3]).toBe(3);
    });

    it('should insert the edge when white faces Right', () => {
        const initialState = createTestState(1);

        const result = applySequence(initialState, ['F']);

        expect(result.ep[1]).toBe(1);
        expect(result.eo[1]).toBe(0);

        // Previously solved cross edges must remain solved.
        expect(result.ep[0]).toBe(0);
        expect(result.ep[2]).toBe(2);
        expect(result.ep[3]).toBe(3);
    });
});
