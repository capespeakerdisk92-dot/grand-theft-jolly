
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export function startMission2(startPrologue) {
    // Hide the existing Chapter 1 game
    document.querySelectorAll('body > canvas').forEach(canvas => {
        canvas.style.display = 'none';
    });

    const oldInventory = document.getElementById('inventory');
    const oldPrompt = document.getElementById('interaction-prompt');
    const oldMission = document.querySelector('[style*="border-left: 4px solid"]');

    if (oldInventory) oldInventory.style.display = 'none';
    if (oldPrompt) oldPrompt.style.display = 'none';
    if (oldMission) oldMission.style.display = 'none';

    let active = true;
    let working = false;
    let order = 1;
    let money = 0;
    let orderTime = 120;
    let meatCollected = false;
    let blowtorchCollected = false;
    let carryingMeat = false;
    let noise = 0;
    let blackHoleStarted = false;
    let insideRestaurant = false;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x25252b);

    const camera = new THREE.PerspectiveCamera(
        70, window.innerWidth / window.innerHeight, 0.1, 500
    );

    camera.position.set(0, 7, 12);

    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    document.body.appendChild(renderer.domElement);

    scene.add(new THREE.HemisphereLight(0xffffff, 0x555555, 2));

    const light = new THREE.DirectionalLight(0xffffff, 2);
    light.position.set(-5, 15, 5);
    scene.add(light);

    // McDonald's exterior entrance
const entrance = new THREE.Mesh(
    new THREE.BoxGeometry(5, 4, 0.5),
    new THREE.MeshStandardMaterial({ color: 0xcc0000 })
);

entrance.position.set(0, 2, 18);
scene.add(entrance);

// McDonald's sign
const sign = new THREE.Mesh(
    new THREE.BoxGeometry(9, 2, 0.5),
    new THREE.MeshStandardMaterial({ color: 0xffcc00 })
);

sign.position.set(0, 7, 18);
scene.add(sign);
    // Restaurant floor
    const floor = new THREE.Mesh(
        new THREE.BoxGeometry(35, 0.5, 35),
        new THREE.MeshStandardMaterial({ color: 0x777777 })
    );
    floor.position.y = -0.3;
    scene.add(floor);

    // Restaurant walls
    function box(x, y, z, w, h, d, color) {
        const mesh = new THREE.Mesh(
            new THREE.BoxGeometry(w, h, d),
            new THREE.MeshStandardMaterial({ color })
        );
        mesh.position.set(x, y, z);
        scene.add(mesh);
        return mesh;
    }

    box(0, 5, -17, 35, 10, 1, 0x292929);
    box(-17, 5, 0, 1, 10, 35, 0x292929);
    box(17, 5, 0, 1, 10, 35, 0x292929);

    // McDonald's counter
    box(0, 1, -5, 13, 2, 2, 0x8b0000);

    // Meat room
    box(12, 2, 10, 8, 4, 1, 0x555555);
    box(12, 2, 14, 8, 4, 1, 0x555555);
    box(8, 2, 12, 1, 4, 5, 0x555555);
    box(16, 2, 12, 1, 4, 5, 0x555555);

    // Meat piles
    for (let i = 0; i < 25; i++) {
        const meat = new THREE.Mesh(
            new THREE.SphereGeometry(
                0.45 + Math.random() * 0.4, 12, 8
            ),
            new THREE.MeshStandardMaterial({ color: 0x963c42 })
        );

        meat.position.set(
            9 + Math.random() * 6,
            0.5 + Math.random(),
            9 + Math.random() * 5
        );

        meat.scale.set(1.4, 0.7, 1);
        scene.add(meat);
    }

    // Kevin and customer models
    const loader = new GLTFLoader();

    let kevin = null;
    const customers = [];

    loader.load('/assets/kevin.glb', gltf => {
        const original = gltf.scene;

        const bounds = new THREE.Box3().setFromObject(original);
        const size = new THREE.Vector3();
        const center = new THREE.Vector3();

        bounds.getSize(size);
        bounds.getCenter(center);

        const scale = 3 / size.y;

        original.scale.setScalar(scale);
        original.position.set(
            -center.x * scale,
            -bounds.min.y * scale,
            -center.z * scale
        );

        kevin = original.clone(true);
        kevin.position.set(0, 0, 5);
        scene.add(kevin);

        // Identical Kevin customers
        for (let i = 0; i < 3; i++) {
            const customer = original.clone(true);
            customer.position.set(-7 + i * 7, 0, -10);
            customer.rotation.y = Math.PI;
            scene.add(customer);
            customers.push(customer);
        }
    });

    // Blowtorch pickup
    const blowtorch = box(-10, 0.5, 4, 0.8, 0.4, 1.5, 0x222222);

    // HUD
    const hud = document.createElement('div');
    hud.style.cssText = `
        position: fixed;
        top: 20px;
        left: 20px;
        color: white;
        font-family: monospace;
        font-size: 17px;
        background: rgba(0,0,0,0.8);
        padding: 18px;
        z-index: 10001;
        line-height: 1.8;
        pointer-events: none;
    `;
    document.body.appendChild(hud);

    const prompt = document.createElement('div');
    prompt.style.cssText = `
        position: fixed;
        bottom: 50px;
        left: 50%;
        transform: translateX(-50%);
        color: white;
        background: rgba(0,0,0,0.85);
        padding: 15px 25px;
        font: bold 18px monospace;
        z-index: 10002;
        display: none;
    `;
    document.body.appendChild(prompt);

    const keys = {};
    let playerX = 0;
    let playerZ = 5;

    function updateHUD() {
        hud.innerHTML = `
            <strong>MISSION 2 - HOUSE IMPROVEMENTS</strong><br>
            ORDER: ${order}/10<br>
            MONEY: $${money}<br>
            TIME: ${Math.ceil(orderTime)} seconds<br>
            BLOWTORCH: ${blowtorchCollected ? 'YES' : 'NO'}<br>
            MEAT: ${meatCollected ? 'YES' : 'NO'}<br>
            ${working ? 'EMPLOYMENT: ACTIVE' : 'EMPLOYMENT: PENDING'}
            ${working && carryingMeat ? '<br>MEAT: CARRYING' : ''}
            ${working ? `<br>NOISE: ${Math.floor(noise)}%` : ''}
        `;
    }

    function distance(x, z) {
        return Math.hypot(playerX - x, playerZ - z);
    }

    function finishMission() {
        active = false;

        const ending = document.createElement('div');
        ending.style.cssText = `
            position: fixed;
            inset: 0;
            background: black;
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            font: bold 35px monospace;
            z-index: 10010;
        `;
        ending.textContent = 'MISSION 2 COMPLETE';
        document.body.appendChild(ending);

        setTimeout(() => {
            ending.remove();
            cleanup();
            alert('MISSION 3 UNLOCKED');
        }, 3000);
    }

    function cleanup() {
        active = false;
        renderer.dispose();
        renderer.domElement.remove();
        hud.remove();
        prompt.remove();

        document.querySelectorAll('body > canvas').forEach(canvas => {
            canvas.style.display = '';
        });

        if (oldInventory) oldInventory.style.display = '';
        if (oldPrompt) oldPrompt.style.display = '';
        if (oldMission) oldMission.style.display = '';
    }

    // Six-minute cosmic punishment
    function blackHoleEnding() {
        if (blackHoleStarted) return;
        blackHoleStarted = true;
        active = false;

        const ending = document.createElement('div');
        ending.style.cssText = `
            position: fixed;
            inset: 0;
            background: black;
            z-index: 20000;
            overflow: hidden;
        `;
        document.body.appendChild(ending);

        const text = document.createElement('div');
        text.style.cssText = `
            position: absolute;
            bottom: 25px;
            width: 100%;
            color: white;
            text-align: center;
            font: 16px monospace;
        `;
        ending.appendChild(text);

        const hole = document.createElement('div');
        hole.style.cssText = `
            position: absolute;
            width: 40px;
            height: 40px;
            left: 50%;
            top: 50%;
            transform: translate(-50%, -50%);
            border-radius: 50%;
            background: black;
            box-shadow: 0 0 30px 15px #6b23a8,
                        0 0 80px 40px #301052;
            transition: width 90s linear, height 90s linear;
        `;
        ending.appendChild(hole);

        const start = performance.now();

        function cinematic() {
            const elapsed = (performance.now() - start) / 1000;

            if (elapsed < 30) {
                text.textContent = '...';
            } else if (elapsed < 150) {
                text.textContent = ' ';
                const size = 40 + elapsed * 5;
                hole.style.width = size + 'px';
                hole.style.height = size + 'px';
            } else if (elapsed < 270) {
                text.textContent = ' ';
                ending.style.background = '#000';
            } else if (elapsed < 315) {
                text.textContent = '';
            } else if (elapsed < 350) {
                ending.style.background =
                    `radial-gradient(circle, #fff, #f5a34c, #160b32, black)`;
                text.textContent = '';
            } else if (elapsed < 360) {
                ending.style.background =
                    `radial-gradient(circle, #fff, #f5a34c, #160b32, black)`;
                text.textContent = '';
            } else {
                ending.remove();
                cleanup();

                if (typeof startPrologue === 'function') {
                    startPrologue();
                } else {
                    location.reload();
                }
                return;
            }

            requestAnimationFrame(cinematic);
        }

        requestAnimationFrame(cinematic);
    }

    // Meat breakdance failure
    function meatFailure() {
        active = false;

        const failure = document.createElement('div');
        failure.style.cssText = `
            position: fixed;
            inset: 0;
            background: black;
            color: white;
            display: flex;
            align-items: center;
            justify-content: center;
            flex-direction: column;
            font: bold 30px monospace;
            z-index: 20000;
        `;

        failure.innerHTML = `
            <h1>THE MEAT HAS AWAKENED</h1>
            <h2>KEVIN HAS BEEN PROMOTED TO FIGHTER JET</h2>
        `;

        document.body.appendChild(failure);

        setTimeout(() => {
            failure.remove();
            cleanup();
        }, 5000);
    }

    function interact() {
                // Enter McDonald's
        if (!insideRestaurant && distance(0, 21) < 4) {
            insideRestaurant = true;
            playerX = 0;
            playerZ = 5;
            updateHUD();
            return;
        }
        if (!active || !kevin) return;

        if (!blowtorchCollected && distance(-10, 4) < 3) {
            blowtorchCollected = true;
            scene.remove(blowtorch);
            updateHUD();
            return;
        }

        if (!meatCollected && distance(12, 12) < 4) {
            meatCollected = true;
            updateHUD();
            return;
        }

        // Employee captures Kevin after collecting both supplies
        if (blowtorchCollected && meatCollected && !working) {
            working = true;
            orderTime = 120;
            alert('EMPLOYEE: YOU WORK HERE NOW.');
            updateHUD();
            return;
        }

        if (working && distance(0, -5) < 5 && carryingMeat) {
            carryingMeat = false;
            money += 2;
            order++;

            if (money >= 20) {
                finishMission();
            } else {
                orderTime = 120;
            }

            updateHUD();
            return;
        }

        if (working && distance(12, 12) < 5 && !carryingMeat) {
            carryingMeat = true;
            updateHUD();
        }
    }

    function onKeyDown(event) {
        keys[event.key.toLowerCase()] = true;

        if (event.key.toLowerCase() === 'e') {
            interact();
        }
    }

    function onKeyUp(event) {
        keys[event.key.toLowerCase()] = false;
    }

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);

    const clock = new THREE.Clock();

    function animate() {
        if (!active) return;

        requestAnimationFrame(animate);

        const delta = Math.min(clock.getDelta(), 0.05);

        if (kevin) {
            const speed = keys.shift ? 10 : 5;

            if (keys.w) playerZ -= speed * delta;
            if (keys.s) playerZ += speed * delta;
            if (keys.a) playerX -= speed * delta;
            if (keys.d) playerX += speed * delta;

            playerX = THREE.MathUtils.clamp(playerX, -15, 15);
            playerZ = THREE.MathUtils.clamp(playerZ, -15, 15);

            kevin.position.set(playerX, 0, playerZ);

            camera.position.lerp(
                new THREE.Vector3(playerX, 7, playerZ + 12),
                0.08
            );
            camera.lookAt(playerX, 1, playerZ);

            const inMeatRoom =
                playerX > 7 && playerZ > 7 && playerZ < 16;

            if (working && inMeatRoom && keys.shift) {
                noise += delta * 35;
            } else {
                noise = Math.max(0, noise - delta * 12);
            }

            if (noise >= 100) {
                meatFailure();
                return;
            }
        }

        if (working) {
            orderTime -= delta;

            if (orderTime <= 0) {
                blackHoleEnding();
                return;
            }
        }

        const nearBlowtorch =
            !blowtorchCollected && distance(-10, 4) < 3;

        const nearMeat = distance(12, 12) < 4;

        const nearCounter = distance(0, -5) < 5;

        prompt.style.display = 'block';

        if (!insideRestaurant && distance(0, 21) < 4) {
    prompt.textContent = "PRESS E TO ENTER McDONALD'S";
} else
        if (nearBlowtorch) {
            prompt.textContent = 'PRESS E TO COLLECT BLOWTORCH';
        } else if (!meatCollected && nearMeat) {
            prompt.textContent = 'PRESS E TO COLLECT MEAT';
        } else if (working && nearMeat && !carryingMeat) {
            prompt.textContent = 'PRESS E TO COLLECT ORDER MEAT';
        } else if (working && nearCounter && carryingMeat) {
            prompt.textContent = 'PRESS E TO DELIVER ORDER';
        } else {
            prompt.style.display = 'none';
        }

        updateHUD();
        renderer.render(scene, camera);
    }

    updateHUD();
    animate();

    window.addEventListener('resize', () => {
        if (!active) return;
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    });
}
