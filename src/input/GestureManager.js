import { Hands } from '@mediapipe/hands';
import { Camera } from '@mediapipe/camera_utils';

export class GestureManager {
    constructor() {
        this.videoElement = document.createElement('video');
        this.videoElement.style.display = 'none';
        document.body.appendChild(this.videoElement);

        this.handState = {
            isDetected: false,
            isDoubleHand: false,
            tension: 0, // 0 to 1
            isOpen: false,
            gesture: 'None',
            rotationVelocity: 0, // New: Swipe velocity
            distanceBetweenHands: 0, // New: Two hand distance
            height: 0.5,
            depth: 0.5,
            targetPosition: { x: 0, y: 0 }
        };

        // History for swipe detection
        this.xHistory = [];
        this.historySize = 5;

        this.hands = new Hands({
            locateFile: (file) => {
                return `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`;
            }
        });

        this.hands.setOptions({
            maxNumHands: 2, // Enable 2 hands
            modelComplexity: 1,
            minDetectionConfidence: 0.5,
            minTrackingConfidence: 0.5
        });

        this.hands.onResults(this.onResults.bind(this));

        // Initialize Camera
        this.camera = new Camera(this.videoElement, {
            onFrame: async () => {
                await this.hands.send({ image: this.videoElement });
            },
            width: 640,
            height: 480
        });

        this.camera.start();
    }

    onResults(results) {
        // Reset state
        this.handState.isDetected = false;
        this.handState.isDoubleHand = false;

        if (results.multiHandLandmarks && results.multiHandLandmarks.length > 0) {
            this.handState.isDetected = true;

            // Calculate generic Height, Depth, and X Position
            let avgY = 0;
            let avgX = 0;
            let avgSize = 0;

            if (results.multiHandLandmarks.length === 2) {
                const h1 = results.multiHandLandmarks[0];
                const h2 = results.multiHandLandmarks[1];

                avgX = (h1[0].x + h2[0].x) / 2;
                avgY = (h1[0].y + h2[0].y) / 2;

                // Palm size avg
                const s1 = this.distance(h1[0], h1[9]);
                const s2 = this.distance(h2[0], h2[9]);
                avgSize = (s1 + s2) / 2;

            } else {
                const h1 = results.multiHandLandmarks[0];
                avgX = h1[0].x;
                avgY = h1[0].y;
                avgSize = this.distance(h1[0], h1[9]);
            }

            // --- MOVEMENT MAPPING ---
            const rangeX = 40.0;
            const rangeY = 23.0;

            const targetX = (avgX - 0.5) * rangeX;
            const targetY = (0.5 - avgY) * rangeY;

            this.handState.targetPosition = { x: targetX, y: targetY };

            // --- DENSITY & SCATTER CONTROL ---
            this.handState.height = Math.max(0, Math.min(1, 1 - avgY));

            const deadzone = 0.12;
            const sensitivity = 5.0;
            this.handState.depth = Math.max(0, Math.min(1, (avgSize - deadzone) * sensitivity));

            // --- ROTATION LOGIC (UNIVERSAL - Works for all gestures) ---
            const currentX = avgX;
            const currentTime = Date.now();

            if (this.lastX !== undefined && this.lastTime !== undefined) {
                const dt = (currentTime - this.lastTime) / 1000;
                if (dt > 0) {
                    const dx = currentX - this.lastX;
                    const rawVelocity = dx / dt;

                    const rotationSensitivity = 25.0;
                    const targetVelocity = rawVelocity * rotationSensitivity;

                    const smoothFactor = 0.5;
                    this.handState.rotationVelocity += (targetVelocity - this.handState.rotationVelocity) * smoothFactor;
                }
            }

            this.lastX = currentX;
            this.lastTime = currentTime;

            // --- GESTURE SPECIFIC LOGIC (Tension only) ---
            if (results.multiHandLandmarks.length === 2) {
                // DOUBLE HAND
                this.handState.isDoubleHand = true;
                const hand1 = results.multiHandLandmarks[0];
                const hand2 = results.multiHandLandmarks[1];

                const w1 = hand1[0];
                const w2 = hand2[0];

                const dist = Math.sqrt(
                    Math.pow(w2.x - w1.x, 2) +
                    Math.pow(w2.y - w1.y, 2)
                );

                let zoomFactor = (dist - 0.2) / (0.6 - 0.2);
                zoomFactor = Math.max(0, Math.min(1, zoomFactor));

                this.handState.tension = zoomFactor;

            } else {
                // SINGLE HAND
                const landmarks = results.multiHandLandmarks[0];

                const wrist = landmarks[0];
                const middleTip = landmarks[12];
                const middleMcp = landmarks[9];

                const palmSize = this.distance(wrist, middleMcp);
                const handSpan = this.distance(wrist, middleTip);

                const ratio = handSpan / (palmSize || 0.1);
                let tension = (ratio - 1.1) / (1.8 - 1.1);
                tension = Math.max(0, Math.min(1, tension));

                this.handState.tension = tension;
                this.handState.isOpen = tension > 0.5;
            }

        } else {
            // No Hands Detected
            this.handState.isDetected = false;
            this.handState.rotationVelocity *= 0.95;

            this.xHistory = [];
            this.lastX = undefined;
            this.lastTime = undefined;

            this.handState.tension = 0;
            this.handState.isOpen = false;
            this.handState.height = 0.5;
            this.handState.depth = 0.5;
            this.handState.targetPosition = { x: 0, y: 0 };
        }
    }

    distance(p1, p2) {
        return Math.sqrt(
            Math.pow(p2.x - p1.x, 2) +
            Math.pow(p2.y - p1.y, 2) +
            Math.pow(p2.z - p1.z, 2)
        );
    }

    getState() {
        return this.handState;
    }
}
