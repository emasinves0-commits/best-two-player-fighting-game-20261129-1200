// Rooftop Rumble — one fighter: movement, states, attacks, damage.
// One clear job: the per-fighter state machine. Combat resolution (who hits
// whom) lives in combat.js; drawing lives in render.js.
import { VIEW, MATCH } from './config.js';
import { MOVES, moveTotalFrames } from './moves.js';

const GRAVITY = 0.85;

export class Fighter {
  constructor(def, x, facing) {
    this.def = def;
    this.id = def.id;
    this.x = x;
    this.y = VIEW.GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing; // 1 faces right, -1 faces left
    this.health = MATCH.MAX_HEALTH;
    this.meter = 0;
    this.roundsWon = 0;
    this.state = 'idle'; // idle | walk | jump | attack | block | hit | ko | win
    this.stateFrame = 0;
    this.currentMove = null; // key into MOVES[this.id]
    this.moveHitDone = false;
    this.airborne = false;
    this.walkPhase = 0;
  }

  get width() { return this.def.width; }
  get height() { return this.def.height; }

  get grounded() { return this.y >= VIEW.GROUND_Y; }

  /** Body box the opponent's attacks test against (chest height). */
  bodyBox() {
    return {
      x0: this.x - this.width / 2,
      x1: this.x + this.width / 2,
      y0: this.y - this.height,
      y1: this.y,
    };
  }

  get busy() {
    return this.state === 'attack' || this.state === 'hit' || this.state === 'ko';
  }

  get canAct() {
    return !this.busy && this.state !== 'win';
  }

  startAttack(moveKey) {
    const move = MOVES[this.id][moveKey];
    if (moveKey === 'special' && this.meter < move.meterCost) return false;
    if (moveKey === 'special') this.meter -= move.meterCost;
    this.state = 'attack';
    this.stateFrame = 0;
    this.currentMove = moveKey;
    this.moveHitDone = false;
    // Every attack carries the fighter toward the foe across its startup +
    // active frames, so the total drift equals the move's lunge: lunges make
    // whiffed heavies punishable and landed lights confirmable.
    this.vx = (this.facing * move.lunge) / (move.startup + move.active);
    return true;
  }

  takeHit(move, attacker) {
    if (this.state === 'ko') return 'ko';
    const blocking = this.state === 'block' && this.grounded;
    if (blocking) {
      this.health = Math.max(0, this.health - move.chip);
      this.state = 'hit';
      this.stateFrame = 0;
      this._lastStun = move.blockstun;
      this.currentMove = null;
      this.vx = attacker.facing * move.pushback * 0.45;
      this.meter = Math.min(MATCH.MAX_METER, this.meter + 3);
      if (this.health <= 0) { this.fallDown(); return 'ko'; }
      return 'blocked';
    }
    this.health = Math.max(0, this.health - move.damage);
    this.state = 'hit';
    this.stateFrame = 0;
    this._lastStun = move.hitstun;
    this.currentMove = null;
    this.vx = attacker.facing * move.pushback;
    this.meter = Math.min(MATCH.MAX_METER, this.meter + 4);
    if (this.health <= 0) { this.fallDown(); return 'ko'; }
    return 'hit';
  }

  fallDown() {
    this.state = 'ko';
    this.stateFrame = 0;
    this.vx = 0;
    this.vy = 0;
  }

  celebrate() {
    this.state = 'win';
    this.stateFrame = 0;
    this.vx = 0;
  }

  resetForRound(x, facing) {
    this.x = x;
    this.y = VIEW.GROUND_Y;
    this.vx = 0;
    this.vy = 0;
    this.facing = facing;
    this.health = MATCH.MAX_HEALTH;
    this.meter = 0;
    this.state = 'idle';
    this.stateFrame = 0;
    this.currentMove = null;
    this.moveHitDone = false;
    this.airborne = false;
  }

  gainMeter(amount) {
    this.meter = Math.min(MATCH.MAX_METER, this.meter + amount);
  }

  update(input, opponent) {
    this.stateFrame++;
    // Face the foe whenever free to act: cross-ups flip the fighter.
    if (this.canAct && opponent) {
      this.facing = opponent.x >= this.x ? 1 : -1;
    }

    if (this.state === 'attack') {
      const move = MOVES[this.id][this.currentMove];
      if (this.stateFrame >= moveTotalFrames(move)) {
        this.state = 'idle';
        this.stateFrame = 0;
        this.currentMove = null;
        this.vx = 0;
      }
      // Lunging attacks keep drifting forward during startup + active.
      if (this.stateFrame <= move.startup + move.active) {
        this.x += this.vx;
      }
    } else if (this.state === 'hit') {
      const stun = this._lastStun || 10;
      if (this.stateFrame >= stun) {
        this.state = 'idle';
        this.stateFrame = 0;
        this.vx = 0;
      }
      // Knockback decays instead of sliding at full speed through the stun:
      // a special shoves the foe across the roof, a light only nudges them.
      this.vx *= 0.82;
      this.x += this.vx;
    } else if (this.state === 'ko' || this.state === 'win') {
      // Down or celebrating: no input, no drift.
    } else if (input && this.canAct) {
      const p = this.id;
      // Attacks outrank movement: one press, one move.
      if (input.pressedAction(p, 'light')) this.startAttack('light');
      else if (input.pressedAction(p, 'heavy')) this.startAttack('heavy');
      else if (input.pressedAction(p, 'special')) this.startAttack('special');
      else if (input.heldAction(p, 'block') && this.grounded) {
        this.state = 'block';
        this.stateFrame = 0;
        this.vx = 0;
      } else {
        if (this.state === 'block') { this.state = 'idle'; this.stateFrame = 0; }
        let move = 0;
        if (input.heldAction(p, 'left')) move -= 1;
        if (input.heldAction(p, 'right')) move += 1;
        this.vx = move * this.def.walkSpeed;
        this.x += this.vx;
        if (move !== 0) {
          if (this.state !== 'walk') { this.state = 'walk'; this.stateFrame = 0; }
          this.walkPhase += 0.22;
        } else if (this.state === 'walk') {
          this.state = 'idle';
          this.stateFrame = 0;
        }
        if (input.pressedAction(p, 'jump') && this.grounded) {
          this.vy = this.def.jumpVelocity;
          this.airborne = true;
          this.state = 'jump';
          this.stateFrame = 0;
        }
      }
    }

    // Vertical physics: jump arcs and landings.
    if (!this.grounded || this.vy !== 0) {
      this.vy += GRAVITY;
      this.y += this.vy;
      if (this.y >= VIEW.GROUND_Y) {
        this.y = VIEW.GROUND_Y;
        this.vy = 0;
        this.airborne = false;
        if (this.state === 'jump') { this.state = 'idle'; this.stateFrame = 0; }
      }
    }

    // Stay on the roof.
    const half = this.width / 2;
    if (this.x < VIEW.WALL_LEFT + half) this.x = VIEW.WALL_LEFT + half;
    if (this.x > VIEW.WALL_RIGHT - half) this.x = VIEW.WALL_RIGHT - half;
  }
}
