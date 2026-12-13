
import { describe, it, expect } from 'vitest';
import { solvedCube } from '../src/model/cubeState';
import { applyMove } from '../src/model/moveEngine';


function getPermutationParity(permutation: number[]): number {
    let inversions = 0;

    for (let i = 0; i < permutation.length; i++) {
        for (let j = i + 1; j < permutation.length; j++) {
            if (permutation[i] > permutation[j]) {
                inversions++;
            }
        }
    }

    return inversions % 2;
}


describe('Cube Invariants', () => {

it('corner and edge permutation parity should always match', () => {
    let state = solvedCube;

    const moves = ['R', 'U', 'F', 'L', 'D', 'B'];

    for (const move of moves) {
        state = applyMove(state, move);
    }

    const cornerParity = getPermutationParity(state.cp);
    const edgeParity = getPermutationParity(state.ep);

    expect(cornerParity).toBe(edgeParity);
});


    it('corner orientation sum should always be divisible by 3', () => {
        let state = solvedCube;

        const moves = ['R', 'U', 'F', 'L', 'D', 'B'];

        for (const move of moves) {
            state = applyMove(state, move);
        }

        const orientationSum = state.co.reduce(
            (sum, orientation) => sum + orientation,
            0
        );

        expect(orientationSum % 3).toBe(0);
    });

    it('edge orientation sum should always be divisible by 2', () => {
        let state = solvedCube;

        const moves = ['R', 'U', 'F', 'L', 'D', 'B'];

        for (const move of moves) {
            state = applyMove(state, move);
        }

        const orientationSum = state.eo.reduce(
            (sum, orientation) => sum + orientation,
            0
        );

        expect(orientationSum % 2).toBe(0);
    });

    

}); 
