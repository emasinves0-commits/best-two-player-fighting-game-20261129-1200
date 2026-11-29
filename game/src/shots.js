// Rooftop Rumble — deterministic screenshot staging for ?shot=<name>.
// One clear job: put the match in a fixed, readable state so a screenshot
// taken by the maker shows the game at its best, identically every time.
//   start — title screen, both fighters idle on the roof.
//   play  — mid-fight: Vera's light thrust lands on Bram, sparks flying.
//   clash — both heavies connect at once, the biggest spark burst.
//   ko    — Bram down, Vera celebrating, K.O. banner, empty health bar.
// Shots never affect normal play: without ?shot= the game starts on title.
import { MATCH } from './config.js';

const SHOT_SEEDS = { start: 11, play: 42, clash: 77, ko: 99 };

function setFighter(fighter, x, health, meter, roundsWon) {
  fighter.x = x;
  fighter.y = 618;
  fighter.vx = 0;
  fighter.vy = 0;
  fighter.health = health;
  fighter.meter = meter;
  fighter.roundsWon = roundsWon;
  fighter.state = 'idle';
  fighter.stateFrame = 0;
  fighter.currentMove = null;
  fighter.moveHitDone = false;
  fighter.shownHealth = health;
}

export function stageShot(match, effects, name) {
  const a = match.fighterA;
  const b = match.fighterB;
  effects.seed(SHOT_SEEDS[name] || 1);
  effects.particles = [];
  effects.numbers = [];
  effects.rings = [];
  effects.shake = 0;
  if (name === 'start') {
    match.phase = 'title';
    match.phaseFrame = 40;
    setFighter(a, 430, 100, 0, 0);
    setFighter(b, 850, 100, 0, 0);
    a.facing = 1;
    b.facing = -1;
  } else if (name === 'play') {
    match.phase = 'fight';
    match.phaseFrame = 200;
    match.round = 1;
    match.timer = 47;
    match.banner = '';
    setFighter(a, 560, 72, 34, 0);
    setFighter(b, 706, 68, 61, 0);
    a.facing = 1;
    b.facing = -1;
    // Vera mid-thrust, Bram reeling: the exact frame a screenshot wants.
    // Bram's hit frame sits past the 4-frame white hit-flash, so his
    // colours read true in the frozen shot.
    a.state = 'attack';
    a.currentMove = 'light';
    a.stateFrame = 5;
    b.state = 'hit';
    b.stateFrame = 5;
    b._lastStun = 10;
    effects.spawnHitSparks(668, 480, a.def.color, 5);
    effects.spawnDamageNumber(668, 430, '5', '#ffffff');
    effects.advance(4);
  } else if (name === 'clash') {
    match.phase = 'fight';
    match.phaseFrame = 320;
    match.round = 2;
    match.timer = 33;
    match.banner = '';
    setFighter(a, 580, 55, 88, 1);
    setFighter(b, 700, 49, 52, 0);
    a.facing = 1;
    b.facing = -1;
    a.state = 'attack';
    a.currentMove = 'heavy';
    a.stateFrame = 11;
    b.state = 'attack';
    b.currentMove = 'heavy';
    b.stateFrame = 14;
    effects.spawnHitSparks(640, 470, a.def.color, 16);
    effects.spawnHitSparks(640, 470, b.def.color, 16);
    effects.spawnRingBurst(640, 470, '#ffd27a');
    effects.addShake(6);
    effects.advance(3);
  } else if (name === 'ko') {
    match.phase = 'roundEnd';
    match.phaseFrame = 26;
    match.round = 2;
    match.timer = 12;
    match.banner = 'K.O.!';
    setFighter(a, 620, 41, 90, 1);
    setFighter(b, 820, 0, 20, 1);
    a.facing = 1;
    b.facing = -1;
    a.state = 'win';
    a.stateFrame = 20;
    b.state = 'ko';
    b.stateFrame = 26;
    b.shownHealth = 0;
    effects.spawnRingBurst(820, 560, a.def.color);
    effects.spawnHitSparks(820, 560, a.def.color, 19);
    effects.advance(6);
  } else {
    return false;
  }
  return true;
}

/** Read ?shot= from the URL and stage it; returns the shot name or null. */
export function stageShotFromURL(match, effects) {
  const params = new URLSearchParams(window.location.search);
  const name = params.get('shot');
  if (!name) return null;
  if (stageShot(match, effects, name)) return name;
  return null;
}
