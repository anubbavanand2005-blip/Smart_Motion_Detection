// ─── onResults ────────────────────────────────────────────────────────────────
// Called every frame by MediaPipe Hands with the latest landmark data.
// Responsible for: darkening the webcam feed, drawing glow effects,
// updating hand state, spawning particles, and rendering all FX.
function onResults(results) {
    canvasElement.width  = window.innerWidth;
    canvasElement.height = window.innerHeight;

    if (!startTime) startTime = Date.now();

    canvasCtx.save();
    canvasCtx.save();
    canvasCtx.clearRect(0, 0, canvasElement.width, canvasElement.height);

    // Draw mirrored webcam frame
    canvasCtx.drawImage(results.image, 0, 0, canvasElement.width, canvasElement.height);

    // Cinematic darkening overlay
    canvasCtx.globalCompositeOperation = 'multiply';
    canvasCtx.fillStyle = `rgba(10, 5, 0, 0.5)`;
    canvasCtx.fillRect(0, 0, canvasElement.width, canvasElement.height);
    canvasCtx.globalCompositeOperation = 'source-over';

    if (results.multiHandLandmarks) {
        // ── Lightning mode: ramp intensity based on open hands ──────────────
        let anyHandOpen = false;
        results.multiHandLandmarks.forEach(lm => { if (isHandOpen(lm)) anyHandOpen = true; });

        if (currentPower === 'lightning') {
            lightningIntensity += anyHandOpen ? 0.08 : -0.05;
        } else {
            lightningIntensity -= 0.1;
        }
        lightningIntensity = Math.max(0, Math.min(1, lightningIntensity));

        // ── Lightning flash & bolt spawning ──────────────────────────────────
        if (lightningIntensity > 0.01) {
            if (Math.random() < 0.5 * lightningIntensity) {
                canvasCtx.fillStyle = `rgba(200, 220, 255, ${0.25 * lightningIntensity})`;
                canvasCtx.fillRect(0, 0, canvasElement.width, canvasElement.height);
            }

            results.multiHandLandmarks.forEach(landmarks => {
                if (!isHandOpen(landmarks)) return;
                const tips = [4, 8, 12, 16, 20];
                tips.forEach(tipIdx => {
                    const pt = landmarks[tipIdx];
                    if (Math.random() < 0.07)
                        spawnLightning(pt.x * canvasElement.width, pt.y * canvasElement.height);
                });
                HAND_CONNECTIONS.forEach(([s]) => {
                    if (Math.random() < 0.005) {
                        const start = landmarks[s];
                        spawnLightning(start.x * canvasElement.width, start.y * canvasElement.height);
                    }
                });
            });
        }

        // ── Per-hand glow + particle spawning ────────────────────────────────
        results.multiHandLandmarks.forEach((landmarks, index) => {
            const label       = results.multiHandedness[index].label;
            const isRightHand = label === 'Right';
            const targetIndex = isRightHand ? 1 : 0;

            const isOpen  = isHandOpen(landmarks);
            const isPinch = isPinching(landmarks, isRightHand);

            // Update intensity & surge
            if (currentPower === 'fire_ice' || currentPower === 'red_blue') {
                handIntensities[targetIndex] += (isOpen || isPinch) ? 0.05 : -0.15;
                if (isOpen && !lastHandOpenState[targetIndex]) {
                    handSurges[targetIndex] = 1.0;
                }
            } else {
                handIntensities[targetIndex] -= 0.15;
            }
            lastHandOpenState[targetIndex] = isOpen;

            handSurges[targetIndex] *= 0.92;
            if (handSurges[targetIndex] < 0.01) handSurges[targetIndex] = 0;
            handIntensities[targetIndex] = Math.max(0, Math.min(1, handIntensities[targetIndex]));

            const intensity = handIntensities[targetIndex];
            if (intensity <= 0.01) return;

            const palm = landmarks[9];
            const lx   = palm.x * canvasElement.width;
            const ly   = palm.y * canvasElement.height;

            // Pinch-drawing mode (fire_ice only, after 10 s warm-up)
            if (isPinch) {
                const indexTip = landmarks[8];
                const thumbTip = landmarks[4];
                const tx = ((indexTip.x + thumbTip.x) / 2) * canvasElement.width;
                const ty = ((indexTip.y + thumbTip.y) / 2) * canvasElement.height;
                if (currentPower === 'fire_ice') {
                    const elapsed = Date.now() - startTime;
                    if (elapsed > 10000) {
                        if (!isRightHand) spawnFire(tx, ty, true);
                        else              spawnIce(tx, ty, true);
                    }
                }
            }

            // ── Red / Blue mode ───────────────────────────────────────────────
            if (currentPower === 'red_blue') {
                if (!isRightHand) {
                    const flicker = Math.sin(Date.now() * 0.02) * 25;
                    const redGlow = canvasCtx.createRadialGradient(lx, ly, 0, lx, ly, 550 + flicker);
                    redGlow.addColorStop(0,   `rgba(255, 0, 0, ${0.45 * intensity})`);
                    redGlow.addColorStop(0.5, `rgba(200, 0, 0, ${0.15 * intensity})`);
                    redGlow.addColorStop(1,   'rgba(0, 0, 0, 0)');
                    canvasCtx.globalCompositeOperation = 'screen';
                    canvasCtx.fillStyle = redGlow;
                    canvasCtx.fillRect(0, 0, canvasElement.width, canvasElement.height);

                    landmarks.forEach(pt => spawnRed(pt.x * canvasElement.width, pt.y * canvasElement.height));
                    HAND_CONNECTIONS.forEach(([s, e]) => {
                        const start = landmarks[s];
                        const end   = landmarks[e];
                        spawnRed(((start.x + end.x) / 2) * canvasElement.width, ((start.y + end.y) / 2) * canvasElement.height);
                    });
                } else {
                    const flicker  = Math.sin(Date.now() * 0.01) * 20;
                    const blueGlow = canvasCtx.createRadialGradient(lx, ly, 0, lx, ly, 400 + flicker);
                    blueGlow.addColorStop(0,   `rgba(0, 0, 255, ${0.4 * intensity})`);
                    blueGlow.addColorStop(0.5, `rgba(0, 50, 255, ${0.1 * intensity})`);
                    blueGlow.addColorStop(1,   'rgba(0, 0, 0, 0)');
                    canvasCtx.globalCompositeOperation = 'screen';
                    canvasCtx.fillStyle = blueGlow;
                    canvasCtx.fillRect(0, 0, canvasElement.width, canvasElement.height);

                    landmarks.forEach(pt => spawnBlue(pt.x * canvasElement.width, pt.y * canvasElement.height));
                    HAND_CONNECTIONS.forEach(([s, e]) => {
                        const start = landmarks[s];
                        const end   = landmarks[e];
                        spawnBlue(((start.x + end.x) / 2) * canvasElement.width, ((start.y + end.y) / 2) * canvasElement.height);
                    });
                }

            // ── Fire / Ice mode ───────────────────────────────────────────────
            } else if (currentPower === 'fire_ice') {
                if (!isRightHand) {
                    const flicker  = Math.sin(Date.now() * 0.02) * 25;
                    const heatGlow = canvasCtx.createRadialGradient(lx, ly, 0, lx, ly, 550 + flicker);
                    heatGlow.addColorStop(0,   `rgba(255, 60, 0, ${0.45 * intensity})`);
                    heatGlow.addColorStop(0.5, `rgba(255, 30, 0, ${0.15 * intensity})`);
                    heatGlow.addColorStop(1,   'rgba(0, 0, 0, 0)');
                    canvasCtx.globalCompositeOperation = 'screen';
                    canvasCtx.fillStyle = heatGlow;
                    canvasCtx.fillRect(0, 0, canvasElement.width, canvasElement.height);

                    landmarks.forEach(pt => spawnFire(pt.x * canvasElement.width, pt.y * canvasElement.height));
                    HAND_CONNECTIONS.forEach(([s, e]) => {
                        const start = landmarks[s];
                        const end   = landmarks[e];
                        spawnFire(((start.x + end.x) / 2) * canvasElement.width, ((start.y + end.y) / 2) * canvasElement.height);
                    });
                } else {
                    const flicker  = Math.sin(Date.now() * 0.01) * 20;
                    const coldGlow = canvasCtx.createRadialGradient(lx, ly, 0, lx, ly, 400 + flicker);
                    coldGlow.addColorStop(0,   `rgba(100, 200, 255, ${0.4 * intensity})`);
                    coldGlow.addColorStop(0.5, `rgba(0, 100, 255, ${0.1 * intensity})`);
                    coldGlow.addColorStop(1,   'rgba(0, 0, 0, 0)');
                    canvasCtx.globalCompositeOperation = 'screen';
                    canvasCtx.fillStyle = coldGlow;
                    canvasCtx.fillRect(0, 0, canvasElement.width, canvasElement.height);

                    landmarks.forEach(pt => spawnIce(pt.x * canvasElement.width, pt.y * canvasElement.height));
                    HAND_CONNECTIONS.forEach(([s, e]) => {
                        const start = landmarks[s];
                        const end   = landmarks[e];
                        spawnIce(((start.x + end.x) / 2) * canvasElement.width, ((start.y + end.y) / 2) * canvasElement.height);
                    });
                }
            }
        });
    }

    // ── Draw Particles ────────────────────────────────────────────────────────
    canvasCtx.globalCompositeOperation = 'lighter';

    particles.forEach((p, index) => {
        p.x    += p.vx;
        p.y    += p.vy;
        p.life -= (p.decay || 0.06);

        if (p.life <= 0) {
            particles.splice(index, 1);
        } else {
            const gradient = canvasCtx.createRadialGradient(p.x, p.y, 0, p.x, p.y, p.size);

            if (p.type === 'ice') {
                gradient.addColorStop(0,   `rgba(255, 255, 255, ${p.life})`);
                gradient.addColorStop(0.3, `rgba(180, 240, 255, ${p.life * 0.8})`);
                gradient.addColorStop(0.6, `rgba(0, 150, 255, ${p.life * 0.4})`);
            } else if (p.type === 'red') {
                gradient.addColorStop(0,   `rgba(255, 200, 200, ${p.life})`);
                gradient.addColorStop(0.3, `rgba(255, 0, 0, ${p.life * 0.8})`);
                gradient.addColorStop(0.6, `rgba(100, 0, 0, ${p.life * 0.4})`);
            } else if (p.type === 'blue') {
                gradient.addColorStop(0,   `rgba(200, 200, 255, ${p.life})`);
                gradient.addColorStop(0.3, `rgba(0, 0, 255, ${p.life * 0.8})`);
                gradient.addColorStop(0.6, `rgba(0, 0, 100, ${p.life * 0.4})`);
            } else {
                // fire
                gradient.addColorStop(0,   `rgba(255, 255, 220, ${p.life})`);
                gradient.addColorStop(0.2, `rgba(255, 180, 0, ${p.life * 0.8})`);
                gradient.addColorStop(0.5, `rgba(255, 40, 0, ${p.life * 0.4})`);
            }
            gradient.addColorStop(1, `rgba(0, 0, 0, 0)`);

            canvasCtx.fillStyle = gradient;
            canvasCtx.beginPath();
            canvasCtx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
            canvasCtx.fill();
        }
    });

    // ── Draw Lightning Bolts (multi-pass for glow look) ───────────────────────
    lightningBolts.forEach((b, index) => {
        b.life -= 0.1;
        if (b.life <= 0) {
            lightningBolts.splice(index, 1);
            return;
        }
        if (b.path.length === 0) return;

        canvasCtx.beginPath();
        canvasCtx.moveTo(b.path[0].x, b.path[0].y);
        for (let i = 1; i < b.path.length; i++) canvasCtx.lineTo(b.path[i].x, b.path[i].y);

        // Pass 1 – wide soft glow
        canvasCtx.save();
        canvasCtx.globalCompositeOperation = 'lighter';
        canvasCtx.strokeStyle = b.color;
        canvasCtx.lineWidth   = 20;
        canvasCtx.globalAlpha = b.life * 0.3;
        canvasCtx.shadowBlur  = 30;
        canvasCtx.shadowColor = b.color;
        canvasCtx.stroke();
        canvasCtx.restore();

        // Pass 2 – medium stroke
        canvasCtx.save();
        canvasCtx.globalCompositeOperation = 'lighter';
        canvasCtx.strokeStyle = b.color;
        canvasCtx.lineWidth   = 8;
        canvasCtx.globalAlpha = b.life * 0.6;
        canvasCtx.stroke();
        canvasCtx.restore();

        // Pass 3 – bright core
        canvasCtx.save();
        canvasCtx.globalCompositeOperation = 'source-over';
        canvasCtx.strokeStyle = '#ffffff';
        canvasCtx.lineWidth   = 2;
        canvasCtx.globalAlpha = b.life;
        canvasCtx.stroke();
        canvasCtx.restore();
    });

    canvasCtx.restore();
}
