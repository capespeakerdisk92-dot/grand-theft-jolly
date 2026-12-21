
import * as THREE from 'three';

export function createObstacleCourse(scene) {
    const course = new THREE.Group();
    course.visible = false;
    scene.add(course);

    const material = (color) =>
        new THREE.MeshStandardMaterial({ color });

    const wall = material(0x344052);
    const floor = material(0x687078);
    const red = material(0xb52b32);
    const green = material(0x247342);
    const gold = material(0xe4b84c);
    const white = material(0xf1eee4);

    function box(x, y, z, w, h, d, mat) {
        const mesh = new THREE.Mesh(
            new THREE.BoxGeometry(w, h, d),
            mat
        );

        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        course.add(mesh);

        return mesh;
    }

    // Training facility floor
    box(0, -0.5, 0, 40, 1, 60, floor);

    // Facility walls
    box(-20, 8, 0, 1, 16, 60, wall);
    box(20, 8, 0, 1, 16, 60, wall);
    box(0, 8, -30, 40, 16, 1, wall);
    box(0, 8, 30, 40, 16, 1, wall);

    // Starting platform
    box(0, 0.5, 23, 12, 1, 8, green);

    // First jump: low platforms
    box(-5, 2, 14, 5, 1, 4, red);
    box(4, 4, 7, 5, 1, 4, gold);

    // Second jump: higher platforms
    box(-5, 6, -1, 5, 1, 4, green);
    box(5, 9, -9, 5, 1, 4, red);

    // Final high jump
    box(-3, 13, -19, 7, 1, 5, gold);

    // Finish platform
    box(5, 14, -26, 10, 1, 5, green);

    // Christmas decorations
    for (let i = 0; i < 8; i++) {
        const light = new THREE.Mesh(
            new THREE.SphereGeometry(0.35, 12, 12),
            material(i % 2 === 0 ? 0xff3333 : 0x33ff77)
        );

        light.position.set(-17, 14, 24 - i * 7);
        course.add(light);
    }

    // Finish sign
    const sign = box(5, 17, -29, 9, 3, 0.4, red);
    // Kevin's grand prize: bucket of kerosene
const bucketMaterial = material(0x252b35);
const keroseneMaterial = material(0xd6a52e);

const bucket = new THREE.Mesh(
    new THREE.CylinderGeometry(0.8, 0.65, 1.5, 16),
    bucketMaterial
);

bucket.position.set(5, 15.75, -26);
bucket.castShadow = true;
course.add(bucket);

// Golden kerosene inside the bucket
const kerosene = new THREE.Mesh(
    new THREE.CylinderGeometry(0.68, 0.68, 0.15, 16),
    keroseneMaterial
);

kerosene.position.set(5, 16.5, -26);
course.add(kerosene);

// Bucket handle
const handle = new THREE.Mesh(
    new THREE.TorusGeometry(0.65, 0.06, 8, 20, Math.PI),
    material(0xaaaaaa)
);

handle.position.set(5, 16.45, -26);
handle.rotation.z = Math.PI;
course.add(handle);

    const light = new THREE.PointLight(0xffd28a, 30, 45);
    light.position.set(0, 12, 0);
    course.add(light);

    return {
        group: course,

        // Platform coordinates and dimensions for collision detection
        platforms: [
    { x: 0, y: 1, z: 23, w: 12, d: 8 },
    { x: -5, y: 2.5, z: 14, w: 5, d: 4 },
    { x: 4, y: 4.5, z: 7, w: 5, d: 4 },
    { x: -5, y: 6.5, z: -1, w: 5, d: 4 },
    { x: 5, y: 9.5, z: -9, w: 5, d: 4 },
    { x: -3, y: 13.5, z: -19, w: 7, d: 5 },
    { x: 5, y: 14.5, z: -26, w: 10, d: 5 }
]
    };
}
  