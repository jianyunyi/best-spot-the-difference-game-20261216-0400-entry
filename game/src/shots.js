// THE PAPER ZOO — deterministic screenshot fixtures built through real game transitions.
import { createScene } from './scenes.js';
import { createGameState, markDifference, tickState, useHint } from './state.js';
import { createEffects, showWrong, showCraneReward } from './effects.js';

const STAGES = {
  cover: { level: 3, count: 8, finds: 4, seconds: 48 },
  aquarium: { level: 7, count: 10, finds: 7, seconds: 17 },
  aviary: { level: 9, count: 11, finds: 6, seconds: 35 },
  victory: { level: 9, count: 11, finds: 11, seconds: 52 },
};

export function stageShot(app, name, seed) {
  const stage = STAGES[name];
  if (!stage) return false;
  const scene = createScene(stage.level, seed, { count: stage.count });
  const game = createGameState(scene);
  app.game = game;
  app.effects = createEffects(seed);
  app.screen = 'playing';
  app.shot = name;
  app.uiTime = 2.5;
  app.selectedLevel = stage.level;
  const targets = scene.differences.slice(0, stage.finds);
  if (name === 'aviary') {
    const golden = scene.differences.find(d => d.golden);
    if (golden && !targets.includes(golden)) targets[targets.length - 1] = golden;
  }
  for (const difference of targets) {
    tickState(game, 1.5);
    markDifference(game, difference.id);
  }
  game.remaining = stage.seconds;
  game.elapsed = scene.timeLimit - stage.seconds;
  game.combo = name === 'cover' ? 3 : name === 'aquarium' ? 4 : 5;
  game.bestCombo = Math.max(game.bestCombo, game.combo);
  app.keyboardAim = false;
  app.activePanel = 0;
  app.lens = name === 'cover';
  // The cover studies the giraffe's head and a sky butterfly above the canopy.
  // Its rim clears all four discoveries and the central 200×160 viewing area.
  app.aim = { x: 288, y: 84 };
  if (name === 'aquarium') {
    useHint(game);
    if (game.hint) game.hint.age = 1.6;
    game.timerPill = { text: '−5s', color: '#ff6352', ttl: 2 };
    showWrong(app.effects, 353, 447);
    app.effects.shake = 0;
    app.effects.crosses[0].life = 0.4;
  }
  if (name === 'aviary') {
    game.timerPill = { text: '+5s', color: '#ffc83d', ttl: 2 };
    game.goldenFound = true;
    game.comboPill = 2;
    showCraneReward(app.effects, scene.differences.find(d => d.golden));
    app.effects.rewards[0].life = 0.8;
  }
  if (name === 'victory') {
    game.status = 'won';
    game.mistakes = 0;
    game.hints = 3;
    app.screen = 'victory';
    app.progress.endlessUnlocked = true;
  }
  return true;
}
