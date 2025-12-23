import * as THREE from 'three'
import { ParticleSystem } from './src/particles/ParticleSystem.js'
import { GestureManager } from './src/input/GestureManager.js'
import { UIManager } from './src/ui/UIManager.js'

// --- THREE.JS SETUP ---
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(75, window.innerWidth / window.innerHeight, 0.1, 1000);
camera.position.z = 15;

const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true });
renderer.setSize(window.innerWidth, window.innerHeight);
document.getElementById('canvas-container').appendChild(renderer.domElement);

// --- PARTICLE SYSTEM ---
const particleSystem = new ParticleSystem(scene, 8000);

// --- GESTURE MANAGER ---
const gestureManager = new GestureManager();

// --- UI MANAGER ---
const uiManager = new UIManager(particleSystem);

// --- LIGHTING ---
const ambientLight = new THREE.AmbientLight(0x404040);
scene.add(ambientLight);

// --- RESIZE ---
window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
});

// --- ANIMATION LOOP ---
const clock = new THREE.Clock();

function animate() {
    requestAnimationFrame(animate);

    const dt = clock.getDelta();

    // Get real hand state
    const handState = gestureManager.getState();

    particleSystem.update(dt, handState);

    renderer.render(scene, camera);
}

animate();
