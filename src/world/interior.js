
import * as THREE from 'three';

export function createInterior(scene) {
    const room = new THREE.Group();
    room.visible = false;
    scene.add(room);

    const material = (color) =>
        new THREE.MeshStandardMaterial({ color });

    const floorMat = material(0x79533b);
    const wallMat = material(0xd8c7a8);
    const trimMat = material(0x593a2a);
    const redMat = material(0x8c2028);
    const greenMat = material(0x245b36);
    const whiteMat = material(0xf1e8d8);

    function box(x, y, z, w, h, d, mat) {
        const mesh = new THREE.Mesh(
            new THREE.BoxGeometry(w, h, d),
            mat
        );
        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        room.add(mesh);
        return mesh;
    }

    // Wooden floor
    box(0, -0.15, 0, 20, 0.3, 14, floorMat);

    // Walls, with an opening for the front door
    box(-10, 2.5, 0, 0.3, 5, 14, wallMat);
    box(10, 2.5, 0, 0.3, 5, 14, wallMat);
    box(0, 2.5, -7, 20, 5, 0.3, wallMat);

    box(-6, 2.5, 7, 8, 5, 0.3, wallMat);
    box(6, 2.5, 7, 8, 5, 0.3, wallMat);

    // Door frame
    box(0, 4.3, 7, 3.8, 0.3, 0.4, trimMat);
    box(-1.7, 2, 7, 0.3, 4, 0.4, trimMat);
    box(1.7, 2, 7, 0.3, 4, 0.4, trimMat);

    // Windows
    const windowMat = new THREE.MeshStandardMaterial({
        color: 0xffc56b,
        emissive: 0xff9d35,
        emissiveIntensity: 0.7
    });

    box(-9.8, 2.8, -3, 0.1, 2, 3, windowMat);
    box(9.8, 2.8, -3, 0.1, 2, 3, windowMat);

    // Living room rug
    box(0, 0.02, -1, 8, 0.08, 5, redMat);

    // Sofa
    box(-4, 0.8, -2, 4, 1, 1.5, redMat);
    box(-4, 1.5, -2.6, 4, 1.2, 0.35, redMat);

    // Coffee table
    box(0, 0.8, -1.5, 3, 0.2, 1.5, trimMat);
    box(0, 0.4, -1.5, 0.2, 0.8, 0.2, trimMat);
    // Portable radio
const radioMat = material(0x252525);
const radioDetail = material(0xaaaaaa);

// Main radio body
box(0, 1.2, -1.5, 1.4, 0.55, 0.5, radioMat);

// Speaker grille
const speaker = new THREE.Mesh(
    new THREE.CircleGeometry(0.17, 24),
    radioDetail
);
speaker.position.set(-0.35, 1.2, -1.235);
room.add(speaker);

// Radio tuning dial
const dial = new THREE.Mesh(
    new THREE.CircleGeometry(0.1, 20),
    material(0xe4b84c)
);
dial.position.set(0.35, 1.2, -1.235);
room.add(dial);

// Antenna
const antenna = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 0.9, 8),
    radioDetail
);
antenna.position.set(0.5, 1.85, -1.5);
antenna.rotation.z = -0.35;
room.add(antenna);

    // Christmas tree
    const trunk = new THREE.Mesh(
        new THREE.CylinderGeometry(0.25, 0.35, 1, 8),
        trimMat
    );
    trunk.position.set(6, 0.5, -3);
    room.add(trunk);

    for (let i = 0; i < 3; i++) {
        const layer = new THREE.Mesh(
            new THREE.ConeGeometry(1.8 - i * 0.35, 2.2, 8),
            greenMat
        );
        layer.position.set(6, 1.7 + i * 1.2, -3);
        layer.castShadow = true;
        room.add(layer);
    }

    // Tree decorations
    for (let i = 0; i < 12; i++) {
        const ornament = new THREE.Mesh(
            new THREE.SphereGeometry(0.13, 8, 8),
            i % 2 === 0 ? redMat : whiteMat
        );

        const angle = i * 2.4;
        ornament.position.set(
            6 + Math.cos(angle) * 1.1,
            1.2 + (i % 4) * 0.8,
            -3 + Math.sin(angle) * 1.1
        );

        room.add(ornament);
    }

    // Fireplace
    box(0, 1.5, -6.5, 4, 3, 0.7, trimMat);
    box(0, 0.6, -6.05, 2.2, 1.2, 0.2, material(0x242020));

    const fire = new THREE.Mesh(
        new THREE.ConeGeometry(0.65, 1.1, 6),
        new THREE.MeshBasicMaterial({ color: 0xff6b16 })
    );
    fire.position.set(0, 0.8, -5.8);
    room.add(fire);

    // Warm interior lighting
    const light = new THREE.PointLight(0xffd19a, 45, 35);
    light.position.set(0, 4, 0);
    room.add(light);

    return room;
}
