
import * as THREE from 'three';
import './style.css';
import { createCube } from './cube';

 const scene = new THREE.Scene();

 const camera = new THREE.PerspectiveCamera(
    75,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);

camera.position.set(0, 0, 5);
camera.lookAt(0, 0, 0);

 const renderer = new THREE.WebGLRenderer();

renderer.setSize(window.innerWidth, window.innerHeight);
document.body.appendChild(renderer.domElement);

 const { rubiksCube, cubies, rotateFace } = createCube();

rubiksCube.rotation.x = -0.5;
rubiksCube.rotation.y = 0.6;

scene.add(rubiksCube);

 function makeMove(move: string) {

    const face = move[0];
    const isPrime = move.includes("'");
    const isDouble = move.includes("2");

    let axis: THREE.Vector3;
    let direction: number;

    switch (face) {

        case "R":
            axis = new THREE.Vector3(1, 0, 0);
            direction = 1;
            break;

        case "L":
            axis = new THREE.Vector3(1, 0, 0);
            direction = -1;
            break;

        case "U":
            axis = new THREE.Vector3(0, 1, 0);
            direction = 1;
            break;

        case "D":
            axis = new THREE.Vector3(0, 1, 0);
            direction = -1;
            break;

        case "F":
            axis = new THREE.Vector3(0, 0, 1);
            direction = 1;
            break;

        case "B":
            axis = new THREE.Vector3(0, 0, 1);
            direction = -1;
            break;

        default:
            return;
    }

    let angle = direction === 1 ? -Math.PI / 2 : Math.PI / 2;

    if (isPrime) {
        angle *= -1;
    }

    if (isDouble) {
        angle = Math.PI;
    }

    rotateFace(axis, direction, angle);

    renderer.render(scene, camera);
}

const controls = document.createElement("div");
controls.id = "controls";

const faces = ["R", "L", "U", "D", "F", "B"];

for (const face of faces) {

    const row = document.createElement("div");
    row.className = "button-row";

    for (const move of [face, face + "'", face + "2"]) {

        const button = document.createElement("button");

        button.textContent = move;

        button.addEventListener("click", () => {
            makeMove(move);
        });

        row.appendChild(button);
    }

    controls.appendChild(row);
}

document.body.appendChild(controls);

let isDragging = false;

let previousMouseX = 0;
let previousMouseY = 0;

renderer.domElement.addEventListener('pointerdown', (event) => {

    isDragging = true;

    previousMouseX = event.clientX;
    previousMouseY = event.clientY;
});

renderer.domElement.addEventListener('pointermove', (event) => {

    if (!isDragging) return;

    const deltaX = event.clientX - previousMouseX;
    const deltaY = event.clientY - previousMouseY;

    rubiksCube.rotation.y += deltaX * 0.01;
    rubiksCube.rotation.x += deltaY * 0.01;

    previousMouseX = event.clientX;
    previousMouseY = event.clientY;

    renderer.render(scene, camera);
});

renderer.domElement.addEventListener('pointerup', () => {
    isDragging = false;
});

renderer.domElement.addEventListener('pointerleave', () => {
    isDragging = false;
});

renderer.render(scene, camera);

console.log("Küçük küp sayısı:", cubies.length);
