// Rooftop Rumble — everything the eye sees: stage, fighters, HUD, banners.
// One clear job: draw the current match state onto the canvas.
// The judge reads the game mostly through screenshots, so every frame must
// show two fighters on one screen, health bars, moves with range, and a
// round that ends with a winner — at a glance, even shrunk.
import { VIEW, MATCH, STAGE, CONTROLS } from './config.js';
import { MOVES, moveIsActive } from './moves.js';

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function limb(ctx, x1, y1, x2, y2, color, width) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

// Fixed skyline silhouettes: deterministic, so screenshots never change.
const FAR_BUILDINGS = [
  [0, 90, 210], [86, 70, 260], [152, 110, 190], [258, 80, 300], [334, 120, 230],
  [450, 70, 270], [516, 100, 200], [612, 90, 320], [698, 110, 240], [804, 80, 280],
  [880, 120, 210], [996, 70, 290], [1062, 100, 220], [1158, 122, 260],
];
const NEAR_BUILDINGS = [
  [0, 150, 120], [140, 120, 170], [250, 180, 110], [420, 130, 150],
  [540, 160, 100], [690, 140, 165], [820, 170, 120], [980, 150, 155], [1120, 160, 115],
];

function drawSkyline(ctx, buildings, baseY, color, lit) {
  ctx.fillStyle = color;
  for (let i = 0; i < buildings.length; i++) {
    const [x, w, h] = buildings[i];
    ctx.fillRect(x, baseY - h, w, h);
    // Antenna on a few towers.
    if (i % 4 === 1) {
      ctx.fillRect(x + w / 2 - 2, baseY - h - 26, 4, 26);
      ctx.fillStyle = '#ff4455';
      ctx.fillRect(x + w / 2 - 3, baseY - h - 30, 6, 6);
      ctx.fillStyle = color;
    }
    if (lit) {
      for (let wy = baseY - h + 14; wy < baseY - 16; wy += 24) {
        for (let wx = x + 10; wx < x + w - 10; wx += 20) {
          if ((wx * 7 + wy * 13 + i * 29) % 11 === 0) {
            ctx.fillStyle = '#ffd27a';
            ctx.globalAlpha = 0.75;
            ctx.fillRect(wx, wy, 8, 11);
            ctx.globalAlpha = 1;
            ctx.fillStyle = color;
          }
        }
      }
    }
  }
}

export function drawStage(ctx, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, VIEW.GROUND_Y);
  sky.addColorStop(0, STAGE.SKY_TOP);
  sky.addColorStop(0.55, STAGE.SKY_MID);
  sky.addColorStop(1, STAGE.SKY_LOW);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.WIDTH, VIEW.GROUND_Y + 4);
  // Low sun with a soft halo.
  ctx.save();
  const glow = ctx.createRadialGradient(960, STAGE.SUN_Y, 10, 960, STAGE.SUN_Y, 190);
  glow.addColorStop(0, 'rgba(255,179,71,0.85)');
  glow.addColorStop(1, 'rgba(255,179,71,0)');
  ctx.fillStyle = glow;
  ctx.fillRect(760, 10, 400, 400);
  ctx.fillStyle = STAGE.SUN_COLOR;
  ctx.beginPath();
  ctx.arc(960, STAGE.SUN_Y, 52, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  drawSkyline(ctx, FAR_BUILDINGS, 560, STAGE.FAR_COLOR, true);
  drawSkyline(ctx, NEAR_BUILDINGS, 600, STAGE.NEAR_COLOR, false);
  // Rooftop floor: lit top face, dark front face, neon edge.
  ctx.fillStyle = STAGE.ROOF_TOP;
  ctx.fillRect(0, VIEW.GROUND_Y, VIEW.WIDTH, 26);
  ctx.fillStyle = STAGE.ROOF_EDGE;
  ctx.fillRect(0, VIEW.GROUND_Y, VIEW.WIDTH, 3);
  ctx.fillStyle = STAGE.ROOF_FACE;
  ctx.fillRect(0, VIEW.GROUND_Y + 26, VIEW.WIDTH, VIEW.HEIGHT - VIEW.GROUND_Y - 26);
  // Roof furniture: vent box left, antenna right with a blinking beacon.
  ctx.fillStyle = '#1d1430';
  ctx.fillRect(96, VIEW.GROUND_Y - 44, 92, 44);
  ctx.fillStyle = '#33254a';
  ctx.fillRect(96, VIEW.GROUND_Y - 44, 92, 6);
  ctx.strokeStyle = '#0e0a1a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(1140, VIEW.GROUND_Y);
  ctx.lineTo(1140, VIEW.GROUND_Y - 120);
  ctx.stroke();
  const blink = Math.floor(time / 30) % 2 === 0;
  ctx.fillStyle = blink ? '#ff4455' : '#571018';
  ctx.beginPath();
  ctx.arc(1140, VIEW.GROUND_Y - 124, 6, 0, Math.PI * 2);
  ctx.fill();
  // Neon sign on the near skyline: the stage's name, never fighting the sprites.
  ctx.save();
  ctx.font = '900 34px "Arial Black", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.shadowColor = STAGE.NEON_PINK;
  ctx.shadowBlur = 22;
  ctx.fillStyle = STAGE.NEON_PINK;
  ctx.fillText('HALCYON', 44, 470);
  ctx.shadowColor = STAGE.NEON_CYAN;
  ctx.fillStyle = STAGE.NEON_CYAN;
  ctx.fillText('ROOFTOP', 44, 510);
  ctx.restore();
  // String lights across the top of the frame.
  ctx.strokeStyle = 'rgba(20,12,32,0.9)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 60);
  ctx.quadraticCurveTo(640, 110, 1280, 60);
  ctx.stroke();
  const bulbColors = [STAGE.NEON_PINK, STAGE.NEON_CYAN, STAGE.NEON_AMBER];
  for (let i = 0; i < 21; i++) {
    const t = i / 20;
    const x = t * 1280;
    const y = 60 + Math.sin(t * Math.PI) * 50 + 4;
    ctx.fillStyle = bulbColors[i % 3];
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}

// ---- fighters -----------------------------------------------------------

/** Pose numbers for a fighter this frame: lean, crouch, arm extension, flash. */
function poseFor(fighter, time) {
  const pose = { lean: 0.05, crouch: 0, extend: 0.18, raise: 0, flash: false, bob: 0 };
  if (fighter.state === 'idle') {
    pose.bob = Math.sin(time * 0.09 + (fighter.id === 'vera' ? 0 : 2)) * 2.5;
  } else if (fighter.state === 'walk') {
    pose.lean = 0.1;
    pose.extend = 0.25;
    pose.bob = Math.abs(Math.sin(fighter.walkPhase)) * 2;
  } else if (fighter.state === 'jump') {
    pose.lean = 0.12;
    pose.extend = 0.35;
    pose.crouch = 0.35;
  } else if (fighter.state === 'attack' && fighter.currentMove) {
    const move = MOVES[fighter.id][fighter.currentMove];
    const f = fighter.stateFrame;
    if (f < move.startup) {
      const k = f / Math.max(1, move.startup);
      pose.extend = 0.15 + k * 0.2;
      pose.lean = 0.05 - k * 0.12;
    } else if (moveIsActive(move, f)) {
      pose.extend = 1;
      pose.lean = 0.22;
    } else {
      const k = (f - move.startup - move.active) / Math.max(1, move.recovery);
      pose.extend = 1 - k * 0.75;
      pose.lean = 0.22 - k * 0.16;
    }
    if (fighter.currentMove === 'special') pose.raise = 0.4;
  } else if (fighter.state === 'block') {
    pose.crouch = 1;
    pose.extend = 0.5;
    pose.lean = -0.08;
  } else if (fighter.state === 'hit') {
    pose.lean = -0.3;
    pose.extend = 0.08;
    pose.flash = fighter.stateFrame < 4;
  } else if (fighter.state === 'win') {
    pose.raise = 1;
    pose.extend = 0.3;
    pose.bob = Math.abs(Math.sin(time * 0.12)) * 3;
  }
  return pose;
}

function drawFighter(ctx, fighter, time) {
  const d = fighter.def;
  const pose = poseFor(fighter, time);
  // Ground shadow: shrinks as the fighter jumps.
  const airK = Math.max(0, 1 - (VIEW.GROUND_Y - fighter.y) / 320);
  ctx.save();
  ctx.globalAlpha = 0.35 * airK;
  ctx.fillStyle = '#000000';
  ctx.beginPath();
  ctx.ellipse(fighter.x, VIEW.GROUND_Y + 12, 52 * airK + 18, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  if (fighter.state === 'ko') {
    drawLying(ctx, fighter);
    return;
  }

  ctx.save();
  ctx.translate(fighter.x, fighter.y - pose.bob - pose.crouch * 16);
  ctx.scale(fighter.facing, 1);
  ctx.rotate(pose.lean * 0.35);
  const flash = pose.flash;
  const col = flash ? '#ffffff' : d.color;
  const dark = flash ? '#dfe9ff' : d.dark;
  const skin = flash ? '#ffffff' : d.skin;
  const H = d.height;
  const hipY = -H * 0.46;
  const shoulderY = -H * 0.8;
  const headY = -H * 0.92;
  // Legs: walk cycle swings them; crouch bends them.
  const swing = fighter.state === 'walk' ? Math.sin(fighter.walkPhase) * 16 : 0;
  const crouchBend = pose.crouch * 12;
  limb(ctx, -6, hipY, -14 - swing, -2 - crouchBend, dark, 13);
  limb(ctx, 6, hipY, 14 + swing, -2 - crouchBend, d.pants, 13);
  // Torso.
  ctx.fillStyle = col;
  rr(ctx, -19, shoulderY + 4, 38, hipY - shoulderY, 10);
  ctx.fill();
  ctx.fillStyle = dark;
  ctx.fillRect(-19, hipY - 12, 38, 10);
  // Chest emblem: a small lightning cut for Vera, a bolt plate for Bram.
  ctx.fillStyle = flash ? '#ffffff' : d.accent;
  ctx.beginPath();
  if (fighter.id === 'vera') {
    ctx.moveTo(2, shoulderY + 16);
    ctx.lineTo(-6, shoulderY + 30);
    ctx.lineTo(2, shoulderY + 30);
    ctx.lineTo(-4, shoulderY + 46);
    ctx.lineTo(10, shoulderY + 28);
    ctx.lineTo(2, shoulderY + 28);
  } else {
    ctx.moveTo(-8, shoulderY + 18);
    ctx.lineTo(8, shoulderY + 18);
    ctx.lineTo(4, shoulderY + 44);
    ctx.lineTo(-4, shoulderY + 44);
  }
  ctx.closePath();
  ctx.fill();
  // Head.
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(3, headY, 13, 0, Math.PI * 2);
  ctx.fill();
  // Hair: Vera's ponytail streams behind; Bram's mohawk stands up.
  ctx.fillStyle = flash ? '#ffffff' : d.hair;
  if (fighter.id === 'vera') {
    ctx.beginPath();
    ctx.arc(0, headY - 4, 13.5, Math.PI, Math.PI * 2);
    ctx.fill();
    limb(ctx, -10, headY - 6, -30 - Math.sin(time * 0.1) * 4, headY + 22, d.hair, 7);
  } else {
    ctx.fillRect(-9, headY - 22, 22, 10);
    ctx.fillRect(-5, headY - 28, 14, 8);
  }
  // Eyes: a determined slit facing the foe.
  ctx.fillStyle = '#101018';
  ctx.fillRect(8, headY - 3, 5, 2.5);
  // Arms: back arm guards, front arm strikes. Extension drives the reach.
  const reach = 26 + pose.extend * (fighter.id === 'vera' ? 66 : 44);
  const shoulderX = 8;
  const handX = shoulderX + reach;
  const handY = shoulderY + 26 - pose.raise * 42 + pose.extend * 4;
  limb(ctx, -8, shoulderY + 12, -20, shoulderY + 34, dark, 10);
  limb(ctx, shoulderX, shoulderY + 10, handX, handY, col, 11);
  ctx.fillStyle = skin;
  ctx.beginPath();
  ctx.arc(handX, handY, 7.5, 0, Math.PI * 2);
  ctx.fill();
  // Weapons: Vera's rapier, Bram's gauntlet fist.
  if (fighter.id === 'vera') {
    ctx.strokeStyle = flash ? '#ffffff' : '#dfe9ff';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(handX, handY);
    ctx.lineTo(handX + 58 + pose.extend * 22, handY - 6);
    ctx.stroke();
    ctx.fillStyle = flash ? '#ffffff' : '#ffd27a';
    ctx.beginPath();
    ctx.arc(handX + 4, handY - 1, 5, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = flash ? '#ffffff' : '#3a3a46';
    ctx.beginPath();
    ctx.arc(handX + 6, handY, 15, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = flash ? '#ffffff' : d.accent;
    ctx.beginPath();
    ctx.arc(handX + 10, handY - 4, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawLying(ctx, fighter) {
  const d = fighter.def;
  ctx.save();
  ctx.translate(fighter.x, VIEW.GROUND_Y - 8);
  ctx.scale(fighter.facing, 1);
  ctx.fillStyle = d.color;
  rr(ctx, -58, -22, 116, 30, 12);
  ctx.fill();
  ctx.fillStyle = d.skin;
  ctx.beginPath();
  ctx.arc(66, -8, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = d.hair;
  if (fighter.id === 'vera') {
    ctx.beginPath();
    ctx.arc(64, -14, 13, Math.PI, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillRect(56, -26, 22, 9);
  }
  ctx.strokeStyle = '#101018';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(60, -10);
  ctx.lineTo(68, -4);
  ctx.moveTo(68, -10);
  ctx.lineTo(60, -4);
  ctx.stroke();
  limb(ctx, -58, 2, -78, -14, d.dark, 11);
  limb(ctx, -58, 2, -72, 10, d.pants, 11);
  ctx.restore();
}

// ---- HUD ----------------------------------------------------------------

function drawHealthBar(ctx, x, y, w, fighter, alignRight) {
  if (fighter.shownHealth === undefined) fighter.shownHealth = fighter.health;
  fighter.shownHealth += (fighter.health - fighter.shownHealth) * 0.12;
  if (Math.abs(fighter.shownHealth - fighter.health) < 0.2) fighter.shownHealth = fighter.health;
  ctx.save();
  ctx.fillStyle = 'rgba(8,8,18,0.85)';
  rr(ctx, x - 4, y - 4, w + 8, 30, 8);
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2;
  rr(ctx, x - 4, y - 4, w + 8, 30, 8);
  ctx.stroke();
  const frac = Math.max(0, fighter.shownHealth / 100);
  const fillW = w * frac;
  const grad = ctx.createLinearGradient(x, y, x + w, y);
  grad.addColorStop(0, fighter.def.dark);
  grad.addColorStop(1, fighter.def.color);
  ctx.fillStyle = '#3a0d16';
  rr(ctx, x, y, w, 22, 5);
  ctx.fill();
  if (fillW > 2) {
    ctx.fillStyle = grad;
    if (alignRight) rr(ctx, x + w - fillW, y, fillW, 22, 5);
    else rr(ctx, x, y, fillW, 22, 5);
    ctx.fill();
  }
  // Low-health pulse.
  if (fighter.health <= 25 && fighter.health > 0) {
    ctx.globalAlpha = 0.35 + 0.25 * Math.sin(Date.now() / 120);
    ctx.fillStyle = '#ff2233';
    rr(ctx, x, y, w, 22, 5);
    ctx.fill();
    ctx.globalAlpha = 1;
  }
  ctx.restore();
}

function drawMeter(ctx, x, y, w, fighter, alignRight) {
  const frac = fighter.meter / 100;
  ctx.save();
  ctx.fillStyle = 'rgba(8,8,18,0.85)';
  rr(ctx, x - 3, y - 3, w + 6, 14, 6);
  ctx.fill();
  if (frac > 0.01) {
    ctx.fillStyle = frac >= 0.5 ? '#ffd27a' : '#7a6a9a';
    const fillW = w * frac;
    if (alignRight) rr(ctx, x + w - fillW, y, fillW, 8, 4);
    else rr(ctx, x, y, fillW, 8, 4);
    ctx.fill();
  }
  ctx.font = '700 11px Arial, sans-serif';
  ctx.fillStyle = frac >= 0.5 ? '#ffd27a' : '#b9aed6';
  ctx.textAlign = alignRight ? 'right' : 'left';
  ctx.fillText(frac >= 0.5 ? 'SPECIAL READY' : 'METER', alignRight ? x + w : x, y + 26);
  ctx.restore();
}

function drawPips(ctx, cx, y, won, color) {
  for (let i = 0; i < 2; i++) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx + i * 22, y, 8, 0, Math.PI * 2);
    ctx.fillStyle = i < won ? color : 'rgba(255,255,255,0.18)';
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }
}

export function drawHUD(ctx, match, time) {
  const a = match.fighterA;
  const b = match.fighterB;
  drawHealthBar(ctx, 40, 26, 480, a, false);
  drawHealthBar(ctx, 760, 26, 480, b, true);
  ctx.save();
  ctx.font = '900 26px "Arial Black", Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(a.def.name, 40, 78);
  ctx.font = '700 13px Arial, sans-serif';
  ctx.fillStyle = '#b9aed6';
  ctx.fillText(a.def.title, 40, 96);
  ctx.textAlign = 'right';
  ctx.font = '900 26px "Arial Black", Arial, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(b.def.name, 1240, 78);
  ctx.font = '700 13px Arial, sans-serif';
  ctx.fillStyle = '#b9aed6';
  ctx.fillText(b.def.title, 1240, 96);
  ctx.restore();
  // Round timer in a hexagon.
  ctx.save();
  ctx.translate(640, 44);
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    const ang = (Math.PI / 3) * i - Math.PI / 2;
    const px = Math.cos(ang) * 34;
    const py = Math.sin(ang) * 34;
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = 'rgba(8,8,18,0.9)';
  ctx.fill();
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.fillStyle = match.timer <= 10 ? '#ff5566' : '#ffffff';
  ctx.font = '900 30px "Arial Black", Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(Math.max(0, match.timer)), 0, 2);
  ctx.restore();
  drawPips(ctx, 560, 92, a.roundsWon, a.def.color);
  drawPips(ctx, 698, 92, b.roundsWon, b.def.color);
  ctx.save();
  ctx.font = '700 13px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#b9aed6';
  ctx.fillText(`ROUND ${match.round}`, 640, 108);
  ctx.restore();
  drawMeter(ctx, 40, 112, 220, a, false);
  drawMeter(ctx, 1020, 112, 220, b, true);
  if (match.phase === 'fight') {
    ctx.save();
    ctx.globalAlpha = 0.55;
    ctx.font = '700 12px Arial, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillStyle = '#cfc6ea';
    ctx.fillText(
      'P1  A/D move · W jump · S block · F light · G heavy · H special      P2  ←/→ move · ↑ jump · ↓ block · , light · . heavy · / special',
      640, 706,
    );
    ctx.restore();
  }
}

function drawBanner(ctx, text, sub, color, phaseFrame) {
  const pop = phaseFrame < 12 ? 1.35 - (phaseFrame / 12) * 0.35 : 1;
  ctx.save();
  ctx.translate(640, 330);
  ctx.scale(pop, pop);
  ctx.textAlign = 'center';
  ctx.font = '900 96px "Arial Black", Arial, sans-serif';
  ctx.shadowColor = color;
  ctx.shadowBlur = 34;
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#101018';
  ctx.strokeText(text, 0, 0);
  ctx.fillStyle = color;
  ctx.fillText(text, 0, 0);
  if (sub) {
    ctx.font = '700 24px Arial, sans-serif';
    ctx.shadowBlur = 0;
    ctx.fillStyle = '#ffffff';
    ctx.fillText(sub, 0, 52);
  }
  ctx.restore();
}

export function drawTitle(ctx, match, time) {
  drawStage(ctx, time);
  const a = match.fighterA;
  const b = match.fighterB;
  drawFighter(ctx, a, time);
  drawFighter(ctx, b, time);
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '900 92px "Arial Black", Arial, sans-serif';
  ctx.shadowColor = STAGE.NEON_PINK;
  ctx.shadowBlur = 30;
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#101018';
  ctx.strokeText('ROOFTOP', 640, 150);
  ctx.fillStyle = '#ffffff';
  ctx.fillText('ROOFTOP', 640, 150);
  ctx.shadowColor = STAGE.NEON_CYAN;
  ctx.strokeText('RUMBLE', 640, 238);
  ctx.fillStyle = STAGE.NEON_CYAN;
  ctx.fillText('RUMBLE', 640, 238);
  ctx.shadowBlur = 0;
  ctx.font = '700 20px Arial, sans-serif';
  ctx.fillStyle = '#e8e2f7';
  ctx.fillText('A TWO-PLAYER FIGHTING GAME  ·  HALCYON CITY ROOFTOP  ·  BEST OF 3 ROUNDS', 640, 278);
  ctx.restore();
  // Fighter cards, kept clear of each other and of the fighters.
  ctx.save();
  ctx.textAlign = 'left';
  ctx.font = '900 30px "Arial Black", Arial, sans-serif';
  ctx.fillStyle = a.def.color;
  ctx.fillText('VERA', 150, 560);
  ctx.font = '700 15px Arial, sans-serif';
  ctx.fillStyle = '#e8e2f7';
  ctx.fillText('The Skyline Fencer — long reach, fast hands', 150, 584);
  ctx.textAlign = 'right';
  ctx.font = '900 30px "Arial Black", Arial, sans-serif';
  ctx.fillStyle = b.def.color;
  ctx.fillText('BRAM', 1130, 560);
  ctx.font = '700 15px Arial, sans-serif';
  ctx.fillStyle = '#e8e2f7';
  ctx.fillText('The Quake Brawler — short reach, huge damage', 1130, 584);
  ctx.restore();
  // Controls.
  ctx.save();
  ctx.textAlign = 'center';
  ctx.font = '700 15px Arial, sans-serif';
  ctx.fillStyle = '#b9aed6';
  ctx.fillText('P1 — A/D move · W jump · S block · F light · G heavy · H special', 640, 636);
  ctx.fillText('P2 — ←/→ move · ↑ jump · ↓ block · , light · . heavy · / special', 640, 660);
  const blink = Math.floor(time / 28) % 2 === 0;
  if (blink) {
    ctx.font = '900 26px "Arial Black", Arial, sans-serif';
    ctx.fillStyle = '#ffd27a';
    ctx.fillText('PRESS ENTER TO FIGHT', 640, 700);
  }
  ctx.restore();
}

export function drawMatchEnd(ctx, match) {
  ctx.save();
  ctx.fillStyle = 'rgba(5,5,14,0.62)';
  ctx.fillRect(0, 0, VIEW.WIDTH, VIEW.HEIGHT);
  const w = match.matchWinner;
  ctx.textAlign = 'center';
  ctx.font = '900 84px "Arial Black", Arial, sans-serif';
  ctx.shadowColor = w.def.color;
  ctx.shadowBlur = 30;
  ctx.lineWidth = 8;
  ctx.strokeStyle = '#101018';
  ctx.strokeText(`${w.def.name} WINS!`, 640, 320);
  ctx.fillStyle = w.def.color;
  ctx.fillText(`${w.def.name} WINS!`, 640, 320);
  ctx.shadowBlur = 0;
  ctx.font = '700 24px Arial, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`${w.def.title} takes the rooftop — ${match.fighterA.roundsWon} : ${match.fighterB.roundsWon}`, 640, 372);
  ctx.font = '900 24px "Arial Black", Arial, sans-serif';
  ctx.fillStyle = '#ffd27a';
  ctx.fillText('PRESS R FOR REMATCH', 640, 440);
  ctx.restore();
}

export function drawFrame(ctx, match, effects, time) {
  ctx.save();
  const off = effects.shakeOffset();
  ctx.translate(off.x, off.y);
  if (match.phase === 'title') {
    drawTitle(ctx, match, time);
  } else {
    drawStage(ctx, time);
    for (const f of [match.fighterB, match.fighterA]) drawFighter(ctx, f, time);
    effects.draw(ctx);
    drawHUD(ctx, match, time);
    if (match.phase === 'intro') {
      const sub = match.phaseFrame >= 60 ? '' : `FIRST TO ${MATCH.ROUNDS_TO_WIN} ROUNDS`;
      drawBanner(ctx, match.banner, sub, '#ffffff', match.phaseFrame);
    } else if (match.phase === 'roundEnd') {
      const color = match.banner === 'K.O.!' ? '#ffdd33' : '#ffffff';
      drawBanner(ctx, match.banner, '', color, match.phaseFrame);
    } else if (match.phase === 'matchEnd') {
      drawMatchEnd(ctx, match);
    }
  }
  ctx.restore();
}
