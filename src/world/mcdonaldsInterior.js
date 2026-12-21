
import * as THREE from 'three';

export function createMcDonaldsInterior(scene) {
    const restaurant = new THREE.Group();
    restaurant.visible = false;
    scene.add(restaurant);

    const material = (color, roughness = 0.8) =>
        new THREE.MeshStandardMaterial({ color, roughness });

    const floorMat = material(0x777777);
    const wallMat = material(0xd0c9bd);
    const redMat = material(0xb51f24);
    const yellowMat = material(0xffc928);
    const darkMat = material(0x292929);
    const metalMat = material(0x888888, 0.35);
    const glassMat = new THREE.MeshStandardMaterial({
        color: 0x8cc8d8,
        roughness: 0.2,
        metalness: 0.2
    });

    function box(x, y, z, w, h, d, mat) {
        const mesh = new THREE.Mesh(
            new THREE.BoxGeometry(w, h, d),
            mat
        );

        mesh.position.set(x, y, z);
        mesh.castShadow = true;
        mesh.receiveShadow = true;
        restaurant.add(mesh);

        return mesh;
    }

    // Main restaurant floor
    box(0, -0.2, 0, 30, 0.4, 24, floorMat);

    // Main walls, with an opening at the front entrance
    box(-15, 5, 0, 0.4, 10, 24, wallMat);
    box(15, 5, 0, 0.4, 10, 24, wallMat);
    box(0, 5, -12, 30, 10, 0.4, wallMat);

    // Front wall sections leave a doorway in the middle
    box(-9, 5, 12, 12, 10, 0.4, wallMat);
    box(9, 5, 12, 12, 10, 0.4, wallMat);

    // Ceiling
    box(0, 10.2, 0, 30, 0.4, 24, darkMat);

    // Red entrance trim
    box(0, 8.5, 12, 5, 0.4, 0.5, redMat);
    box(-2.3, 2.5, 12, 0.4, 5, 0.5, redMat);
    box(2.3, 2.5, 12, 0.4, 5, 0.5, redMat);

    // Dining tables
    for (const x of [-10, -5, 5, 10]) {
        for (const z of [-7, 2]) {
            box(x, 1.2, z, 3, 0.2, 2, redMat);

            for (const side of [-1, 1]) {
                box(x + side * 1.8, 0.5, z, 0.8, 1, 0.8, yellowMat);
            }
        }
    }

    // McDonald's service counter
    box(0, 1.5, -5, 18, 3, 2, redMat);
    box(0, 3.1, -5, 18, 0.2, 2.2, yellowMat);

    // Kitchen equipment behind counter
    box(-7, 2, -10, 3, 4, 2, metalMat);
    box(-2, 2, -10, 3, 4, 2, metalMat);
    box(4, 2, -10, 4, 4, 2, darkMat);

    // Menu boards
    for (const x of [-5, 0, 5]) {
        box(x, 7, -11.5, 4, 2, 0.2, darkMat);
        box(x, 7, -11.35, 3.5, 1.5, 0.1, yellowMat);
    }

    // Meat room partition on the right
    box(7, 3, -8, 0.3, 6, 8, wallMat);
    box(7, 3, 8, 0.3, 6, 8, wallMat);
    box(11, 3, -12, 8, 6, 0.3, wallMat);

    // Meat room sign
    box(11, 5.5, -11.7, 5, 1, 0.2, redMat);

    // Shelving inside the meat room
    for (const z of [-8, -3, 2, 7]) {
        box(11, 1.5, z, 6, 0.2, 0.5, metalMat);
        box(11, 3.5, z, 6, 0.2, 0.5, metalMat);
    }

    // Ridiculous piles of loose meat
    const meatMat = material(0x963c42);

    for (let i = 0; i < 35; i++) {
        const meat = new THREE.Mesh(
            new THREE.SphereGeometry(
                0.35 + Math.random() * 0.35,
                12,
                8
            ),
            meatMat
        );

        meat.position.set(
            8 + Math.random() * 5,
            0.5 + Math.random() * 1.2,
            -9 + Math.random() * 15
        );

        meat.scale.set(1.4, 0.7, 1);
        meat.castShadow = true;
        restaurant.add(meat);
    }

    // Blowtorch pickup
    const blowtorch = new THREE.Group();

    const handle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.18, 0.18, 1.2, 12),
        darkMat
    );

    handle.rotation.z = Math.PI / 2;
    blowtorch.add(handle);

    const nozzle = new THREE.Mesh(
        new THREE.CylinderGeometry(0.1, 0.16, 0.7, 12),
        metalMat
    );

    nozzle.rotation.z = Math.PI / 2;
    nozzle.position.x = 0.8;
    blowtorch.add(nozzle);

    blowtorch.position.set(-10, 1, 3);
    restaurant.add(blowtorch);

    // Interior lighting
    const light = new THREE.PointLight(0xffe2b0, 100, 45);
    light.position.set(0, 8, 0);
    restaurant.add(light);

    const kitchenLight = new THREE.PointLight(0xffffff, 70, 25);
    kitchenLight.position.set(0, 6, -9);
    restaurant.add(kitchenLight);

    const meatRoomLight = new THREE.PointLight(0xffeeee, 50, 20);
    meatRoomLight.position.set(11, 5, 0);
    restaurant.add(meatRoomLight);

    // Useful positions for the mission logic in main.js
    restaurant.userData = {
        entrance: new THREE.Vector3(0, 0, 12),
        counter: new THREE.Vector3(0, 0, -5),
        meatRoom: new THREE.Vector3(11, 0, 3),
        blowtorch: blowtorch
    };

    return restaurant;
}
