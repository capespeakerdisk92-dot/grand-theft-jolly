
import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';

export function createPlayer(scene) {
    const player = new THREE.Group();
    scene.add(player);

    // Load Kevin's 3D model
    const loader = new GLTFLoader();

    let characterModel = null;
    let baseCharacterScale = 1;

    loader.load(
        '/assets/kevin.glb',

        (gltf) => {
            const character = gltf.scene;

            const bounds = new THREE.Box3().setFromObject(character);
            const size = new THREE.Vector3();
            const center = new THREE.Vector3();

            bounds.getSize(size);
            bounds.getCenter(center);

            // Make Kevin approximately 3 units tall
            const scale = 3 / size.y;
            character.scale.setScalar(scale);

            // Center model and place feet on ground
            character.position.set(
                -center.x * scale,
                -bounds.min.y * scale,
                -center.z * scale
            );

            character.traverse((object) => {
                if (object.isMesh) {
                    object.castShadow = true;
                    object.receiveShadow = true;
                }
            });

            player.add(character);

            characterModel = character;
            baseCharacterScale = scale;

            console.log('Kevin has entered Grand Theft Jolly.');
        },

        undefined,

        (error) => {
            console.error('Could not load Kevin:', error);
        }
    );

    // House collision
    const houses = [];

    for (let z = -100; z <= 100; z += 35) {
        houses.push({ x: -25, z });
        houses.push({ x: 25, z });
    }

    
function canMove(x, z) {
    const radius = 0.85;

    // McDonald's interior boundaries
    if (
        player.position.x >= 680 &&
        player.position.x <= 720 &&
        player.position.z >= 680 &&
        player.position.z <= 720
    ) {
        return (
            x > 685 && x < 715 &&
            z > 685 && z < 715
        );
    }

    // Training course boundaries
    if (player.position.x > 700) {
        return (
            x > 780 && x < 820 &&
            z > 770 && z < 830
        );
    }

    // McCallister house interior boundaries
    if (player.position.x > 300) {
        return (
            x > 488 && x < 512 &&
            z > 492 && z < 512
        );
    }

    if (Math.abs(x) > 140 || Math.abs(z) > 140) {
        return false;
    }

    for (const house of houses) {
        if (
            Math.abs(x - house.x) < 8.5 + radius &&
            Math.abs(z - house.z) < 6.5 + radius
        ) {
            return false;
        }
    }

    return true;
}




    // Keyboard controls
    const keys = {};
    let shakeTime = 0;

    // Jump physics
    let jumpCharge = 0;
    let jumpVelocity = 0;
    let grounded = true;
    let wasCharging = false;

    const gravity = 24;

    window.addEventListener('keydown', (e) => {
        keys[e.key.toLowerCase()] = true;

        if (e.code === 'Space') {
            keys.space = true;
            e.preventDefault();
        }
    });

    window.addEventListener('keyup', (e) => {
        keys[e.key.toLowerCase()] = false;

        if (e.code === 'Space') {
            keys.space = false;
            e.preventDefault();
        }
    });

    return {
        position: player.position,

        update(delta, platforms = []) {
            const speed = keys.shift ? 13 : 8;

            let dx = 0;
            let dz = 0;

            if (keys.w) dz -= 1;
            if (keys.s) dz += 1;
            if (keys.a) dx -= 1;
            if (keys.d) dx += 1;

            const length = Math.sqrt(dx * dx + dz * dz);

            // MOVEMENT
            if (length > 0) {
                dx /= length;
                dz /= length;

                const nextX = player.position.x + dx * speed * delta;
                const nextZ = player.position.z + dz * speed * delta;

                if (canMove(nextX, player.position.z)) {
                    player.position.x = nextX;
                }

                if (canMove(player.position.x, nextZ)) {
                    player.position.z = nextZ;
                }

                player.rotation.y = Math.atan2(dx, dz) - Math.PI / 2;

                // Kevin vibration system
                shakeTime += delta;
                player.rotation.x = Math.sin(shakeTime * 45) * 0.22;
                player.rotation.z = Math.cos(shakeTime * 38) * 0.25;

            } else {
                player.rotation.x = 0;
                player.rotation.z = 0;
            }

            // UNLIMITED JUMP CHARGING
            if (keys.space && grounded) {
                jumpCharge += delta;
                wasCharging = true;
            }

            // RELEASE TO LAUNCH
            if (!keys.space && wasCharging && grounded) {
                jumpVelocity = 7 + jumpCharge * 12.5;

                grounded = false;
                wasCharging = false;
            }

// PLATFORM SUPPORT CHECK
if (grounded) {
    let standingOnPlatform = false;

    for (const platform of platforms) {
        const onPlatform =
            Math.abs(player.position.x - platform.x) < platform.w / 2 &&
            Math.abs(player.position.z - platform.z) < platform.d / 2;

        if (
            onPlatform &&
            Math.abs(player.position.y - platform.y) < 0.1
        ) {
            standingOnPlatform = true;
            break;
        }
    }

    // The course floor is also solid
    if (
        player.position.x > 780 &&
        player.position.x < 820 &&
        player.position.z > 770 &&
        player.position.z < 830 &&
        Math.abs(player.position.y) < 0.1
    ) {
        standingOnPlatform = true;
    }

    if (!standingOnPlatform && player.position.y > 0) {
        grounded = false;
    }
}

// GRAVITY AND PLATFORM LANDING
if (!grounded) {
    const previousY = player.position.y;

    jumpVelocity -= gravity * delta;
    player.position.y += jumpVelocity * delta;

    let landed = false;

    if (jumpVelocity <= 0) {
        for (const platform of platforms) {
            const overlaps =
                Math.abs(player.position.x - platform.x) < platform.w / 2 &&
                Math.abs(player.position.z - platform.z) < platform.d / 2;

            const crossedTop =
                previousY >= platform.y &&
                player.position.y <= platform.y;

            if (overlaps && crossedTop) {
                player.position.y = platform.y;
                jumpVelocity = 0;
                grounded = true;
                jumpCharge = 0;
                landed = true;
                break;
            }
        }
    }

    // Normal ground and training facility floor
    if (!landed && player.position.y <= 0) {
        player.position.y = 0;
        jumpVelocity = 0;
        grounded = true;
        jumpCharge = 0;
    }
}


            // KEVIN'S CARTOON DEFORMATION
            if (characterModel) {
                if (grounded && keys.space) {
                    const squish = Math.max(
                        0.06,
                        1 - jumpCharge * 0.36
                    );

                    const widen = 1 + jumpCharge * 0.25;

                    characterModel.scale.set(
                        baseCharacterScale * widen,
                        baseCharacterScale * squish,
                        baseCharacterScale * widen
                    );

                    if (jumpCharge > 2.5) {
                        const inversion = Math.min(
                            1,
                            (jumpCharge - 2.5) * 1.5
                        );

                        characterModel.scale.y =
                            -baseCharacterScale * inversion;
                    }

                } else if (!grounded) {
                    characterModel.scale.set(
                        baseCharacterScale * 0.85,
                        baseCharacterScale * 1.2,
                        baseCharacterScale * 0.85
                    );

                } else {
                    characterModel.scale.setScalar(
                        baseCharacterScale
                    );
                }
            }
        }
    };
}
