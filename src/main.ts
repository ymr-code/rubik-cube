
import * as THREE from 'three';
import './style.css';
import { createCube } from './cube';
import { AnimationController } from './animation';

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


const { rubiksCube, cubies } = createCube();


const animation = new AnimationController(rubiksCube, cubies);

rubiksCube.rotation.x = -0.5;
rubiksCube.rotation.y = 0.6;

scene.add(rubiksCube);


function makeMove(move: string) {
    animation.startMove(move);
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
});

renderer.domElement.addEventListener('pointerup', () => {
    isDragging = false;
});

renderer.domElement.addEventListener('pointerleave', () => {
    isDragging = false;
});

 
let previousTime = 0;

function animate(time: number) {

    requestAnimationFrame(animate);

    const deltaTime = previousTime === 0
        ? 0
        : Math.min((time - previousTime) / 1000, 0.05);

    previousTime = time;

    animation.update(deltaTime);

    renderer.render(scene, camera);
}

requestAnimationFrame(animate);