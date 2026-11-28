// The player: a turkey called Tom, running for his life on Thanksgiving morning.
// Holds the turkey's body, movement, jump, dash and hiding — the renderer draws
// him, the world asks him where he is, the farmer hunts him.

import { FIELD, TUNING } from './config.js';

export class Turkey {
  constructor() {
    this.reset();
  }

  reset() {
    this.x = 120;
    this.y = FIELD.groundY;
    this.vx = 0;
    this.vy = 0;
    this.width = 58;
    this.height = 74;
    this.facing = 1;
    this.onGround = true;
    this.lives = TUNING.startLives;
    this.invuln = 0;
    this.dashTime = 0;
    this.dashCooldown = 0;
    this.hidden = false;
    this.hiding = false;
    this.corn = 0;
    this.distanceM = 0;
    this.bestDistanceM = 0;
    this.runTime = 0;
    this.stepPhase = 0;
    this.hurtFlash = 0;
  }

  get centreX() {
    return this.x;
  }

  get feetY() {
    return this.y;
  }

  get topY() {
    return this.y - this.height;
  }

  get isDashing() {
    return this.dashTime > 0;
  }

  get isInvulnerable() {
    return this.invuln > 0 || this.isDashing;
  }

  // One frame of movement. Returns the events the game should react to.
  update(dt, input, world) {
    const events = [];
    this.runTime += dt;
    if (this.invuln > 0) this.invuln -= dt;
    if (this.hurtFlash > 0) this.hurtFlash -= dt;
    if (this.dashCooldown > 0) this.dashCooldown -= dt;

    const wantLeft = input.moveLeft;
    const wantRight = input.moveRight;

    if (this.dashTime > 0) {
      this.dashTime -= dt;
      this.vx = this.facing * TUNING.dashSpeed;
    } else if (wantLeft || wantRight) {
      const dir = wantRight ? 1 : -1;
      this.facing = dir;
      const target = dir * TUNING.turkeyRunSpeed;
      const accel = this.onGround ? TUNING.turkeyAccel : TUNING.turkeyAccel * 0.6;
      this.vx = approach(this.vx, target, accel * dt);
    } else {
      this.vx = approach(this.vx, 0, TUNING.turkeyFriction * dt);
    }

    if (input.jumpPressed && this.onGround && !this.hidden) {
      this.vy = TUNING.turkeyJumpVelocity;
      this.onGround = false;
      events.push('jump');
    }

    if (input.dashPressed && this.dashCooldown <= 0 && !this.hidden) {
      this.dashTime = TUNING.dashTime;
      this.dashCooldown = TUNING.dashCooldown;
      this.invuln = Math.max(this.invuln, TUNING.dashInvuln);
      events.push('dash');
    }

    // Hiding: press Down inside a bush to duck out of the farmer's sight.
    const bush = world.bushAt(this.x, this.y);
    if (this.onGround && bush && input.moveDown) {
      if (!this.hidden) events.push('hide');
      this.hidden = true;
      this.hiding = true;
      this.vx = 0;
    } else if (this.hidden && (!bush || !input.moveDown)) {
      this.hidden = false;
      this.hiding = false;
      events.push('unhide');
    }

    this.vy += TUNING.gravity * dt;
    this.x += this.vx * dt;
    this.y += this.vy * dt;
    if (this.y >= FIELD.groundY) {
      this.y = FIELD.groundY;
      this.vy = 0;
      this.onGround = true;
    } else {
      this.onGround = false;
    }

    this.x = Math.max(40, Math.min(this.x, world.width - 40));
    this.distanceM = Math.max(this.distanceM, Math.floor(this.x / 40));
    this.bestDistanceM = Math.max(this.bestDistanceM, this.distanceM);
    this.stepPhase += Math.abs(this.vx) * dt * 0.06;
    return events;
  }

  // A hit from the farmer, a knife or an oven. Returns false while invulnerable.
  takeHit(fromX) {
    if (this.isInvulnerable) return false;
    this.lives -= 1;
    this.invuln = TUNING.hurtInvuln;
    this.hurtFlash = 0.5;
    const dir = this.x >= fromX ? 1 : -1;
    this.vx = dir * TUNING.knockback;
    this.vy = -260;
    this.onGround = false;
    this.hidden = false;
    this.hiding = false;
    return true;
  }

  get score() {
    return this.corn * TUNING.cornScore + this.distanceM * TUNING.scorePerMetre;
  }
}

function approach(value, target, step) {
  if (value < target) return Math.min(target, value + step);
  if (value > target) return Math.max(target, value - step);
  return value;
}
