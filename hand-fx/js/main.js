// ─── Keyboard Controls ────────────────────────────────────────────────────────
// 1 → Fire + Ice   2 → Lightning   3 → Red + Blue
document.addEventListener('keydown', (e) => {
    if (e.key === '1') currentPower = 'fire_ice';
    if (e.key === '2') currentPower = 'lightning';
    if (e.key === '3') currentPower = 'red_blue';
});

// ─── MediaPipe Hands Setup ────────────────────────────────────────────────────
const hands = new Hands({
    locateFile: (file) => `https://cdn.jsdelivr.net/npm/@mediapipe/hands/${file}`
});

hands.setOptions({
    maxNumHands:            2,
    modelComplexity:        1,
    minDetectionConfidence: 0.65,
    minTrackingConfidence:  0.65
});

hands.onResults(onResults);

// ─── Camera ───────────────────────────────────────────────────────────────────
const camera = new Camera(videoElement, {
    onFrame: async () => {
        await hands.send({ image: videoElement });
    },
    width:  1280,
    height: 720
});

camera.start();
