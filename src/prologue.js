// GRAND THEFT JOLLY — PROLOGUE
// Complete replacement for src/prologue.js.
// Uses the existing #prologue-canvas, #prologue-hud,
// #prologue-mission, #prologue-dialogue and #prologue-game elements.

const canvas = document.getElementById('prologue-canvas');
if (!canvas) throw new Error('Missing #prologue-canvas element.');
const ctx = canvas.getContext('2d');
const missionText = document.getElementById('prologue-mission');
const dialogueText = document.getElementById('prologue-dialogue');
const prologueScreen = document.getElementById('prologue-game');

const W = 960;
const H = 540;
const FLOOR_Y = 440;
const GRAVITY = 0.55;
const MOVE_SPEED = 4.2;
const JUMP_FORCE = -11.5;
const IMMORTAL_LIMIT = 9;
const DEMON_INTERVAL = 3.5;
const SCRAP_REQUIRED = 5;

const missions = [
    {
        name: 'MISSION -5: THE SQUINNARDENING',
        title: 'A VERY TALL BEGINNING',
        lines: [
            'There are moments in life when a man must decide what he stands for.',
            'Squinnard was standing because sitting down would ruin his trousers.',
            'He had a top hat. He had a purpose. He had absolutely no idea where he was.',
            'Somewhere beneath the North Pole, Bill and Paul were waiting.',
            'And so began the journey of Spunch Bop, Patrice, and the others.',
            'Squinnard: "I am going to do something so terrible that Saturn will remember it."',
            'A strange second world shimmered just beyond the edge of sight.',
            'Press M to move between the Mortal and Immortal Planes.'
        ]
    },
    {
        name: 'MISSION -4: BEEF BENEATH',
        title: 'THE CAVE OF GROUND BEEF',
        lines: [
            'Beneath the snow, beneath the ice, beneath several questionable decisions...',
            'There was a cave. A cave made entirely of ground beef.',
            'Squinnard: "This is worse than the Krister Mab incident."',
            'Some paths existed only in the Immortal Plane. Others existed nowhere at all.',
            'He continued anyway. He had come too far to turn back.'
        ]
    },
    {
        name: 'MISSION -3: BILL AND PAUL',
        title: 'TWO MEN IN A VERY BAD PLACE',
        lines: [
            'Bill and Paul had been imprisoned for reasons that were never properly explained.',
            'They had spent several days discussing the concept of a chair.',
            'Squinnard: "I have come to rescue you, you absolute Patrice."',
            'Bill: "Are you the one with the hat?"',
            'Paul: "I thought the one with the hat was called Spunch Bop."',
            'Squinnard: "We are leaving. Immediately."'
        ]
    },
    {
        name: 'MISSION -2: THE FROZEN KINGDOM',
        title: 'THE NORTH POLE',
        lines: [
            'The North Pole was not what Squinnard expected.',
            'It was mostly snow, enormous buildings, and an uncomfortable amount of beef.',
            'The King had ruled for years. Nobody knew why.',
            'Some said he was evil. Others said he was simply the Bean Man.',
            'Both accounts were considered accurate.'
        ]
    },
    {
        name: 'MISSION -1: THE SHAQENING',
        title: 'A MAN NAMED RASHAUN',
        lines: [
            'At the edge of the kingdom stood a figure of impossible size.',
            'Thanos Rashaun Man: "You may call me Thanos. Or Rashaun. Preferably Rashaun."',
            'Squinnard: "Are you the one who can help us?"',
            'Thanos Rashaun Man: "I am the one who can help you. My middle name is Rashaun."',
            'Michael Scott: "I have a plan. I am the boss of this operation."',
            'Nobody had appointed Michael Scott boss.'
        ]
    },
    {
        name: "MISSION 0: THE KING'S SINS",
        title: 'THE END OF THE KING',
        lines: [
            'At last, Squinnard stood before the King of the North Pole.',
            'King: "You have come to challenge the Bean Man?"',
            'Squinnard: "I have come to end this. For Bill. For Paul. For Patrice."',
            'Thanos Rashaun Man: "Remember my middle name. RASHAUN."',
            'Michael Scott: "I declare bankruptcy!"',
            "The King's sins began to gather. Something was being born...",
            'And then came Bimmy Jean.'
        ]
    }
];

let active = false;
let frame = 0;
let lastTime = 0;
let cameraX = 0;
let missionIndex = 0;
let dialogueIndex = -1;
let dialogueLines = [];
let dialogueOpen = false;
let dialogueFinish = null;
let finished = false;
let elapsed = 0;
let shake = 0;
let currentPlane = 'mortal';
let immortalTime = 0;
let demonSpawnClock = 0;
let demons = [];
let demonSpawned = false;
let maze = null;
let caughtByEvilLeBron = false;
const evilLeBronImage = new Image();
evilLeBronImage.src = '/evil-lebron.webp';
const evilLeBronAudio = new Audio('/evil.mp3');
evilLeBronAudio.loop = true;
evilLeBronAudio.preload = 'auto';
let scrapCollected = 0;
let chairBuilt = false;
let kingDefeated = false;
let kingHit = false;
let levelWidth = 1900;
let goalX = 1650;
let platforms = [];
let hazards = [];
let checkpoints = [];
let characters = [];
let scrap = [];
const keys = Object.create(null);

const player = {
    x: 90, y: 374, w: 25, h: 66,
    vx: 0, vy: 0, grounded: true, facing: 1,
    jumpHeld: false, checkpointX: 90, checkpointY: 374,
    invulnerable: 0
};

const story = {
    bill: false, paul: false, king: false, shaq: false, michael: false
};

function setDialogue(lines, onFinish = null) {
    dialogueLines = Array.isArray(lines) ? lines : [String(lines)];
    dialogueIndex = 0;
    dialogueOpen = true;
    dialogueFinish = onFinish;
    dialogueText.style.display = 'block';
    dialogueText.textContent = dialogueLines[0] || '';
}

function advanceDialogue() {
    if (!dialogueOpen) return;
    dialogueIndex++;
    if (dialogueIndex >= dialogueLines.length) {
        dialogueOpen = false;
        dialogueText.textContent = '';
        dialogueText.style.display = 'none';
        const callback = dialogueFinish;
        dialogueFinish = null;
        if (callback) callback();
        return;
    }
    dialogueText.textContent = dialogueLines[dialogueIndex];
}

function addPlatform(x, y, w, h, type = 'stone', plane = 'both') {
    const p = { x, y, w, h, type };
    if (plane !== 'both') p.plane = plane;
    platforms.push(p);
}

function addCharacter(id, name, x, color, lines, w = 34) {
    characters.push({ id, name, x, y: FLOOR_Y - 66, w, h: 66, color, lines });
}

function makeLevel(index) {
    missionIndex = index;
    missionText.textContent = missions[index].name;
    dialogueOpen = false;
    dialogueText.textContent = '';
    dialogueText.style.display = 'none';

    player.x = 90;
    player.y = FLOOR_Y - player.h;
    player.vx = 0;
    player.vy = 0;
    player.grounded = true;
    player.jumpHeld = false;
    player.checkpointX = 90;
    player.checkpointY = FLOOR_Y - player.h;
    player.invulnerable = 0;

    cameraX = 0;
    shake = 0;
    finished = false;
    currentPlane = 'mortal';
    immortalTime = 0;
    demonSpawnClock = 0;
    demons = [];
    demonSpawned = false;
    maze = null;
    scrapCollected = 0;
    chairBuilt = false;
    kingDefeated = false;
    kingHit = false;

    platforms = [];
    hazards = [];
    checkpoints = [];
    characters = [];
    scrap = [];

    levelWidth = [1900, 2200, 1500, 2400, 1700, 1900][index];
    goalX = levelWidth - 115;

    // Mission-specific main floor. The beef cave contains a deliberate gap.
    if (index === 1) {
        addPlatform(0, FLOOR_Y, 570, 100, 'ground');
        addPlatform(1010, FLOOR_Y, levelWidth - 1010, 100, 'ground');
    } else {
        addPlatform(0, FLOOR_Y, levelWidth, 100, 'ground');
    }

    if (index === 0) {
        addPlatform(260, 365, 130, 24, 'stone', 'immortal');
        addPlatform(470, 310, 140, 24, 'stone');
        addPlatform(700, 355, 140, 24, 'stone', 'immortal');
        addPlatform(950, 300, 150, 24, 'stone');
        addPlatform(1200, 350, 160, 24, 'stone', 'immortal');
        addPlatform(1460, 290, 170, 24, 'stone');
    }

    if (index === 1) {
        // Only these three platforms bridge the gap, and only in the Immortal Plane.
        addPlatform(590, 385, 120, 22, 'spectral', 'immortal');
        addPlatform(745, 340, 120, 22, 'spectral', 'immortal');
        addPlatform(900, 385, 100, 22, 'spectral', 'immortal');
        addPlatform(250, 355, 110, 22, 'beef');
        addPlatform(1250, 350, 130, 22, 'beef', 'immortal');
        addPlatform(1580, 305, 140, 22, 'beef');
        hazards.push(
            { x: 420, y: 420, w: 110, h: 20 },
            { x: 1120, y: 420, w: 120, h: 20 },
            { x: 1450, y: 420, w: 150, h: 20 }
        );
    }

    if (index === 2) {
        addPlatform(260, 360, 150, 22, 'stone', 'immortal');
        addPlatform(510, 310, 150, 22, 'stone');
        addPlatform(760, 360, 150, 22, 'stone', 'immortal');
        addPlatform(1050, 300, 160, 22, 'stone');
        addCharacter('bill', 'BILL', 1160, '#d7b26c', [
            'Bill: "I have been thinking about sandwiches."',
            'Bill: "I would like to leave this cave now."'
        ]);
        addCharacter('paul', 'PAUL', 1280, '#83a8b7', [
            'Paul: "I agree with Bill."',
            'Paul: "I do not know who you are, but thank you."'
        ]);
    }

    if (index === 3) {
        addPlatform(250, 350, 150, 22, 'snow', 'immortal');
        addPlatform(490, 295, 150, 22, 'snow');
        addPlatform(740, 345, 150, 22, 'snow', 'immortal');
        addPlatform(1010, 285, 170, 22, 'snow');
        addPlatform(1300, 340, 150, 22, 'snow', 'immortal');
        addPlatform(1580, 290, 160, 22, 'snow');
        addPlatform(1880, 345, 150, 22, 'snow', 'immortal');
        addCharacter('king', 'THE KING', 2110, '#a82e31', [
            'King: "The Bean Man welcomes you to his kingdom."'
        ], 45);
    }

    if (index === 4) {
        addPlatform(280, 355, 160, 22, 'snow', 'immortal');
        addPlatform(560, 300, 160, 22, 'snow');
        addPlatform(850, 350, 160, 22, 'snow', 'immortal');
        addPlatform(1170, 300, 160, 22, 'snow');
        addCharacter('shaq', 'THANOS RASHAUN MAN', 780, '#544f9c', [
            'Thanos Rashaun Man: "I am Thanos Rashaun Man."',
            'Thanos Rashaun Man: "Rashaun is my middle name."',
            'Thanos Rashaun Man: "It is a very important name."',
            'Thanos Rashaun Man: "I can help you defeat the King. Rashaun."'
        ], 52);
        addCharacter('michael', 'MICHAEL SCOTT', 1080, '#b8b2a5', [
            'Michael Scott: "I am Michael Scott, regional manager."',
            'Michael Scott: "I think we should all be friends."',
            'Michael Scott: "I have no idea what is happening."'
        ]);
    }

    if (index === 5) {
        // The final area alternates safe ground and plane-specific routes.
        addPlatform(300, 355, 150, 22, 'snow', 'immortal');
        addPlatform(570, 300, 150, 22, 'snow');
        addPlatform(850, 350, 150, 22, 'snow', 'immortal');
        addPlatform(1150, 295, 150, 22, 'snow');
        addCharacter('king', 'THE BEAN MAN', 1570, '#a82e31', [
            'King: "You have made a terrible mistake."',
            'King: "I am the Bean Man. This is my North Pole."',
            'King: "I have committed many sins. Many, many sins."'
        ], 48);

        // Scrap is intentionally placed in both planes; some pieces require switching.
        scrap = [
            { x: 390, y: 405, plane: 'mortal', collected: false },
            { x: 650, y: 270, plane: 'immortal', collected: false },
            { x: 940, y: 315, plane: 'mortal', collected: false },
            { x: 1220, y: 265, plane: 'immortal', collected: false },
            { x: 1430, y: 405, plane: 'mortal', collected: false },
            { x: 820, y: 405, plane: 'immortal', collected: false }
        ];
    }

    checkpoints.push({ x: 640, y: FLOOR_Y - player.h });
    checkpoints.push({ x: 1280, y: FLOOR_Y - player.h });
    setDialogue(missions[index].lines);
}

function nextMission() {
    if (missionIndex < missions.length - 1) makeLevel(missionIndex + 1);
    else showEnding();
}

function showEnding() {
    finished = true;
    missionText.textContent = 'PROLOGUE COMPLETE';
    setDialogue([
        'The chair struck the Bean Man with the force of several bad decisions.',
        'The King fell silent. His sins rose into the air.',
        'They gathered into a shape. A name. A terrible destiny.',
        'BIMMY JEAN.',
        'Somewhere far away, a boy named Kevin was about to have a very strange Christmas.',
        'THE END. FOR NOW.',
        'Press E to return to the main menu.'
    ]);
}

function togglePlane() {
    if (dialogueOpen || finished || maze) return;
    currentPlane = currentPlane === 'mortal' ? 'immortal' : 'mortal';
    if (currentPlane === 'mortal') {
        // Returning to the Mortal Plane gives the player a chance to recover.
        immortalTime = Math.max(0, immortalTime - 2.5);
        demonSpawnClock = Math.max(0, demonSpawnClock - 1.5);
    }
}

function respawn() {
    player.x = player.checkpointX;
    player.y = player.checkpointY - 2;
    player.vx = 0;
    player.vy = 0;
    player.grounded = false;
    player.invulnerable = 75;
    currentPlane = 'mortal';
    immortalTime = 0;
    demonSpawnClock = 0;
    demons = [];
    demonSpawned = false;
}

function startShadowMaze() {
    maze = {
        time: 20,
        flashRemaining: 0.65,
        x: 55,
        y: 55,
        size: 18,
        exit: { x: 875, y: 455, w: 42, h: 42 },
        lebron: { x: 875, y: 65, speed: 1.15 },
        walls: [
            { x: 0, y: 0, w: W, h: 18 }, { x: 0, y: H - 18, w: W, h: 18 },
            { x: 0, y: 0, w: 18, h: H }, { x: W - 18, y: 0, w: 18, h: H },
            { x: 125, y: 18, w: 24, h: 300 }, { x: 125, y: 318, w: 210, h: 24 },
            { x: 220, y: 100, w: 300, h: 24 }, { x: 220, y: 100, w: 24, h: 250 },
            { x: 335, y: 220, w: 260, h: 24 }, { x: 455, y: 220, w: 24, h: 220 },
            { x: 335, y: 415, w: 245, h: 24 }, { x: 575, y: 100, w: 24, h: 240 },
            { x: 575, y: 100, w: 220, h: 24 }, { x: 700, y: 124, w: 24, h: 210 },
            { x: 700, y: 310, w: 170, h: 24 }, { x: 820, y: 180, w: 24, h: 154 },
            { x: 18, y: 385, w: 190, h: 24 }, { x: 208, y: 385, w: 24, h: 100 }
        ],
        caught: false
    };
    demons = [];
}

function rectsOverlap(a, b) {
    return a.x < b.x + b.w && a.x + a.w > b.x &&
        a.y < b.y + b.h && a.y + a.h > b.y;
}

function updateShadowMaze(dt) {
    if (!maze) return;
    if (maze.flashRemaining > 0) {
        maze.flashRemaining -= dt / 60;
        return;
    }
    maze.time -= dt / 60;
    if (maze.time <= 0) {
        maze = null;
        respawn();
        setDialogue(['The darkness swallowed Squinnard. He awoke at the last checkpoint.']);
        return;
    }

    let dx = 0, dy = 0;
    if (keys.ArrowLeft || keys.a) dx -= 1;
    if (keys.ArrowRight || keys.d) dx += 1;
    if (keys.ArrowUp || keys.w || keys.Space) dy -= 1;
    if (keys.ArrowDown || keys.s) dy += 1;
    const length = Math.hypot(dx, dy) || 1;
    dx = dx / length * 3.1 * dt;
    dy = dy / length * 3.1 * dt;

    const next = { x: maze.x + dx, y: maze.y + dy, w: maze.size, h: maze.size };
    if (!maze.walls.some(w => rectsOverlap(next, w))) {
        maze.x = next.x;
        maze.y = next.y;
    }

    // Evil Anti-LeBron pursues the player through the maze.
    const lx = maze.x - maze.lebron.x;
    const ly = maze.y - maze.lebron.y;
    const distance = Math.hypot(lx, ly) || 1;
    maze.lebron.x += (lx / distance) * maze.lebron.speed * dt;
    maze.lebron.y += (ly / distance) * maze.lebron.speed * dt;

    if (Math.hypot(maze.x - maze.lebron.x, maze.y - maze.lebron.y) < 25) {
        // The rare encounter ends in an intentional, unrecoverable game freeze.
        // The animation keeps drawing the image, but gameplay and input stop.
        caughtByEvilLeBron = true;
        maze = null;
        evilLeBronAudio.currentTime = 0;
        const playback = evilLeBronAudio.play();
        if (playback && typeof playback.catch === 'function') playback.catch(() => {});
        return;
    }

    if (rectsOverlap(
        { x: maze.x, y: maze.y, w: maze.size, h: maze.size },
        maze.exit
    )) {
        maze = null;
        demons = [];
        immortalTime = 0;
        demonSpawnClock = 0;
        currentPlane = 'mortal';
        setDialogue(['Squinnard escaped the Shadow Realm. Something was still watching.']);
    }
}

function maybeSpawnDemon() {
    if (Math.random() < 0.2) {
        // One in five demon spawns becomes the rare Shadow Realm chase.
        ctx.fillStyle = '#05030a';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#e8d9ff';
        ctx.textAlign = 'center';
        ctx.font = '18px monospace';
        ctx.fillText('SOMETHING HAS FOUND YOU', W / 2, H / 2 + 100);
        startShadowMaze();
        return;
    }
    demons.push({
        x: Math.min(levelWidth - 60, player.x + 360),
        y: FLOOR_Y - 66,
        w: 42, h: 66, speed: 2.0
    });
}

function updateDemons(dt) {
    if (currentPlane !== 'immortal' || maze) return;
    immortalTime += dt / 60;
    demonSpawnClock += dt / 60;

    if (demonSpawnClock >= DEMON_INTERVAL) {
        demonSpawnClock = 0;
        maybeSpawnDemon();
        if (maze) return;
    }

    for (const demon of demons) {
        const direction = demon.x > player.x ? -1 : 1;
        demon.x += direction * demon.speed * dt;
        if (Math.abs(demon.x - player.x) < 31 && player.invulnerable <= 0) {
            respawn();
            return;
        }
    }

    if (immortalTime >= IMMORTAL_LIMIT) respawn();
}

function collectScrap() {
    for (const piece of scrap) {
        if (piece.collected || piece.plane !== currentPlane) continue;
        const dx = player.x + player.w / 2 - piece.x;
        const dy = player.y + player.h / 2 - piece.y;
        if (Math.hypot(dx, dy) < 48) piece.collected = true;
    }
    scrapCollected = scrap.filter(p => p.collected).length;
}

function interact() {
    if (maze) return;
    if (dialogueOpen) {
        if (finished && dialogueIndex >= dialogueLines.length - 1) {
            exitPrologue();
            return;
        }
        advanceDialogue();
        return;
    }

    if (missionIndex === 5) {
        collectScrap();
        if (!chairBuilt && scrapCollected >= SCRAP_REQUIRED) {
            chairBuilt = true;
            setDialogue([
                'SCRAP METAL COLLECTED: 5/5.',
                'Squinnard has assembled a chair.',
                'It is structurally questionable. It is also magnificent.'
            ]);
            return;
        }

        const king = characters.find(c => c.id === 'king');
        if (king && Math.abs(player.x - king.x) < 100) {
            if (!chairBuilt) {
                setDialogue(['Squinnard needs five pieces of scrap metal to build the chair.']);
            } else if (!kingDefeated) {
                kingDefeated = true;
                characters = characters.filter(c => c.id !== 'king');
                setDialogue([
                    'Squinnard raised the chair.',
                    'Bean Man: "Wait. Surely we can discuss this—"',
                    'The chair had other plans.'
                ], showEnding);
            }
            return;
        }
    }

    let nearest = null;
    let best = 90;
    for (const character of characters) {
        const distance = Math.abs((player.x + player.w / 2) - (character.x + character.w / 2));
        if (distance < best) { nearest = character; best = distance; }
    }

    if (nearest) {
        if (nearest.id === 'bill') story.bill = true;
        if (nearest.id === 'paul') story.paul = true;
        if (nearest.id === 'king') story.king = true;
        if (nearest.id === 'shaq') story.shaq = true;
        if (nearest.id === 'michael') story.michael = true;

        setDialogue(nearest.lines, () => {
            if (nearest.id === 'bill' && story.paul) {
                setDialogue(['Bill and Paul were free. They had absolutely no plan.']);
            }
        });
        return;
    }

    if (Math.abs(player.x - goalX) < 110) {
        if (missionIndex === 2 && (!story.bill || !story.paul)) {
            setDialogue(['Squinnard: "I cannot leave without Bill and Paul, you absolute Saturn."']);
            return;
        }
        if (missionIndex === 4 && !story.shaq) {
            setDialogue(['Squinnard: "I need the large purple man. The one who keeps saying Rashaun."']);
            return;
        }
        if (missionIndex === 5) {
            setDialogue(['The Bean Man is still standing. Find the scrap and build the chair.']);
            return;
        }
        nextMission();
    }
}

function exitPrologue() {
    active = false;
    prologueScreen.style.display = 'none';
    dialogueText.textContent = '';
    dialogueText.style.display = 'none';
    dialogueOpen = false;
    maze = null;
    for (const k in keys) delete keys[k];
    const menu = document.getElementById('main-menu');
    const chapters = document.getElementById('chapter-select');
    if (menu) menu.style.display = 'flex';
    if (chapters) chapters.style.display = 'none';
}

function update(dt) {
    elapsed += dt;
    frame++;

    if (maze) {
        updateShadowMaze(dt);
        return;
    }
    if (dialogueOpen || finished) return;

    if (player.invulnerable > 0) player.invulnerable--;
    updateDemons(dt);
    if (maze) return;

    let direction = 0;
    if (keys.ArrowLeft || keys.a) direction--;
    if (keys.ArrowRight || keys.d) direction++;
    player.vx = direction * MOVE_SPEED;
    if (direction) player.facing = direction;

    const jump = keys.Space || keys.ArrowUp || keys.w;
    if (jump && player.grounded && !player.jumpHeld) {
        player.vy = JUMP_FORCE;
        player.grounded = false;
        player.jumpHeld = true;
    }
    if (!jump) player.jumpHeld = false;

    player.vy = Math.min(player.vy + GRAVITY, 13);
    const oldBottom = player.y + player.h;
    player.x += player.vx;
    player.x = Math.max(0, Math.min(levelWidth - player.w, player.x));
    player.y += player.vy;
    player.grounded = false;

    for (const platform of platforms) {
        if (platform.plane && platform.plane !== currentPlane) continue;
        const horizontal = player.x + player.w > platform.x &&
            player.x < platform.x + platform.w;
        const crossed = oldBottom <= platform.y && player.y + player.h >= platform.y;
        if (horizontal && crossed && player.vy >= 0) {
            player.y = platform.y - player.h;
            player.vy = 0;
            player.grounded = true;
        }
    }

    for (const hazard of hazards) {
        if (rectsOverlap(player, hazard) && player.invulnerable <= 0) {
            respawn();
            shake = 8;
            break;
        }
    }

    if (player.y > H + 250) respawn();

    for (const checkpoint of checkpoints) {
        if (Math.abs(player.x - checkpoint.x) < 30) {
            player.checkpointX = checkpoint.x;
            player.checkpointY = checkpoint.y;
        }
    }

    if (missionIndex === 5) collectScrap();

    cameraX = Math.max(0, Math.min(levelWidth - W, player.x - W * 0.35));
    if (shake > 0) shake *= 0.85;
}

function drawBackground() {
    const cave = missionIndex === 1;
    const northPole = missionIndex >= 3;
    const gradient = ctx.createLinearGradient(0, 0, 0, H);

    if (currentPlane === 'immortal') {
        gradient.addColorStop(0, '#160c2b');
        gradient.addColorStop(1, '#51275e');
    } else if (cave) {
        gradient.addColorStop(0, '#17131e');
        gradient.addColorStop(1, '#50302f');
    } else if (northPole) {
        gradient.addColorStop(0, '#19283e');
        gradient.addColorStop(1, '#7997ae');
    } else {
        gradient.addColorStop(0, '#101b30');
        gradient.addColorStop(1, '#4a536b');
    }

    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, W, H);

    for (let i = 0; i < 55; i++) {
        const x = ((i * 173 - cameraX * 0.18) % (W + 180) + W + 180) % (W + 180);
        const y = 45 + (i * 47) % 260;
        ctx.fillStyle = cave ? 'rgba(190,105,115,0.12)' : 'rgba(220,235,255,0.22)';
        ctx.fillRect(x, y, 2 + i % 3, 2 + i % 3);
    }

    ctx.fillStyle = cave ? '#2a1b24' : '#27354b';
    ctx.beginPath();
    ctx.moveTo(0, 400);
    for (let x = 0; x <= W + 40; x += 40) {
        const y = 290 + Math.sin((x + cameraX * 0.25) * 0.008) * 55;
        ctx.lineTo(x, y);
    }
    ctx.lineTo(W, H);
    ctx.lineTo(0, H);
    ctx.closePath();
    ctx.fill();

    if (!cave) {
        for (let i = 0; i < 70; i++) {
            const x = (i * 137 + frame * (0.25 + (i % 3) * 0.1)) % W;
            const y = (i * 79 + frame * (0.4 + (i % 4) * 0.1)) % H;
            ctx.fillStyle = 'rgba(255,255,255,0.5)';
            ctx.fillRect(x, y, 2, 2);
        }
    }
}

function drawPlatform(platform) {
    if (platform.plane && platform.plane !== currentPlane) return;
    const x = platform.x - cameraX;
    if (x + platform.w < -30 || x > W + 30) return;

    if (platform.type === 'beef') {
        ctx.fillStyle = '#632b32';
        ctx.fillRect(x, platform.y, platform.w, platform.h);
        ctx.fillStyle = '#a84d4b';
        ctx.fillRect(x + 5, platform.y + 3, platform.w - 10, 7);
        ctx.fillStyle = '#d18b78';
        for (let i = 0; i < 7; i++) ctx.fillRect(x + 10 + i * 15, platform.y + 13, 5, 4);
    } else if (platform.type === 'spectral') {
        ctx.fillStyle = 'rgba(190,130,255,0.55)';
        ctx.fillRect(x, platform.y, platform.w, platform.h);
        ctx.fillStyle = '#eedbff';
        ctx.fillRect(x, platform.y, platform.w, 4);
    } else {
        ctx.fillStyle = platform.type === 'ground' ? '#24212b' : '#393442';
        ctx.fillRect(x, platform.y, platform.w, platform.h);
        ctx.fillStyle = platform.type === 'ground' ? '#77727a' : '#a09aa5';
        ctx.fillRect(x, platform.y, platform.w, 5);
    }
}

function drawCharacter(character) {
    const x = character.x - cameraX;
    const y = character.y;
    if (x < -100 || x > W + 100) return;
    ctx.fillStyle = character.color;
    ctx.fillRect(x, y + 17, character.w, 49);
    ctx.fillStyle = '#d9b18d';
    ctx.fillRect(x + 4, y, character.w - 8, 23);
    ctx.fillStyle = '#17151b';
    ctx.fillRect(x + 7, y + 8, 4, 4);
    ctx.fillRect(x + character.w - 11, y + 8, 4, 4);
    ctx.fillStyle = '#211b25';
    ctx.fillRect(x + 3, y + 61, 11, 5);
    ctx.fillRect(x + character.w - 14, y + 61, 11, 5);
    ctx.fillStyle = 'white';
    ctx.font = '10px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(character.name, x + character.w / 2, y - 12);
}

function drawSquinnard() {
    const x = Math.round(player.x - cameraX);
    const y = Math.round(player.y);
    if (player.invulnerable > 0 && frame % 8 < 4) return;
    ctx.save();
    ctx.fillStyle = '#25202b';
    ctx.fillRect(x + 4, y + 48, 8, 18);
    ctx.fillRect(x + 15, y + 48, 8, 18);
    ctx.fillStyle = '#272a39';
    ctx.fillRect(x + 2, y + 23, 22, 31);
    ctx.fillStyle = '#e2b995';
    ctx.fillRect(x + 5, y + 7, 16, 19);
    ctx.fillStyle = '#c88f79';
    ctx.fillRect(x + (player.facing > 0 ? 20 : 2), y + 15, 5, 4);
    ctx.fillStyle = '#17151b';
    ctx.fillRect(x + 9, y + 13, 3, 3);
    ctx.fillRect(x + 16, y + 13, 3, 3);
    ctx.fillStyle = '#111016';
    ctx.fillRect(x - 4, y + 7, 33, 5);
    ctx.fillRect(x + 3, y - 20, 19, 28);
    ctx.fillStyle = '#8b252c';
    ctx.fillRect(x + 3, y + 1, 19, 5);
    ctx.fillStyle = '#d4bd79';
    ctx.fillRect(x + 12, y + 30, 3, 3);
    ctx.fillRect(x + 12, y + 39, 3, 3);
    ctx.restore();
}

function drawDemons() {
    for (const demon of demons) {
        const x = demon.x - cameraX;
        if (x < -100 || x > W + 100) continue;
        ctx.fillStyle = '#130d20';
        ctx.fillRect(x, demon.y + 10, demon.w, 56);
        ctx.fillStyle = '#572b76';
        ctx.fillRect(x + 5, demon.y + 5, demon.w - 10, 35);
        ctx.fillStyle = '#ff3030';
        ctx.fillRect(x + 8, demon.y + 18, 7, 5);
        ctx.fillRect(x + 27, demon.y + 18, 7, 5);
        ctx.fillStyle = '#08050d';
        ctx.fillRect(x + 2, demon.y + 58, 12, 8);
        ctx.fillRect(x + 28, demon.y + 58, 12, 8);
    }
}

function drawScrap() {
    for (const piece of scrap) {
        if (piece.collected || piece.plane !== currentPlane) continue;
        const x = piece.x - cameraX;
        ctx.save();
        ctx.translate(x, piece.y);
        ctx.rotate(Math.sin(frame * 0.04 + piece.x) * 0.12);
        ctx.fillStyle = '#c5c0b5';
        ctx.fillRect(-8, -5, 16, 10);
        ctx.fillStyle = '#777d83';
        ctx.fillRect(-5, -8, 10, 16);
        ctx.fillStyle = '#f4e7b5';
        ctx.fillRect(-2, -2, 4, 4);
        ctx.restore();
    }
}

function drawWorld() {
    ctx.save();
    if (shake > 0.5) {
        ctx.translate((Math.random() - 0.5) * shake, (Math.random() - 0.5) * shake);
    }
    drawBackground();
    for (const platform of platforms) drawPlatform(platform);

    for (const hazard of hazards) {
        const x = hazard.x - cameraX;
        ctx.fillStyle = '#a33d43';
        ctx.fillRect(x, hazard.y, hazard.w, hazard.h);
        ctx.fillStyle = '#e18c80';
        for (let i = 0; i < 7; i++) ctx.fillRect(x + i * 15, hazard.y + 4, 6, 5);
    }

    for (const checkpoint of checkpoints) {
        const x = checkpoint.x - cameraX;
        ctx.fillStyle = '#e2d5a2';
        ctx.fillRect(x, 395, 3, 45);
        ctx.fillStyle = '#c8a74b';
        ctx.fillRect(x + 3, 397, 17, 10);
    }

    drawScrap();
    for (const character of characters) drawCharacter(character);
    drawDemons();

    const gx = goalX - cameraX;
    ctx.fillStyle = 'rgba(230,220,180,0.2)';
    ctx.fillRect(gx, 275, 5, 165);
    ctx.fillStyle = '#e8d9a6';
    ctx.fillRect(gx - 18, 275, 41, 5);
    drawSquinnard();
    ctx.restore();
}

function drawShadowMaze() {
    if (!maze) return;

    // A sudden full-screen flash of the uploaded Evil Anti-LeBron image.
    if (maze.flashRemaining > 0) {
        ctx.fillStyle = '#05030a';
        ctx.fillRect(0, 0, W, H);
        if (evilLeBronImage.complete && evilLeBronImage.naturalWidth > 0) {
            const scale = Math.max(W / evilLeBronImage.width, H / evilLeBronImage.height);
            const iw = evilLeBronImage.width * scale;
            const ih = evilLeBronImage.height * scale;
            ctx.drawImage(evilLeBronImage, (W - iw) / 2, (H - ih) / 2, iw, ih);
        } else {
            ctx.fillStyle = '#eee5ff';
            ctx.textAlign = 'center';
            ctx.font = '24px monospace';
            ctx.fillText('EVIL ANTI-LEBRON', W / 2, H / 2);
        }
        return;
    }

    ctx.fillStyle = '#020106';
    ctx.fillRect(0, 0, W, H);

    // The maze is deliberately difficult to read: only a small pool of light follows Squinnard.
    ctx.save();
    ctx.beginPath();
    ctx.arc(maze.x + maze.size / 2, maze.y + maze.size / 2, 105, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = '#171321';
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = '#292337';
    for (const wall of maze.walls) ctx.fillRect(wall.x, wall.y, wall.w, wall.h);

    ctx.fillStyle = '#d8c6ff';
    ctx.fillRect(maze.exit.x, maze.exit.y, maze.exit.w, maze.exit.h);
    ctx.fillStyle = '#30213d';
    ctx.fillRect(maze.x, maze.y, maze.size, maze.size);

    // A dark, unmistakable silhouette: Evil Anti-LeBron.
    const lx = maze.lebron.x;
    const ly = maze.lebron.y;
    ctx.fillStyle = '#000';
    ctx.beginPath();
    ctx.arc(lx, ly, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(lx - 31, ly + 14, 62, 58);
    ctx.fillStyle = '#f1eaff';
    ctx.fillRect(lx - 12, ly - 5, 5, 3);
    ctx.fillRect(lx + 7, ly - 5, 5, 3);
    ctx.restore();

    ctx.fillStyle = 'rgba(0,0,0,0.65)';
    ctx.fillRect(0, 0, W, 38);
    ctx.fillStyle = '#f0e8ff';
    ctx.font = '17px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('THE SHADOW REALM', W / 2, 25);
    ctx.font = '24px monospace';
    ctx.fillText(`${Math.max(0, maze.time).toFixed(1)} SECONDS`, W / 2, 75);
    ctx.font = '12px monospace';
    ctx.fillText('WASD / ARROWS TO ESCAPE', W / 2, H - 24);
}

function drawCinematicOverlay() {
    ctx.fillStyle = 'rgba(0,0,0,0.58)';
    ctx.fillRect(0, 0, W, 24);
    ctx.fillRect(0, H - 24, W, 24);
    const vignette = ctx.createRadialGradient(W / 2, H / 2, 130, W / 2, H / 2, 650);
    vignette.addColorStop(0, 'rgba(0,0,0,0)');
    vignette.addColorStop(1, 'rgba(0,0,0,0.42)');
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.font = '12px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(missions[missionIndex].title, W - 35, 48);
}

function render() {
    ctx.clearRect(0, 0, W, H);

    if (caughtByEvilLeBron) {
        ctx.fillStyle = '#030208';
        ctx.fillRect(0, 0, W, H);
        if (evilLeBronImage.complete && evilLeBronImage.naturalWidth > 0) {
            const scale = Math.max(W / evilLeBronImage.width, H / evilLeBronImage.height);
            const imageWidth = evilLeBronImage.width * scale;
            const imageHeight = evilLeBronImage.height * scale;
            ctx.drawImage(evilLeBronImage,
                (W - imageWidth) / 2, (H - imageHeight) / 2,
                imageWidth, imageHeight);
        } else {
            ctx.fillStyle = '#f5efff';
            ctx.textAlign = 'center';
            ctx.font = '28px monospace';
            ctx.fillText('EVIL ANTI-LEBRON', W / 2, H / 2);
        }
        return;
    }

    if (maze) {
        drawShadowMaze();
        return;
    }

    drawWorld();
    drawCinematicOverlay();

    ctx.textAlign = 'right';
    ctx.font = '16px monospace';
    ctx.fillStyle = currentPlane === 'mortal' ? '#dceaf2' : '#d99aff';
    ctx.fillText(currentPlane === 'mortal' ? 'MORTAL PLANE [M]' : 'IMMORTAL PLANE [M]', W - 35, 85);

    if (currentPlane === 'immortal') {
        const width = 180;
        const fill = width * Math.min(immortalTime / IMMORTAL_LIMIT, 1);
        ctx.fillStyle = '#24152c';
        ctx.fillRect(W - 215, 100, width, 12);
        ctx.fillStyle = '#d34bdb';
        ctx.fillRect(W - 215, 100, fill, 12);
        ctx.fillStyle = 'white';
        ctx.font = '10px monospace';
        ctx.fillText('DEMONIC PRESENCE', W - 35, 128);
    }

    if (missionIndex === 5) {
        ctx.textAlign = 'left';
        ctx.font = '14px monospace';
        ctx.fillStyle = '#f0e8cf';
        ctx.fillText(`SCRAP METAL: ${scrapCollected}/${SCRAP_REQUIRED}`, 32, 88);
        ctx.fillText(chairBuilt ? 'CHAIR: BUILT' : 'CHAIR: NOT BUILT', 32, 108);
    }

    if (!dialogueOpen && !finished) {
        ctx.fillStyle = 'rgba(255,255,255,0.75)';
        ctx.font = '13px monospace';
        ctx.textAlign = 'left';
        ctx.fillText('A / D MOVE    SPACE JUMP    M CHANGE PLANE    E INTERACT', 32, H - 43);
        if (missionIndex === 5 && scrapCollected < SCRAP_REQUIRED) {
            ctx.fillText('WALK CLOSE TO SCRAP TO COLLECT IT', 32, H - 62);
        }
        if (Math.abs(player.x - goalX) < 110) {
            ctx.textAlign = 'center';
            ctx.font = '15px monospace';
            ctx.fillText('PRESS E TO CONTINUE', W / 2, H - 75);
        }
        for (const character of characters) {
            if (Math.abs(player.x - character.x) < 90) {
                ctx.textAlign = 'center';
                ctx.font = '15px monospace';
                ctx.fillStyle = '#fff2c9';
                ctx.fillText('PRESS E TO TALK', character.x - cameraX + 20, character.y - 28);
            }
        }
    }
}

function loop(time) {
    if (!active) return;
    const dt = Math.min((time - lastTime) / 16.67 || 1, 2);
    lastTime = time;
    update(dt);
    render();
    requestAnimationFrame(loop);
}

function normalizeKey(key) {
    if (key === ' ') return 'Space';
    return key.length === 1 ? key.toLowerCase() : key;
}

function keyDown(e) {
    if (!active || caughtByEvilLeBron) return;
    const key = normalizeKey(e.key);
    if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Escape'].includes(e.key)) {
        e.preventDefault();
    }
    if (key === 'Escape') {
        exitPrologue();
        return;
    }
    if (key === 'e' && !e.repeat) {
        interact();
        return;
    }
    if (key === 'm' && !e.repeat) {
        togglePlane();
        return;
    }
    keys[key] = true;
}

function keyUp(e) {
    keys[normalizeKey(e.key)] = false;
}

window.addEventListener('keydown', keyDown);
window.addEventListener('keyup', keyUp);

export function startPrologue() {
    caughtByEvilLeBron = false;
    evilLeBronAudio.pause();
    evilLeBronAudio.currentTime = 0;
    active = true;
    prologueScreen.style.display = 'flex';
    for (const k in keys) delete keys[k];

    story.bill = false;
    story.paul = false;
    story.king = false;
    story.shaq = false;
    story.michael = false;

    makeLevel(0);
    lastTime = performance.now();
    requestAnimationFrame(loop);
}
