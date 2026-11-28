// Turkey Run: Thanksgiving Escape — every tuning number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 612 };

// World length: the turkey must run 900 metres to reach the forest gate and escape.
// 40 pixels make one metre, so the escape gate sits at x = 36,000.
export const PX_PER_M = 40;
export const ESCAPE_DISTANCE_M = 900;
export const ESCAPE_X = ESCAPE_DISTANCE_M * PX_PER_M;
export const WORLD_WIDTH = ESCAPE_X + 1400;

export const TUNING = {
  turkeyRunSpeed: 275,
  turkeyAccel: 2400,
  turkeyFriction: 2000,
  turkeyJumpVelocity: -660,
  gravity: 1900,
  dashSpeed: 560,
  dashTime: 0.28,
  dashCooldown: 1.4,
  dashInvuln: 0.35,
  hurtInvuln: 1.6,
  knockback: 420,
  farmerPatrolSpeed: 95,
  farmerChaseSpeed: 308,
  farmerSearchSpeed: 135,
  farmerSightRange: 430,
  farmerCatchRadius: 50,
  farmerGrabPause: 0.9,
  ovenBurnInterval: 1.0,
  knifeFallSpeed: 980,
  knifeTelegraph: 0.65,
  cornScore: 100,
  scorePerMetre: 10,
  escapeBonus: 5000,
  lifeBonus: 1000,
  startLives: 3,
};

// The run grows harder in three stages: open farmyard, then the barnyard by the
// house, then the kitchen itself, where the ovens burn and the knives swing.
export const STAGES = [
  { name: 'FARMYARD', fromM: 0, toM: 350 },
  { name: 'BARNYARD', fromM: 350, toM: 650 },
  { name: 'KITCHEN', fromM: 650, toM: 900 },
];

export function stageAt(distanceM) {
  for (const stage of STAGES) {
    if (distanceM >= stage.fromM && distanceM < stage.toM) return stage;
  }
  return STAGES[STAGES.length - 1];
}

export const PALETTE = {
  // Autumn sky and light.
  skyTop: '#f7b733',
  skyMid: '#fc9a4b',
  skyLow: '#f27d4a',
  kitchenSkyTop: '#8a5a3b',
  kitchenSkyMid: '#a06a42',
  kitchenSkyLow: '#c98a52',
  sun: '#fff3b0',
  cloud: 'rgba(255, 244, 214, 0.85)',
  hillFar: '#c98f3f',
  hillNear: '#a86f2c',
  // Ground.
  grass: '#7da23c',
  grassDark: '#5f7f2e',
  dirt: '#b07a3e',
  dirtDark: '#8f5f2c',
  kitchenFloor: '#c9a06a',
  kitchenFloorDark: '#a87f4e',
  tileWall: '#e8cfa8',
  tileWallDark: '#d9b98a',
  // Props.
  barnRed: '#a63d2f',
  barnDark: '#7e2c22',
  fence: '#8a5a2b',
  hay: '#e0aa3e',
  pumpkin: '#e07b28',
  pumpkinDark: '#b85a14',
  bush: '#4c7a2e',
  bushDark: '#38611f',
  corn: '#ffd94d',
  cornHusk: '#6fae3e',
  // The turkey.
  turkeyBody: '#8a5a2b',
  turkeyBodyDark: '#6b4420',
  turkeyWing: '#5f3d1c',
  turkeyHead: '#d9a066',
  turkeyBeak: '#e8a13a',
  turkeyWattle: '#c93b2e',
  turkeyFeather: '#b4762f',
  turkeyFeatherTip: '#7a4a1c',
  // The farmer.
  farmerSkin: '#e8b98a',
  farmerShirt: '#4a7ab5',
  farmerOveralls: '#3a5a8a',
  farmerHat: '#d9c25a',
  farmerHatBand: '#8a5a2b',
  farmerBoots: '#5a3a1c',
  // Hazards.
  ovenBody: '#4a4a52',
  ovenDoor: '#2e2e36',
  ovenFire: '#ff7a1a',
  ovenGlow: 'rgba(255, 122, 26, 0.35)',
  knifeBlade: '#d9dee6',
  knifeHandle: '#6b4420',
  knifeRope: '#8a6a3a',
  // UI.
  ink: '#3a2410',
  paper: '#fff6e0',
  paperDark: '#f2dfae',
  alertRed: '#c93b2e',
  alertGreen: '#4c7a2e',
  gold: '#ffd94d',
};
