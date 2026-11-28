// Every picture in the game, drawn from canvas primitives: the autumn farm and
// the warm kitchen, the turkey, the farmer, the hazards, the HUD, the title
// screen and both end screens. No image files anywhere.

import { FIELD, PALETTE, PX_PER_M, ESCAPE_X } from './config.js';

export class Renderer {
  constructor(canvas) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
  }

  clear() {
    this.ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  }

  // ---------- shared helpers ----------

  text(str, x, y, size, color, align, weight) {
    const ctx = this.ctx;
    ctx.font = `${weight || 'bold'} ${size}px system-ui, -apple-system, 'Segoe UI', sans-serif`;
    ctx.textAlign = align || 'center';
    ctx.textBaseline = 'middle';
    ctx.lineWidth = Math.max(3, size / 8);
    ctx.strokeStyle = 'rgba(58, 36, 16, 0.9)';
    ctx.strokeText(str, x, y);
    ctx.fillStyle = color;
    ctx.fillText(str, x, y);
  }

  panel(x, y, w, h, fill) {
    const ctx = this.ctx;
    ctx.fillStyle = fill || 'rgba(255, 246, 224, 0.92)';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 4;
    roundRect(ctx, x, y, w, h, 14);
    ctx.fill();
    ctx.stroke();
  }

  // ---------- the world ----------

  drawSky(ctx, game) {
    const kitchen = game.stageName === 'KITCHEN';
    const top = kitchen ? PALETTE.kitchenSkyTop : PALETTE.skyTop;
    const mid = kitchen ? PALETTE.kitchenSkyMid : PALETTE.skyMid;
    const low = kitchen ? PALETTE.kitchenSkyLow : PALETTE.skyLow;
    const grad = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    grad.addColorStop(0, top);
    grad.addColorStop(0.55, mid);
    grad.addColorStop(1, low);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  }

  drawSunAndClouds(ctx, game) {
    if (game.stageName === 'KITCHEN') return;
    const t = game.time;
    // Sun.
    ctx.fillStyle = PALETTE.sun;
    ctx.beginPath();
    ctx.arc(1080, 110, 52, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 243, 176, 0.35)';
    ctx.beginPath();
    ctx.arc(1080, 110, 74, 0, Math.PI * 2);
    ctx.fill();
    // Drifting clouds.
    ctx.fillStyle = PALETTE.cloud;
    for (let i = 0; i < 4; i++) {
      const cx = ((i * 340 + t * 12) % 1500) - 120;
      const cy = 70 + i * 42;
      cloud(ctx, cx, cy, 1 + (i % 2) * 0.3);
    }
  }

  drawHills(ctx, game) {
    const cam = game.world.cameraX;
    ctx.fillStyle = PALETTE.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, 470);
    for (let x = 0; x <= FIELD.width; x += 40) {
      ctx.lineTo(x, 470 - Math.sin((x + cam * 0.4) * 0.006) * 46 - 20);
    }
    ctx.lineTo(FIELD.width, FIELD.height);
    ctx.lineTo(0, FIELD.height);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.hillNear;
    ctx.beginPath();
    ctx.moveTo(0, 530);
    for (let x = 0; x <= FIELD.width; x += 40) {
      ctx.lineTo(x, 530 - Math.sin((x + cam * 0.7) * 0.008 + 2) * 30 - 8);
    }
    ctx.lineTo(FIELD.width, FIELD.height);
    ctx.lineTo(0, FIELD.height);
    ctx.closePath();
    ctx.fill();
  }

  drawGround(ctx, game) {
    const kitchen = game.stageName === 'KITCHEN';
    ctx.fillStyle = kitchen ? PALETTE.kitchenFloor : PALETTE.grass;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    ctx.fillStyle = kitchen ? PALETTE.kitchenFloorDark : PALETTE.dirt;
    ctx.fillRect(0, FIELD.groundY + 34, FIELD.width, FIELD.height - FIELD.groundY - 34);
    // Ground texture: tufts of grass or floor boards.
    const cam = game.world.cameraX;
    ctx.fillStyle = kitchen ? 'rgba(0,0,0,0.12)' : PALETTE.grassDark;
    for (let x = 0; x < FIELD.width; x += 46) {
      const wx = x + cam;
      if (kitchen) {
        ctx.fillRect(x, FIELD.groundY + 6, 3, FIELD.height - FIELD.groundY - 6);
      } else if (Math.floor(wx / 46) % 3 === 0) {
        ctx.fillRect(x + 8, FIELD.groundY + 8, 4, 12);
        ctx.fillRect(x + 20, FIELD.groundY + 14, 4, 10);
      }
    }
    ctx.fillStyle = kitchen ? PALETTE.tileWallDark : PALETTE.dirtDark;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, 4);
  }

  drawKitchenWall(ctx, game) {
    if (game.stageName !== 'KITCHEN') return;
    ctx.fillStyle = PALETTE.tileWall;
    ctx.fillRect(0, 0, FIELD.width, FIELD.groundY);
    ctx.strokeStyle = 'rgba(0,0,0,0.08)';
    ctx.lineWidth = 2;
    for (let y = 40; y < FIELD.groundY; y += 56) {
      ctx.beginPath();
      ctx.moveTo(0, y);
      ctx.lineTo(FIELD.width, y);
      ctx.stroke();
    }
    for (let x = 28; x < FIELD.width; x += 56) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x, FIELD.groundY);
      ctx.stroke();
    }
    // Window with the autumn sky outside.
    ctx.fillStyle = '#f7b733';
    ctx.fillRect(180, 90, 220, 170);
    ctx.fillStyle = PALETTE.sun;
    ctx.beginPath();
    ctx.arc(330, 140, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.hillFar;
    ctx.fillRect(180, 210, 220, 50);
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 6;
    ctx.strokeRect(180, 90, 220, 170);
    ctx.beginPath();
    ctx.moveTo(290, 90);
    ctx.lineTo(290, 260);
    ctx.moveTo(180, 175);
    ctx.lineTo(400, 175);
    ctx.stroke();
    // Hanging pots and a wooden table.
    ctx.fillStyle = '#3a3a42';
    for (let i = 0; i < 3; i++) {
      const px = 760 + i * 90;
      ctx.beginPath();
      ctx.arc(px, 150, 26, 0, Math.PI);
      ctx.fill();
      ctx.fillRect(px - 2, 60, 4, 66);
    }
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(880, 420, 320, 26);
    ctx.fillRect(900, 446, 18, 166);
    ctx.fillRect(1162, 446, 18, 166);
    ctx.fillStyle = PALETTE.pumpkin;
    ctx.beginPath();
    ctx.arc(1000, 400, 22, 0, Math.PI * 2);
    ctx.fill();
  }

  drawProp(ctx, prop, cam) {
    const x = prop.x - cam;
    if (x < -320 || x > FIELD.width + 320) return;
    const gy = FIELD.groundY;
    if (prop.kind === 'fence') {
      ctx.fillStyle = PALETTE.fence;
      ctx.fillRect(x - 130, gy - 58, 260, 10);
      ctx.fillRect(x - 130, gy - 30, 260, 10);
      for (let i = 0; i < 5; i++) ctx.fillRect(x - 130 + i * 62, gy - 72, 12, 72);
    } else if (prop.kind === 'hay') {
      ctx.fillStyle = PALETTE.hay;
      ctx.beginPath();
      ctx.arc(x, gy - 34, 44, Math.PI, 0);
      ctx.fill();
      ctx.strokeStyle = '#b07a1e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(x, gy - 34, 30, Math.PI, 0);
      ctx.stroke();
    } else if (prop.kind === 'pumpkin') {
      ctx.fillStyle = PALETTE.pumpkin;
      ctx.beginPath();
      ctx.ellipse(x, gy - 22, 34, 26, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.pumpkinDark;
      ctx.fillRect(x - 3, gy - 52, 6, 12);
      ctx.fillStyle = '#3a2410';
      ctx.fillRect(x - 12, gy - 28, 6, 6);
      ctx.fillRect(x + 6, gy - 28, 6, 6);
    } else if (prop.kind === 'well') {
      ctx.fillStyle = '#7a7a82';
      ctx.fillRect(x - 46, gy - 70, 92, 70);
      ctx.fillStyle = PALETTE.fence;
      ctx.fillRect(x - 52, gy - 112, 10, 46);
      ctx.fillRect(x + 42, gy - 112, 10, 46);
      ctx.beginPath();
      ctx.moveTo(x - 62, gy - 108);
      ctx.lineTo(x, gy - 138);
      ctx.lineTo(x + 62, gy - 108);
      ctx.closePath();
      ctx.fillStyle = PALETTE.barnRed;
      ctx.fill();
    } else if (prop.kind === 'barn') {
      ctx.fillStyle = PALETTE.barnRed;
      ctx.fillRect(x - 130, gy - 220, 260, 220);
      ctx.fillStyle = PALETTE.barnDark;
      ctx.beginPath();
      ctx.moveTo(x - 150, gy - 220);
      ctx.lineTo(x, gy - 300);
      ctx.lineTo(x + 150, gy - 220);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#fff6e0';
      ctx.fillRect(x - 46, gy - 120, 92, 120);
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x - 46, gy - 120);
      ctx.lineTo(x + 46, gy);
      ctx.moveTo(x + 46, gy - 120);
      ctx.lineTo(x - 46, gy);
      ctx.stroke();
    } else if (prop.kind === 'house') {
      ctx.fillStyle = '#e8dcc0';
      ctx.fillRect(x - 150, gy - 260, 300, 260);
      ctx.fillStyle = PALETTE.barnRed;
      ctx.beginPath();
      ctx.moveTo(x - 170, gy - 260);
      ctx.lineTo(x, gy - 350);
      ctx.lineTo(x + 170, gy - 260);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#4a7ab5';
      ctx.fillRect(x - 110, gy - 200, 70, 80);
      ctx.fillRect(x + 40, gy - 200, 70, 80);
      ctx.fillStyle = '#5a3a1c';
      ctx.fillRect(x - 30, gy - 130, 60, 130);
    }
  }

  drawBush(ctx, bush, cam, front) {
    const x = bush.x - cam;
    if (x < -160 || x > FIELD.width + 160) return;
    const gy = FIELD.groundY;
    ctx.fillStyle = front ? PALETTE.bush : PALETTE.bushDark;
    ctx.beginPath();
    ctx.arc(x - 34, gy - 34, 34, 0, Math.PI * 2);
    ctx.arc(x, gy - 48, 40, 0, Math.PI * 2);
    ctx.arc(x + 34, gy - 34, 34, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.pumpkin;
    ctx.beginPath();
    ctx.arc(x - 18, gy - 44, 6, 0, Math.PI * 2);
    ctx.arc(x + 22, gy - 30, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  drawEscapeGate(ctx, game) {
    const cam = game.world.cameraX;
    const x = ESCAPE_X - cam;
    if (x < -400 || x > FIELD.width + 400) return;
    const gy = FIELD.groundY;
    // Forest beyond the gate.
    ctx.fillStyle = '#3d6b2f';
    for (let i = 0; i < 6; i++) {
      const tx = x + 180 + i * 90;
      ctx.beginPath();
      ctx.moveTo(tx - 46, gy);
      ctx.lineTo(tx, gy - 190 - (i % 3) * 30);
      ctx.lineTo(tx + 46, gy);
      ctx.closePath();
      ctx.fill();
    }
    ctx.fillStyle = '#ffd94d';
    this.text('FREEDOM →', x + 60, gy - 260, 34, PALETTE.gold, 'center', 'bold');
    // The wooden gate itself.
    ctx.fillStyle = PALETTE.fence;
    ctx.fillRect(x - 90, gy - 190, 16, 190);
    ctx.fillRect(x + 74, gy - 190, 16, 190);
    ctx.fillRect(x - 90, gy - 180, 180, 16);
    ctx.fillRect(x - 90, gy - 100, 180, 16);
    ctx.fillRect(x - 90, gy - 24, 180, 16);
    ctx.fillStyle = PALETTE.paper;
    this.text('FOREST GATE', x, gy - 205, 24, PALETTE.paper, 'center', 'bold');
  }

  drawCorn(ctx, cob, cam, time) {
    const x = cob.x - cam;
    if (x < -60 || x > FIELD.width + 60) return;
    const bob = Math.sin(time * 3 + cob.bob) * 5;
    const y = cob.y + bob;
    ctx.fillStyle = PALETTE.cornHusk;
    ctx.beginPath();
    ctx.ellipse(x - 14, y + 8, 10, 20, -0.5, 0, Math.PI * 2);
    ctx.ellipse(x + 14, y + 8, 10, 20, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.corn;
    ctx.beginPath();
    ctx.ellipse(x, y, 13, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#e8b13a';
    for (let i = -1; i <= 1; i++) ctx.fillRect(x - 8 + i * 8, y - 14, 3, 28);
  }

  drawOven(ctx, oven, cam, time) {
    const x = oven.x - cam;
    if (x < -260 || x > FIELD.width + 260) return;
    const gy = FIELD.groundY;
    // Heat glow on the floor.
    const glow = ctx.createRadialGradient(x, gy - 10, 10, x, gy - 10, 150);
    glow.addColorStop(0, PALETTE.ovenGlow);
    glow.addColorStop(1, 'rgba(255,122,26,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 150, gy - 120, 300, 120);
    // Body and door.
    ctx.fillStyle = PALETTE.ovenBody;
    ctx.fillRect(x - 85, gy - 150, 170, 150);
    ctx.fillStyle = PALETTE.ovenDoor;
    ctx.fillRect(x - 62, gy - 120, 124, 96);
    ctx.strokeStyle = '#1c1c22';
    ctx.lineWidth = 4;
    ctx.strokeRect(x - 62, gy - 120, 124, 96);
    // Fire in the window.
    ctx.fillStyle = PALETTE.ovenFire;
    const f = Math.sin(time * 9 + oven.flame) * 6;
    ctx.beginPath();
    ctx.moveTo(x - 44, gy - 40);
    ctx.quadraticCurveTo(x - 50, gy - 90 - f, x, gy - 104 - f);
    ctx.quadraticCurveTo(x + 50, gy - 90 - f, x + 44, gy - 40);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.arc(x, gy - 58, 12 + f * 0.3, 0, Math.PI * 2);
    ctx.fill();
    // Danger stripes on the floor.
    ctx.fillStyle = '#c93b2e';
    for (let i = 0; i < 4; i++) {
      ctx.save();
      ctx.translate(x - 70 + i * 38, gy - 4);
      ctx.rotate(0.5);
      ctx.fillRect(-6, -8, 12, 16);
      ctx.restore();
    }
    this.text('HOT!', x, gy - 172, 26, '#ff7a1a', 'center', 'bold');
  }

  drawKnife(ctx, x, y, angle, scale) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.scale(scale || 1, scale || 1);
    ctx.fillStyle = PALETTE.knifeHandle;
    ctx.fillRect(-7, -58, 14, 34);
    ctx.fillStyle = PALETTE.knifeBlade;
    ctx.beginPath();
    ctx.moveTo(-9, -24);
    ctx.lineTo(9, -24);
    ctx.lineTo(0, 34);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-4, -20);
    ctx.lineTo(0, 26);
    ctx.stroke();
    ctx.restore();
  }

  drawFallingKnife(ctx, knife, cam) {
    const x = knife.x - cam;
    if (x < -80 || x > FIELD.width + 80) return;
    if (knife.state === 'telegraph') {
      // The shadow warns where the blade will land.
      const pulse = 0.35 + 0.25 * Math.sin(knife.timer * 30);
      ctx.fillStyle = `rgba(201, 59, 46, ${pulse})`;
      ctx.beginPath();
      ctx.ellipse(x, FIELD.groundY + 6, 34, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = `rgba(201, 59, 46, ${pulse})`;
      ctx.font = 'bold 30px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('!', x, FIELD.groundY - 130);
      return;
    }
    const tilt = knife.state === 'stuck' ? 0.12 : 0;
    this.drawKnife(ctx, x, knife.y, tilt, 1);
  }

  drawSwingingKnife(ctx, knife, time, cam) {
    const x = knife.x - cam;
    if (x < -300 || x > FIELD.width + 300) return;
    const angle = Math.sin(time * knife.speed + knife.phase) * knife.swing;
    const bx = x + Math.sin(angle) * knife.rope;
    const by = knife.pivotY + Math.cos(angle) * knife.rope;
    ctx.strokeStyle = PALETTE.knifeRope;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(x, knife.pivotY);
    ctx.lineTo(bx, by);
    ctx.stroke();
    ctx.fillStyle = '#2e2e36';
    ctx.beginPath();
    ctx.arc(x, knife.pivotY, 8, 0, Math.PI * 2);
    ctx.fill();
    this.drawKnife(ctx, bx, by, angle + Math.PI, 1.15);
  }

  // ---------- the turkey ----------

  drawTurkey(ctx, turkey, cam, time) {
    const x = turkey.x - cam;
    const y = turkey.y;
    if (x < -120 || x > FIELD.width + 120) return;
    const dir = turkey.facing;
    const blink = turkey.invuln > 0 && Math.floor(time * 14) % 2 === 0;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir, 1);
    if (blink) ctx.globalAlpha = 0.35;
    const bob = turkey.onGround ? Math.sin(turkey.stepPhase * 2) * 2 : 0;
    const airTilt = turkey.onGround ? 0 : -0.18;
    ctx.rotate(airTilt);
    // Tail fan.
    ctx.fillStyle = PALETTE.turkeyFeather;
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.translate(-26, -34 + bob);
      ctx.rotate(i * 0.38 - 0.5);
      ctx.beginPath();
      ctx.ellipse(0, -26, 11, 30, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.turkeyFeatherTip;
      ctx.beginPath();
      ctx.ellipse(0, -48, 8, 12, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = PALETTE.turkeyFeather;
      ctx.restore();
    }
    // Legs.
    const legSwing = turkey.onGround ? Math.sin(turkey.stepPhase * 2) * 7 : 4;
    ctx.strokeStyle = '#e8a13a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(-6, -16);
    ctx.lineTo(-6 + legSwing, 0);
    ctx.moveTo(8, -16);
    ctx.lineTo(8 - legSwing, 0);
    ctx.stroke();
    // Body.
    ctx.fillStyle = PALETTE.turkeyBody;
    ctx.beginPath();
    ctx.ellipse(0, -34 + bob, 34, 26, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyBodyDark;
    ctx.beginPath();
    ctx.ellipse(-4, -28 + bob, 22, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    // Wing.
    ctx.fillStyle = PALETTE.turkeyWing;
    ctx.beginPath();
    ctx.ellipse(-8, -34 + bob, 18, 12, -0.4, 0, Math.PI * 2);
    ctx.fill();
    // Neck and head.
    ctx.fillStyle = PALETTE.turkeyHead;
    ctx.beginPath();
    ctx.ellipse(26, -58 + bob, 9, 18, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.arc(32, -72 + bob, 15, 0, Math.PI * 2);
    ctx.fill();
    // Beak, wattle, eye.
    ctx.fillStyle = PALETTE.turkeyBeak;
    ctx.beginPath();
    ctx.moveTo(44, -74 + bob);
    ctx.lineTo(58, -69 + bob);
    ctx.lineTo(44, -64 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.turkeyWattle;
    ctx.beginPath();
    ctx.ellipse(40, -60 + bob, 5, 9, 0.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c1c22';
    ctx.beginPath();
    ctx.arc(36, -76 + bob, 3, 0, Math.PI * 2);
    ctx.fill();
    // Dash wind lines.
    if (turkey.isDashing) {
      ctx.strokeStyle = 'rgba(255,246,224,0.8)';
      ctx.lineWidth = 3;
      for (let i = 0; i < 3; i++) {
        ctx.beginPath();
        ctx.moveTo(-44 - i * 8, -50 + i * 16);
        ctx.lineTo(-66 - i * 8, -50 + i * 16);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // ---------- the farmer ----------

  drawFarmer(ctx, farmer, cam, time) {
    const x = farmer.x - cam;
    const y = farmer.y;
    if (x < -160 || x > FIELD.width + 160) return;
    const dir = farmer.facing;
    // Sight cone while he patrols or chases.
    if (farmer.state !== 'search') {
      const reach = farmer.state === 'chase' ? 430 : 300;
      ctx.fillStyle =
        farmer.state === 'chase' ? 'rgba(201,59,46,0.16)' : 'rgba(255,217,77,0.12)';
      ctx.beginPath();
      ctx.moveTo(x, y - 70);
      ctx.lineTo(x + dir * reach, y - 120);
      ctx.lineTo(x + dir * reach, y);
      ctx.closePath();
      ctx.fill();
    }
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(dir, 1);
    const walk = Math.sin(farmer.stepPhase * 2) * 6;
    // Legs and boots.
    ctx.strokeStyle = PALETTE.farmerBoots;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(-8, -44);
    ctx.lineTo(-8 + walk, 0);
    ctx.moveTo(10, -44);
    ctx.lineTo(10 - walk, 0);
    ctx.stroke();
    // Overalls and shirt.
    ctx.fillStyle = PALETTE.farmerOveralls;
    ctx.fillRect(-18, -78, 38, 40);
    ctx.fillStyle = PALETTE.farmerShirt;
    ctx.fillRect(-20, -84, 42, 16);
    ctx.fillStyle = PALETTE.farmerOveralls;
    ctx.fillRect(-14, -84, 6, 22);
    ctx.fillRect(10, -84, 6, 22);
    // Arms reaching forward, pitchfork in hand.
    ctx.strokeStyle = PALETTE.farmerShirt;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(12, -78);
    ctx.lineTo(34, -52);
    ctx.stroke();
    ctx.strokeStyle = '#8a6a3a';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.moveTo(34, -110);
    ctx.lineTo(46, -30);
    ctx.stroke();
    ctx.strokeStyle = '#d9dee6';
    ctx.lineWidth = 4;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(34 + i * 7, -110);
      ctx.lineTo(40 + i * 7, -128);
      ctx.stroke();
    }
    // Head, nose, moustache, hat.
    ctx.fillStyle = PALETTE.farmerSkin;
    ctx.beginPath();
    ctx.arc(4, -98, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#8a5a2b';
    ctx.fillRect(-8, -88, 24, 6);
    ctx.fillStyle = PALETTE.farmerSkin;
    ctx.beginPath();
    ctx.arc(20, -96, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#1c1c22';
    ctx.beginPath();
    ctx.arc(10, -102, 2.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.farmerHat;
    ctx.beginPath();
    ctx.ellipse(4, -112, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(-12, -136, 32, 22);
    ctx.fillStyle = PALETTE.farmerHatBand;
    ctx.fillRect(-12, -118, 32, 6);
    ctx.restore();
    // State bubble.
    if (farmer.state === 'chase') {
      this.text('!', x, y - 150, 44, '#ff5a3c', 'center', 'bold');
    } else if (farmer.state === 'search') {
      this.text('?', x, y - 150, 40, PALETTE.gold, 'center', 'bold');
    }
  }

  // ---------- HUD and banners ----------

  drawHud(ctx, game) {
    const turkey = game.turkey;
    ctx.fillStyle = 'rgba(58, 36, 16, 0.55)';
    ctx.fillRect(0, 0, FIELD.width, 64);
    this.text(`SCORE  ${turkey.score}`, 24, 33, 28, PALETTE.paper, 'left', 'bold');
    this.text(`DISTANCE  ${turkey.distanceM} m / 900 m`, 400, 33, 28, PALETTE.paper, 'left', 'bold');
    this.text(game.stageName, 760, 33, 28, PALETTE.gold, 'left', 'bold');
    // Lives as hearts.
    for (let i = 0; i < 3; i++) {
      const hx = 1060 + i * 44;
      ctx.fillStyle = i < turkey.lives ? '#ff5a6e' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.arc(hx - 8, 26, 10, 0, Math.PI * 2);
      ctx.arc(hx + 8, 26, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(hx - 17, 28);
      ctx.lineTo(hx, 46);
      ctx.lineTo(hx + 17, 28);
      ctx.closePath();
      ctx.fill();
    }
    // Dash meter.
    const dashFrac = 1 - Math.max(0, turkey.dashCooldown) / 1.4;
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(1180, 20, 76, 12);
    ctx.fillStyle = dashFrac >= 1 ? '#7ddb4a' : PALETTE.gold;
    ctx.fillRect(1180, 20, 76 * dashFrac, 12);
    this.text('DASH', 1218, 48, 13, PALETTE.paper, 'center', 'bold');
    // Distance progress bar.
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(24, 68, 300, 10);
    ctx.fillStyle = PALETTE.gold;
    ctx.fillRect(24, 68, 300 * Math.min(1, turkey.distanceM / 900), 10);
    this.text('TO THE FOREST GATE', 24, 92, 14, PALETTE.paper, 'left', 'bold');
  }

  drawBanner(ctx, game) {
    const farmer = game.farmer;
    const turkey = game.turkey;
    if (game.banner === 'spotted') {
      this.text('SPOTTED! RUN!', FIELD.width / 2, 130, 52, '#ff5a3c', 'center', 'bold');
    } else if (game.banner === 'surge') {
      this.text('HE HEARD SOMETHING!', FIELD.width / 2, 130, 44, '#ff8a3c', 'center', 'bold');
    } else if (game.banner === 'hidden') {
      this.text('HIDDEN — HE LOST YOU', FIELD.width / 2, 130, 40, '#7ddb4a', 'center', 'bold');
    } else if (game.banner === 'stage') {
      this.text(`${game.stageName} — ${game.stageTip}`, FIELD.width / 2, 130, 40, PALETTE.paper, 'center', 'bold');
    } else if (game.banner === 'hurt') {
      this.text('OUCH!', FIELD.width / 2, 130, 46, '#ff5a3c', 'center', 'bold');
    }
    if (farmer.state === 'chase' && !turkey.hidden) {
      this.text('THE FARMER IS CHASING YOU!', FIELD.width / 2, 176, 24, '#ff8a7a', 'center', 'bold');
    }
  }

  // ---------- screens ----------

  drawTitle(ctx, game) {
    this.drawSky(ctx, game);
    this.drawSunAndClouds(ctx, game);
    this.drawHills(ctx, game);
    this.drawGround(ctx, game);
    // A big turkey on the title screen, with the farmer sneaking in behind.
    const fake = {
      x: 170,
      y: FIELD.groundY,
      facing: 1,
      onGround: true,
      stepPhase: game.time * 2,
      invuln: 0,
      isDashing: false,
    };
    this.drawTurkey(ctx, fake, 0, game.time);
    const fakeFarmer = {
      x: 1115,
      y: FIELD.groundY,
      facing: -1,
      state: 'patrol',
      stepPhase: game.time * 3,
    };
    this.drawFarmer(ctx, fakeFarmer, 0, game.time);
    this.panel(200, 56, 880, 240, 'rgba(255, 246, 224, 0.94)');
    this.text('TURKEY RUN', FIELD.width / 2, 118, 84, '#c93b2e', 'center', 'bold');
    this.text('— Thanksgiving Escape —', FIELD.width / 2, 184, 34, PALETTE.ink, 'center', 'bold');
    this.text('Run 900 m to the forest gate.', FIELD.width / 2, 230, 24, PALETTE.ink, 'center', 'bold');
    this.text('Dodge the oven and the carving knife!', FIELD.width / 2, 264, 24, PALETTE.ink, 'center', 'bold');
    this.panel(340, 320, 600, 210, 'rgba(58, 36, 16, 0.78)');
    this.text('HOW TO PLAY', FIELD.width / 2, 352, 28, PALETTE.gold, 'center', 'bold');
    this.text('← → / A D  run      ↑ / W / SPACE  jump', FIELD.width / 2, 392, 24, PALETTE.paper, 'center', 'bold');
    this.text('SHIFT or CLICK  dash      ↓ in a bush  hide', FIELD.width / 2, 426, 24, PALETTE.paper, 'center', 'bold');
    this.text('Grab corn for points. Hide when the farmer spots you.', FIELD.width / 2, 460, 24, PALETTE.paper, 'center', 'bold');
    this.text('Three hits and you are dinner. Reach the gate and you are free!', FIELD.width / 2, 494, 24, PALETTE.paper, 'center', 'bold');
    const pulse = 0.7 + 0.3 * Math.sin(game.time * 4);
    ctx.globalAlpha = pulse;
    this.text('PRESS ENTER OR CLICK TO START', FIELD.width / 2, 600, 36, PALETTE.paper, 'center', 'bold');
    ctx.globalAlpha = 1;
  }

  drawEndScreen(ctx, game, escaped) {
    const turkey = game.turkey;
    if (escaped) {
      this.drawSky(ctx, game);
      this.drawSunAndClouds(ctx, game);
      this.drawHills(ctx, game);
      this.drawGround(ctx, game);
      this.drawEscapeGate(ctx, game);
      const fake = {
        x: FIELD.width / 2 - 60,
        y: FIELD.groundY,
        facing: 1,
        onGround: true,
        stepPhase: game.time * 4,
        invuln: 0,
        isDashing: true,
      };
      this.drawTurkey(ctx, fake, 0, game.time);
    } else {
      ctx.fillStyle = '#2a1608';
      ctx.fillRect(0, 0, FIELD.width, FIELD.height);
      // The farmer holds the turkey up by its feet, high beside his head.
      const fakeFarmer = {
        x: 440,
        y: FIELD.groundY,
        facing: 1,
        state: 'search',
        stepPhase: 0,
      };
      this.drawFarmer(ctx, fakeFarmer, 0, game.time);
      const fake = {
        x: 560,
        y: FIELD.groundY - 200,
        facing: -1,
        onGround: false,
        stepPhase: 0,
        invuln: 0,
        isDashing: false,
      };
      ctx.save();
      ctx.translate(560, FIELD.groundY - 200);
      ctx.rotate(Math.PI);
      ctx.translate(-560, -(FIELD.groundY - 200));
      this.drawTurkey(ctx, fake, 0, game.time);
      ctx.restore();
    }
    this.panel(240, 90, 800, 330, 'rgba(255, 246, 224, 0.95)');
    if (escaped) {
      this.text('ESCAPED!', FIELD.width / 2, 150, 72, PALETTE.alertGreen, 'center', 'bold');
      this.text('Tom the turkey slipped past the farmer,', FIELD.width / 2, 214, 26, PALETTE.ink, 'center', 'bold');
      this.text('dodged the oven and the carving knife —', FIELD.width / 2, 246, 26, PALETTE.ink, 'center', 'bold');
      this.text('and is free in the forest. Happy Thanksgiving!', FIELD.width / 2, 278, 26, PALETTE.ink, 'center', 'bold');
    } else {
      this.text('CAUGHT!', FIELD.width / 2, 150, 72, PALETTE.alertRed, 'center', 'bold');
      this.text('The farmer got you. Thanksgiving dinner', FIELD.width / 2, 214, 26, PALETTE.ink, 'center', 'bold');
      this.text('is served — unless you run again, faster.', FIELD.width / 2, 246, 26, PALETTE.ink, 'center', 'bold');
      this.text('Tip: hide in a bush, or dash past him.', FIELD.width / 2, 278, 26, PALETTE.ink, 'center', 'bold');
    }
    this.text(`SCORE  ${game.finalScore}`, FIELD.width / 2, 330, 34, PALETTE.ink, 'center', 'bold');
    this.text(
      `Distance ${game.finalDistanceM} m   •   Corn ${turkey.corn}   •   Lives left ${Math.max(0, turkey.lives)}`,
      FIELD.width / 2,
      372,
      24,
      PALETTE.ink,
      'center',
      'bold',
    );
    const pulse = 0.7 + 0.3 * Math.sin(game.time * 4);
    ctx.globalAlpha = pulse;
    this.text('PRESS R OR ENTER TO RUN AGAIN', FIELD.width / 2, 668, 32, PALETTE.paper, 'center', 'bold');
    ctx.globalAlpha = 1;
  }

  // ---------- main draw ----------

  draw(game) {
    const ctx = this.ctx;
    this.clear();
    if (game.state === 'title') {
      this.drawTitle(ctx, game);
      return;
    }
    if (game.state === 'caught') {
      this.drawEndScreen(ctx, game, false);
      return;
    }
    if (game.state === 'escaped') {
      this.drawEndScreen(ctx, game, true);
      return;
    }
    // Play.
    const cam = game.world.cameraX;
    this.drawSky(ctx, game);
    this.drawSunAndClouds(ctx, game);
    this.drawKitchenWall(ctx, game);
    this.drawHills(ctx, game);
    this.drawGround(ctx, game);
    this.drawEscapeGate(ctx, game);
    for (const prop of game.world.props) this.drawProp(ctx, prop, cam);
    for (const bush of game.world.bushes) this.drawBush(ctx, bush, cam, false);
    for (const cob of game.hazards.corn) this.drawCorn(ctx, cob, cam, game.time);
    for (const oven of game.hazards.ovens) this.drawOven(ctx, oven, cam, game.time);
    for (const knife of game.hazards.swingingKnives) {
      if (game.stageName === 'KITCHEN') this.drawSwingingKnife(ctx, knife, game.time, cam);
    }
    for (const knife of game.hazards.fallingKnives) this.drawFallingKnife(ctx, knife, cam);
    this.drawTurkey(ctx, game.turkey, cam, game.time);
    if (game.turkey.hidden) {
      const bush = game.world.bushAt(game.turkey.x, game.turkey.y);
      if (bush) this.drawBush(ctx, bush, cam, true);
    }
    this.drawFarmer(ctx, game.farmer, cam, game.time);
    this.drawHud(ctx, game);
    this.drawBanner(ctx, game);
  }
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function cloud(ctx, x, y, scale) {
  ctx.beginPath();
  ctx.arc(x, y, 26 * scale, 0, Math.PI * 2);
  ctx.arc(x + 26 * scale, y - 8 * scale, 22 * scale, 0, Math.PI * 2);
  ctx.arc(x + 52 * scale, y, 24 * scale, 0, Math.PI * 2);
  ctx.fill();
}
