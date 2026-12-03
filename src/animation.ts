
import * as THREE from 'three';

export class AnimationController {

    private rubiksCube: THREE.Group;
    private cubies: THREE.Mesh[];

    private rotatingGroup: THREE.Group | null = null;

    private rotationAxis = new THREE.Vector3();

    private targetAngle = 0;
    private currentAngle = 0;

    private rotationSpeed = Math.PI;

    constructor(rubiksCube: THREE.Group, cubies: THREE.Mesh[]) {

        this.rubiksCube = rubiksCube;
        this.cubies = cubies;

    }

    public startMove(move: string) {
        
    if (this.rotatingGroup !== null) {
        return;
    }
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
                return;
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

    public update(deltaTime: number) {

        if (this.rotatingGroup === null) {
            return;
        }

        const remaining = this.targetAngle - this.currentAngle;

        const step = Math.sign(remaining) *
            Math.min(
                Math.abs(remaining),
                this.rotationSpeed * deltaTime
            );

        this.currentAngle += step;

        this.rotatingGroup.quaternion.setFromAxisAngle(
            this.rotationAxis,
            this.currentAngle
        );

        if (Math.abs(remaining) <= Math.abs(step)) {

            this.rotatingGroup.quaternion.setFromAxisAngle(
                this.rotationAxis,
                this.targetAngle
            );

            for (const cubie of [...this.rotatingGroup.children]) {
                this.rubiksCube.attach(cubie);
            }

            this.rubiksCube.remove(this.rotatingGroup);

            this.rotatingGroup = null;

        }

    }

}
