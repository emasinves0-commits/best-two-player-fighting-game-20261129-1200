// Rooftop Rumble — combat resolution and match flow.
// One clear job: decide when attacks land, run the rounds, name the winner.
// Fighter states live in fighter.js; sparks and shake live in effects.js.
import { VIEW, MATCH, FIGHTERS } from './config.js';
import { Fighter } from './fighter.js';
import { MOVES, moveIsActive } from './moves.js';

export class Match {
  constructor(effects, sounds) {
    this.effects = effects;
    this.sounds = sounds;
    this.fighterA = new Fighter(FIGHTERS.vera, 430, 1);
    this.fighterB = new Fighter(FIGHTERS.bram, 850, -1);
    this.round = 1;
    this.timer = MATCH.ROUND_TIME;
    this.timerFrame = 0;
    // title | intro | fight | roundEnd | matchEnd
    this.phase = 'title';
    this.phaseFrame = 0;
    this.banner = '';
    this.roundWinner = null;
    this.matchWinner = null;
    this.drawRound = false;
    this.hitstop = 0;
  }

  get fighters() { return [this.fighterA, this.fighterB]; }

  startMatch() {
    this.fighterA.roundsWon = 0;
    this.fighterB.roundsWon = 0;
    this.round = 1;
    this.matchWinner = null;
    this.startRound();
  }

  startRound() {
    this.fighterA.resetForRound(430, 1);
    this.fighterB.resetForRound(850, -1);
    this.timer = MATCH.ROUND_TIME;
    this.timerFrame = 0;
    this.phase = 'intro';
    this.phaseFrame = 0;
    this.banner = `ROUND ${this.round}`;
    this.roundWinner = null;
    this.drawRound = false;
    this.hitstop = 0;
  }

  /** The attack's striking box while its active frames run. */
  attackBox(attacker) {
    const move = MOVES[attacker.id][attacker.currentMove];
    const reach = move.range;
    const front = attacker.x + attacker.facing * (attacker.width / 2);
    const x0 = attacker.facing === 1 ? front : front - reach;
    const x1 = attacker.facing === 1 ? front + reach : front;
    return { x0, x1, y0: attacker.y - attacker.height + 18, y1: attacker.y - 20 };
  }

  resolveHit(attacker, defender) {
    if (attacker.state !== 'attack' || attacker.moveHitDone) return;
    const move = MOVES[attacker.id][attacker.currentMove];
    if (!moveIsActive(move, attacker.stateFrame)) return;
    const box = this.attackBox(attacker);
    const body = defender.bodyBox();
    const overlap = box.x0 < body.x1 && box.x1 > body.x0 && box.y0 < body.y1 && box.y1 > body.y0;
    if (!overlap) return;
    attacker.moveHitDone = true;
    const result = defender.takeHit(move, attacker);
    const contactX = defender.facing === 1
      ? Math.max(box.x0, body.x0) : Math.min(box.x1, body.x1);
    const contactY = attacker.y - attacker.height * 0.55;
    if (result === 'blocked') {
      this.effects.spawnBlockSparks(contactX, contactY);
      this.effects.addShake(2);
      this.sounds.block();
      this.effects.spawnDamageNumber(contactX, contactY - 30, `${move.chip}`, '#9fd8ff');
    } else if (result === 'hit') {
      this.effects.spawnHitSparks(contactX, contactY, attacker.def.color, move.damage);
      this.effects.addShake(move.damage >= 14 ? 7 : 4);
      this.hitstop = move.hitstop;
      this.sounds.hit(move.damage);
      attacker.gainMeter(move.meterGain);
      this.effects.spawnDamageNumber(contactX, contactY - 30, `${move.damage}`, '#ffffff');
      if (defender.state === 'ko') this.onKnockout(attacker, defender);
    } else if (result === 'ko') {
      // takeHit already fell the defender down; knockout handling below.
      this.effects.spawnHitSparks(contactX, contactY, attacker.def.color, move.damage);
      this.effects.addShake(9);
      this.hitstop = move.hitstop + 4;
      this.sounds.hit(move.damage);
      attacker.gainMeter(move.meterGain);
      this.effects.spawnDamageNumber(contactX, contactY - 30, `${move.damage}`, '#ffffff');
      this.onKnockout(attacker, defender);
    }
  }

  onKnockout(attacker, defender) {
    if (this.phase !== 'fight') return;
    this.phase = 'roundEnd';
    this.phaseFrame = 0;
    this.banner = 'K.O.!';
    this.roundWinner = attacker;
    attacker.roundsWon += 1;
    attacker.celebrate();
    this.sounds.ko();
    this.effects.addShake(10);
    this.effects.spawnRingBurst(defender.x, defender.y - 60, attacker.def.color);
  }

  endRoundByTime() {
    if (this.phase !== 'fight') return;
    const a = this.fighterA;
    const b = this.fighterB;
    this.phase = 'roundEnd';
    this.phaseFrame = 0;
    if (a.health === b.health) {
      this.banner = 'DRAW';
      this.drawRound = true;
      this.roundWinner = null;
    } else {
      this.banner = 'TIME UP';
      this.roundWinner = a.health > b.health ? a : b;
      this.roundWinner.roundsWon += 1;
      this.roundWinner.celebrate();
      if (this.roundWinner === a) b.fallDown(); else a.fallDown();
    }
    this.sounds.ko();
  }

  update(input) {
    this.phaseFrame++;
    if (this.phase === 'title') {
      // Title screen idles the fighters; Enter or click starts the match.
      if (input.pressedCode('Enter') || input.pressedCode('Space')) this.startMatch();
      return;
    }
    if (this.phase === 'matchEnd') {
      if (input.pressedCode('KeyR') || input.pressedCode('Enter')) this.startMatch();
      return;
    }
    if (this.phase === 'intro') {
      if (this.phaseFrame === 60) this.banner = 'FIGHT!';
      if (this.phaseFrame >= MATCH.INTRO_FRAMES) {
        this.phase = 'fight';
        this.phaseFrame = 0;
        this.banner = '';
      }
      return;
    }
    if (this.phase === 'roundEnd') {
      if (this.phaseFrame >= MATCH.ROUND_END_FRAMES) {
        if (this.roundWinner && this.roundWinner.roundsWon >= MATCH.ROUNDS_TO_WIN) {
          this.phase = 'matchEnd';
          this.phaseFrame = 0;
          this.matchWinner = this.roundWinner;
          this.banner = '';
        } else if (this.drawRound) {
          this.startRound();
        } else {
          this.round += 1;
          this.startRound();
        }
      }
      return;
    }
    // phase === 'fight'
    if (this.hitstop > 0) {
      this.hitstop--;
      return;
    }
    const [a, b] = this.fighters;
    a.update(input, b);
    b.update(input, a);
    // Attacks resolve after both fighters moved, so a trade can double-hit.
    this.resolveHit(a, b);
    this.resolveHit(b, a);
    // Push overlapping bodies apart so fighters never stand inside each other.
    const minGap = (a.width + b.width) / 2 + 4;
    const gap = b.x - a.x;
    if (Math.abs(gap) < minGap && a.grounded && b.grounded) {
      const push = (minGap - Math.abs(gap)) / 2;
      const dir = gap >= 0 ? 1 : -1;
      a.x -= dir * push;
      b.x += dir * push;
    }
    // Round timer ticks once a second.
    this.timerFrame++;
    if (this.timerFrame >= 60) {
      this.timerFrame = 0;
      this.timer -= 1;
      if (this.timer <= 0) this.endRoundByTime();
    }
  }
}
