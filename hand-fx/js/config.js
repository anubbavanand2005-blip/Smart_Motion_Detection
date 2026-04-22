// ─── Canvas & DOM ────────────────────────────────────────────────────────────
const videoElement  = document.getElementById('input_video');
const canvasElement = document.getElementById('output_canvas');
const canvasCtx     = canvasElement.getContext('2d');

// ─── Timing ──────────────────────────────────────────────────────────────────
let startTime = null;

// ─── Particle & Effect Pools ──────────────────────────────────────────────────
let particles     = [];
let lightningBolts = [];

// ─── Power Mode ───────────────────────────────────────────────────────────────
// Modes: 'fire_ice' | 'lightning' | 'red_blue'
// Switch with keyboard keys 1 / 2 / 3
let currentPower = 'fire_ice';

// ─── Lightning ────────────────────────────────────────────────────────────────
let lightningIntensity = 0;

// ─── Hand State ───────────────────────────────────────────────────────────────
let lastTip           = { x: 0, y: 0, active: false };
let handIntensities   = [0, 0];   // [left, right]
let handSurges        = [0, 0];   // burst multiplier on hand-open event
let lastHandOpenState = [false, false];

// ─── MediaPipe Hand Skeleton Connections ──────────────────────────────────────
const HAND_CONNECTIONS = [
    [0, 1], [1, 2], [2, 3], [3, 4],
    [0, 5], [5, 6], [6, 7], [7, 8],
    [5, 9], [9, 10], [10, 11], [11, 12],
    [9, 13], [13, 14], [14, 15], [15, 16],
    [13, 17], [17, 18], [18, 19], [19, 20],
    [0, 17]
];
