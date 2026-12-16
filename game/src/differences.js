// THE PAPER ZOO — one-field paper mutations, fair targets, and regional hints.
import { PANELS, RULES, SCENE_W, SCENE_H } from './config.js';
import { mulberry32, hashSeed } from './rng.js';

export const MUTATION_FIELDS = Object.freeze({
  missing: 'hidden',
  color: 'color',
  extra: 'hidden',
  moved: 'x',
  count: 'count',
  flipped: 'flip',
  pattern: 'pattern',
  fold: 'crease',
  shadow: 'shadow',
  size: 'size',
  eye: 'eye',
  letter: 'letter',
});

export function applyDifferences(objects, differences) {
  const patches = new Map();
  for (const difference of differences) {
    const field = MUTATION_FIELDS[difference.type];
    if (!field) throw new Error(`Unknown paper mutation: ${difference.type}`);
    if (Object.keys(difference.patch).length !== 1 || !(field in difference.patch)) {
      throw new Error(`Mutation ${difference.id} must change only ${field}`);
    }
    if (patches.has(difference.objectId)) {
      throw new Error(`Two mutations target ${difference.objectId}`);
    }
    patches.set(difference.objectId, difference.patch);
  }
  return objects.map(object => ({ ...object, ...(patches.get(object.id) || {}) }));
}

export function panelPoint(screenX, screenY) {
  for (let index = 0; index < PANELS.length; index += 1) {
    const panel = PANELS[index];
    if (screenX >= panel.x && screenX <= panel.x + panel.w &&
        screenY >= panel.y && screenY <= panel.y + panel.h) {
      return {
        x: (screenX - panel.x) * SCENE_W / panel.w,
        y: (screenY - panel.y) * SCENE_H / panel.h,
        panel: index,
      };
    }
  }
  return null;
}

export function hitTestDifference(scene, found, x, y) {
  const seen = found instanceof Set ? found : new Set(found);
  let nearest = null;
  let distance = Infinity;
  for (const difference of scene.differences) {
    if (seen.has(difference.id)) continue;
    const originalDistance = Math.hypot(x - difference.x, y - difference.y);
    const movedDistance = difference.type === 'moved'
      ? Math.hypot(x - difference.patch.x, y - difference.y)
      : originalDistance;
    const targetDistance = Math.min(originalDistance, movedDistance);
    if (targetDistance <= difference.radius && targetDistance < distance) {
      nearest = difference;
      distance = targetDistance;
    }
  }
  if (nearest) return nearest;
  // Center targets get priority where silhouettes overlap. A changed animal
  // must also accept its head, tail, or foot: those are the visible answer.
  return scene.differences.find(difference =>
    !seen.has(difference.id) && targetContains(scene, difference, x, y)
  ) || null;
}

const SILHOUETTE_CIRCLES = Object.freeze({
  giraffe: [[0, 13, 43], [24, -47, 22], [26, -87, 22], [42, -108, 25], [-23, 59, 18], [18, 59, 18]],
  elephant: [[-16, -7, 61], [51, -1, 38], [71, 32, 25], [-41, 43, 21], [22, 42, 21]],
  zebra: [[-6, -7, 55], [39, -43, 25], [54, -69, 29], [-37, 44, 20], [25, 44, 20]],
  flamingo: [[-4, 0, 34], [19, -37, 16], [25, -75, 23], [-5, 45, 17], [17, 48, 19]],
  whale: [[-13, -4, 73], [89, -4, 35], [119, -7, 27], [6, -57, 30]],
  turtle: [[0, 0, 40], [48, 1, 24], [-32, 25, 20], [15, 29, 21]],
  jellyfish: [[0, -10, 42], [-22, 37, 23], [0, 42, 25], [22, 37, 23]],
  owl: [[0, 0, 43], [0, 35, 33]],
  peacock: [[0, -29, 65], [-51, -21, 30], [51, -21, 30], [0, 29, 31]],
  tree: [[-44, -43, 37], [0, -56, 49], [47, -39, 37], [0, 13, 26]],
  perch: [[-39, 0, 25], [0, 0, 27], [43, -8, 27], [-11, 24, 18]],
  moon: [[0, 0, 46]],
});

export function targetContains(scene, difference, x, y) {
  const object = scene.objects.find(candidate => candidate.id === difference.objectId);
  if (!object) return false;
  const scale = (object.s || 1) * (object.size || 1);
  const origins = difference.type === 'moved' ? [object.x, difference.patch.x] : [object.x];
  const circles = difference.type === 'eye' && object.kind === 'owl'
    ? [[-15, -11, 22], [15, -11, 22]]
    : difference.type === 'pattern' && object.kind === 'peacock'
      ? [[0, -34, 64], [-51, -21, 29], [51, -21, 29]]
      : SILHOUETTE_CIRCLES[object.kind];
  if (!circles) return false;
  for (const origin of origins) {
    const angle = -(object.rotation || 0);
    const dx = (x - origin) / scale;
    const dy = (y - object.y) / scale;
    let localX = dx * Math.cos(angle) - dy * Math.sin(angle);
    const localY = dx * Math.sin(angle) + dy * Math.cos(angle);
    if (object.flip) localX *= -1;
    if (circles.some(([cx, cy, radius]) => Math.hypot(localX - cx, localY - cy) <= radius)) {
      return true;
    }
    if (difference.type === 'flipped' &&
        circles.some(([cx, cy, radius]) => Math.hypot(-localX - cx, localY - cy) <= radius)) {
      return true;
    }
  }
  return false;
}

export function foundTargetAt(scene, found, x, y) {
  const seen = new Set(found);
  return scene.differences.find(difference =>
    seen.has(difference.id) &&
    (Math.hypot(x - difference.x, y - difference.y) <= difference.radius + 5 ||
      targetContains(scene, difference, x, y))
  ) || null;
}

export function hintRegion(scene, found, seed, age = 0) {
  const seen = new Set(found);
  const available = scene.differences.filter(difference => !seen.has(difference.id));
  if (!available.length) return null;
  const random = mulberry32(hashSeed(`${scene.seed}:${seed}:hint:${found.length}`));
  const target = available[Math.floor(random() * available.length)];
  const radius = Math.max(46, 96 - Math.min(5, Math.max(0, age)) * 10);
  // An offset center keeps the hint regional even at its narrowest point.
  const angle = random() * Math.PI * 2;
  const offset = 16 + random() * 10;
  let x = Math.max(radius, Math.min(SCENE_W - radius,
    target.x + Math.cos(angle) * offset));
  const y = Math.max(radius, Math.min(SCENE_H - radius,
    target.y + Math.sin(angle) * offset));
  if (Math.hypot(x - target.x, y - target.y) < 12) {
    const direction = target.x < SCENE_W / 2 ? 1 : -1;
    x = Math.max(radius, Math.min(SCENE_W - radius, target.x + direction * 26));
  }
  // A clamped edge hint grows enough to retain its intended target.
  const containingRadius = Math.max(radius, Math.hypot(x - target.x, y - target.y) + 8);
  return { x, y, radius: containingRadius, targetId: target.id, age };
}

export function validateScene(scene) {
  const errors = [];
  const ids = new Set(scene.objects.map(object => object.id));
  if (ids.size !== scene.objects.length) errors.push('Object IDs are not unique');
  if (scene.objects.length < 50 || scene.objects.length > 90) {
    errors.push(`Expected 50–90 objects, got ${scene.objects.length}`);
  }
  if (scene.differences.length < 5 || scene.differences.length > 12) {
    errors.push('Difference count must be between 5 and 12');
  }
  const cells = new Map();
  const targets = new Set();
  for (const difference of scene.differences) {
    if (!ids.has(difference.objectId)) errors.push(`Missing object ${difference.objectId}`);
    if (targets.has(difference.objectId)) errors.push(`Duplicate target ${difference.objectId}`);
    targets.add(difference.objectId);
    if (difference.x < RULES.edgeMargin || difference.y < RULES.edgeMargin ||
        difference.x > SCENE_W - RULES.edgeMargin ||
        difference.y > SCENE_H - RULES.edgeMargin) {
      errors.push(`${difference.id} is too close to the frame`);
    }
    const cell = `${Math.floor(difference.x / (SCENE_W / 3))},${Math.floor(difference.y / (SCENE_H / 3))}`;
    cells.set(cell, (cells.get(cell) || 0) + 1);
    if (cells.get(cell) > RULES.maxPerCell) errors.push(`Crowded difference cell ${cell}`);
    const field = MUTATION_FIELDS[difference.type];
    const keys = Object.keys(difference.patch);
    if (!field || keys.length !== 1 || keys[0] !== field) {
      errors.push(`${difference.id} is not a one-field mutation`);
    }
    const object = scene.objects.find(candidate => candidate.id === difference.objectId);
    if (object && difference.patch[field] === object[field]) {
      errors.push(`${difference.id} makes no change`);
    }
    if (object && difference.type === 'moved' && Math.abs(difference.patch.x - object.x) < 12) {
      errors.push(`${difference.id} moves less than 12px`);
    }
    if (object && difference.type === 'size' && Math.abs(difference.patch.size - object.size) < 0.18) {
      errors.push(`${difference.id} resizes less than 18%`);
    }
  }
  for (let first = 0; first < scene.differences.length; first += 1) {
    for (let second = first + 1; second < scene.differences.length; second += 1) {
      const a = scene.differences[first];
      const b = scene.differences[second];
      if (Math.hypot(a.x - b.x, a.y - b.y) < RULES.minimumSpacing) {
        errors.push(`${a.id} and ${b.id} are less than 80px apart`);
      }
    }
  }
  if (scene.chapter > 0 && scene.differences.filter(difference => difference.golden).length !== 1) {
    errors.push('Each later enclosure needs exactly one golden crane');
  }
  if (errors.length) throw new Error(`${scene.title}: ${errors.join('; ')}`);
  return true;
}
