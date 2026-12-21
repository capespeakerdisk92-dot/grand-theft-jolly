
import * as THREE from 'three';

export function createCity(scene) {
    // Snow-covered ground
    const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(300, 300),
        new THREE.MeshStandardMaterial({ color: 0xe5edf3 })
    );

    ground.rotation.x = -Math.PI / 2;
    ground.receiveShadow = true;
    scene.add(ground);

    // Main road
    const road = new THREE.Mesh(
        new THREE.BoxGeometry(16, 0.12, 300),
        new THREE.MeshStandardMaterial({ color: 0x343b43 })
    );

    road.position.y = 0.06;
    scene.add(road);

    // Snowy road markings
    for (let z = -140; z < 150; z += 12) {
        const line = new THREE.Mesh(
            new THREE.BoxGeometry(0.25, 0.03, 5),
            new THREE.MeshStandardMaterial({ color: 0xf4f4e9 })
        );

        line.position.set(0, 0.14, z);
        scene.add(line);
    }

    // Houses
    for (let z = -100; z <= 100; z += 35) {
        createHouse(scene, -25, z, z === 5);
        createHouse(scene, 25, z, false);
    }

    // McDonald's restaurant
    createMcDonalds(scene, -45, -120);

    // Snowfall
    const snowGeometry = new THREE.BufferGeometry();
    const snowPositions = [];

    for (let i = 0; i < 1800; i++) {
        snowPositions.push(
            (Math.random() - 0.5) * 200,
            Math.random() * 65,
            (Math.random() - 0.5) * 200
        );
    }

    snowGeometry.setAttribute(
        'position',
        new THREE.Float32BufferAttribute(snowPositions, 3)
    );

    const snow = new THREE.Points(
        snowGeometry,
        new THREE.PointsMaterial({
            color: 0xffffff,
            size: 0.3
        })
    );

    scene.add(snow);

    return snow;
}

function createHouse(scene, x, z, isMcCallister = false) {
    const house = new THREE.Group();

    const body = new THREE.Mesh(
        new THREE.BoxGeometry(17, 10, 13),
        new THREE.MeshStandardMaterial({
            color: isMcCallister ? 0x8b3028 : 0x9c6c50
        })
    );

    body.position.y = 5;
    body.castShadow = true;
    house.add(body);

    const roof = new THREE.Mesh(
        new THREE.ConeGeometry(12, 7, 4),
        new THREE.MeshStandardMaterial({
            color: isMcCallister ? 0x24452f : 0x45434a
        })
    );

    roof.rotation.y = Math.PI / 4;
    roof.position.y = 12;
    roof.scale.set(1, 1, 0.8);
    house.add(roof);

    const door = new THREE.Mesh(
        new THREE.BoxGeometry(2.5, 5, 0.3),
        new THREE.MeshStandardMaterial({ color: 0x542b1d })
    );

    door.position.set(0, 2.5, 6.6);
    house.add(door);

    const snowRoof = new THREE.Mesh(
        new THREE.BoxGeometry(18, 0.35, 14),
        new THREE.MeshStandardMaterial({ color: 0xffffff })
    );

    snowRoof.position.y = 9.9;
    house.add(snowRoof);

    house.position.set(x, 0, z);
    scene.add(house);
}

function createMcDonalds(scene, x, z) {
    const building = new THREE.Group();

    // Main restaurant
    const body = new THREE.Mesh(
        new THREE.BoxGeometry(22, 9, 18),
        new THREE.MeshStandardMaterial({ color: 0xb8b0a5 })
    );

    body.position.y = 4.5;
    building.add(body);

    // Flat roof
    const roof = new THREE.Mesh(
        new THREE.BoxGeometry(23, 0.8, 19),
        new THREE.MeshStandardMaterial({ color: 0x333333 })
    );

    roof.position.y = 9.4;
    building.add(roof);

    // Red sign
    const sign = new THREE.Mesh(
        new THREE.BoxGeometry(13, 2.5, 0.4),
        new THREE.MeshStandardMaterial({ color: 0xb51f24 })
    );

    sign.position.set(0, 7, 9.2);
    building.add(sign);

    // Golden arches
    const archMaterial = new THREE.MeshStandardMaterial({
        color: 0xffc928,
        metalness: 0.2
    });

    const leftArch = new THREE.Mesh(
        new THREE.TorusGeometry(1.5, 0.25, 8, 24, Math.PI),
        archMaterial
    );

    leftArch.position.set(-1, 5.7, 9.4);
    leftArch.rotation.z = Math.PI;

    const rightArch = leftArch.clone();
    rightArch.position.x = 1;

    building.add(leftArch);
    building.add(rightArch);

    // Entrance doors
    const door = new THREE.Mesh(
        new THREE.BoxGeometry(3, 5, 0.3),
        new THREE.MeshStandardMaterial({ color: 0x263b48 })
    );

    door.position.set(0, 2.5, 9.2);
    building.add(door);

    // Front windows
    const windowMaterial = new THREE.MeshStandardMaterial({
        color: 0x8cc8d8,
        metalness: 0.2,
        roughness: 0.2
    });

    for (const windowX of [-7, 7]) {
        const window = new THREE.Mesh(
            new THREE.BoxGeometry(5, 4, 0.25),
            windowMaterial
        );

        window.position.set(windowX, 4.5, 9.2);
        building.add(window);
    }

    building.position.set(x, 0, z);
    scene.add(building);
}
