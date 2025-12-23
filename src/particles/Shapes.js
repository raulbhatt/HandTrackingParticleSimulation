import * as THREE from 'three';

export const Shapes = {
    // Random Sphere
    sphere: (count, radius = 5) => {
        const positions = [];
        for (let i = 0; i < count; i++) {
            const u = Math.random();
            const v = Math.random();
            const theta = 2 * Math.PI * u;
            const phi = Math.acos(2 * v - 1);

            const x = radius * Math.sin(phi) * Math.cos(theta);
            const y = radius * Math.sin(phi) * Math.sin(theta);
            const z = radius * Math.cos(phi);

            positions.push(x, y, z);
        }
        return new Float32Array(positions);
    },

    // Heart Shape (Parametric equation)
    heart: (count, scale = 0.3) => {
        const positions = [];
        for (let i = 0; i < count; i++) {
            // Random t between 0 and 2PI
            // We need a distribution that covers the surface/volume
            // Simple parametric curve filling
            const t = Math.random() * Math.PI * 2;
            // To make it filled, we can randomize scale slightly or use a specific distribution
            // Let's settle for a hollow heart outline-ish cloud for now, or use rejection sampling for volume

            // 3D Heart formula:
            // x = 16sin^3(t)
            // y = 13cos(t) - 5cos(2t) - 2cos(3t) - cos(4t)
            // z = variates to give depth

            // Better volume heart:
            // (x^2 + 9/4y^2 + z^2 - 1)^3 - x^2z^3 - 9/80y^2z^3 = 0
            // This is hard to sample. Let's stick to the parametric curve with some thickness

            const r = Math.random(); // thickness factor
            const x = 16 * Math.pow(Math.sin(t), 3);
            const y = 13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t);
            const z = (Math.random() - 0.5) * 10; // Simple extrusion

            positions.push(x * scale, y * scale, z * scale);
        }
        return new Float32Array(positions);
    },

    // Flower (Phyllotaxis)
    flower: (count, scale = 0.5) => {
        const positions = [];
        const spread = 2; // Spread of petals
        for (let i = 0; i < count; i++) {
            const angle = i * 137.5 * (Math.PI / 180); // Golden angle
            const r = scale * Math.sqrt(i);
            const x = r * Math.cos(angle);
            const y = r * Math.sin(angle);
            const z = (Math.sin(r / 2) * 2); // Slight curvature
            positions.push(x, y, z);
        }
        return new Float32Array(positions);
    },

    // Saturn (Sphere + Ring)
    saturn: (count, scale = 3) => {
        const positions = [];
        const sphereCount = Math.floor(count * 0.4);
        const ringCount = count - sphereCount;

        // Sphere
        for (let i = 0; i < sphereCount; i++) {
            const phi = Math.acos(-1 + (2 * i) / sphereCount);
            const theta = Math.sqrt(sphereCount * Math.PI) * phi;
            const x = scale * Math.cos(theta) * Math.sin(phi);
            const y = scale * Math.sin(theta) * Math.sin(phi);
            const z = scale * Math.cos(phi);
            positions.push(x, y, z);
        }

        // Ring
        for (let i = 0; i < ringCount; i++) {
            const angle = Math.random() * Math.PI * 2;
            const dist = scale * (1.5 + Math.random()); // Ring radius 1.5x to 2.5x of planet
            const x = dist * Math.cos(angle);
            const z = dist * Math.sin(angle);
            const y = (Math.random() - 0.5) * 0.2; // Thin ring
            positions.push(x, y, z);
        }
        return new Float32Array(positions);
    },

    // Buddha (Simplified to a sitting meditation pose abstract or simply points grid)
    // Generating a complex mesh procedurally is hard. Let's map it to a cylinder/cone "stupa" shape as a proxy or import a model.
    // For now, let's make a "Cube" or "Grid" as a placeholder, or a double-pyramid.
    // Let's replace "Buddha" with "Spiral/Galaxy" for procedural simplicity unless we load a GLTF.
    // User asked for "Buddha statues". I'll try a rough procedural "Meditation" shape (Head + Body + Base)
    buddha: (count, scale = 1.5) => {
        const positions = [];
        // Head (Sphere)
        const headCount = Math.floor(count * 0.15);
        // Body (Cone/Cylinder)
        const bodyCount = Math.floor(count * 0.5);
        // Base (Flat Cyl)
        const baseCount = count - headCount - bodyCount;

        const addSphere = (n, r, oy) => {
            for (let i = 0; i < n; i++) {
                const u = Math.random();
                const v = Math.random();
                const theta = 2 * Math.PI * u;
                const phi = Math.acos(2 * v - 1);
                positions.push(
                    r * Math.sin(phi) * Math.cos(theta),
                    r * Math.sin(phi) * Math.sin(theta) + oy,
                    r * Math.cos(phi)
                );
            }
        };

        // Head
        addSphere(headCount, scale * 0.8, scale * 2.5);

        // Body (Simple truncated cone approximation using random point in volume)
        for (let i = 0; i < bodyCount; i++) {
            const h = Math.random() * 2.5 * scale; // Height
            const r = (scale * 1.5) * (1 - h / (3 * scale)) + 0.5; // Tapering
            const angle = Math.random() * Math.PI * 2;
            const rad = Math.sqrt(Math.random()) * r;
            positions.push(
                rad * Math.cos(angle),
                h - 0.5,
                rad * Math.sin(angle)
            );
        }

        // Base (Wide flat cylinder/legs)
        for (let i = 0; i < baseCount; i++) {
            const angle = Math.random() * Math.PI * 2;
            const rad = Math.sqrt(Math.random()) * scale * 2.5;
            const y = (Math.random() - 0.5) * 0.5;
            positions.push(rad * Math.cos(angle), y - 0.5, rad * Math.sin(angle));
        }

        return new Float32Array(positions);
    },

    // Fireworks (Explosion from center)
    fireworks: (count, scale = 5) => {
        const positions = [];
        for (let i = 0; i < count; i++) {
            // Random point in sphere volume
            const u = Math.random();
            const v = Math.random();
            const theta = 2 * Math.PI * u;
            const phi = Math.acos(2 * v - 1);
            const r = scale * Math.cbrt(Math.random()); // Cube root for uniform distribution
            positions.push(
                r * Math.sin(phi) * Math.cos(theta),
                r * Math.sin(phi) * Math.sin(theta),
                r * Math.cos(phi)
            );
        }
        return new Float32Array(positions);
    },

    // Cube
    cube: (count, scale = 3) => {
        const positions = [];
        for (let i = 0; i < count; i++) {
            const x = (Math.random() - 0.5) * 2 * scale;
            const y = (Math.random() - 0.5) * 2 * scale;
            const z = (Math.random() - 0.5) * 2 * scale;
            positions.push(x, y, z);
        }
        return new Float32Array(positions);
    },

    // Pyramid
    pyramid: (count, scale = 3) => {
        const positions = [];
        for (let i = 0; i < count; i++) {
            const h = Math.random() * scale * 2; // Height 0 to 2*scale
            const r = (scale) * (1 - h / (scale * 2)); // Taper
            const angle = Math.random() * Math.PI * 2;
            const rad = Math.sqrt(Math.random()) * r;

            const x = rad * Math.cos(angle);
            const y = h - scale; // Center vertically
            const z = rad * Math.sin(angle);

            positions.push(x, y, z);
        }
        return new Float32Array(positions);
    },

    // DNA Double Helix
    dna: (count, scale = 2) => {
        const positions = [];
        for (let i = 0; i < count; i++) {
            const t = Math.random() * Math.PI * 8; // 4 turns
            const strand = Math.random() > 0.5 ? 1 : -1;
            const offset = strand === 1 ? 0 : Math.PI;

            // Main strands
            let x = scale * Math.cos(t + offset);
            let z = scale * Math.sin(t + offset);
            let y = (t / (Math.PI * 8)) * scale * 6 - (scale * 3);

            // Add some jitter/thickness
            x += (Math.random() - 0.5) * 0.2;
            z += (Math.random() - 0.5) * 0.2;
            y += (Math.random() - 0.5) * 0.2;

            // Base pairs (connections) - 20% of particles
            if (Math.random() < 0.2) {
                const t2 = Math.random() * Math.PI * 8;
                const l = (Math.random() - 0.5) * 2; // Line between strands
                x = scale * Math.cos(t2) * l;
                z = scale * Math.sin(t2) * l;
                y = (t2 / (Math.PI * 8)) * scale * 6 - (scale * 3);
            }

            positions.push(x, y, z);
        }
        return new Float32Array(positions);
    }
};
