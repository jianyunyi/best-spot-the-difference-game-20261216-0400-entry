// THE PAPER ZOO — shared dimensions, colors, and keeper rules.
export const WIDTH = 1280;
export const HEIGHT = 720;
export const SCENE_W = 576;
export const SCENE_H = 500;
export const PANELS = Object.freeze([
  Object.freeze({ x: 24, y: 88, w: 600, h: 480 }),
  Object.freeze({ x: 656, y: 88, w: 600, h: 480 }),
]);

export const COLORS = Object.freeze({
  ink: '#123638',
  dark: '#0C282E',
  cream: '#FFF3D6',
  paper: '#F5E8CC',
  gold: '#FFC83D',
  green: '#2FBF71',
  red: '#E8443A',
  purple: '#8E5CF0',
  amber: '#FFBE53',
  muted: '#B3CBC2',
});

export const RULES = Object.freeze({
  basePoints: 150,
  rapidBonus: 75,
  comboWindow: 8,
  rapidWindow: 3,
  maxCombo: 5,
  missPenalty: 5,
  craneReward: 5,
  hintCost: 75,
  hintsPerLevel: 3,
  hintLifetime: 5,
  minimumSpacing: 80,
  edgeMargin: 24,
  maxPerCell: 2,
});

export const SAVE_KEY = 'paper-zoo-keeper-v1';
export const DIFFICULTY_COLORS = Object.freeze({
  NORMAL: COLORS.green,
  HARD: COLORS.red,
  EXPERT: COLORS.purple,
});

export const CHAPTERS = Object.freeze([
  { name: 'Paper Savanna', short: 'SAVANNA', color: '#E6AA49' },
  { name: 'Ink Aquarium', short: 'AQUARIUM', color: '#69C8BE' },
  { name: 'Starlit Aviary', short: 'AVIARY', color: '#BDA5F2' },
]);
