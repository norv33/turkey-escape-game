// The world: one long run from the farmyard, past the house, through the
// kitchen and out to the forest gate. It lays out bushes to hide in, fences,
// hay bales, pumpkins and the escape gate, all from the seed, and it owns the
// camera that follows the turkey.

import { FIELD, WORLD_WIDTH, PX_PER_M, ESCAPE_X, stageAt } from './config.js';
import { makeRng, range } from './rng.js';

export class World {
  constructor(seed) {
    this.seed = seed;
    this.width = WORLD_WIDTH;
    this.cameraX = 0;
    this.rng = makeRng(seed ^ 0x9e3779b9);
    this.bushes = [];
    this.props = [];
    this.buildLayout();
  }

  buildLayout() {
    const rng = this.rng;
    // Hiding bushes, every few hundred metres through the farmyard and barnyard.
    let x = 900;
    while (x < 640 * PX_PER_M) {
      this.bushes.push({ x, width: 110, height: 78 });
      x += range(rng, 1400, 2400);
    }
    // Scenery props: fences, hay bales, pumpkins, a well, the house.
    x = 500;
    while (x < 640 * PX_PER_M) {
      const kind = rng();
      if (kind < 0.35) this.props.push({ kind: 'fence', x, width: 260 });
      else if (kind < 0.6) this.props.push({ kind: 'hay', x, width: 90 });
      else if (kind < 0.85) this.props.push({ kind: 'pumpkin', x, width: 70 });
      else this.props.push({ kind: 'well', x, width: 110 });
      x += range(rng, 700, 1500);
    }
    // The barn stands at the start of the run; the house guards the kitchen door.
    this.props.push({ kind: 'barn', x: 260 });
    this.props.push({ kind: 'house', x: 630 * PX_PER_M });
  }

  // The bush the turkey stands in, if any — hiding needs one.
  bushAt(x, y) {
    if (y < FIELD.groundY - 10) return null;
    for (const bush of this.bushes) {
      if (Math.abs(x - bush.x) < bush.width / 2 + 20) return bush;
    }
    return null;
  }

  stageName(distanceM) {
    return stageAt(distanceM).name;
  }

  // The camera follows the turkey, clamped to the world.
  follow(turkeyX) {
    const target = Math.max(0, Math.min(turkeyX - 420, this.width - FIELD.width));
    this.cameraX += (target - this.cameraX) * 0.12;
    if (Math.abs(target - this.cameraX) < 1) this.cameraX = target;
  }

  get escapeGateX() {
    return ESCAPE_X;
  }
}
