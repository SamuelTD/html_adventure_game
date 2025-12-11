// js/input.js

import {
  keysHeld,
  lastMoveTime,
  movePlayer,
  fireProjectile,
  attackState
} from './state.js';

import {
  MOVE_DELAY,
  ATTACK_COOLDOWN_MS
} from './config.js';

// Movement keys (ZQSD) – we only allow one active at a time
const MOVE_KEYS = ['z', 'q', 's', 'd'];
let currentMoveKey = null;

// ---- Keyboard listeners ----

window.addEventListener('keydown', e => {
  const key = e.key;
  const lower = key.toLowerCase();

  // Prevent the browser from scrolling with arrow keys
  if (
    key === 'ArrowUp' ||
    key === 'ArrowDown' ||
    key === 'ArrowLeft' ||
    key === 'ArrowRight'
  ) {
    e.preventDefault();
  }

  // Track all keys in a single set
  keysHeld.add(lower);

  // Movement logic: if no current movement key, adopt this one
  if (MOVE_KEYS.includes(lower)) {
    if (!currentMoveKey) {
      currentMoveKey = lower;
    }
  }
});

window.addEventListener('keyup', e => {
  const key = e.key;
  const lower = key.toLowerCase();

  if (
    key === 'ArrowUp' ||
    key === 'ArrowDown' ||
    key === 'ArrowLeft' ||
    key === 'ArrowRight'
  ) {
    e.preventDefault();
  }

  keysHeld.delete(lower);

  // If we released the active movement key, pick another one if still held
  if (MOVE_KEYS.includes(lower) && currentMoveKey === lower) {
    currentMoveKey = MOVE_KEYS.find(k => keysHeld.has(k)) || null;
  }
});

// ---- Movement: only uses currentMoveKey (no diagonals) ----

export function handleMovement() {
  if (!currentMoveKey) return;

  const now = performance.now();
  let dirName = null, dx = 0, dy = 0;

  switch (currentMoveKey) {
    case 'z':
      dirName = 'up';
      dy = -1;
      break;
    case 's':
      dirName = 'down';
      dy = 1;
      break;
    case 'q':
      dirName = 'left';
      dx = -1;
      break;
    case 'd':
      dirName = 'right';
      dx = 1;
      break;
    default:
      return;
  }

  if (now - lastMoveTime[dirName] >= MOVE_DELAY) {
    movePlayer(dx, dy);
    lastMoveTime[dirName] = now;
  }
}

// ---- Shooting: global cooldown, multiple projectiles allowed ----

export function handleShooting() {
  const now = performance.now();

  // If still under cooldown (and we actually started it), do nothing
  if (
    attackState.lastShotTime !== 0 &&
    now - attackState.lastShotTime < ATTACK_COOLDOWN_MS
  ) {
    return;
  }

  // Determine shooting direction from arrow keys (priority order)
  let dx = 0, dy = 0;
  if (keysHeld.has('arrowup')) {
    dy = -1;
  } else if (keysHeld.has('arrowdown')) {
    dy = 1;
  } else if (keysHeld.has('arrowleft')) {
    dx = -1;
  } else if (keysHeld.has('arrowright')) {
    dx = 1;
  }

  if (!dx && !dy) return;

  fireProjectile(dx, dy);
  attackState.lastShotTime = now;
}
