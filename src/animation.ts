import * as THREE from 'three';

const SPACING = 1.02;

export const NORMAL_SPEED = Math.PI;     // rad/s: a quarter turn takes 0.5 s
export const FAST_SPEED = Math.PI * 6;   // used for scrambling

interface QueuedMove {
    move: string;
    speed: number;
    onDone?: () => void;
}

export class AnimationController {

    private rubiksCube: THREE.Group;
    private cubies: THREE.Mesh[];

    private rotatingGroup: THREE.Group | null = null;

    private rotationAxis = new THREE.Vector3();

    private targetAngle = 0;
    private currentAngle = 0;

    private rotationSpeed = NORMAL_SPEED;
    private onDone: (() => void) | undefined;

    private queue: QueuedMove[] = [];

    constructor(rubiksCube: THREE.Group, cubies: THREE.Mesh[]) {

        this.rubiksCube = rubiksCube;
        this.cubies = cubies;

    }

    // True while a move is turning or moves are waiting in the queue.
    public get busy(): boolean {
        return this.rotatingGroup !== null || this.queue.length > 0;
    }

    // Queues the moves; resolves once the last one has finished.
    public play(moves: string[], speed = NORMAL_SPEED): Promise<void> {

        return new Promise(resolve => {

            if (moves.length === 0) {
                resolve();
                return;
            }

            moves.forEach((move, i) => {
                this.queue.push({
                    move,
                    speed,
                    onDone: i === moves.length - 1 ? resolve : undefined
                });
            });

        });

    }

    public update(deltaTime: number) {

        if (this.rotatingGroup === null) {
            this.startNext();
        }

        const group = this.rotatingGroup;

        if (group === null) {
            return;
        }

        const remaining = this.targetAngle - this.currentAngle;

        const step = Math.sign(remaining) *
            Math.min(
                Math.abs(remaining),
                this.rotationSpeed * deltaTime
            );

        this.currentAngle += step;

        group.quaternion.setFromAxisAngle(
            this.rotationAxis,
            this.currentAngle
        );

        if (Math.abs(remaining) <= Math.abs(step)) {
            this.finishMove(group);
        }

    }

    private startNext() {

        const next = this.queue.shift();

        if (!next) {
            return;
        }

        this.rotationSpeed = next.speed;
        this.onDone = next.onDone;

        this.beginMove(next.move);

    }

    private beginMove(move: string) {

        const face = move[0];

        let direction: number;

        switch (face) {

            case "R":
                this.rotationAxis.set(1, 0, 0);
                direction = 1;
                break;

            case "L":
                this.rotationAxis.set(1, 0, 0);
                direction = -1;
                break;

            case "U":
                this.rotationAxis.set(0, 1, 0);
                direction = 1;
                break;

            case "D":
                this.rotationAxis.set(0, 1, 0);
                direction = -1;
                break;

            case "F":
                this.rotationAxis.set(0, 0, 1);
                direction = 1;
                break;

            case "B":
                this.rotationAxis.set(0, 0, 1);
                direction = -1;
                break;

            default:
                throw new Error(`Invalid move: ${move}`);
        }

        let angle = direction === 1 ? -Math.PI / 2 : Math.PI / 2;

        if (move.includes("'")) {
            angle *= -1;
        }

        if (move.includes("2")) {
            angle = Math.PI;
        }

        this.targetAngle = angle;
        this.currentAngle = 0;

        const layer = this.cubies.filter(
            cubie => cubie.position.dot(this.rotationAxis) * direction > 0.5
        );

        const group = new THREE.Group();
        this.rotatingGroup = group;

        this.rubiksCube.add(group);

        for (const cubie of layer) {
            group.attach(cubie);
        }

    }

    private finishMove(group: THREE.Group) {

        group.quaternion.setFromAxisAngle(
            this.rotationAxis,
            this.targetAngle
        );

        for (const cubie of [...group.children]) {
            this.rubiksCube.attach(cubie);

            // Remove floating point drift so it can't build up over many moves.
            cubie.position.set(
                Math.round(cubie.position.x / SPACING) * SPACING,
                Math.round(cubie.position.y / SPACING) * SPACING,
                Math.round(cubie.position.z / SPACING) * SPACING
            );
            cubie.quaternion.normalize();
        }

        this.rubiksCube.remove(group);

        this.rotatingGroup = null;

        const onDone = this.onDone;
        this.onDone = undefined;
        onDone?.();

    }

}