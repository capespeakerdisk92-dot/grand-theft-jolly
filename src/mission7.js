
import * as THREE from 'three';

export function startMission7() {
    // Hide the existing game while Mission 7 is running.
    const oldCanvas = document.querySelector('body > canvas');
    const oldCanvasDisplay = oldCanvas ? oldCanvas.style.display : '';

    if (oldCanvas) oldCanvas.style.display = 'none';

    const oldElements = [
        document.getElementById('inventory'),
        document.getElementById('interaction-prompt')
    ];

    oldElements.forEach(element => {
        if (element) element.style.display = 'none';
    });

    // Mission state.
    let running = true;
    let speed = 0;
    let distance = 0;
    let crashes = 0;
    let conversationIndex = 0;
    let lastConversation = -1;

    const keys = {};
    const traffic = [];

    // Create the mission overlay.
    const screen = document.createElement('div');
    screen.id = 'mission-7-screen';

    screen.style.cssText = `
        position: fixed;
        inset: 0;
        z-index: 10000;
        background: #111;
        overflow: hidden;
        font-family: Arial, sans-serif;
    `;

    document.body.appendChild(screen);

    const renderer = new THREE.WebGLRenderer({
        antialias: true
    });

    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.shadowMap.enabled = true;

    renderer.domElement.style.cssText = `
        position: absolute;
        inset: 0;
        width: 100%;
        height: 100%;
    `;

    screen.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x9bb4c8);
    scene.fog = new THREE.Fog(0x9bb4c8, 70, 300);

    const camera = new THREE.PerspectiveCamera(
        65,
        window.innerWidth / window.innerHeight,
        0.1,
        1000
    );

    camera.position.set(0, 8, -14);

    scene.add(new THREE.HemisphereLight(0xdceeff, 0x596052, 2));

    const sunlight = new THREE.DirectionalLight(0xffe6c5, 2);
    sunlight.position.set(-30, 50, -20);
    sunlight.castShadow = true;
    scene.add(sunlight);

    // Materials.
    const snow = new THREE.MeshStandardMaterial({
        color: 0xe8f0f5
    });

    const asphalt = new THREE.MeshStandardMaterial({
        color: 0x30343a
    });

    const yellow = new THREE.MeshStandardMaterial({
        color: 0xe5bd45
    });

    // Ground.
    const ground = new THREE.Mesh(
        new THREE.PlaneGeometry(500, 1500),
        snow
    );

    ground.rotation.x = -Math.PI / 2;
    ground.position.set(0, -0.15, 500);
    scene.add(ground);

    // Road.
    const road = new THREE.Mesh(
        new THREE.PlaneGeometry(15, 1200),
        asphalt
    );

    road.rotation.x = -Math.PI / 2;
    road.position.set(0, 0, 550);
    scene.add(road);

    // Road markings.
    for (let z = -20; z < 1150; z += 15) {
        const line = new THREE.Mesh(
            new THREE.BoxGeometry(0.18, 0.04, 7),
            yellow
        );

        line.position.set(0, 0.04, z);
        scene.add(line);
    }

    // Snowy roadside trees.
    function makeTree(x, z) {
        const tree = new THREE.Group();

        const trunk = new THREE.Mesh(
            new THREE.CylinderGeometry(0.25, 0.4, 3, 6),
            new THREE.MeshStandardMaterial({ color: 0x59402c })
        );

        trunk.position.y = 1.5;
        tree.add(trunk);

        for (let i = 0; i < 3; i++) {
            const leaves = new THREE.Mesh(
                new THREE.ConeGeometry(1.8 - i * 0.35, 3, 7),
                new THREE.MeshStandardMaterial({ color: 0x164c35 })
            );

            leaves.position.y = 3 + i * 1.4;
            tree.add(leaves);
        }

        tree.position.set(x, 0, z);
        scene.add(tree);
    }

    for (let z = -10; z < 1100; z += 18) {
        makeTree(-13 - Math.random() * 8, z);
        makeTree(13 + Math.random() * 8, z + 8);
    }

    // Car-building helper.
    function makeCar(color) {
        const car = new THREE.Group();

        const body = new THREE.Mesh(
            new THREE.BoxGeometry(2.2, 1, 4.2),
            new THREE.MeshStandardMaterial({ color })
        );

        body.position.y = 0.8;
        body.castShadow = true;
        car.add(body);

        const roof = new THREE.Mesh(
            new THREE.BoxGeometry(1.7, 0.8, 2),
            new THREE.MeshStandardMaterial({
                color: 0x273747
            })
        );

        roof.position.set(0, 1.65, -0.1);
        car.add(roof);

        // Headlights.
        for (const x of [-0.75, 0.75]) {
            const light = new THREE.Mesh(
                new THREE.BoxGeometry(0.35, 0.2, 0.1),
                new THREE.MeshStandardMaterial({
                    color: 0xffffbb,
                    emissive: 0xffff88
                })
            );

            light.position.set(x, 0.8, 2.1);
            car.add(light);
        }

        return car;
    }

    // Scott's car.
    const playerCar = makeCar(0x8c3030);
    scene.add(playerCar);

    playerCar.position.set(0, 0, 0);

    // Traffic.
    const trafficColors = [
        0x252d39,
        0x354b62,
        0x777777,
        0x3b5945,
        0xb6b6b6
    ];

    function spawnTraffic(z) {
        const lane = [-4, 0, 4][
            Math.floor(Math.random() * 3)
        ];

        const car = makeCar(
            trafficColors[
                Math.floor(Math.random() * trafficColors.length)
            ]
        );

        car.position.set(lane, 0, z);
        scene.add(car);

        traffic.push({
            mesh: car,
            speed: 10 + Math.random() * 8
        });
    }

    for (let i = 0; i < 12; i++) {
        spawnTraffic(35 + i * 35);
    }

    // Denny's destination.
    const restaurant = new THREE.Group();

    const building = new THREE.Mesh(
        new THREE.BoxGeometry(15, 7, 10),
        new THREE.MeshStandardMaterial({ color: 0xddd5c4 })
    );

    building.position.y = 3.5;
    restaurant.add(building);

    const roof = new THREE.Mesh(
        new THREE.BoxGeometry(15.5, 0.8, 10.5),
        new THREE.MeshStandardMaterial({ color: 0x982e25 })
    );

    roof.position.y = 7.4;
    restaurant.add(roof);

    restaurant.position.set(0, 0, 600);
    scene.add(restaurant);

    // Restaurant sign.
    const sign = document.createElement('div');
    sign.textContent = "DENNY'S";
    sign.style.cssText = `
        position: absolute;
        top: 22%;
        left: 50%;
        transform: translateX(-50%);
        color: #fff;
        background: #bd302b;
        border: 3px solid white;
        padding: 10px 24px;
        font-size: 25px;
        font-weight: bold;
        z-index: 5;
    `;

    screen.appendChild(sign);

    // Mission HUD.
    const hud = document.createElement('div');

    hud.style.cssText = `
        position: absolute;
        top: 25px;
        left: 25px;
        color: white;
        background: rgba(0,0,0,0.75);
        padding: 18px;
        width: 300px;
        border-left: 4px solid #d5ae50;
        z-index: 10;
        line-height: 1.6;
    `;

    hud.innerHTML = `
        <strong style="color:#e8c76a">MISSION 7 - THE DENNY'S RUN</strong>
        <div id="m7-objective">Drive your son to Denny's.</div>
        <div id="m7-distance">Distance: 600m</div>
        <div id="m7-speed">Speed: 0</div>
    `;

    screen.appendChild(hud);

    // Conversation box.
    const dialogue = document.createElement('div');

    dialogue.style.cssText = `
        position: absolute;
        bottom: 35px;
        left: 50%;
        transform: translateX(-50%);
        width: min(650px, 85%);
        background: rgba(0,0,0,0.88);
        color: white;
        padding: 20px;
        text-align: center;
        border-top: 3px solid #d5ae50;
        z-index: 10;
        font-size: 17px;
        line-height: 1.6;
    `;

    dialogue.innerHTML = `
        <strong>SCOTT'S SON:</strong> Are we nearly there?
        <div style="color:#e8c76a;margin-top:8px">
            1, 2 or 3 - Choose Scott's response
        </div>
    `;

    screen.appendChild(dialogue);

    const conversations = [
        [
            "Scott: Almost, buddy.",
            "Scott: Depends how much traffic hates me today.",
            "Scott: We're going to have a wonderful time."
        ],
        [
            "Son: Why are we going to Denny's?",
            "Scott: Because it's a special occasion.",
            "Scott: Because I like pancakes. That's why."
        ],
        [
            "Son: Do you think Santa is real?",
            "Scott: Well, that's a complicated question.",
            "Scott: Ask me again after breakfast."
        ],
        [
            "Son: Dad, you're driving weird.",
            "Scott: I'm driving perfectly normally.",
            "Scott: Please stop distracting the driver."
        ],
        [
            "Son: Can I get pancakes?",
            "Scott: You can get whatever you want.",
            "Scott: Within reason. I'm not made of money."
        ]
    ];

    function chooseConversation(number) {
        if (!running) return;

        conversationIndex = (conversationIndex + 1) % conversations.length;

        const lines = conversations[conversationIndex];
        dialogue.innerHTML = `
            <strong>SCOTT CALVIN:</strong> ${lines[number - 1]}
            <div style="color:#e8c76a;margin-top:8px">
                Keep driving. Press 1, 2 or 3 to respond.
            </div>
        `;
    }

    // Controls.
    function keyDown(event) {
        const key = event.key.toLowerCase();

        if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
            event.preventDefault();
        }

        keys[key] = true;

        if (key === '1' || key === '2' || key === '3') {
            chooseConversation(Number(key));
        }
    }

    function keyUp(event) {
        keys[event.key.toLowerCase()] = false;
    }

    window.addEventListener('keydown', keyDown);
    window.addEventListener('keyup', keyUp);

    // End screens.


function showRiskEnding() {
    running = false;

    const ending = document.createElement('div');

    ending.style.cssText = `
        position: fixed;
        inset: 0;
        background: #000;
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
    `;

    const title = document.createElement('h1');

    title.textContent = 'GRAND THEFT JOLLY';

    title.style.cssText = `
        color: white;
        font-family: Arial, sans-serif;
        font-size: clamp(40px, 7vw, 100px);
        font-weight: bold;
        letter-spacing: 5px;
        text-align: center;
        margin: 0;
    `;

    ending.appendChild(title);
    document.body.appendChild(ending);

    const riskMusic = new Audio('/risk.mp3');
    riskMusic.volume = 1;

    riskMusic.play().catch(error => {
        console.log('Risk soundtrack could not play:', error);
    });

    riskMusic.addEventListener('ended', () => {
        ending.remove();
        endMission(true);
    });
}


    function endMission(success) {
        if (!running) return;
        running = false;

        const ending = document.createElement('div');

        ending.style.cssText = `
            position: absolute;
            inset: 0;
            background: rgba(0,0,0,0.88);
            color: white;
            display: flex;
            flex-direction: column;
            justify-content: center;
            align-items: center;
            text-align: center;
            z-index: 20;
        `;

        ending.innerHTML = `
            <h1 style="color:${success ? '#e8c76a' : '#d44'}">
                ${success ? 'MISSION PASSED' : 'MISSION FAILED'}
            </h1>
            <h2>${success ? "WELCOME TO DENNY'S" : 'SCOTT CRASHED THE CAR'}</h2>
            <p>${success ? 'Scott and his son have arrived.' : 'Try again. Drive more carefully.'}</p>
            <button id="m7-retry" style="padding:14px 25px;font-size:17px;cursor:pointer">
                ${success ? 'PLAY AGAIN' : 'RETRY MISSION'}
            </button>
            <button id="m7-menu" style="padding:14px 25px;font-size:17px;margin-top:12px;cursor:pointer">
                RETURN TO CHAPTER SELECT
            </button>
        `;

        screen.appendChild(ending);

        ending.querySelector('#m7-retry').onclick = () => {
            cleanup();
            startMission7();
        };

        ending.querySelector('#m7-menu').onclick = () => {
            cleanup();
            const chapters = document.getElementById('chapter-select');
            if (chapters) chapters.style.display = 'flex';
        };
    }

    function cleanup() {
        running = false;

        window.removeEventListener('keydown', keyDown);
        window.removeEventListener('keyup', keyUp);
        window.removeEventListener('resize', resize);

        renderer.dispose();
        screen.remove();

        if (oldCanvas) oldCanvas.style.display = oldCanvasDisplay;

        oldElements.forEach(element => {
            if (element) element.style.display = '';
        });
    }

    // Resize.
    function resize() {
        camera.aspect = window.innerWidth / window.innerHeight;
        camera.updateProjectionMatrix();
        renderer.setSize(window.innerWidth, window.innerHeight);
    }

    window.addEventListener('resize', resize);

    // Main driving loop.
    let previousTime = performance.now();

    function animate(now) {
        if (!running) return;

        requestAnimationFrame(animate);

        const delta = Math.min((now - previousTime) / 1000, 0.05);
        previousTime = now;

        // Acceleration and braking.
        if (keys['w'] || keys['arrowup']) {
            speed += 22 * delta;
        } else {
            speed -= 5 * delta;
        }

        if (keys['s'] || keys['arrowdown']) {
            speed -= 35 * delta;
        }

        speed = THREE.MathUtils.clamp(speed, 0, 55);

        // Steering.
        if (keys['a'] || keys['arrowleft']) {
            playerCar.position.x -= 9 * delta;
        }

        if (keys['d'] || keys['arrowright']) {
            playerCar.position.x += 9 * delta;
        }

        playerCar.position.x = THREE.MathUtils.clamp(
            playerCar.position.x,
            -5.5,
            5.5
        );

        // Progress along the road.
        distance += speed * delta;
        playerCar.position.z = distance;

        // Traffic movement.
        for (const car of traffic) {
            car.mesh.position.z += car.speed * delta;

            const dx = Math.abs(
                playerCar.position.x - car.mesh.position.x
            );

            const dz = Math.abs(
                playerCar.position.z - car.mesh.position.z
            );

            if (dx < 2 && dz < 3.5 && speed > 5) {
                crashes++;
                endMission(false);
                return;
            }

            if (car.mesh.position.z < distance - 20) {
                car.mesh.position.z = distance + 250 + Math.random() * 100;
                car.mesh.position.x = [-4, 0, 4][
                    Math.floor(Math.random() * 3)
                ];
                car.speed = 10 + Math.random() * 8;
            }
        }

        // Destination.
        const remaining = Math.max(0, 600 - distance);

        document.getElementById('m7-distance').textContent =
            `Distance: ${Math.floor(remaining)}m`;

        document.getElementById('m7-speed').textContent =
            `Speed: ${Math.floor(speed * 3.6)} km/h`;

        if (distance >= 600) {
    showRiskEnding();
    return;
}

        // Camera follows Scott.
        const targetCamera = new THREE.Vector3(
            playerCar.position.x,
            8,
            playerCar.position.z - 14
        );

        camera.position.lerp(targetCamera, 0.08);

        camera.lookAt(
            playerCar.position.x,
            1,
            playerCar.position.z + 12
        );

        renderer.render(scene, camera);
    }

    requestAnimationFrame(animate);
}
