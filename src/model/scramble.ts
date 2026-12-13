const FACES = ['U', 'D', 'R', 'L', 'F', 'B'];
const AXIS: Record<string, number> = { U: 0, D: 0, R: 1, L: 1, F: 2, B: 2 };
const SUFFIXES = ['', "'", '2'];

// Random scramble without wasted moves: no same face twice in a row,
// and no third move on an axis after two moves on it (R L R).
export function generateScramble(
    length = 20,
    random: () => number = Math.random
): string[] {
    const moves: string[] = [];

    while (moves.length < length) {
        const face = FACES[Math.floor(random() * FACES.length)];
        const last = moves.at(-1)?.[0];
        const before = moves.at(-2)?.[0];

        if (face === last) continue;
        if (last && before && AXIS[last] === AXIS[before] && AXIS[face] === AXIS[last]) continue;

        moves.push(face + SUFFIXES[Math.floor(random() * SUFFIXES.length)]);
    }

    return moves;
}
