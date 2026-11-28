// Turkey Run: Thanksgiving Escape — the game itself: title screen, the run,
// caught and escaped, wired together. The loop runs at the display's refresh
// rate; update steps are clamped so a slow frame never jumps the turkey.

import { FIELD, TUNING, ESCAPE_X, stageAt } from './config.js';
import { hashSeed } from './rng.js';
import { Input } from './input.js';
import { SoundBank } from './audio.js';
import { Turkey } from './turkey.js';
import { Farmer, FARMER_STATE } from './farmer.js';
import { HazardField } from './hazards.js';
import { World } from './world.js';
import { Renderer } from './render.js';

const STAGE_TIPS = {
  FARMYARD: 'Mind the falling knives!',
  BARNYARD: 'The farmer is close — hide in the bushes!',
  KITCHEN: 'Hot ovens! Swinging knives!',
};

export class Game {
  constructor(canvas) {
    this.canvas = canvas;
    this.canvas.width = FIELD.width;
    this.canvas.height = FIELD.height;
    this.input = new Input(canvas);
    this.sound = new SoundBank();
    this.renderer = new Renderer(canvas);
    this.state = 'title';
    this.time = 0;
    this.seed = 1337;
    this.runCount = 0;
    this.banner = null;
    this.bannerTimer = 0;
    this.stageName = 'FARMYARD';
    this.stageTip = STAGE_TIPS.FARMYARD;
    this.finalScore = 0;
    this.finalDistanceM = 0;
    this.bestScore = 0;
    this.turkey = new Turkey();
    this.farmer = new Farmer();
    this.world = new World(this.seed);
    this.hazards = new HazardField(this.seed + 1);
    this.lastTime = 0;
    this.raf = 0;

    window.addEventListener('keydown', () => this.sound.unlock());
    canvas.addEventListener('pointerdown', () => this.sound.unlock());
  }

  get stage() {
    return stageAt(this.turkey.distanceM);
  }

  start() {
    const params = new URLSearchParams(window.location.search);
    const seedParam = params.get('seed');
    if (seedParam) this.seed = hashSeed(seedParam);
    const scene = params.get('scene') || params.get('shot') || 'title';
    this.applyScene(scene);
    this.lastTime = performance.now();
    const loop = (now) => {
      const dt = Math.min(0.033, Math.max(0, (now - this.lastTime) / 1000));
      this.lastTime = now;
      this.frame(dt);
      this.raf = requestAnimationFrame(loop);
    };
    this.raf = requestAnimationFrame(loop);
  }

  // A scripted scene for screenshots: the same code renders the game, just
  // placed mid-run or on an end screen. ?scene=title|play|caught|escaped
  applyScene(scene) {
    if (scene === 'play') {
      this.startRun();
      this.turkey.x = 350 * 40;
      this.turkey.corn = 6;
      this.farmer.x = this.turkey.x - 460;
      this.farmer.state = FARMER_STATE.CHASE;
      this.farmer.stateTime = 0;
      this.farmer.facing = 1;
      this.farmer.graceTimer = 0;
      this.hazards.ensureAhead(this.turkey.x);
      this.hazards.fallingKnives.push({
        x: this.turkey.x + 260,
        y: -40,
        state: 'telegraph',
        timer: TUNING.knifeTelegraph,
        stuck: 0,
      });
      this.world.cameraX = this.turkey.x - 420;
      this.banner = 'spotted';
      this.bannerTimer = 99;
      this.stageName = 'BARNYARD';
      this.stageTip = STAGE_TIPS.BARNYARD;
      return;
    }
    if (scene === 'caught') {
      this.state = 'caught';
      this.turkey.corn = 12;
      this.turkey.distanceM = 125;
      this.turkey.lives = 0;
      this.finalScore = this.turkey.score;
      this.finalDistanceM = 125;
      this.sound.stopMusic();
      return;
    }
    if (scene === 'escaped') {
      this.state = 'escaped';
      this.turkey.corn = 48;
      this.turkey.lives = 2;
      this.turkey.x = ESCAPE_X;
      this.turkey.distanceM = 900;
      // Frame the forest gate behind the turkey on the end screen.
      this.world.cameraX = ESCAPE_X - 700;
      this.finalScore =
        this.turkey.score + TUNING.escapeBonus + this.turkey.lives * TUNING.lifeBonus;
      this.finalDistanceM = 900;
      this.sound.stopMusic();
      return;
    }
    this.state = 'title';
    this.sound.stopMusic();
  }

  startRun() {
    this.runCount += 1;
    const seed = this.seed + this.runCount * 7919;
    this.world = new World(seed);
    this.hazards = new HazardField(seed + 1);
    this.turkey.reset();
    this.farmer.reset();
    this.state = 'play';
    this.banner = 'stage';
    this.bannerTimer = 2.2;
    this.stageName = 'FARMYARD';
    this.stageTip = STAGE_TIPS.FARMYARD;
    this.finalScore = 0;
    this.finalDistanceM = 0;
    this.sound.startMusic();
    this.sound.gobble();
  }

  endRun(escaped) {
    this.state = escaped ? 'escaped' : 'caught';
    this.finalDistanceM = this.turkey.distanceM;
    if (escaped) {
      this.finalScore =
        this.turkey.score + TUNING.escapeBonus + this.turkey.lives * TUNING.lifeBonus;
      this.sound.escapeFanfare();
    } else {
      this.finalScore = this.turkey.score;
      this.sound.caughtSting();
    }
    this.bestScore = Math.max(this.bestScore, this.finalScore);
    this.sound.stopMusic();
    this.banner = null;
  }

  frame(dt) {
    this.time += dt;
    this.sound.update(dt);
    if (this.bannerTimer > 0) {
      this.bannerTimer -= dt;
      if (this.bannerTimer <= 0) this.banner = null;
    }

    if (this.state === 'title') {
      if (this.input.confirmPressed) {
        this.sound.click();
        this.startRun();
      }
    } else if (this.state === 'play') {
      this.updatePlay(dt);
    } else if (this.input.restartPressed) {
      this.sound.click();
      this.startRun();
    }

    this.renderer.draw(this);
    this.input.endFrame();
  }

  updatePlay(dt) {
    const turkey = this.turkey;
    const farmer = this.farmer;

    for (const event of turkey.update(dt, this.input, this.world)) {
      if (event === 'jump') this.sound.jump();
      if (event === 'dash') this.sound.dash();
      if (event === 'hide') {
        this.banner = 'hidden';
        this.bannerTimer = 1.6;
        this.sound.lost();
      }
    }

    for (const event of farmer.update(dt, turkey, this.world)) {
      if (event === 'spotted') {
        this.banner = 'spotted';
        this.bannerTimer = 1.2;
        this.sound.spotted();
      }
      if (event === 'surge') {
        this.banner = 'surge';
        this.bannerTimer = 1.2;
        this.sound.spotted();
      }
      if (event === 'lost') {
        this.banner = 'hidden';
        this.bannerTimer = 1.6;
      }
      if (event === 'grab') this.hurtTurkey(farmer.x);
    }

    for (const event of this.hazards.update(dt, this.time, turkey, this.stageName)) {
      if (event === 'corn') this.sound.pickup();
      if (event === 'knife-fall') this.sound.knifeWhistle();
      if (event === 'knife-hit') this.hurtTurkey(turkey.x);
      if (event === 'oven-burn') {
        this.sound.ovenSizzle();
        this.hurtTurkey(turkey.x);
      }
    }

    // A new stage begins: announce it.
    const stage = this.stage;
    if (stage.name !== this.stageName) {
      this.stageName = stage.name;
      this.stageTip = STAGE_TIPS[stage.name];
      this.banner = 'stage';
      this.bannerTimer = 2.2;
      this.sound.gobble();
    }

    this.world.follow(turkey.x);

    if (turkey.x >= ESCAPE_X) {
      this.endRun(true);
    }
  }

  hurtTurkey(fromX) {
    if (!this.turkey.takeHit(fromX)) return;
    this.sound.hurt();
    this.banner = 'hurt';
    this.bannerTimer = 1.0;
    if (this.turkey.lives <= 0) {
      this.endRun(false);
    }
  }
}

const canvas = document.getElementById('game');
const game = new Game(canvas);
// Exposed for automated play-testing (and for the curious): the live game.
window.__game = game;
game.start();
