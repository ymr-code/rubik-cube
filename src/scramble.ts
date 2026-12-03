
const moves = [
    "R", "R'", "R2",
    "L", "L'", "L2",
    "U", "U'", "U2",
    "D", "D'", "D2",
    "F", "F'", "F2",
    "B", "B'", "B2"
];

export function scramble(makeMove: (move: string) => void) {

    const scrambleSequence: string[] = [];

    let previousFace = "";

    for (let i = 0; i < 20; i++) {

        let randomMove: string;

        do {
            const randomIndex = Math.floor(Math.random() * moves.length);
            randomMove = moves[randomIndex];

        } while (randomMove[0] === previousFace);

        previousFace = randomMove[0];

        scrambleSequence.push(randomMove);

        makeMove(randomMove);
    }

    return scrambleSequence;
}
