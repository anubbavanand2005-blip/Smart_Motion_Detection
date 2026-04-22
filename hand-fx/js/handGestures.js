// ─── Gesture State ────────────────────────────────────────────────────────────
// Tracks frame-level hysteresis for pinch detection per hand
const pointingState = {
    left:  { frames: 0, active: false, lastWrist: null },
    right: { frames: 0, active: false, lastWrist: null }
};

// ─── isPinchingInternal ───────────────────────────────────────────────────────
// Raw pinch detection: thumb tip (4) close to index tip (8),
// middle / ring / pinky fingers curled, and wrist velocity low.
function isPinchingInternal(landmarks, state) {
    const thumb = landmarks[4];
    const index = landmarks[8];
    const wrist = landmarks[0];

    // Reject fast-moving hands to avoid false positives
    let velocity = 0;
    if (state.lastWrist) {
        velocity = Math.hypot(wrist.x - state.lastWrist.x, wrist.y - state.lastWrist.y);
    }
    state.lastWrist = { x: wrist.x, y: wrist.y };
    if (velocity > 0.05) return false;

    // At least 2 of the 3 non-index fingers must be extended
    const fingers = [12, 16, 20]; // middle, ring, pinky tips
    const pips    = [10, 14, 18]; // their PIP joints
    let openCount = 0;
    for (let i = 0; i < 3; i++) {
        const tip  = landmarks[fingers[i]];
        const pip  = landmarks[pips[i]];
        const dTip = Math.hypot(tip.x - wrist.x, tip.y - wrist.y);
        const dPip = Math.hypot(pip.x - wrist.x, pip.y - wrist.y);
        if (dTip > dPip) openCount++;
    }
    if (openCount < 2) return false;

    // Thumb–index distance must be within 35 % of hand size
    const pinchDist = Math.hypot(thumb.x - index.x, thumb.y - index.y);
    const midPip    = landmarks[9];
    const handSize  = Math.hypot(midPip.x - wrist.x, midPip.y - wrist.y);
    return pinchDist < handSize * 0.35;
}

// ─── isPinching ───────────────────────────────────────────────────────────────
// Debounced pinch: stays active for 5 frames after the raw signal drops.
function isPinching(landmarks, isRightHand) {
    const state = isRightHand ? pointingState.right : pointingState.left;
    const raw   = isPinchingInternal(landmarks, state);

    if (raw) {
        state.frames = 5;
        state.active = true;
    } else {
        state.frames--;
        if (state.frames <= 0) state.active = false;
    }
    return state.active;
}

// ─── isHandOpen ───────────────────────────────────────────────────────────────
// True when at least 3 of 4 fingers (index–pinky) are extended past their PIP.
function isHandOpen(landmarks) {
    let open = 0;
    const wrist = landmarks[0];
    const tips  = [8, 12, 16, 20];
    const pips  = [6, 10, 14, 18];
    for (let i = 0; i < tips.length; i++) {
        const tip  = landmarks[tips[i]];
        const pip  = landmarks[pips[i]];
        const dTip = Math.hypot(tip.x - wrist.x, tip.y - wrist.y);
        const dPip = Math.hypot(pip.x - wrist.x, pip.y - wrist.y);
        if (dTip > dPip) open++;
    }
    return open >= 3;
}
