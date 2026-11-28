// The dangers and the treats of the run: ovens that burn, carving knives that
// fall from the sky and swing from the kitchen ceiling, and corn cobs worth
// points. The field spawns and retires them around the turkey as he runs.

import { FIELD, TUNING, PX_PER_M, ESCAPE_X } from './config.js';
import { makeRng, range } from './rng.js';

export class HazardField {
  constructor(seed) {
    this.rng = makeRng(seed);
    this.corn = [];
    this.ovens = [];
    this.fallingKnives = [];
    this.swingingKnives = [];
    this.fallTimer = 4.5;
    this.spawnedToX = 0;
    this.buildStaticHazards();
  }

  // Ovens and swinging knives are placed once, from the seed, along the run.
  buildStaticHazards() {
    const rng = this.rng;
    // Ovens only live in the kitchen (650 m and beyond).
    for (let i = 0; i < 3; i++) {
      const x = (680 + i * 68 + range(rng, -18, 18)) * PX_PER_M;
      this.ovens.push({ x, width: 170, height: 110, burnTimer: 0, flame: rng() * 6 });
    }
    // Swinging knives hang from the kitchen ceiling.
    for (let i = 0; i < 5; i++) {
      const x = (668 + i * 44 + range(rng, -12, 12)) * PX_PER_M;
      this.swingingKnives.push({
        x,
        pivotY: 96,
        rope: 250 + range(rng, -30, 40),
        phase: range(rng, 0, Math.PI * 2),
        speed: range(rng, 1.5, 2.1),
        swing: range(rng, 0.55, 0.85),
      });
    }
    this.spawnedToX = 1200;
  }

  // Lay corn and bushes' worth of corn ahead of the turkey as he runs.
  ensureAhead(turkeyX) {
    while (this.spawnedToX < turkeyX + 1600) {
      const x = this.spawnedToX + range(this.rng, 60, 220);
      const cluster = 1 + Math.floor(this.rng() * 3);
      for (let i = 0; i < cluster; i++) {
        this.corn.push({
          x: x + i * 46,
          y: FIELD.groundY - 60 - (i % 2) * 46,
          taken: false,
          bob: this.rng() * 6,
        });
      }
      this.spawnedToX = x + range(this.rng, 260, 520);
    }
  }

  bladePosition(knife, time) {
    const angle = Math.sin(time * knife.speed + knife.phase) * knife.swing;
    return {
      x: knife.x + Math.sin(angle) * knife.rope,
      y: knife.pivotY + Math.cos(angle) * knife.rope,
      angle,
    };
  }

  // One frame: spawn falling knives, drop them, collect corn, check burns.
  // Returns the events the game should react to.
  update(dt, time, turkey, stageName) {
    const events = [];
    this.ensureAhead(turkey.x);

    // Falling knives rain down wherever the run is, more often as it goes on.
    this.fallTimer -= dt;
    const interval = stageName === 'KITCHEN' ? 1.5 : 2.4;
    if (this.fallTimer <= 0 && turkey.x < ESCAPE_X - 600) {
      this.fallTimer = interval * range(this.rng, 0.7, 1.3);
      const x = turkey.x + range(this.rng, -160, 420);
      this.fallingKnives.push({
        x: Math.max(80, x),
        y: -40,
        state: 'telegraph',
        timer: TUNING.knifeTelegraph,
        stuck: 0,
      });
      events.push('knife-warn');
    }

    for (const knife of this.fallingKnives) {
      if (knife.state === 'telegraph') {
        knife.timer -= dt;
        if (knife.timer <= 0) {
          knife.state = 'falling';
          events.push('knife-fall');
        }
      } else if (knife.state === 'falling') {
        knife.y += TUNING.knifeFallSpeed * dt;
        if (knife.y >= FIELD.groundY - 8) {
          knife.y = FIELD.groundY - 8;
          knife.state = 'stuck';
          knife.stuck = 1.1;
        }
      } else {
        knife.stuck -= dt;
      }
    }
    this.fallingKnives = this.fallingKnives.filter(
      (knife) => knife.state !== 'stuck' || knife.stuck > 0,
    );

    // Corn pickups.
    for (const cob of this.corn) {
      if (cob.taken) continue;
      const dx = cob.x - turkey.x;
      const dy = cob.y + 14 - (turkey.y - 34);
      if (Math.abs(dx) < 46 && Math.abs(dy) < 56) {
        cob.taken = true;
        turkey.corn += 1;
        events.push('corn');
      }
    }
    this.corn = this.corn.filter((cob) => !cob.taken && cob.x > turkey.x - 900);

    // Oven burns: standing on a hot oven floor costs a life.
    for (const oven of this.ovens) {
      oven.flame += dt * 6;
      oven.burnTimer -= dt;
      const inside =
        turkey.onGround &&
        Math.abs(turkey.x - oven.x) < oven.width / 2 &&
        turkey.y > FIELD.groundY - 10;
      if (inside && oven.burnTimer <= 0 && !turkey.isInvulnerable) {
        oven.burnTimer = TUNING.ovenBurnInterval;
        events.push('oven-burn');
      }
    }

    // Swinging kitchen knives.
    if (stageName === 'KITCHEN') {
      for (const knife of this.swingingKnives) {
        const blade = this.bladePosition(knife, time);
        const dx = blade.x - turkey.x;
        const dy = blade.y - (turkey.y - 34);
        if (Math.abs(dx) < 44 && Math.abs(dy) < 58 && !turkey.isInvulnerable) {
          events.push('knife-hit');
        }
      }
    }

    // Falling knives that touch the turkey.
    for (const knife of this.fallingKnives) {
      if (knife.state !== 'falling' && knife.state !== 'stuck') continue;
      const dx = Math.abs(knife.x - turkey.x);
      const dy = Math.abs(knife.y - (turkey.y - 34));
      if (dx < 34 && dy < 62 && !turkey.isInvulnerable) {
        events.push('knife-hit');
      }
    }

    return events;
  }
}
