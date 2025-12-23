import * as THREE from 'three';
import { Shapes } from './Shapes.js';

export class ParticleSystem {
    constructor(scene, count = 5000) {
        this.scene = scene;
        this.count = count;
        this.currentShape = 'sphere';
        this.baseScale = 1.0;
        this.expansion = 0.0; // 0 to 1 based on hand tension
        this.color = new THREE.Color(0x00ffff);

        // Initialize Geometry
        this.geometry = new THREE.BufferGeometry();
        this.positions = new Float32Array(this.count * 3);
        this.targetPositions = new Float32Array(this.count * 3);
        this.velocities = new Float32Array(this.count * 3);
        this.noise = new Float32Array(this.count * 3);

        // Fill noise
        for (let i = 0; i < this.count * 3; i++) {
            this.noise[i] = (Math.random() - 0.5) * 2;
        }

        // Initial random positions
        const initialShape = Shapes.sphere(this.count);
        this.positions.set(initialShape);
        this.targetPositions.set(initialShape);

        this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));

        // Material
        // Create a nice glowy texture or just use a point
        // Drawing a circle on a canvas to use as a texture
        const canvas = document.createElement('canvas');
        canvas.width = 32;
        canvas.height = 32;
        const ctx = canvas.getContext('2d');
        ctx.beginPath();
        ctx.arc(16, 16, 14, 0, 2 * Math.PI);
        ctx.fillStyle = 'white';
        ctx.fill();
        const texture = new THREE.CanvasTexture(canvas);

        this.material = new THREE.PointsMaterial({
            color: this.color,
            size: 0.15,
            map: texture,
            transparent: true,
            opacity: 0.8,
            blending: THREE.AdditiveBlending,
            depthWrite: false
        });

        this.particles = new THREE.Points(this.geometry, this.material);
        this.scene.add(this.particles);
    }

    setShape(shapeName) {
        if (Shapes[shapeName]) {
            this.currentShape = shapeName;
            const newPos = Shapes[shapeName](this.count);
            // We just set targets, update loop handles interpolation
            this.targetPositions.set(newPos);
        }
    }

    setColor(hexOrString) {
        this.color.set(hexOrString);
        this.material.color = this.color;
    }

    setSize(size) {
        this.material.size = parseFloat(size);
    }

    update(dt = 0.016, handState = { isOpen: true, tension: 0, rotationVelocity: 0, height: 0.5, depth: 0.5, targetPosition: { x: 0, y: 0 } }) {
        const positions = this.geometry.attributes.position.array;

        // POSITION CONTROL (Hand XY)
        if (handState.targetPosition) {
            const px = this.particles.position.x;
            const py = this.particles.position.y;

            // Smooth lerp to target
            this.particles.position.x += (handState.targetPosition.x - px) * 5.0 * dt;
            this.particles.position.y += (handState.targetPosition.y - py) * 5.0 * dt;
        }

        // DENSITY CONTROL (Hand Height)
        // height 1 -> 100% particles
        // height 0 -> 10% particles
        const density = 0.1 + (handState.height * 0.9);
        const activeCount = Math.floor(this.count * density);
        this.geometry.setDrawRange(0, activeCount);

        // CLOUD SPREAD/JITTER (Hand Depth)
        // depth 0 -> 0 spread
        // depth 1 -> 2.0 spread
        const noiseScale = handState.depth * 2.0;

        // Lerp factor
        const lerpSpeed = 3.0 * dt;

        // Expansion factor based on hand tension
        const expansionFactor = 1 + (handState.tension * 3.5); // 1x to 4.5x scale

        // BASE ROTATION + SWIPE IMPULSE
        // Default to 0, fully controlled by hand
        let rotateSpeed = 0.0;

        // Add swipe velocity if present
        if (handState.rotationVelocity) {
            rotateSpeed += handState.rotationVelocity;
        }

        // Apply rotation
        this.particles.rotation.y += rotateSpeed * dt;

        for (let i = 0; i < this.count; i++) {
            const ix = i * 3;
            const iy = i * 3 + 1;
            const iz = i * 3 + 2;

            let tx = this.targetPositions[ix];
            let ty = this.targetPositions[iy];
            let tz = this.targetPositions[iz];

            // Apply noise based on Depth
            tx += this.noise[ix] * noiseScale;
            ty += this.noise[iy] * noiseScale;
            tz += this.noise[iz] * noiseScale;

            // Apply expansion
            tx *= expansionFactor;
            ty *= expansionFactor;
            tz *= expansionFactor;

            // Simple Lerp
            positions[ix] += (tx - positions[ix]) * lerpSpeed;
            positions[iy] += (ty - positions[iy]) * lerpSpeed;
            positions[iz] += (tz - positions[iz]) * lerpSpeed;
        }

        this.geometry.attributes.position.needsUpdate = true;
    }
}
