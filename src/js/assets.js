import { TILE_SIZE } from './config.js';

export const grassVariants = [
  { color: "#4caf50", src: "assets/tiles/grass_0.png", img: new Image(), ready: false },
  { color: "#43a047", src: "assets/tiles/grass_1.png", img: new Image(), ready: false },
  { color: "#388e3c", src: "assets/tiles/grass_2.png", img: new Image(), ready: false },
  { color: "#2e7d32", src: "assets/tiles/grass_3.png", img: new Image(), ready: false },
  { color: "#66bb6a", src: "assets/tiles/grass_4.png", img: new Image(), ready: false }
];

export const obstacleVariants = [
  { color: "#6b7280", src: "assets/tiles/rock_0.png", img: new Image(), ready: false },
  { color: "#78716c", src: "assets/tiles/rock_1.png", img: new Image(), ready: false },
  { color: "#9ca3af", src: "assets/tiles/rock_2.png", img: new Image(), ready: false },
  { color: "#a16207", src: "assets/tiles/rock_3.png", img: new Image(), ready: false },
  { color: "#92400e", src: "assets/tiles/rock_4.png", img: new Image(), ready: false }
];

export const playerSprites = {
  up: new Image(),
  down: new Image(),
  left: new Image(),
  right: new Image()
};
export let playerSpritesReady = false;

export const coinImg = new Image();
export let coinReady = false;

export const arrowImg = new Image();
export let arrowReady = false;

export function initAssets() {
  return new Promise(resolve => {
    // tiles
    grassVariants.forEach(v => {
      v.img.src = v.src;
      v.img.onload = () => v.ready = true;
      v.img.onerror = () => v.ready = false;
    });

    obstacleVariants.forEach(v => {
      v.img.src = v.src;
      v.img.onload = () => v.ready = true;
      v.img.onerror = () => v.ready = false;
    });

    // player
    const dirs = ["up", "down", "left", "right"];
    let loaded = 0;
    const total = dirs.length;

    dirs.forEach(dir => {
      const img = playerSprites[dir];
      img.src = `assets/player/${dir}.png`;
      img.onload = () => {
        loaded++;
        if (loaded >= total) playerSpritesReady = true;
      };
      img.onerror = () => {};
    });

    // coin
    coinImg.src = "assets/vfx/coin.png";
    coinImg.onload = () => coinReady = true;
    coinImg.onerror = () => coinReady = false;

    // arrow
    arrowImg.src = "assets/vfx/arrow.png";
    arrowImg.onload = () => arrowReady = true;
    arrowImg.onerror = () => arrowReady = false;

    // no strict barrier: resolve immediately; assets become ready as they load
    resolve();
  });
}
