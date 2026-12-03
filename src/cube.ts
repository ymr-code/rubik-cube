
import * as THREE from 'three';

export function createCube() {

    const cubies: THREE.Mesh[] = [];

    const rubiksCube = new THREE.Group();

    
    const geometry = new THREE.BoxGeometry(0.96, 0.96, 0.96);

    
    const black = new THREE.MeshBasicMaterial({ color: 0x151515 });

    
    const materials = [
        new THREE.MeshBasicMaterial({ color: 0x0000ff }), // Sağ
        new THREE.MeshBasicMaterial({ color: 0x00ff00 }), // Sol
        new THREE.MeshBasicMaterial({ color: 0xffffff }), // Üst
        new THREE.MeshBasicMaterial({ color: 0xffff00 }), // Alt
        new THREE.MeshBasicMaterial({ color: 0xff0000 }), // Ön
        new THREE.MeshBasicMaterial({ color: 0xff8800 })  // Arka
    ];

    
    for (let x = -1; x <= 1; x++) {
        for (let y = -1; y <= 1; y++) {
            for (let z = -1; z <= 1; z++) {

                const cubieMaterials = [
                    x === 1 ? materials[0] : black,
                    x === -1 ? materials[1] : black,
                    y === 1 ? materials[2] : black,
                    y === -1 ? materials[3] : black,
                    z === 1 ? materials[4] : black,
                    z === -1 ? materials[5] : black
                ];

                const cubie = new THREE.Mesh(
                    geometry,
                    cubieMaterials
                );

                cubie.position.set(x * 1.02, y * 1.02, z * 1.02);

                rubiksCube.add(cubie);
                cubies.push(cubie);
            }
        }
    }


    function rotateFace(
        axis: THREE.Vector3,
        direction: number,
        angle: number
    ) {

            const layer = cubies.filter(
                cubie => cubie.position.dot(axis) * direction > 0.5
            );

            const rotation = new THREE.Quaternion();
            rotation.setFromAxisAngle(axis, angle);

            for (const cubie of layer) {

                cubie.position.applyAxisAngle(axis, angle);
                cubie.quaternion.premultiply(rotation);

                cubie.position.x = Math.round(cubie.position.x / 1.02) * 1.02;
                cubie.position.y = Math.round(cubie.position.y / 1.02) * 1.02;
                cubie.position.z = Math.round(cubie.position.z / 1.02) * 1.02;
            }
        }


    return {
        rubiksCube,
        cubies,
        rotateFace
    };
}
