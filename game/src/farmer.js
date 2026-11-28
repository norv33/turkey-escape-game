// The farmer: Tom's pursuer, with a three-state mind — PATROL, CHASE and SEARCH.
// He walks his beat until the turkey wanders into sight, sprints after it, and
// when it ducks into a bush he searches the spot where he last saw it before
// giving up and going back to his patrol.

import { FIELD, TUNING } from './config.js';

export const FARMER_STATE = {
  PATROL: 'patrol',
  CHASE: 'chase',
  SEARCH: 'search',
};

export class Farmer {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = 40;
    this.y = FIELD.groundY;
    this.vx = 0;
    this.width = 62;
    this.height = 96;
    this.facing = 1;
    this.state = FARMER_STATE.PATROL;
    this.stateTime = 0;
    this.graceTimer = 3;
    this.surgeTimer = 16;
    this.blindChaseTimer = 0;
    this.lastSeenX = 0;
    this.lastSeenY = FIELD.groundY;
    this.grabPause = 0;
    this.alert = 0;
    this.stepPhase = 0;
    this.shoutTimer = 0;
  }

  // Can the farmer see the turkey? Sight needs range, a similar height, and a
  // turkey that is not hidden in a bush. He is still waking up for the first
  // seconds of a run, so the turkey always gets a head start.
  canSee(turkey) {
    if (this.graceTimer > 0) return false;
    if (turkey.hidden) return false;
    const dx = Math.abs(turkey.x - this.x);
    if (dx > TUNING.farmerSightRange) return false;
    if (Math.abs(turkey.y - this.y) > 130) return false;
    return true;
  }

  // One frame of the farmer's mind and feet. Returns events for the game.
  update(dt, turkey, world) {
    const events = [];
    this.stateTime += dt;
    if (this.graceTimer > 0) this.graceTimer -= dt;
    if (this.alert > 0) this.alert -= dt;
    if (this.grabPause > 0) {
      this.grabPause -= dt;
      this.vx = 0;
      this.stepPhase += dt * 2;
      return events;
    }
    this.shoutTimer -= dt;

    const sees = this.canSee(turkey);
    if (sees) {
      this.lastSeenX = turkey.x;
      this.lastSeenY = turkey.y;
      this.blindChaseTimer = 0;
      if (this.state !== FARMER_STATE.CHASE) {
        this.state = FARMER_STATE.CHASE;
        this.stateTime = 0;
        this.alert = 1.2;
        events.push('spotted');
      }
    }

    if (this.state === FARMER_STATE.CHASE) {
      if (this.blindChaseTimer > 0) {
        // A blind surge: he heard something and sprints at it, but gives up
        // after a couple of seconds if he finds nothing.
        this.blindChaseTimer -= dt;
        if (this.blindChaseTimer <= 0) {
          this.state = FARMER_STATE.SEARCH;
          this.stateTime = 0;
          events.push('lost');
        }
      } else if (!sees && this.stateTime > 0.9) {
        // Lost him — search where he was last seen.
        this.state = FARMER_STATE.SEARCH;
        this.stateTime = 0;
        events.push('lost');
      }
      if (this.state === FARMER_STATE.CHASE) {
        const dir = turkey.x >= this.x ? 1 : -1;
        this.facing = dir;
        this.vx = dir * TUNING.farmerChaseSpeed;
      }
    } else if (this.state === FARMER_STATE.SEARCH) {
      const target = this.lastSeenX + Math.sin(this.stateTime * 1.4) * 130;
      const dir = target >= this.x ? 1 : -1;
      this.facing = dir;
      this.vx = dir * TUNING.farmerSearchSpeed;
      if (this.stateTime > 3.2) {
        this.state = FARMER_STATE.PATROL;
        this.stateTime = 0;
      }
    } else {
      // PATROL: trail the turkey from a few hundred pixels behind — close
      // enough to be a threat, far enough that he cannot see him yet. Every
      // so often he hears something and surges forward to check.
      this.surgeTimer -= dt;
      if (this.surgeTimer <= 0 && this.graceTimer <= 0) {
        this.surgeTimer = 20;
        this.state = FARMER_STATE.CHASE;
        this.stateTime = 0;
        this.blindChaseTimer = 2.5;
        this.lastSeenX = turkey.x;
        this.alert = 1.2;
        events.push('surge');
      } else {
        const target = turkey.x - 480;
        const dx = target - this.x;
        if (Math.abs(dx) < 12) {
          this.vx = 0;
        } else {
          const dir = dx >= 0 ? 1 : -1;
          this.facing = dir;
          this.vx = dir * 240;
        }
      }
    }

    this.x += this.vx * dt;
    this.x = Math.max(30, Math.min(this.x, world.width - 30));
    this.stepPhase += Math.abs(this.vx) * dt * 0.05;

    // Cornered: close enough to grab the turkey — unless he is hidden.
    const dx = Math.abs(turkey.x - this.x);
    const dy = Math.abs(turkey.y - this.y);
    if (dx < TUNING.farmerCatchRadius && dy < 90 && !turkey.hidden && !turkey.isInvulnerable) {
      events.push('grab');
      this.grabPause = TUNING.farmerGrabPause;
    }
    return events;
  }

  // Where the farmer is looking: used by the renderer for the sight cone.
  get sightDirection() {
    return this.facing;
  }
}
