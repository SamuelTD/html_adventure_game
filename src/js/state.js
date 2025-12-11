// js/state.js

import {
  GRID_COLS,
  GRID_ROWS,
  TILE_SIZE,
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  PROJECTILE_SPEED_TILES_PER_SEC,
  PLAYER_START_HP,
  PLAYER_MAX_HP,
  MIN_MONSTER_RADIUS,
  SPEED_MAP,
  MONSTER_SPAWN_INTERVAL,
  MAX_MONSTERS,
  ATTACK_COOLDOWN_MS
} from './config.js';

import { grassVariants, obstacleVariants } from './assets.js';

// ---- Core game state ----

export const player = {
  x: Math.floor(GRID_COLS / 2),
  y: Math.floor(GRID_ROWS / 2),
  hp: PLAYER_START_HP,
  xp: 0,
  level: 1,
  nextLevelXp: 5,
  coins: 0,
  direction: 'down',
  // v0.9.4 – dynamic attack speed (ms between shots)
  attackSpeedMs: ATTACK_COOLDOWN_MS
};

// v0.9.3: multiple projectiles
export const projectiles = []; // each: { x, y, dx, dy }

export const monsters = [];
export const obstacles = [];
export const coins = []; // { x, y, amount }
export let grassMap = []; // stores variant indices
export let gameOver = false;

// Input / timing helpers
export const keysHeld = new Set();
export const lastMoveTime = { up: 0, down: 0, left: 0, right: 0 };

// v0.9.2 – timed spawning
export let monsterSpawnTimer = 0;
export let pendingSpawn = false; // if true, we owe a spawn once there's room

// v0.9.3 / 0.9.4 – attack state
export const attackState = {
  lastShotTime: 0 // ms timestamp of last allowed shot (performance.now())
};

// Monster templates loaded from JSON
let monsterTemplates = [];

// ---- Initialization ----

export async function initState() {
  await loadMonsterTemplates();
  resetGame();
}

async function loadMonsterTemplates() {
  const res = await fetch('./data/monsters.json');
  const raw = await res.json();
  monsterTemplates = raw.map(t => ({
    ...t,
    speed: SPEED_MAP[t.speed] ?? SPEED_MAP.slow
  }));
}

export function resetGame() {
  player.x = Math.floor(GRID_COLS / 2);
  player.y = Math.floor(GRID_ROWS / 2);
  player.hp = PLAYER_START_HP;
  player.xp = 0;
  player.level = 1;
  player.nextLevelXp = 5;
  player.coins = 0;
  player.direction = 'down';
  player.attackSpeedMs = ATTACK_COOLDOWN_MS;

  projectiles.length = 0;
  monsters.length = 0;
  obstacles.length = 0;
  coins.length = 0;
  grassMap = [];
  gameOver = false;

  monsterSpawnTimer = 0;
  pendingSpawn = false;
  attackState.lastShotTime = 0;

  generateGrassMap();
  spawnMonster(); // starting monster
  generateObstacles();
}

// ---- Map generation ----

function generateGrassMap() {
  grassMap = [];
  const variantCount = grassVariants.length;
  for (let y = 0; y < GRID_ROWS; y++) {
    const row = [];
    for (let x = 0; x < GRID_COLS; x++) {
      let idx;
      if (x > 0 && Math.random() < 0.6) {
        idx = row[x - 1];
      } else if (y > 0 && Math.random() < 0.4) {
        idx = grassMap[y - 1][x];
      } else {
        idx = Math.floor(Math.random() * variantCount);
      }
      row.push(idx);
    }
    grassMap.push(row);
  }
}

function generateObstacles() {
  obstacles.length = 0;
  const count = 5 + Math.floor(Math.random() * 6);
  const variantCount = obstacleVariants.length;

  for (let i = 0; i < count; i++) {
    let x, y;
    let attempts = 0;
    do {
      x = Math.floor(Math.random() * GRID_COLS);
      y = Math.floor(Math.random() * GRID_ROWS);
      attempts++;
    } while (
      (x === player.x && y === player.y) ||
      monsters.some(m => m.x === x && m.y === y) ||
      obstacles.some(o => o.x === x && o.y === y) ||
      attempts > 50
    );

    obstacles.push({
      x,
      y,
      variantIndex: Math.floor(Math.random() * variantCount)
    });
  }
}

// ---- Monsters ----

class Monster {
  constructor(template, x, y) {
    this.name = template.name;
    this.maxHp = template.hp;
    this.hp = template.hp;
    this.speed = template.speed;
    this.chasePlayer = template.chasePlayer;
    this.xpValue = template.xpValue;
    this.power = template.power ?? 1;
    this.spriteBase = template.spriteBase;

    this.x = x;
    this.y = y;
    this.alive = true;
    this.lastMoveAt = performance.now();
    this.direction = 'down';

    this.sprites = {
      up: new Image(),
      down: new Image(),
      left: new Image(),
      right: new Image()
    };
    this.spritesReady = false;
    this._loadSprites();
  }

  _loadSprites() {
    const dirs = ['up', 'down', 'left', 'right'];
    let loaded = 0;
    let expected = 0;
    dirs.forEach(dir => {
      expected++;
      const img = this.sprites[dir];
      img.src = `assets/monsters/${this.spriteBase}_${dir}.png`;
      img.onload = () => {
        loaded++;
        if (loaded >= expected) this.spritesReady = true;
      };
      img.onerror = () => {};
    });
  }
}

export function spawnMonster() {
  let x, y;
  do {
    x = Math.floor(Math.random() * GRID_COLS);
    y = Math.floor(Math.random() * GRID_ROWS);
  } while (isTileForbiddenForMonster(x, y));

  const template = getRandomMonsterTemplate();
  monsters.push(new Monster(template, x, y));
}

function getRandomMonsterTemplate() {
  const idx = Math.floor(Math.random() * monsterTemplates.length);
  return monsterTemplates[idx];
}

function isTileForbiddenForMonster(x, y) {
  if (x === player.x && y === player.y) return true;
  if (obstacles.some(o => o.x === x && o.y === y)) return true;
  const dx = Math.abs(x - player.x);
  const dy = Math.abs(y - player.y);
  const distance = Math.sqrt(dx * dx + dy * dy);
  return distance < MIN_MONSTER_RADIUS;
}

function aliveMonstersCount() {
  return monsters.filter(m => m.alive).length;
}

// ---- Helpers ----

function isBlocked(x, y, selfMonster = null) {
  if (x < 0 || x >= GRID_COLS || y < 0 || y >= GRID_ROWS) return true;
  if (obstacles.some(o => o.x === x && o.y === y)) return true;
  if (monsters.some(m => m !== selfMonster && m.alive && m.x === x && m.y === y))
    return true;
  return false;
}

function dist2(ax, ay, bx, by) {
  const dx = ax - bx;
  const dy = ay - by;
  return dx * dx + dy * dy;
}

function dirFromVector(dx, dy) {
  if (dx === 1) return 'right';
  if (dx === -1) return 'left';
  if (dy === 1) return 'down';
  if (dy === -1) return 'up';
  return player.direction;
}

// ---- Player movement ----

export function movePlayer(dx, dy) {
  if (gameOver) return false;
  const newX = player.x + dx;
  const newY = player.y + dy;

  if (
    newX < 0 ||
    newX >= GRID_COLS ||
    newY < 0 ||
    newY >= GRID_ROWS ||
    obstacles.some(o => o.x === newX && o.y === newY)
  )
    return false;

  player.x = newX;
  player.y = newY;
  player.direction = dirFromVector(dx, dy);

  checkPlayerMonsterCollision();
  if (!gameOver) collectCoinsAtPlayerTile();
  return true;
}

// ---- Shooting & projectiles ----

export function fireProjectile(dx, dy) {
  if (gameOver) return;
  if (!dx && !dy) return;

  projectiles.push({
    x: player.x + 0.5,
    y: player.y + 0.5,
    dx,
    dy
  });
}

export function updateProjectiles(dt) {
  if (gameOver || projectiles.length === 0) return;

  const speed = PROJECTILE_SPEED_TILES_PER_SEC;
  const survivors = [];

  for (const p of projectiles) {
    // Move
    p.x += p.dx * speed * dt;
    p.y += p.dy * speed * dt;

    const px = p.x * TILE_SIZE;
    const py = p.y * TILE_SIZE;

    // Off screen → remove (no more cooldown reset in v0.9.4)
    if (px < 0 || px > CANVAS_WIDTH || py < 0 || py > CANVAS_HEIGHT) {
      continue;
    }

    const tx = Math.floor(p.x);
    const ty = Math.floor(p.y);

    // Hit obstacle
    if (obstacles.some(o => o.x === tx && o.y === ty)) {
      // projectile consumed
      continue;
    }

    // Hit monster
    let hit = false;
    for (const monster of monsters) {
      if (monster.alive && monster.x === tx && monster.y === ty) {
        monster.hp -= 1;
        hit = true;
        if (monster.hp <= 0) {
          addCoinAt(monster.x, monster.y, 1);
          monster.alive = false;
          gainXP(monster.xpValue);
        }
        break;
      }
    }

    if (hit) {
      // projectile consumed
      continue;
    }

    // Still active
    survivors.push(p);
  }

  projectiles.length = 0;
  projectiles.push(...survivors);
}

// ---- Monster movement ----

export function updateMonstersMovement() {
  if (gameOver) return;
  const now = performance.now();

  for (const monster of monsters) {
    if (!monster.alive || monster.speed <= 0) continue;

    const intervalMs = 1000 / monster.speed;
    if (now - monster.lastMoveAt < intervalMs) continue;
    monster.lastMoveAt = now;

    let dx = 0,
      dy = 0;

    if (monster.chasePlayer) {
      const currentDist2 = dist2(monster.x, monster.y, player.x, player.y);
      const dirs = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1]
      ];
      const candidates = [];

      for (const [cx, cy] of dirs) {
        const nx = monster.x + cx;
        const ny = monster.y + cy;
        if (isBlocked(nx, ny, monster)) continue;
        const d2 = dist2(nx, ny, player.x, player.y);
        candidates.push({ dx: cx, dy: cy, d2 });
      }

      if (candidates.length > 0) {
        let bestCloser = null;
        for (const c of candidates) {
          if (c.d2 < currentDist2) {
            if (!bestCloser || c.d2 < bestCloser.d2) bestCloser = c;
          }
        }
        if (bestCloser) {
          dx = bestCloser.dx;
          dy = bestCloser.dy;
        } else {
          candidates.sort((a, b) => a.d2 - b.d2);
          dx = candidates[0].dx;
          dy = candidates[0].dy;
        }
      }
    } else {
      const dirs = [
        [1, 0],
        [-1, 0],
        [0, 1],
        [0, -1]
      ];
      const shuffled = dirs.sort(() => Math.random() - 0.5);
      for (const [cx, cy] of shuffled) {
        const nx = monster.x + cx;
        const ny = monster.y + cy;
        if (!isBlocked(nx, ny, monster)) {
          dx = cx;
          dy = cy;
          break;
        }
      }
    }

    if (dx === 0 && dy === 0) continue;

    const newX = monster.x + dx;
    const newY = monster.y + dy;
    if (isBlocked(newX, newY, monster)) continue;

    monster.x = newX;
    monster.y = newY;
    monster.direction = dirFromVector(dx, dy);
  }

  checkPlayerMonsterCollision();
}

// ---- Spawning system (v0.9.2) ----

export function updateMonsterSpawning(dt) {
  if (gameOver) return;

  monsterSpawnTimer += dt;

  if (pendingSpawn) {
    if (aliveMonstersCount() < MAX_MONSTERS) {
      spawnMonster();
      pendingSpawn = false;
      monsterSpawnTimer = 0;
    }
    return;
  }

  if (monsterSpawnTimer >= MONSTER_SPAWN_INTERVAL) {
    if (aliveMonstersCount() < MAX_MONSTERS) {
      spawnMonster();
      monsterSpawnTimer = 0;
    } else {
      pendingSpawn = true;
    }
  }
}

// ---- XP, coins, HP ----

export function gainXP(amount) {
  player.xp += amount;
  if (player.xp >= player.nextLevelXp) {
    player.level += 1;
    player.xp = 0;
    player.nextLevelXp = Math.floor(player.nextLevelXp * 1.5);

    if (player.hp < PLAYER_MAX_HP) {
      player.hp += 1;
    }

    // v0.9.4 – 10% faster attacks per level (cooldown * 0.9)
    player.attackSpeedMs *= 0.9;
  }
}

export function addCoinAt(x, y, amount = 1) {
  const existing = coins.find(c => c.x === x && c.y === y);
  if (existing) existing.amount += amount;
  else coins.push({ x, y, amount });
}

function collectCoinsAtPlayerTile() {
  const idx = coins.findIndex(c => c.x === player.x && c.y === player.y);
  if (idx !== -1) {
    player.coins += coins[idx].amount;
    coins.splice(idx, 1);
  }
}

function checkPlayerMonsterCollision() {
  for (const monster of monsters) {
    if (monster.alive && player.x === monster.x && player.y === monster.y) {
      monster.alive = false;
      player.hp -= monster.power;
      if (player.hp < 0) player.hp = 0;
      if (player.hp <= 0) {
        gameOver = true;
        return;
      }
      // no immediate respawn; timer handles new monsters
    }
  }
}
