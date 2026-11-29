// Rooftop Rumble — shared constants: view, stage, fighters, rounds.
// One clear job: every number the rest of the game tunes lives here.

export const VIEW = {
  WIDTH: 1280,
  HEIGHT: 720,
  GROUND_Y: 618,
  WALL_LEFT: 70,
  WALL_RIGHT: 1210,
};

export const MATCH = {
  MAX_HEALTH: 100,
  MAX_METER: 100,
  ROUND_TIME: 60,
  ROUNDS_TO_WIN: 2,
  INTRO_FRAMES: 110,
  KO_SLOWMO_FRAMES: 46,
  ROUND_END_FRAMES: 150,
};

export const STAGE = {
  NAME: 'HALCYON ROOFTOP',
  CITY: 'Halcyon City',
  SKY_TOP: '#1a1033',
  SKY_MID: '#4a235a',
  SKY_LOW: '#c65a3c',
  SUN_COLOR: '#ffb347',
  SUN_Y: 210,
  FAR_COLOR: '#2a1a44',
  NEAR_COLOR: '#171029',
  ROOF_TOP: '#241a33',
  ROOF_FACE: '#171022',
  ROOF_EDGE: '#3d2b52',
  NEON_PINK: '#ff2e88',
  NEON_CYAN: '#19e3ff',
  NEON_AMBER: '#ffb347',
};

export const FIGHTERS = {
  vera: {
    id: 'vera',
    name: 'VERA',
    title: 'The Skyline Fencer',
    color: '#19e3ff',
    dark: '#0b7d99',
    accent: '#e8fbff',
    pants: '#12233d',
    skin: '#f2c9a0',
    hair: '#0e2a3a',
    walkSpeed: 3.6,
    jumpVelocity: -15.5,
    width: 52,
    height: 168,
    weight: 1.0,
  },
  bram: {
    id: 'bram',
    name: 'BRAM',
    title: 'The Quake Brawler',
    color: '#ff7a1a',
    dark: '#a83c00',
    accent: '#ffe9d2',
    pants: '#3d1a10',
    skin: '#e8a06a',
    hair: '#2a0e04',
    walkSpeed: 2.7,
    jumpVelocity: -14.0,
    width: 74,
    height: 188,
    weight: 1.25,
  },
};

// Controls are listed here so the title screen, HUD hints and input.js agree.
export const CONTROLS = {
  vera: {
    left: 'A', right: 'D', jump: 'W', block: 'S',
    light: 'F', heavy: 'G', special: 'H',
  },
  bram: {
    left: '←', right: '→', jump: '↑', block: '↓',
    light: ',', heavy: '.', special: '/',
  },
};
