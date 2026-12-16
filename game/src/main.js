// THE PAPER ZOO — application screens, real-time hunt loop, and local progression.
import { WIDTH, HEIGHT } from './config.js';
import { createScene, createEndlessScene } from './scenes.js';
import { hitTestDifference, foundTargetAt } from './differences.js';
import {
  createGameState, markDifference, tickState, useHint,
  loadProgress, saveProgress, completeLevel,
} from './state.js';
import { bindInput } from './input.js';
import { renderPanels } from './render-panels.js';
import { renderHUD, renderFooter, renderScreen } from './render-ui.js';
import { createEffects, celebrateFind, showWrong, updateEffects } from './effects.js';
import { PaperAudio } from './audio.js';
import { stageShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d', { alpha: false });
const statusLine = document.getElementById('status');
const query = new URLSearchParams(location.search);
const parsedSeed = Number(query.get('seed') || 7);
const seed = Number.isFinite(parsedSeed) ? parsedSeed >>> 0 : 7;
const progress = loadProgress();
const app = {
  screen: 'title',
  game: createGameState(createScene(0, seed)),
  progress,
  seed,
  selectedLevel: Math.min(11, progress.unlocked || 0),
  endlessDepth: 0,
  effects: createEffects(seed),
  buttons: [],
  hover: { x: -1, y: -1 },
  aim: { x: 288, y: 250 },
  keyboardAim: false,
  focusedButton: -1,
  activePanel: 0,
  lens: false,
  muted: !!progress.muted,
  uiTime: 0,
  shot: null,
};

const audio = new PaperAudio(app.muted);
let lastFrame = null;
let lastAnnouncement = '';

function announce(text) {
  if (text === lastAnnouncement) return;
  lastAnnouncement = text;
  statusLine.textContent = text;
}

function thaw() {
  if (!app.shot) return;
  app.shot = null;
  lastFrame = null;
}

function showScreen(screen) {
  app.screen = screen;
  app.focusedButton = -1;
  app.hover = { x: -1, y: -1 };
  audio.ui();
}

function previewLevel(index) {
  app.selectedLevel = Math.max(0, Math.min(11, index));
  app.endlessDepth = 0;
  app.game = createGameState(createScene(app.selectedLevel, app.seed));
  app.effects = createEffects(app.seed + app.selectedLevel);
  app.lens = false;
  showScreen('intro');
}

function startHunt() {
  app.game.status = 'playing';
  app.aim = { x: 288, y: 250 };
  app.keyboardAim = false;
  audio.lastTick = -1;
  showScreen('playing');
  announce(`${app.game.scene.title}. Find ${app.game.scene.differences.length} differences. Click either picture.`);
}

function beginEndless(depth = 1) {
  app.endlessDepth = depth;
  const scene = createEndlessScene(app.seed, depth);
  app.game = createGameState(scene, { endless: true, depth });
  app.effects = createEffects(app.seed + depth * 13);
  app.lens = false;
  showScreen('intro');
}

function finishHunt() {
  if (app.game.status === 'won') {
    if (!app.game.endless && app.endlessDepth === 0) {
      const updated = completeLevel(app.progress, app.game);
      if (updated) app.progress = updated;
      saveProgress(app.progress);
    }
    app.lens = false;
    showScreen('victory');
    audio.victory();
    announce(`Enclosure clear. Score ${app.game.score}. All differences found.`);
  } else if (app.game.status === 'lost') {
    app.lens = false;
    showScreen('defeat');
    audio.defeat();
    announce('The closing bell rang. Ghost circles reveal the changes. Retry to hunt again.');
  }
}

function mark(x, y) {
  if (app.screen !== 'playing') return;
  thaw();
  const game = app.game;
  const difference = hitTestDifference(game.scene, game.found, x, y);
  // Re-clicking a gold marker is harmless and keeps the hunt fair.
  if (!difference && foundTargetAt(game.scene, game.found, x, y)) return;
  const event = markDifference(game, difference?.id ?? null);
  if (event.type === 'correct' || event.type === 'win') {
    celebrateFind(app.effects, difference, event.points, game.combo);
    audio.find(game.combo, difference.golden);
    announce(`${difference.label}. ${game.found.length} found, ${game.scene.differences.length - game.found.length} remain.`);
  } else if (event.type === 'wrong') {
    showWrong(app.effects, x, y);
    audio.wrong();
    announce('Same fold. Five seconds lost.');
  }
  finishHunt();
}

function action(name, value) {
  thaw();
  switch (name) {
    case 'play':
    case 'continue':
      previewLevel(Math.min(11, app.progress.unlocked || 0));
      break;
    case 'level':
      if (Number(value) <= app.progress.unlocked) previewLevel(Number(value));
      break;
    case 'start':
      startHunt();
      break;
    case 'map':
      app.lens = false;
      showScreen('map');
      break;
    case 'title':
      showScreen('title');
      break;
    case 'endless':
      beginEndless();
      break;
    case 'next':
      if (app.endlessDepth > 0) beginEndless(app.endlessDepth + 1);
      else if (app.game.scene.index >= 11) showScreen('map');
      else previewLevel(app.game.scene.index + 1);
      break;
    case 'retry':
      if (app.endlessDepth > 0) beginEndless(app.endlessDepth);
      else previewLevel(app.game.scene.index);
      break;
    case 'pause':
      if (app.screen === 'playing') showScreen('paused');
      break;
    case 'resume':
      if (app.screen === 'paused' || app.screen === 'help') showScreen('playing');
      break;
    case 'help':
      app.helpReturn = app.screen;
      showScreen('help');
      break;
    case 'back':
      showScreen(app.helpReturn || 'title');
      break;
    case 'hint': {
      if (app.screen !== 'playing') break;
      const region = useHint(app.game);
      if (region) {
        audio.hint();
        announce('A paper shimmer narrows the search. Hint costs 75 points.');
      }
      break;
    }
    case 'lens':
      app.lens = !app.lens;
      audio.ui();
      break;
    case 'mute':
      app.muted = !app.muted;
      app.progress.muted = app.muted;
      saveProgress(app.progress);
      audio.setMuted(app.muted);
      announce(app.muted ? 'Sound muted.' : 'Sound on.');
      break;
  }
}

const updateInput = bindInput(canvas, app, {
  action,
  mark,
  unlock: () => audio.unlock(),
});

document.addEventListener('visibilitychange', () => {
  if (document.hidden && app.screen === 'playing' && !app.shot) showScreen('paused');
});

function paintBackground() {
  ctx.fillStyle = '#123638';
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  // Fixed paper fibers, not frame-dependent noise.
  ctx.strokeStyle = 'rgba(255,243,214,.022)';
  ctx.lineWidth = 1;
  for (let y = 6; y < HEIGHT; y += 17) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(WIDTH, y + 3);
    ctx.stroke();
  }
}

function render() {
  app.buttons = [];
  paintBackground();
  renderPanels(ctx, app);
  if (['playing', 'paused', 'defeat'].includes(app.screen)) {
    renderHUD(ctx, app);
    renderFooter(ctx, app);
  }
  renderScreen(ctx, app);
  if (!window.__paperzoo) window.__paperzoo = { ready: true, state: app };
  else window.__paperzoo.ready = true;
}

function frame(timestamp) {
  const dt = lastFrame === null ? 0 : Math.min(0.05, (timestamp - lastFrame) / 1000);
  lastFrame = timestamp;
  if (!app.shot) {
    app.uiTime += dt;
    updateInput(dt);
    if (app.screen === 'playing') {
      tickState(app.game, dt);
      audio.tick(app.game.remaining);
      updateEffects(app.effects, dt);
      finishHunt();
    }
  }
  render();
  requestAnimationFrame(frame);
}

stageShot(app, query.get('shot'), seed);
requestAnimationFrame(frame);
