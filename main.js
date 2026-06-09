import * as THREE from 'three';
import {OrbitControls} from 'three/addons/controls/OrbitControls.js';

// --- Scene Setup ---
const canvas = document.getElementById('canvas');
const scene = new THREE.Scene();
scene.background = new THREE.Color(0x87ceeb);

const camera = new THREE.PerspectiveCamera(60, window.innerWidth / window.innerHeight, 0.1, 200);
camera.position.set(0, 12, 20);
camera.lookAt(0, 0, 0);

const renderer = new THREE.WebGLRenderer({canvas, antialias: true});
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.shadowMap.enabled = true;

const controls = new OrbitControls(camera, canvas);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI / 2.2;

// --- Lights ---
const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
scene.add(ambientLight);

const dirLight = new THREE.DirectionalLight(0xffffff, 1);
dirLight.position.set(10, 20, 10);
dirLight.castShadow = true;
dirLight.shadow.mapSize.set(2048, 2048);
scene.add(dirLight);

// --- Court ---
const courtWidth = 10.97;
const courtLength = 23.77;

// Court surface
const courtGeometry = new THREE.PlaneGeometry(courtWidth + 4, courtLength + 8);
const courtMaterial = new THREE.MeshStandardMaterial({color: 0x2e7d32});
const court = new THREE.Mesh(courtGeometry, courtMaterial);
court.rotation.x = -Math.PI / 2;
court.receiveShadow = true;
scene.add(court);

// Court lines
function createLine(width, length, x, z) {
  const geo = new THREE.PlaneGeometry(width, length);
  const mat = new THREE.MeshBasicMaterial({color: 0xffffff});
  const line = new THREE.Mesh(geo, mat);
  line.rotation.x = -Math.PI / 2;
  line.position.set(x, 0.01, z);
  scene.add(line);
}

// Baselines
createLine(courtWidth, 0.1, 0, courtLength / 2);
createLine(courtWidth, 0.1, 0, -courtLength / 2);
// Sidelines
createLine(0.1, courtLength, courtWidth / 2, 0);
createLine(0.1, courtLength, -courtWidth / 2, 0);
// Singles sidelines
const singlesWidth = 8.23;
createLine(0.1, courtLength, singlesWidth / 2, 0);
createLine(0.1, courtLength, -singlesWidth / 2, 0);
// Service line
createLine(singlesWidth, 0.1, 0, 6.4);
createLine(singlesWidth, 0.1, 0, -6.4);
// Center service line
createLine(0.1, 12.8, 0, 0);
// Center mark
createLine(0.1, 0.5, 0, courtLength / 2 - 0.25);
createLine(0.1, 0.5, 0, -courtLength / 2 + 0.25);

// --- Net ---
const netGeometry = new THREE.PlaneGeometry(courtWidth + 2, 1.07);
const netMaterial = new THREE.MeshBasicMaterial({
  color: 0xffffff,
  transparent: true,
  opacity: 0.6,
  side: THREE.DoubleSide,
});
const net = new THREE.Mesh(netGeometry, netMaterial);
net.position.set(0, 0.535, 0);
scene.add(net);

// Net posts
const postGeometry = new THREE.CylinderGeometry(0.05, 0.05, 1.1);
const postMaterial = new THREE.MeshStandardMaterial({color: 0x333333});
const post1 = new THREE.Mesh(postGeometry, postMaterial);
post1.position.set(courtWidth / 2 + 1, 0.55, 0);
scene.add(post1);
const post2 = new THREE.Mesh(postGeometry, postMaterial);
post2.position.set(-courtWidth / 2 - 1, 0.55, 0);
scene.add(post2);

// --- Players ---
function createPlayer(shirtColor, shortsColor) {
  const group = new THREE.Group();
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf5cba7, roughness: 0.8 });
  const shirtMat = new THREE.MeshStandardMaterial({ color: shirtColor, roughness: 0.6 });
  const shortsMat = new THREE.MeshStandardMaterial({ color: shortsColor, roughness: 0.7 });
  const shoeMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 });

  // Feet / shoes
  const shoeGeo = new THREE.BoxGeometry(0.22, 0.12, 0.35);
  const leftShoe = new THREE.Mesh(shoeGeo, shoeMat);
  leftShoe.position.set(-0.15, 0.06, 0.05);
  leftShoe.castShadow = true;
  group.add(leftShoe);
  const rightShoe = new THREE.Mesh(shoeGeo, shoeMat);
  rightShoe.position.set(0.15, 0.06, 0.05);
  rightShoe.castShadow = true;
  group.add(rightShoe);

  // Legs
  const legGeo = new THREE.CapsuleGeometry(0.09, 0.6, 6, 12);
  const leftLeg = new THREE.Mesh(legGeo, skinMat);
  leftLeg.position.set(-0.15, 0.55, 0);
  leftLeg.castShadow = true;
  group.add(leftLeg);
  const rightLeg = new THREE.Mesh(legGeo, skinMat);
  rightLeg.position.set(0.15, 0.55, 0);
  rightLeg.castShadow = true;
  group.add(rightLeg);

  // Shorts
  const shortsGeo = new THREE.CapsuleGeometry(0.25, 0.15, 6, 12);
  const shorts = new THREE.Mesh(shortsGeo, shortsMat);
  shorts.position.y = 1.0;
  shorts.castShadow = true;
  group.add(shorts);

  // Torso (shirt)
  const torsoGeo = new THREE.CapsuleGeometry(0.28, 0.5, 8, 16);
  const torso = new THREE.Mesh(torsoGeo, shirtMat);
  torso.position.y = 1.45;
  torso.castShadow = true;
  group.add(torso);

  // Left arm (non-racket)
  const armGeo = new THREE.CapsuleGeometry(0.07, 0.5, 6, 12);
  const leftArm = new THREE.Mesh(armGeo, skinMat);
  leftArm.position.set(-0.38, 1.4, 0);
  leftArm.rotation.z = 0.2;
  leftArm.castShadow = true;
  group.add(leftArm);

  // Right arm (racket arm) — pivotable
  const racketArm = new THREE.Group();
  racketArm.position.set(0.38, 1.65, 0);

  const rightArmMesh = new THREE.Mesh(armGeo, skinMat);
  rightArmMesh.position.y = -0.3;
  rightArmMesh.castShadow = true;
  racketArm.add(rightArmMesh);

  // Hand
  const handGeo = new THREE.SphereGeometry(0.08, 8, 8);
  const hand = new THREE.Mesh(handGeo, skinMat);
  hand.position.y = -0.6;
  racketArm.add(hand);

  // Racket handle
  const handleGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.4);
  const handleMat = new THREE.MeshStandardMaterial({ color: 0x4e342e });
  const handle = new THREE.Mesh(handleGeo, handleMat);
  handle.position.set(0, -0.8, 0);
  racketArm.add(handle);

  // Racket head (frame)
  const racketFrameGeo = new THREE.TorusGeometry(0.2, 0.025, 8, 24);
  const racketFrameMat = new THREE.MeshStandardMaterial({ color: 0xe53935, metalness: 0.3 });
  const racketFrame = new THREE.Mesh(racketFrameGeo, racketFrameMat);
  racketFrame.position.set(0, -1.05, 0);
  racketFrame.rotation.x = Math.PI / 2;
  racketArm.add(racketFrame);

  // Racket strings
  const stringsGeo = new THREE.CircleGeometry(0.18, 24);
  const stringsMat = new THREE.MeshBasicMaterial({ 
    color: 0xffffff, 
    transparent: true, 
    opacity: 0.3, 
    side: THREE.DoubleSide 
  });
  const strings = new THREE.Mesh(stringsGeo, stringsMat);
  strings.position.set(0, -1.05, 0);
  strings.rotation.x = Math.PI / 2;
  racketArm.add(strings);

  racketArm.rotation.z = -0.3;
  group.add(racketArm);
  group.userData.racketArm = racketArm;

  // Neck
  const neckGeo = new THREE.CylinderGeometry(0.08, 0.08, 0.12);
  const neck = new THREE.Mesh(neckGeo, skinMat);
  neck.position.y = 1.82;
  group.add(neck);

  // Head
  const headGeo = new THREE.SphereGeometry(0.22, 16, 16);
  const head = new THREE.Mesh(headGeo, skinMat);
  head.position.y = 2.1;
  head.castShadow = true;
  group.add(head);

  // Hair
  const hairGeo = new THREE.SphereGeometry(0.23, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2);
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x3e2723, roughness: 0.9 });
  const hair = new THREE.Mesh(hairGeo, hairMat);
  hair.position.y = 2.12;
  group.add(hair);

  // Headband
  const headbandGeo = new THREE.TorusGeometry(0.23, 0.03, 8, 24);
  const headbandMat = new THREE.MeshStandardMaterial({ color: shirtColor });
  const headband = new THREE.Mesh(headbandGeo, headbandMat);
  headband.position.y = 2.18;
  headband.rotation.x = Math.PI / 2;
  group.add(headband);

  return group;
}

const player1 = createPlayer(0x1565c0, 0x1a237e);
player1.position.set(0, 0, -courtLength / 2 + 2);
scene.add(player1);

const player2 = createPlayer(0xc62828, 0x212121);
player2.position.set(0, 0, courtLength / 2 - 2);
scene.add(player2);

// --- Ball ---
const ballGeometry = new THREE.SphereGeometry(0.12, 16, 16);
const ballMaterial = new THREE.MeshStandardMaterial({color: 0xcddc39});
const ball = new THREE.Mesh(ballGeometry, ballMaterial);
ball.castShadow = true;
ball.position.set(0, 1.5, 0);
scene.add(ball);

// --- Game State ---
const gameState = {
  ballVelocity: new THREE.Vector3(0, 0, 0),
  serving: true,
  rallyCount: 0,
  score: [0, 0],
  currentServer: 1,
  ballInPlay: false,
  lastHitBy: 0,
  gravity: -15,
  serveTimer: 0,
};

const scoreDisplay = document.getElementById('score');

function tennisScore(points) {
  const scores = ['0', '15', '30', '40'];
  if (points < 4) return scores[points];
  return 'Game';
}

function updateScore() {
  scoreDisplay.textContent = `${tennisScore(gameState.score[0])} - ${tennisScore(gameState.score[1])}`;
}

function serve() {
  const serverZ = gameState.currentServer === 1 ? -courtLength / 2 + 2 : courtLength / 2 - 2;
  const dirZ = gameState.currentServer === 1 ? 1 : -1;

  ball.position.set((Math.random() - 0.5) * 2, 2.5, serverZ);

  gameState.ballVelocity.set((Math.random() - 0.5) * 3, 6, dirZ * (8 + Math.random() * 4));

  gameState.ballInPlay = true;
  gameState.serving = false;
  gameState.lastHitBy = gameState.currentServer;
}

function hitBall(playerNum) {
  const targetX = (Math.random() - 0.5) * singlesWidth;
  const dirZ = playerNum === 1 ? 1 : -1;

  gameState.ballVelocity.set((targetX - ball.position.x) * 0.5 + (Math.random() - 0.5) * 2, 5 + Math.random() * 3, dirZ * (7 + Math.random() * 5));

  gameState.lastHitBy = playerNum;
  gameState.rallyCount++;
}

function pointScored(winner) {
  gameState.score[winner - 1]++;
  updateScore();

  if (gameState.score[0] >= 4 || gameState.score[1] >= 4) {
    setTimeout(() => {
      gameState.score = [0, 0];
      gameState.currentServer = gameState.currentServer === 1 ? 2 : 1;
      updateScore();
    }, 2000);
  }

  gameState.ballInPlay = false;
  gameState.serving = true;
  gameState.rallyCount = 0;
  gameState.serveTimer = 0;
}

// --- Animation ---
const clock = new THREE.Clock();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.05);

  // Serve after delay
  if (gameState.serving) {
    gameState.serveTimer += dt;
    if (gameState.serveTimer > 2) {
      serve();
    }
  }

  if (gameState.ballInPlay) {
    // Ball physics
    gameState.ballVelocity.y += gameState.gravity * dt;
    ball.position.add(gameState.ballVelocity.clone().multiplyScalar(dt));

    // Ball bounce
    if (ball.position.y <= 0.12) {
      ball.position.y = 0.12;
      gameState.ballVelocity.y = Math.abs(gameState.ballVelocity.y) * 0.7;

      // Check if ball is out
      if (Math.abs(ball.position.x) > courtWidth / 2 || Math.abs(ball.position.z) > courtLength / 2) {
        const winner = gameState.lastHitBy === 1 ? 2 : 1;
        pointScored(winner);
      }
    }

    // Player 1 hit (ball coming towards their side)
    if (ball.position.z < -courtLength / 2 + 4 && gameState.lastHitBy === 2 && ball.position.y < 2.5) {
      if (Math.random() > 0.15) {
        // 85% chance to return
        hitBall(1);
      } else {
        pointScored(2);
      }
    }

    // Player 2 hit (ball coming towards their side)
    if (ball.position.z > courtLength / 2 - 4 && gameState.lastHitBy === 1 && ball.position.y < 2.5) {
      if (Math.random() > 0.15) {
        hitBall(2);
      } else {
        pointScored(1);
      }
    }

    // Ball too low or too far — reset
    if (ball.position.y < -2 || Math.abs(ball.position.z) > 20) {
      const winner = gameState.lastHitBy === 1 ? 2 : 1;
      pointScored(winner);
    }
  }

  // Move players towards ball X position
  if (gameState.ballInPlay) {
    const targetX1 = THREE.MathUtils.clamp(ball.position.x, -singlesWidth / 2, singlesWidth / 2);
    player1.position.x += (targetX1 - player1.position.x) * 2 * dt;

    const targetX2 = THREE.MathUtils.clamp(ball.position.x, -singlesWidth / 2, singlesWidth / 2);
    player2.position.x += (targetX2 - player2.position.x) * 2 * dt;
  }

  // Racket arm swing animation
  const swingSpeed = 8;
  const arm1 = player1.userData.racketArm;
  const arm2 = player2.userData.racketArm;
  
  if (gameState.ballInPlay && gameState.lastHitBy === 1) {
    // Player 1 just hit — animate swing forward then back
    arm1.rotation.x = THREE.MathUtils.lerp(arm1.rotation.x, -0.8, swingSpeed * dt);
  } else {
    arm1.rotation.x = THREE.MathUtils.lerp(arm1.rotation.x, 0.3, 3 * dt);
  }
  
  if (gameState.ballInPlay && gameState.lastHitBy === 2) {
    arm2.rotation.x = THREE.MathUtils.lerp(arm2.rotation.x, 0.8, swingSpeed * dt);
  } else {
    arm2.rotation.x = THREE.MathUtils.lerp(arm2.rotation.x, -0.3, 3 * dt);
  }

  controls.update();
  renderer.render(scene, camera);
}

// --- Resize ---
window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

updateScore();
animate();
