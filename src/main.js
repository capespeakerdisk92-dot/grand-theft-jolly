
import * as THREE from 'three';
import { createCity } from './world/city.js';
import { createPlayer } from './player/player.js';
import { createInterior } from './world/interior.js';
import { createMcDonaldsInterior } from './world/mcdonaldsInterior.js';
import './style.css';
import { createObstacleCourse } from './world/obstacleCourse.js';
import { startPrologue } from './prologue.js';
import { startMission7 } from './mission7.js';

// MAIN MENU AND RANDOMIZED CHRISTMAS LOADING SCREENS

const mainMenu = document.getElementById('main-menu');
const startButton = document.getElementById('chapter-1-button');
const chapter2Button = document.getElementById('chapter-2-button');
const prologueButton = document.getElementById('prologue-button');
const loadingScreen = document.getElementById('loading-screen');
const prologueGame = document.getElementById('prologue-game');

const chapterSelectButton = document.getElementById('chapter-select-button');
const chapterSelect = document.getElementById('chapter-select');
const backButton = document.getElementById('back-button');

loadingScreen.style.display = 'none';
// OPEN CHAPTER SELECT
chapterSelectButton.addEventListener('click', () => {
    mainMenu.style.display = 'none';
    chapterSelect.style.display = 'flex';
});

// RETURN TO MAIN MENU
backButton.addEventListener('click', () => {
    chapterSelect.style.display = 'none';
    mainMenu.style.display = 'flex';
});
// START THE SQUINNARD PROLOGUE
prologueButton.addEventListener('click', () => {
    mainMenu.style.display = 'none';
    chapterSelect.style.display = 'none';
    startPrologue();
});

const loadingScenes = [
    {
        image: '/assets/thanos.jpeg',
        title: 'INFINITY WARM',
        caption: "He checked the naughty list. Half the world didn't make the cut."
    },
    {
        image: '/assets/jimmy%20dingle.webp',
        title: 'THE SANTA CLAUSE',
        caption: 'The Santa Clause explains whoever puts on his coat becomes the next Santa Claus. 34 people were sharing a coat that day/'
    },
    {
        image: '/assets/battle.jpeg',
        title: 'DEATH BATTLE',
        caption: 'The Grinch & Saint Nicholas battle for the fate of christmas.'
    }
];

startButton.addEventListener('click', () => {
    
    // Hide both menus
    mainMenu.style.display = 'none';
    chapterSelect.style.display = 'none';

    // Select a random loading scene
    const selectedScene =
        loadingScenes[Math.floor(Math.random() * loadingScenes.length)];

    const loadingImage = document.getElementById('loading-image');

    document.getElementById('loading-title').textContent = selectedScene.title;
    document.getElementById('loading-caption').textContent = selectedScene.caption;

    loadingImage.src = selectedScene.image;

    // Show loading screen
    loadingScreen.style.display = 'flex';

    // Wait until image loads, with a 10-second minimum
    const imageLoaded = new Promise((resolve) => {
        if (loadingImage.complete && loadingImage.naturalWidth > 0) {
            resolve();
        } else {
            loadingImage.addEventListener('load', resolve, { once: true });
            loadingImage.addEventListener('error', resolve, { once: true });
        }
    });


    const minimumLoadingTime = new Promise((resolve) => {
        setTimeout(resolve, 10000);
    });

Promise.all([imageLoaded, minimumLoadingTime]).then(() => {
    loadingScreen.classList.add('hidden');
    loadingScreen.style.display = 'none';

    startIntroCutscene();
});
});
    // START CHAPTER 2 - MISSION 7

    
chapter2Button.addEventListener('click', () => {
    mainMenu.style.display = 'none';
    chapterSelect.style.display = 'none';
    startMission7();
});




const scene = new THREE.Scene();
scene.background = new THREE.Color(0x8295a8);
scene.fog = new THREE.Fog(0x8295a8, 40, 220);

const camera = new THREE.PerspectiveCamera(
    70,
    window.innerWidth / window.innerHeight,
    0.1,
    1000
);

camera.position.set(0, 7, 12);

const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
document.body.appendChild(renderer.domElement);

const ambient = new THREE.HemisphereLight(0xc5d8ee, 0x65705b, 2);
scene.add(ambient);

const sunlight = new THREE.DirectionalLight(0xffe5c2, 2);
sunlight.position.set(-30, 50, 20);
sunlight.castShadow = true;
scene.add(sunlight);

// Build the world
createCity(scene);

// Build the North Pole Training Facility
const obstacleCourse = createObstacleCourse(scene);
obstacleCourse.group.position.set(800, 0, 800);
const coursePlatforms = obstacleCourse.platforms.map(platform => ({
    ...platform,
    x: platform.x + 800,
    z: platform.z + 800
}));

// Exterior training facility building
const trainingBuilding = new THREE.Group();
scene.add(trainingBuilding);

function buildingBox(x, y, z, w, h, d, color) {
    const mesh = new THREE.Mesh(
        new THREE.BoxGeometry(w, h, d),
        new THREE.MeshStandardMaterial({ color })
    );

    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    trainingBuilding.add(mesh);
}

// Main building walls, with a front entrance
buildingBox(55, 6, -5, 22, 12, 1, 0x344052);
buildingBox(45, 6, 5, 1, 12, 20, 0x344052);
buildingBox(65, 6, 5, 1, 12, 20, 0x344052);
buildingBox(50, 6, 15, 10, 12, 1, 0x344052);
buildingBox(60, 6, 15, 10, 12, 1, 0x344052);

// Roof
buildingBox(55, 12.5, 5, 22, 1, 22, 0x8c2028);

// Entrance sign
buildingBox(55, 10, 16, 9, 2, 0.5, 0xe4b84c);

// Create the player
const player = createPlayer(scene);
const interior = createInterior(scene);
interior.position.set(500, 0, 500);
const mcdonaldsInterior = createMcDonaldsInterior(scene);
mcdonaldsInterior.position.set(700, 0, 700);
// MCDONALD'S EMPLOYEE
const employee = new THREE.Group();

const employeeBody = new THREE.Mesh(
    new THREE.BoxGeometry(1.1, 2, 0.7),
    new THREE.MeshStandardMaterial({ color: 0xb51f24 })
);
employeeBody.position.y = 1.7;
employee.add(employeeBody);

const employeeHead = new THREE.Mesh(
    new THREE.SphereGeometry(0.48, 16, 12),
    new THREE.MeshStandardMaterial({ color: 0xe0ad83 })
);
employeeHead.position.y = 3;
employee.add(employeeHead);

const employeeHat = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.5, 0.35, 16),
    new THREE.MeshStandardMaterial({ color: 0xb51f24 })
);
employeeHat.position.y = 3.5;
employee.add(employeeHat);

const employeeLegs = new THREE.Mesh(
    new THREE.BoxGeometry(0.9, 1, 0.65),
    new THREE.MeshStandardMaterial({ color: 0x222222 })
);
employeeLegs.position.y = 0.5;
employee.add(employeeLegs);

employee.position.set(0, 0, -8);
mcdonaldsInterior.add(employee);

let insideHouse = false;
let nearEntrance = false;
let insideMcDonalds = false;
let nearMcDonaldsEntrance = false;
let employeeSpokenTo = false;
let nearEmployee = false;
let mcdonaldsOutsidePosition = new THREE.Vector3();

let insideCourse = false;
let nearCourseEntrance = false;
let hasKerosene = false;
let keroseneCollected = false;
let openingCreditsPlayed = false;



function showOpeningCredits() {
    if (openingCreditsPlayed) return;

    openingCreditsPlayed = true;

    const credits = document.createElement('div');
    credits.id = 'opening-credits';

    credits.innerHTML = `
        <div class="opening-title">
            <h1>GRAND THEFT JOLLY</h1>
            <p>A CHRISTMAS CRIME SAGA</p>
        </div>
    `;

    document.body.appendChild(credits);

    const creditCards = [
        ['THE BEAN MAN', 'PRESENTS'],
        ['STARRING', 'THE BEAN MAN'],
        ['FEATURING', 'THE BEAN MAN'],
        ['ALSO STARRING', 'BIMMY JEAN'],
        ['MUSIC BY', 'THE BEAN MAN'],
        ['DIRECTED BY', 'THE BEAN MAN'],
        ['GOBBLICIOUS', ''],
    ];

    creditCards.forEach((card, index) => {
        setTimeout(() => {
            const previous = credits.querySelector('.credit-card');
            if (previous) previous.remove();

            const element = document.createElement('div');
            element.className = 'credit-card';

            element.innerHTML = `
                <h1>${card[0]}</h1>
                <p>${card[1]}</p>
            `;

            credits.appendChild(element);
        }, 2800 + index * 1900);
    });

    setTimeout(() => {
        credits.remove();
    }, 16500);
}


// BANDITS CUTSCENE
let banditsCutscenePlayed = false;

function playBanditsCutscene() {
    if (banditsCutscenePlayed) return;

    banditsCutscenePlayed = true;
    // Stop the radio during the cutscene
radioAudio.pause();
radioPlaying = false;

    const video = document.createElement('video');
    video.src = '/assets/bandits.mp4';
    video.autoplay = true;
    video.controls = false;
    video.playsInline = true;

    video.style.position = 'fixed';
    video.style.inset = '0';
    video.style.width = '100%';
    video.style.height = '100%';
    video.style.objectFit = 'contain';
    video.style.background = 'black';
    video.style.zIndex = '5000';

    document.body.appendChild(video);

    video.play().catch(error => {
        console.log('Bandits video could not play:', error);
    });

    video.addEventListener('ended', () => {
    video.remove();

    missionPanel.style.display = 'none';

    const sheldonAudio = new Audio('/assets/sheldondiedinendgame.mp3');
    sheldonAudio.volume = 1;

    sheldonAudio.play().catch(error => {
        console.log('Sheldon audio could not play:', error);
    });

    sheldonAudio.addEventListener('ended', () => {
        // Start Mission 2
        currentMission = 2;
        currentMissionObjective = 0;

        missionPanel.style.display = 'block';
        updateMissionTracker();
    });
});
}
// Kevin's radio
let hasRadio = false;
let radioPlaying = false;

const radioAudio = new Audio('/assets/kerosene.mp3');
radioAudio.loop = true;
radioAudio.volume = 0.65;
const mcdonaldsAudio = new Audio('/assets/sham.mp3');
mcdonaldsAudio.loop = true;
mcdonaldsAudio.volume = 0.7;

const courseOutsidePosition = new THREE.Vector3();

const outsidePosition = new THREE.Vector3();
// CHAPTER 1 - MISSION 1: HOMECOMING

const missionObjectives = [
    'Enter the McCallister house',
    'Find and collect the portable radio (E)',
    'Visit the North Pole Training Facility',
    'Complete the obstacle course and collect kerosene',
    'Return to the McCallister house'
];
const mission2Objectives = [
    'Talk to the McDonald\'s employee',
    'Retrieve the meat from the meat room',
    'Complete 10 customer orders',
    'Collect the blowtorch'
];

let currentMissionObjective = 0;
let currentMission = 1;

// Mission tracker
const missionPanel = document.createElement('div');

missionPanel.style.cssText = `
    position: fixed;
    top: 90px;
    left: 25px;
    width: 310px;
    background: rgba(10, 10, 10, 0.88);
    color: white;
    padding: 16px;
    font-family: Arial, sans-serif;
    border-left: 4px solid #e4b84c;
    z-index: 1000;
    pointer-events: none;
`;

const missionTitle = document.createElement('div');
missionTitle.textContent = 'MISSION 1 - HOMECOMING';
missionTitle.style.cssText = `
    color: #e4b84c;
    font-size: 15px;
    font-weight: bold;
    margin-bottom: 10px;
`;

const missionObjective = document.createElement('div');
missionObjective.style.cssText = `
    font-size: 14px;
    line-height: 1.5;
`;

missionPanel.appendChild(missionTitle);
missionPanel.appendChild(missionObjective);
document.body.appendChild(missionPanel);

function updateMissionTracker() {
    const activeObjectives = currentMission === 1
        ? missionObjectives
        : mission2Objectives;

    const missionName = currentMission === 1
        ? 'MISSION 1 - HOMECOMING'
        : 'MISSION 2 - THE JOb';

    missionTitle.textContent = missionName;

    if (currentMissionObjective >= activeObjectives.length) {
        missionTitle.textContent = 'MISSION PASSED';
        missionObjective.textContent = currentMission === 1
            ? 'Homecoming completed.'
            : 'House Improvements completed.';
        return;
    }

    missionObjective.textContent =
        'OBJECTIVE: ' + activeObjectives[currentMissionObjective];
}

function completeMissionObjective() {
    currentMissionObjective++;

    const activeObjectives = currentMission === 1
        ? missionObjectives
        : mission2Objectives;

    if (currentMissionObjective >= activeObjectives.length) {
        console.log('MISSION COMPLETE!');
        return;
    }

    updateMissionTracker();
}

updateMissionTracker();
camera.lookAt(player.position);

const clock = new THREE.Clock();

// INTRO CUTSCENE: KEVIN'S 36-YEAR RETROSPECTIVE

let cutsceneActive = false;
let introCutsceneTime = 0;

const introAudio = new Audio(
    '/assets/tonystarkcomesbackindoomsday.mp3'
);

introAudio.loop = true;
introAudio.volume = 1;

let introCameraShots = [];

function startIntroCutscene() {
    cutsceneActive = true;
    introCutsceneTime = 0;

    // Hide the mission tracker during the cinematic
    missionPanel.style.display = 'none';

    const kevin = player.position.clone();

    introCameraShots = [
        {
            position: kevin.clone().add(
                new THREE.Vector3(-35, 25, 35)
            ),
            target: kevin.clone()
        },
        {
            position: new THREE.Vector3(-48, 18, 40),
            target: new THREE.Vector3(-25, 3, 11.6)
        },
        {
            position: kevin.clone().add(
                new THREE.Vector3(0, 5, 12)
            ),
            target: kevin.clone().add(
                new THREE.Vector3(0, 1.5, 0)
            )
        },
        {
            position: kevin.clone().add(
                new THREE.Vector3(0, 2.5, 5)
            ),
            target: kevin.clone().add(
                new THREE.Vector3(0, 1.5, 0)
            )
        }
    ];

    camera.position.copy(introCameraShots[0].position);

    introAudio.currentTime = 0;
    introAudio.play().catch(error => {
        console.log('Kevin could not introduce himself:', error);
    });
}

function updateIntroCutscene(delta) {
    introCutsceneTime += delta;

    const segment = Math.min(
        Math.floor(introCutsceneTime / 6),
        2
    );

    const progress = Math.min(
        (introCutsceneTime - segment * 6) / 6,
        1
    );

    const start = introCameraShots[segment];
    const end = introCameraShots[segment + 1];

    camera.position.lerpVectors(
        start.position,
        end.position,
        progress
    );

    const target = new THREE.Vector3().lerpVectors(
        start.target,
        end.target,
        progress
    );

    camera.lookAt(target);

    // End the cutscene after 18 seconds
    if (introCutsceneTime >= 18) {
        cutsceneActive = false;

        introAudio.pause();
        introAudio.currentTime = 0;

        missionPanel.style.display = 'block';

        camera.position.set(
            player.position.x,
            player.position.y + 6,
            player.position.z + 11
        );

        camera.lookAt(player.position);
    }
}


function animate() {
    requestAnimationFrame(animate);

    const delta = Math.min(clock.getDelta(), 0.05);

    player.update(delta, insideCourse ? coursePlatforms : []);
    // Check whether Kevin has reached the course reward
if (insideCourse && !keroseneCollected) {
    const distance = Math.hypot(
        player.position.x - 805,
        player.position.z - 774
    );


    if (distance < 3 && player.position.y < 18) {
        keroseneCollected = true;
hasKerosene = true;
showOpeningCredits();
if (currentMissionObjective === 3) {
    completeMissionObjective();
}

// Keep both items in the inventory
document.getElementById('inventory-items').textContent =
    '🪣 Kerosene Bucket x1' +
    (hasRadio ? ' | 📻 Radio x1' : '');

// Start the radio if Kevin owns it
if (hasRadio && !radioPlaying) {
    radioAudio.play()
        .then(() => {
            radioPlaying = true;
            console.log('NOW PLAYING: KEROSENE - CRYSTAL CASTLES');
        })
        .catch(error => {
            console.log('Radio playback needs a user interaction:', error);
        });
}

        console.log("KEROSENE ACQUIRED!");

        const rewardMessage = document.createElement('div');
        rewardMessage.textContent = 'KEROSENE ACQUIRED! TRAP CRAFTING UNLOCKED';
        rewardMessage.style.cssText = `
            position: fixed;
            top: 20%;
            left: 50%;
            transform: translateX(-50%);
            background: #171717;
            color: #f0c75e;
            padding: 18px 28px;
            font-family: monospace;
            font-size: 18px;
            border: 2px solid #f0c75e;
            z-index: 1000;
        `;
        

        document.body.appendChild(rewardMessage);

        setTimeout(() => rewardMessage.remove(), 4000);
    }
}
    if (!insideMcDonalds) {
    const dx = player.position.x - (-45);
    const dz = player.position.z - (-111);

    nearMcDonaldsEntrance = Math.hypot(dx, dz) < 5;
} else {
    const dx = player.position.x - 700;
    const dz = player.position.z - 712;

    nearMcDonaldsEntrance = Math.hypot(dx, dz) < 3.5;
}
// Employee interaction detection
nearEmployee =
    insideMcDonalds &&
    currentMission === 2 &&
    !employeeSpokenTo &&
    Math.hypot(
        player.position.x - 700,
        player.position.z - 692
    ) < 22;
// Radio pickup detection
if (insideHouse && !hasRadio) {
    const radioDistance = Math.hypot(
        player.position.x - 500,
        player.position.z - 498.5
    );

    if (radioDistance < 2.5) {
        // Radio is available to collect
        console.log("Radio is nearby!");
    }
}
    const prompt = document.getElementById('interaction-prompt');

// McCallister house entrance and exit
if (!insideHouse) {
    const dx = player.position.x - (-25);
    const dz = player.position.z - 11.6;

    nearEntrance = Math.hypot(dx, dz) < 4.5;
} else {
    const dx = player.position.x - 500;
    const dz = player.position.z - 505.5;

    nearEntrance = Math.hypot(dx, dz) < 2.8;
}

// North Pole Training Facility entrance and exit
if (!insideCourse) {
    const dx = player.position.x - 55;
    const dz = player.position.z - 18;

    nearCourseEntrance = Math.hypot(dx, dz) < 4.5;
} else {
    const dx = player.position.x - 800;
    const dz = player.position.z - 823;

    nearCourseEntrance = Math.hypot(dx, dz) < 3.5;
}

// Display the appropriate interaction prompt
const canInteract =
    nearEntrance ||
    nearCourseEntrance ||
    nearMcDonaldsEntrance ||
    nearEmployee;

prompt.style.display = canInteract ? 'flex' : 'none';

prompt.textContent = nearEmployee
    ? 'TALK TO EMPLOYEE (E)'
    : insideHouse || insideCourse || insideMcDonalds
        ? 'TO EXIT (E)'
        : 'TO ENTER (E)';

if (cutsceneActive) {
    updateIntroCutscene(delta);
} else {
    const targetCamera = player.position.clone();

if (insideHouse) {
    targetCamera.y += 4.5;
    targetCamera.z += 3.5;
} else if (insideMcDonalds) {
    targetCamera.y += 5;
    targetCamera.z += 8;
} else if (insideCourse) {
    targetCamera.y += 6;
    targetCamera.z += 11;
} else {
    targetCamera.y += 6;
    targetCamera.z += 11;
}

    camera.position.lerp(targetCamera, 0.08);
    camera.lookAt(player.position);
}

    renderer.render(scene, camera);
}

animate();

window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});
window.addEventListener('keydown', (event) => {
    if (event.key.toLowerCase() !== 'e' || event.repeat) return;
        if (nearMcDonaldsEntrance) {
        if (!insideMcDonalds) {
    radioAudio.pause();
    mcdonaldsOutsidePosition.copy(player.position);
            // Remember where Kevin entered from
            mcdonaldsOutsidePosition.copy(player.position);
            

            // Move Kevin inside
            player.position.set(700, 0, 710);
            mcdonaldsInterior.visible = true;

            insideMcDonalds = true;
            mcdonaldsAudio.currentTime = 0;
mcdonaldsAudio.play().catch(error => {
    console.log('McDonalds music could not play:', error);
});
        } else {
            // Hide the restaurant and return outside
            mcdonaldsInterior.visible = false;
            player.position.copy(mcdonaldsOutsidePosition);

            insideMcDonalds = false;
            mcdonaldsAudio.pause();
mcdonaldsAudio.currentTime = 0;
        }

        return;
    }
    // TALK TO MCDONALD'S EMPLOYEE
if (nearEmployee && !employeeSpokenTo) {
    employeeSpokenTo = true;

    completeMissionObjective();

    const dialogue = document.createElement('div');

    dialogue.style.cssText = `
        position: fixed;
        bottom: 70px;
        left: 50%;
        transform: translateX(-50%);
        width: 65%;
        padding: 25px;
        background: rgba(0, 0, 0, 0.92);
        border: 2px solid #e4b84c;
        color: white;
        font-family: Arial, sans-serif;
        font-size: 20px;
        text-align: center;
        z-index: 6000;
    `;

    dialogue.innerHTML = `
        <strong style="color: #e4b84c;">
            MCDONALD'S EMPLOYEE
        </strong>
        <p style="margin-top: 12px;">
            Hey! You! You're working here now.
            Get ready. We've got customers to serve.
        </p>
        <p style="font-size: 13px; margin-top: 15px;">
            PRESS E TO CONTINUE
        </p>
    `;

    document.body.appendChild(dialogue);

    window.addEventListener('keydown', function closeDialogue(e) {
        if (e.key.toLowerCase() === 'e') {
            dialogue.remove();
            window.removeEventListener('keydown', closeDialogue);
        }
    });

    return;
}
        // Retry radio playback after a keyboard interaction
    if (hasRadio && hasKerosene && !radioPlaying) {
        radioAudio.play()
            .then(() => {
                radioPlaying = true;
                console.log('NOW PLAYING: KEROSENE - CRYSTAL CASTLES');
            })
            .catch(error => {
                console.log('Radio playback failed:', error);
            });
    }

    // Pick up the radio inside Kevin's house
if (insideHouse && !hasRadio) {
    const radioDistance = Math.hypot(
        player.position.x - 500,
        player.position.z - 498.5
    );

    if (radioDistance < 2.5) {
        hasRadio = true;
        if (currentMissionObjective === 1) {
    completeMissionObjective();
}

        document.getElementById('inventory-items').textContent =
            keroseneCollected
                ? '🪣 Kerosene Bucket x1 | 📻 Radio x1'
                : '📻 Radio x1';

        console.log('RADIO ACQUIRED!');
        return;
    }
}
   // McCallister house
if (nearEntrance) {
    if (!insideHouse) {
        outsidePosition.copy(player.position);
        player.position.set(500, 0, 505.2);

        interior.visible = true;
        insideHouse = true;

        if (currentMissionObjective === 0) {
            completeMissionObjective();
        }

        // Play the Wet Bandits cutscene on the return visit
        if (hasKerosene && !banditsCutscenePlayed) {
            playBanditsCutscene();
        }

    } else {
        interior.visible = false;
        player.position.copy(outsidePosition);

        insideHouse = false;
    }

    return;
}
    // North Pole Training Facility
    if (nearCourseEntrance) {
        if (!insideCourse) {
            courseOutsidePosition.copy(player.position);

            player.position.set(800, 0, 823);

            obstacleCourse.group.visible = true;
            insideCourse = true;
            if (currentMissionObjective === 2) {
    completeMissionObjective();
}
        } else {
            obstacleCourse.group.visible = false;

            player.position.copy(courseOutsidePosition);
            insideCourse = false;
        }
    }
});