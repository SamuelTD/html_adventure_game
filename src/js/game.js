// js/game.js

import { initAssets } from './assets.js';
import {
  initState,
  resetGame,
  updateProjectiles,
  updateMonstersMovement,
  updateMonsterSpawning
} from './state.js';

import { handleMovement, handleShooting } from './input.js';
import { drawFrame } from './render.js';

export async function initGame() {
  await initAssets();
  await initState();
}

export function update(dt) {
  updateMonsterSpawning(dt);
  handleMovement();
  handleShooting();
  updateMonstersMovement();
  updateProjectiles(dt);
}

export function render() {
  drawFrame();
}

export { resetGame };
