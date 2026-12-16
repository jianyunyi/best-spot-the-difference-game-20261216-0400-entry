// THE PAPER ZOO — keeper scoring, closing bell, rewards, and guarded progress.
import { RULES, SAVE_KEY } from './config.js';
import { hintRegion } from './differences.js';

export function createGameState(scene, options = {}) {
  return {
    scene,
    found: [],
    remaining: scene.timeLimit,
    elapsed: 0,
    score: 0,
    combo: 0,
    bestCombo: 0,
    lastFindTime: -Infinity,
    mistakes: 0,
    hints: RULES.hintsPerLevel,
    status: 'playing',
    hint: null,
    timerPill: null,
    comboPill: 0,
    goldenFound: false,
    endless: Boolean(options.endless),
    depth: Math.max(0, options.depth || 0),
    wonBonus: 0,
    history: [],
  };
}

export function countRemaining(state) {
  return state.scene.differences.length - state.found.length;
}

function recordEvent(state, event) {
  state.history.push({ ...event, elapsed: state.elapsed });
  return event;
}

function closeBell(state) {
  state.remaining = 0;
  state.combo = 0;
  state.status = 'lost';
  state.hint = null;
}

export function markDifference(state, id) {
  if (state.status !== 'playing') return { type: 'inactive' };
  if (id && state.found.includes(id)) return { type: 'duplicate' };
  const difference = state.scene.differences.find(candidate => candidate.id === id);
  if (!difference) {
    state.mistakes += 1;
    state.combo = 0;
    state.remaining = Math.max(0, state.remaining - RULES.missPenalty);
    state.timerPill = { text: '-5s', color: 'red', ttl: 1.4 };
    state.comboPill = 0;
    if (state.remaining === 0) closeBell(state);
    return recordEvent(state, { type: 'wrong', points: 0, combo: 0 });
  }
  const gap = state.elapsed - state.lastFindTime;
  const rapid = Number.isFinite(state.lastFindTime) && gap <= RULES.rapidWindow;
  state.combo = gap <= RULES.comboWindow
    ? Math.min(RULES.maxCombo, state.combo + 1)
    : 1;
  state.bestCombo = Math.max(state.bestCombo, state.combo);
  state.lastFindTime = state.elapsed;
  const points = RULES.basePoints * state.combo + (rapid ? RULES.rapidBonus : 0);
  state.score += points;
  state.found.push(difference.id);
  if (state.hint?.targetId === difference.id) state.hint = null;
  if (rapid) state.comboPill = 2;
  if (difference.golden) {
    state.remaining += RULES.craneReward;
    state.goldenFound = true;
    state.timerPill = { text: '+5s', color: 'gold', ttl: 2.2 };
  }
  const event = {
    type: 'correct',
    difference,
    points,
    combo: state.combo,
    golden: difference.golden,
    rapid,
  };
  if (countRemaining(state) === 0) {
    state.status = 'won';
    state.hint = null;
    state.wonBonus = Math.round(state.remaining * 10);
    state.score += state.wonBonus;
    event.type = 'win';
    event.timeBonus = state.wonBonus;
  }
  return recordEvent(state, event);
}

export function tickState(state, dt) {
  if (state.status !== 'playing') return null;
  const delta = Number.isFinite(dt) ? Math.max(0, dt) : 0;
  state.elapsed += delta;
  state.remaining = Math.max(0, state.remaining - delta);
  if (state.timerPill) {
    state.timerPill.ttl -= delta;
    if (state.timerPill.ttl <= 0) state.timerPill = null;
  }
  state.comboPill = Math.max(0, state.comboPill - delta);
  if (state.combo && state.elapsed - state.lastFindTime > RULES.comboWindow) {
    state.combo = 0;
  }
  if (state.hint) {
    state.hint.age += delta;
    if (state.hint.age >= RULES.hintLifetime) {
      state.hint = null;
    } else {
      // Keep the target and its offset stable while the circle narrows.
      const selectionFound = state.hint.selectionFound || state.found;
      const hint = hintRegion(state.scene, selectionFound, state.hint.seed, state.hint.age);
      state.hint = { ...hint, seed: state.hint.seed, selectionFound };
    }
  }
  if (state.remaining <= 0) {
    closeBell(state);
    return recordEvent(state, { type: 'timeout' });
  }
  return null;
}

export function useHint(state) {
  if (state.status !== 'playing' || state.hints <= 0 || countRemaining(state) <= 0) {
    return null;
  }
  const seed = state.scene.seed + state.hints * 277;
  const region = hintRegion(state.scene, state.found, seed);
  state.hints -= 1;
  state.score = Math.max(0, state.score - RULES.hintCost);
  state.hint = { ...region, seed, selectionFound: state.found.slice() };
  state.history.push({ type: 'hint', targetId: region.targetId, elapsed: state.elapsed });
  return state.hint;
}

export function accuracy(state) {
  const attempts = state.found.length + state.mistakes;
  return attempts === 0 ? 100 : Math.round(state.found.length / attempts * 100);
}

export function starsFor(state) {
  if (state.status !== 'won') return 0;
  const precision = accuracy(state);
  const hintsUsed = RULES.hintsPerLevel - state.hints;
  if (precision >= 90 && hintsUsed <= 1 && state.remaining >= 15) return 3;
  if (precision >= 65 && hintsUsed <= 2) return 2;
  return 1;
}

export function defaultProgress() {
  return {
    version: 1,
    unlocked: 0,
    best: {},
    endlessUnlocked: false,
    endlessBest: 0,
    endlessDepth: 0,
    muted: false,
    seed: 7,
  };
}

function boundedInteger(value, minimum, maximum, fallback) {
  return Number.isFinite(value)
    ? Math.max(minimum, Math.min(maximum, Math.floor(value)))
    : fallback;
}

export function sanitizeProgress(source) {
  const clean = defaultProgress();
  if (!source || typeof source !== 'object' || Array.isArray(source)) return clean;
  clean.unlocked = boundedInteger(source.unlocked, 0, 11, 0);
  clean.endlessUnlocked = Boolean(source.endlessUnlocked);
  clean.endlessBest = boundedInteger(source.endlessBest, 0, 999999999, 0);
  clean.endlessDepth = boundedInteger(source.endlessDepth, 0, 999999, 0);
  clean.muted = Boolean(source.muted);
  clean.seed = boundedInteger(source.seed, 0, 4294967295, 7);
  if (source.best && typeof source.best === 'object') {
    for (let index = 0; index < 12; index += 1) {
      const best = source.best[index];
      if (!best || typeof best !== 'object') continue;
      clean.best[index] = {
        stars: boundedInteger(best.stars, 0, 3, 0),
        score: boundedInteger(best.score, 0, 999999999, 0),
        accuracy: boundedInteger(best.accuracy, 0, 100, 0),
        bestCombo: boundedInteger(best.bestCombo, 0, 5, 0),
      };
    }
  }
  return clean;
}

export function loadProgress(storage) {
  try {
    const target = storage === undefined ? globalThis.localStorage : storage;
    const text = target?.getItem(SAVE_KEY);
    return text ? sanitizeProgress(JSON.parse(text)) : defaultProgress();
  } catch {
    return defaultProgress();
  }
}

export function saveProgress(progress, storage) {
  try {
    const target = storage === undefined ? globalThis.localStorage : storage;
    target?.setItem(SAVE_KEY, JSON.stringify(sanitizeProgress(progress)));
    return Boolean(target);
  } catch {
    return false;
  }
}

export function completeLevel(progress, state) {
  const next = sanitizeProgress(progress);
  if (state.status !== 'won') return next;
  if (state.endless) {
    next.endlessBest = Math.max(next.endlessBest, state.score);
    next.endlessDepth = Math.max(next.endlessDepth, state.depth + 1);
    return next;
  }
  const index = state.scene.index;
  const old = next.best[index] || { stars: 0, score: 0, accuracy: 0, bestCombo: 0 };
  next.best[index] = {
    stars: Math.max(old.stars, starsFor(state)),
    score: Math.max(old.score, state.score),
    accuracy: Math.max(old.accuracy, accuracy(state)),
    bestCombo: Math.max(old.bestCombo, state.bestCombo),
  };
  next.unlocked = Math.max(next.unlocked, Math.min(11, index + 1));
  if (index === 11) next.endlessUnlocked = true;
  return next;
}
