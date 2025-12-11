// js/config.js

export const TILE_SIZE = 72; // v0.9.1: 50% bigger visuals
export const GRID_COLS = 10;
export const GRID_ROWS = 10;
export const CANVAS_WIDTH = TILE_SIZE * GRID_COLS;
export const CANVAS_HEIGHT = TILE_SIZE * GRID_ROWS;

export const PROJECTILE_SPEED_TILES_PER_SEC = 10;
export const MOVE_DELAY = 150; // ms between movement steps when holding a key

// v0.9.3 – attack speed (global cooldown between shots)
export const ATTACK_COOLDOWN_MS = 400; // 0.2s

export const PLAYER_START_HP = 3;
export const PLAYER_MAX_HP = 8;
export const MIN_MONSTER_RADIUS = 4;

// Monster base speeds (tiles per second)
export const MONSTER_SPEED_SLOW   = 1;
export const MONSTER_SPEED_MEDIUM = 1.5;
export const MONSTER_SPEED_FAST   = 3;

export const SPEED_MAP = {
  slow: MONSTER_SPEED_SLOW,
  medium: MONSTER_SPEED_MEDIUM,
  fast: MONSTER_SPEED_FAST
};

// v0.9.2 – monster spawning system
export const MONSTER_SPAWN_INTERVAL = 2; // seconds
export const MAX_MONSTERS = 10;
