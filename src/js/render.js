import {
    TILE_SIZE, GRID_COLS, GRID_ROWS
  } from './config.js';
  
  import {
    grassVariants, obstacleVariants,
    playerSprites, playerSpritesReady,
    coinImg, coinReady,
    arrowImg, arrowReady
  } from './assets.js';
  
  import {
    player, monsters, obstacles, coins, projectile,
    grassMap, gameOver
  } from './state.js';
  
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  
  canvas.width = GRID_COLS * TILE_SIZE;
  canvas.height = GRID_ROWS * TILE_SIZE;
  
  const heartsDisplay = document.getElementById('heartsDisplay');
  const xpFill = document.getElementById('xpFill');
  const xpLabel = document.getElementById('xpLabel');
  const coinsDisplay = document.getElementById('coinsDisplay');
  const overlay = document.getElementById('gameOverOverlay');
  
  export function drawFrame() {
    drawGrid();
    drawObstacles();
    drawCoins();
    drawPlayer();
    drawMonsters();
    drawProjectile();
    updateHUD();
  }
  
  function drawGrid() {
    for (let y = 0; y < GRID_ROWS; y++) {
      for (let x = 0; x < GRID_COLS; x++) {
        const idx = grassMap[y][x];
        const variant = grassVariants[idx];
        const px = x * TILE_SIZE;
        const py = y * TILE_SIZE;
  
        if (variant && variant.ready) {
          ctx.drawImage(variant.img, px, py, TILE_SIZE, TILE_SIZE);
        } else {
          ctx.fillStyle = (variant && variant.color) || '#4caf50';
          ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
        }
      }
    }
  }
  
  function drawObstacles() {
    for (const o of obstacles) {
      const px = o.x * TILE_SIZE;
      const py = o.y * TILE_SIZE;
      const variant = obstacleVariants[o.variantIndex];
  
      if (variant && variant.ready) {
        ctx.drawImage(
          variant.img,
          px + 4,
          py + 4,
          TILE_SIZE - 8,
          TILE_SIZE - 8
        );
      } else {
        ctx.fillStyle = (variant && variant.color) || '#6b7280';
        ctx.fillRect(px + 4, py + 4, TILE_SIZE - 8, TILE_SIZE - 8);
      }
    }
  }
  
  function drawCoins() {
    for (const c of coins) {
      const px = c.x * TILE_SIZE + TILE_SIZE / 2;
      const py = c.y * TILE_SIZE + TILE_SIZE / 2;
      if (coinReady) {
        const size = TILE_SIZE * 0.6;
        ctx.drawImage(
          coinImg,
          px - size / 2,
          py - size / 2,
          size,
          size
        );
      } else {
        const radius = TILE_SIZE * 0.2;
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        ctx.arc(px, py, radius, 0, Math.PI * 2);
        ctx.fill();
        ctx.strokeStyle = '#92400e';
        ctx.lineWidth = 2;
        ctx.stroke();
      }
    }
  }
  
  function drawPlayer() {
    const px = player.x * TILE_SIZE;
    const py = player.y * TILE_SIZE;
  
    if (playerSpritesReady) {
      const img = playerSprites[player.direction] || playerSprites.down;
      if (img) {
        ctx.drawImage(img, px, py, TILE_SIZE, TILE_SIZE);
        return;
      }
    }
  
    ctx.fillStyle = '#22c55e';
    ctx.fillRect(px + 6, py + 6, TILE_SIZE - 12, TILE_SIZE - 12);
  }
  
  function drawMonsters() {
    for (const m of monsters) {
      if (!m.alive) continue;
      const px = m.x * TILE_SIZE;
      const py = m.y * TILE_SIZE;
      if (m.spritesReady) {
        const img = m.sprites[m.direction] || m.sprites.down;
        if (img) {
          ctx.drawImage(img, px, py, TILE_SIZE, TILE_SIZE);
          continue;
        }
      }
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(px + 6, py + 6, TILE_SIZE - 12, TILE_SIZE - 12);
    }
  }
  
  function drawProjectile() {
    if (!projectile.active) return;
    const px = projectile.x * TILE_SIZE;
    const py = projectile.y * TILE_SIZE;
  
    if (arrowReady) {
      const length = TILE_SIZE * 0.8;
      const thickness = TILE_SIZE * 0.3;
      let angle = 0;
  
      if (projectile.dx === 1 && projectile.dy === 0) angle = 0;
      else if (projectile.dx === -1 && projectile.dy === 0) angle = Math.PI;
      else if (projectile.dx === 0 && projectile.dy === -1) angle = -Math.PI / 2;
      else if (projectile.dx === 0 && projectile.dy === 1) angle = Math.PI / 2;
  
      ctx.save();
      ctx.translate(px, py);
      ctx.rotate(angle);
      ctx.drawImage(
        arrowImg,
        -length / 2,
        -thickness / 2,
        length,
        thickness
      );
      ctx.restore();
    } else {
      const size = TILE_SIZE * 0.3;
      ctx.fillStyle = '#facc15';
      ctx.beginPath();
      ctx.arc(px, py, size / 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  
  function updateHUD() {
    heartsDisplay.textContent = '❤'.repeat(player.hp);
    coinsDisplay.textContent = player.coins.toString();
  
    const progress = (player.xp / player.nextLevelXp) * 100;
    xpFill.style.width = `${Math.min(progress, 100)}%`;
    xpLabel.textContent = `Lv.${player.level}`;
  
    overlay.style.visibility = gameOver ? 'visible' : 'hidden';
  }
  