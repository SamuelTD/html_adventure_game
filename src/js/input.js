import { keysHeld, lastMoveTime, lastShotTime, movePlayer, fireProjectile } from './state.js';
import { MOVE_DELAY, SHOOT_COOLDOWN } from './config.js';

window.addEventListener('keydown', e => {
  const key = e.key;

  // Prevent the browser from scrolling with arrow keys
  if (key === 'ArrowUp' || key === 'ArrowDown' || key === 'ArrowLeft' || key === 'ArrowRight') {
    e.preventDefault();
  }

  keysHeld.add(key.toLowerCase());
});

window.addEventListener('keyup', e => {
  const key = e.key;

  if (key === 'ArrowUp' || key === 'ArrowDown' || key === 'ArrowLeft' || key === 'ArrowRight') {
    e.preventDefault();
  }

  keysHeld.delete(key.toLowerCase());
});

export function handleMovement() {
  const now = performance.now();

  for (const key of keysHeld) {
    let dirName = null, dx = 0, dy = 0;
    if (key === 'z') { dirName = 'up'; dy = -1; }
    if (key === 's') { dirName = 'down'; dy = 1; }
    if (key === 'q') { dirName = 'left'; dx = -1; }
    if (key === 'd') { dirName = 'right'; dx = 1; }

    if (dirName) {
      if (now - lastMoveTime[dirName] >= MOVE_DELAY) {
        movePlayer(dx, dy);
        lastMoveTime[dirName] = now;
      }
    }
  }
}

export function handleShooting() {
  const now = performance.now();

  for (const key of keysHeld) {
    if (!key.startsWith('arrow')) continue;

    let dx = 0, dy = 0, dirName = null;
    if (key === 'arrowup')    { dy = -1; dirName = 'up'; }
    if (key === 'arrowdown')  { dy =  1; dirName = 'down'; }
    if (key === 'arrowleft')  { dx = -1; dirName = 'left'; }
    if (key === 'arrowright') { dx =  1; dirName = 'right'; }

    if (!dirName) continue;

    if (now - lastShotTime[dirName] >= SHOOT_COOLDOWN) {
      fireProjectile(dx, dy);
      lastShotTime[dirName] = now;
    }
  }
}
