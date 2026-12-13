
import { describe, it, expect } from 'vitest';
import { solvedCube } from '../src/model/cubeState';
import { applyMove } from '../src/model/moveEngine';

const faces = ['U', 'R', 'F', 'D', 'L', 'B'];

describe('Move Engine', () => {

     it.each(faces)('%s move applied four times should solve the cube', (face) => {
        let state = solvedCube;

        for (let i = 0; i < 4; i++) {
            state = applyMove(state, face);
        }

        expect(state).toEqual(solvedCube);
    });

     it.each(faces)('%s move followed by its inverse should solve the cube', (face) => {
        let state = applyMove(solvedCube, face);
        state = applyMove(state, `${face}'`);

        expect(state).toEqual(solvedCube);
    });

     it.each(faces)('%s2 should equal two %s moves', (face) => {
        const doubleTurn = applyMove(solvedCube, `${face}2`);

        let twoQuarterTurns = applyMove(solvedCube, face);
        twoQuarterTurns = applyMove(twoQuarterTurns, face);

        expect(doubleTurn).toEqual(twoQuarterTurns);
    });

     it('should not mutate the original cube state', () => {
        const originalState = structuredClone(solvedCube);

        applyMove(solvedCube, 'R');

        expect(solvedCube).toEqual(originalState);
    });

     it.each(['X', 'R3', 'RR', ''])('should reject invalid move notation: "%s"', (move) => {
        expect(() => applyMove(solvedCube, move)).toThrow();
    });

    
});
