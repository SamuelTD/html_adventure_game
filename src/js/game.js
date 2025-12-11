import { initAssets } from './assets.js';
import {
  initState, resetGame,
  updateProjectile, updateMonstersMovement
} from './state.js';
import { handleMovement, handleShooting } from './input.js';
import { drawFrame } from './render.js';

export async function initGame() {
  await initAssets();
  await initState();
}

export function update(dt) {
  handleMovement();
  handleShooting();
  updateMonstersMovement();
  updateProjectile(dt);
}

export function render() {
  drawFrame();
}

export { resetGame };
