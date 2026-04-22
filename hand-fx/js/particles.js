// ─── Particle Spawners ────────────────────────────────────────────────────────
// Each function pushes a particle object into the global `particles` array.
// isDrawing = true → slow-decay "paint" particle (used when pinching to draw)
// isDrawing = false → fast burst particle driven by hand intensity / surge

function spawnFire(x, y, isDrawing = false) {
    if (!isDrawing && Math.random() > handIntensities[0]) return;
    const count = isDrawing ? 2 : 1;
    for (let i = 0; i < count; i++) {
        particles.push({
            x:     x + (Math.random() - 0.5) * (isDrawing ? 10 : 15),
            y:     y + (Math.random() - 0.5) * (isDrawing ? 10 : 15),
            vx:    isDrawing ? 0 : (Math.random() - 0.5) * 4,
            vy:    isDrawing ? 0 : ((Math.random() * -10) - 4) - (handSurges[0] * 20),
            life:  1.0,
            decay: isDrawing ? 0.0055 : 0.06,
            size:  isDrawing ? (Math.random() * 20 + 20) : (Math.random() * 22 + 8),
            type: 'fire'
        });
    }
}

function spawnIce(x, y, isDrawing = false) {
    if (!isDrawing && Math.random() > handIntensities[1]) return;
    const count = isDrawing ? 2 : 1;
    for (let i = 0; i < count; i++) {
        particles.push({
            x:     x + (Math.random() - 0.5) * (isDrawing ? 10 : 15),
            y:     y + (Math.random() - 0.5) * (isDrawing ? 10 : 15),
            vx:    isDrawing ? 0 : (Math.random() - 0.5) * 4,
            vy:    isDrawing ? 0 : ((Math.random() * -5) - 2) - (handSurges[1] * 15),
            life:  1.0,
            decay: isDrawing ? 0.0055 : 0.06,
            size:  isDrawing ? (Math.random() * 20 + 20) : (Math.random() * 20 + 5),
            type: 'ice'
        });
    }
}

function spawnRed(x, y, isDrawing = false) {
    if (!isDrawing && Math.random() > handIntensities[0]) return;
    const count = isDrawing ? 2 : 1;
    for (let i = 0; i < count; i++) {
        particles.push({
            x:     x + (Math.random() - 0.5) * (isDrawing ? 10 : 15),
            y:     y + (Math.random() - 0.5) * (isDrawing ? 10 : 15),
            vx:    isDrawing ? 0 : (Math.random() - 0.5) * 4,
            vy:    isDrawing ? 0 : ((Math.random() * -10) - 4) - (handSurges[0] * 20),
            life:  1.0,
            decay: isDrawing ? 0.0055 : 0.06,
            size:  isDrawing ? (Math.random() * 20 + 20) : (Math.random() * 22 + 8),
            type: 'red'
        });
    }
}

function spawnBlue(x, y, isDrawing = false) {
    if (!isDrawing && Math.random() > handIntensities[1]) return;
    const count = isDrawing ? 2 : 1;
    for (let i = 0; i < count; i++) {
        particles.push({
            x:     x + (Math.random() - 0.5) * (isDrawing ? 10 : 15),
            y:     y + (Math.random() - 0.5) * (isDrawing ? 10 : 15),
            vx:    isDrawing ? 0 : (Math.random() - 0.5) * 4,
            vy:    isDrawing ? 0 : ((Math.random() * -5) - 2) - (handSurges[1] * 15),
            life:  1.0,
            decay: isDrawing ? 0.0055 : 0.06,
            size:  isDrawing ? (Math.random() * 20 + 20) : (Math.random() * 20 + 5),
            type: 'blue'
        });
    }
}

function spawnLightning(x, y) {
    if (Math.random() > lightningIntensity) return;
    const bolt = [];
    let cx = x;
    let cy = y;
    for (let i = 0; i < 25; i++) {
        bolt.push({ x: cx, y: cy });
        cx += (Math.random() - 0.5) * 80;
        cy += (Math.random() - 0.8) * 80;
    }
    lightningBolts.push({
        path:  bolt,
        life:  1.0,
        color: Math.random() > 0.5 ? '#e0ffff' : '#00bfff'
    });
}
