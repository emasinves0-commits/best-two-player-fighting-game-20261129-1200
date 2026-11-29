// Rooftop Rumble — move data. One clear job: what each attack is.
// Every move has distinct reach and recovery, so the match-up can be learned:
// Vera wins the poke war at range; Bram wins every trade up close.
// Frames are at 60 fps. Range is measured from the attacker's chest.

export const MOVES = {
  vera: {
    light: {
      name: 'Flick Thrust',
      startup: 4, active: 3, recovery: 8,
      range: 82, damage: 5, chip: 1,
      hitstun: 10, blockstun: 6, pushback: 4,
      lunge: 30, meterGain: 7, hitstop: 4,
    },
    heavy: {
      name: 'Riposte Sweep',
      startup: 10, active: 4, recovery: 17,
      range: 108, damage: 11, chip: 2,
      hitstun: 17, blockstun: 11, pushback: 8,
      lunge: 46, meterGain: 11, hitstop: 6,
    },
    special: {
      name: 'Skyline Lunge',
      startup: 12, active: 6, recovery: 21,
      range: 168, damage: 14, chip: 3,
      hitstun: 21, blockstun: 13, pushback: 12,
      lunge: 170, meterGain: 4, hitstop: 8,
      meterCost: 50,
    },
  },
  bram: {
    light: {
      name: 'Jab Hammer',
      startup: 5, active: 3, recovery: 10,
      range: 66, damage: 7, chip: 1,
      hitstun: 11, blockstun: 7, pushback: 5,
      lunge: 22, meterGain: 7, hitstop: 4,
    },
    heavy: {
      name: 'Rooftop Haymaker',
      startup: 13, active: 5, recovery: 22,
      range: 84, damage: 16, chip: 3,
      hitstun: 20, blockstun: 13, pushback: 11,
      lunge: 34, meterGain: 12, hitstop: 7,
    },
    special: {
      name: 'Quake Slam',
      startup: 15, active: 6, recovery: 26,
      range: 120, damage: 19, chip: 4,
      hitstun: 24, blockstun: 15, pushback: 14,
      lunge: 96, meterGain: 4, hitstop: 9,
      meterCost: 50,
    },
  },
};

/** Total frames of a move, startup + active + recovery. */
export function moveTotalFrames(move) {
  return move.startup + move.active + move.recovery;
}

/** True while the move is in its active (hitting) window. */
export function moveIsActive(move, frame) {
  return frame >= move.startup && frame < move.startup + move.active;
}

/** True while the move is still in startup (can be interrupted by nothing). */
export function moveIsStartup(move, frame) {
  return frame < move.startup;
}
