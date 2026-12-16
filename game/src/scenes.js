// THE PAPER ZOO — twelve authored enclosures and reproducible endless refoldings.
import { hashSeed, mulberry32, pick, shuffled } from './rng.js';
import { CHAPTERS } from './config.js';
import { MUTATION_FIELDS, validateScene } from './differences.js';

export const chapterNames = CHAPTERS.map(chapter => chapter.name);

export const SCENES = Object.freeze([
  { index: 0, chapter: 0, title: 'First Folds', subtitle: 'A keeper’s first morning', difficulty: 'NORMAL', diffCount: 5, timeLimit: 110 },
  { index: 1, chapter: 0, title: 'Acacia Assembly', subtitle: 'Something rustles in the paper grass', difficulty: 'NORMAL', diffCount: 6, timeLimit: 112 },
  { index: 2, chapter: 0, title: 'The Watering Hole', subtitle: 'Every fold has a twin', difficulty: 'NORMAL', diffCount: 7, timeLimit: 115 },
  { index: 3, chapter: 0, title: 'Golden Hour', subtitle: 'The crane has been busy', difficulty: 'NORMAL', diffCount: 7, timeLimit: 105 },
  { index: 4, chapter: 1, title: 'Below the Ink', subtitle: 'Follow the golden crane', difficulty: 'HARD', diffCount: 8, timeLimit: 125 },
  { index: 5, chapter: 1, title: 'Coral Cutouts', subtitle: 'Count the little things', difficulty: 'HARD', diffCount: 8, timeLimit: 118 },
  { index: 6, chapter: 1, title: 'Whale of a Fold', subtitle: 'Even the ocean can be refolded', difficulty: 'HARD', diffCount: 9, timeLimit: 120 },
  { index: 7, chapter: 1, title: 'Midnight Current', subtitle: 'A deeper shade of mischief', difficulty: 'HARD', diffCount: 10, timeLimit: 122 },
  { index: 8, chapter: 2, title: 'Moonlit Wings', subtitle: 'Watch the folds and their shadows', difficulty: 'EXPERT', diffCount: 10, timeLimit: 135 },
  { index: 9, chapter: 2, title: 'The Owl’s Secret', subtitle: 'Small changes under a paper moon', difficulty: 'EXPERT', diffCount: 11, timeLimit: 130 },
  { index: 10, chapter: 2, title: 'Peacock Constellation', subtitle: 'A thousand folds, twelve secrets', difficulty: 'EXPERT', diffCount: 12, timeLimit: 132 },
  { index: 11, chapter: 2, title: 'The Closing Bell', subtitle: 'One last hunt before the stars', difficulty: 'EXPERT', diffCount: 12, timeLimit: 125 },
]);

// These centers were placed by hand. They preserve quiet space around a find
// while distributing targets throughout the enclosure, including its corners.
export const ANCHORS = Object.freeze([
  [85, 80],
  [270, 65],
  [455, 88],
  [165, 155],
  [365, 155],
  [515, 205],
  [65, 265],
  [250, 260],
  [430, 310],
  [120, 410],
  [305, 420],
  [490, 425],
]);

function paperObject(id, kind, x, y, s, color, details = {}) {
  return {
    id,
    kind,
    x,
    y,
    s,
    color,
    flip: false,
    pattern: 0,
    count: 3,
    crease: 1,
    shadow: true,
    size: 1,
    eye: true,
    letter: 'A',
    hidden: false,
    rotation: 0,
    ...details,
  };
}

function anchorObject(slot, kind, scale, color, details = {}) {
  const [x, y] = ANCHORS[slot];
  return paperObject(`target-${slot}`, kind, x, y, scale, color, details);
}

function savannaObjects(variant) {
  return [
    paperObject('far-tree-left', 'tree', 42, 177, 0.58, '#9EAD79'),
    paperObject('far-tree-right', 'tree', 461, 176, 0.66, '#8C9C64'),
    paperObject('small-tree', 'tree', 330, 210, 0.48, '#91A576'),
    paperObject('back-flamingo', 'flamingo', 385, 260, 0.49, '#D48D83'),
    paperObject('back-zebra', 'zebra', 98, 305, 0.46, '#FFF3D6'),
    anchorObject(0, 'butterfly', 0.66, '#D6A74E'),
    anchorObject(1, 'butterfly', 0.53, '#D6A74E'),
    anchorObject(2, 'sun', 0.85, '#F2C55F'),
    anchorObject(3, 'tree', 1.03, '#6E8B3D'),
    anchorObject(4, 'leaf', 0.7, '#8B9C58'),
    anchorObject(5, 'crane', 0.55, '#E8C26E'),
    anchorObject(6, 'reed', 0.76, '#8E9F62'),
    anchorObject(7, 'giraffe', 1.4, '#E9A23B'),
    anchorObject(8, 'elephant', 1.02, '#9AA3A8'),
    anchorObject(9, 'zebra', 0.85, '#FFF3D6', { count: 6 }),
    anchorObject(10, 'flower', 0.8, '#E9AC53'),
    anchorObject(11, 'flamingo', 0.9, '#F27C8E'),
    paperObject('near-rock-a', 'rock', 379, 445, 0.62, '#B1AA83'),
    paperObject('near-rock-b', 'rock', 421, 461, 0.48, '#C4AE81'),
    paperObject('near-reeds', 'reed', 540, 420, 0.69, '#7A935D'),
    paperObject('near-flower', 'flower', 223, 454, 0.54, '#E9AC53'),
    paperObject('branch-leaf-a', 'leaf', 130, 196, 0.38, '#C4BC75'),
    paperObject('branch-leaf-b', 'leaf', 195, 199, 0.34, '#91A568'),
    paperObject('bank-grass', 'grass', 332, 358, 0.8, '#7C9C65'),
    paperObject('bank-rock', 'rock', 360, 340, 0.46, '#A9AA89'),
    paperObject('bank-flower', 'flower', 543, 298, 0.48, '#D3A65A'),
    paperObject('near-butterfly', 'butterfly', 42, 409, 0.4, '#D6A74E'),
    paperObject('keeper-sign', 'sign', 555, 358, 0.55, '#B89C65', { letter: String.fromCharCode(65 + variant) }),
  ];
}

function aquariumObjects(variant) {
  return [
    paperObject('far-coral-a', 'coral', 42, 355, 0.63, '#377E89'),
    paperObject('far-coral-b', 'coral', 541, 356, 0.73, '#317583'),
    paperObject('far-whale', 'whale', 315, 188, 0.34, '#37617D'),
    paperObject('far-fish-a', 'fish', 73, 185, 0.34, '#6B9A9C'),
    paperObject('far-fish-b', 'fish', 494, 283, 0.35, '#538F99'),
    anchorObject(0, 'bubble', 0.8, '#8BC7CF', { count: 3 }),
    anchorObject(1, 'boat', 0.8, '#F5F0E1'),
    anchorObject(2, 'jellyfish', 0.71, '#E7A3C9'),
    anchorObject(3, 'turtle', 0.65, '#5FAE7A'),
    anchorObject(4, 'crane', 0.59, '#FFC83D'),
    anchorObject(5, 'fish', 0.66, '#DE9E70'),
    anchorObject(6, 'coral', 0.78, '#F07F5C'),
    anchorObject(7, 'whale', 1.09, '#3E7FA8'),
    anchorObject(8, 'turtle', 0.86, '#5FAE7A'),
    anchorObject(9, 'shell', 0.92, '#C9A39C'),
    anchorObject(10, 'coral', 0.95, '#F07F5C'),
    anchorObject(11, 'fish', 0.8, '#DE9E70'),
    paperObject('floor-rock-a', 'rock', 207, 451, 0.76, '#426A77'),
    paperObject('floor-rock-b', 'rock', 396, 458, 0.65, '#4F7580'),
    paperObject('floor-shell-a', 'shell', 34, 460, 0.47, '#BAA49C'),
    paperObject('floor-shell-b', 'shell', 533, 466, 0.45, '#BAA49C'),
    paperObject('sea-grass-a', 'reed', 179, 421, 0.7, '#5E9D8F'),
    paperObject('sea-grass-b', 'reed', 457, 459, 0.65, '#5E9D8F'),
    paperObject('sea-grass-c', 'reed', 347, 399, 0.42, '#4A8D85'),
    paperObject('companion-fish', 'fish', 347, 318, 0.4, '#D89E7B'),
    paperObject('small-jelly', 'jellyfish', 59, 118, 0.37, '#B477B9'),
    paperObject('ship-letter', 'sign', 267, 471, 0.39, '#547883', { letter: String.fromCharCode(65 + variant) }),
    paperObject('sea-leaf', 'leaf', 366, 445, 0.46, '#71AC8B'),
  ];
}

function aviaryObjects(variant) {
  return [
    paperObject('far-tree-a', 'tree', 45, 235, 0.72, '#45466D'),
    paperObject('far-tree-b', 'tree', 482, 194, 0.75, '#45436B'),
    paperObject('far-perch', 'perch', 373, 295, 0.7, '#595070'),
    paperObject('perch-owl-a', 'perch', 165, 207, 0.8, '#9C7766'),
    paperObject('perch-owl-b', 'perch', 430, 362, 0.85, '#9C7766'),
    anchorObject(0, 'star', 0.61, '#FFD866', { count: 3 }),
    anchorObject(1, 'moon', 0.84, '#F2E3B0'),
    anchorObject(2, 'star', 0.68, '#FFD866', { count: 3 }),
    anchorObject(3, 'owl', 0.86, '#B8875A'),
    anchorObject(4, 'crane', 0.59, '#FFC83D'),
    anchorObject(5, 'lantern', 0.75, '#C78E7D'),
    anchorObject(6, 'sign', 0.82, '#AF8D77'),
    anchorObject(7, 'peacock', 1.04, '#2E8C8A', { count: 9 }),
    anchorObject(8, 'owl', 0.88, '#B8875A'),
    anchorObject(9, 'perch', 1.05, '#6B4A2E'),
    anchorObject(10, 'leaf', 0.85, '#7C9B88'),
    anchorObject(11, 'owl', 0.75, '#B8875A'),
    paperObject('perch-owl-c', 'perch', 490, 467, 0.75, '#9C7766'),
    paperObject('near-feather-a', 'leaf', 41, 437, 0.59, '#7C9B88'),
    paperObject('near-feather-b', 'leaf', 361, 458, 0.64, '#B3A273'),
    paperObject('near-mushroom-a', 'flower', 212, 448, 0.54, '#A187A5'),
    paperObject('near-mushroom-b', 'flower', 542, 406, 0.45, '#A187A5'),
    paperObject('perch-bird', 'crane', 104, 358, 0.49, '#C4B3BE'),
    paperObject('branch-leaves-a', 'leaf', 205, 196, 0.46, '#8A9B8E'),
    paperObject('branch-leaves-b', 'leaf', 394, 388, 0.44, '#8A9B8E'),
    paperObject('distant-lantern', 'lantern', 327, 113, 0.34, '#B88478'),
    paperObject('floor-stone', 'rock', 258, 465, 0.6, '#78708D'),
    paperObject('chapter-letter', 'sign', 23, 364, 0.37, '#6C627B', { letter: String.fromCharCode(65 + variant) }),
  ];
}

// Foliage and shoals use a seeded arrangement, but no difference is procedural.
// The masks keep small foreground props away from an animal's face or a target.
function addNeighbors(objects, chapter, seed) {
  const random = mulberry32(seed);
  const palettes = [
    ['#92A369', '#A4AA72', '#C7B478', '#9AA16A'],
    ['#588E92', '#6AA6A7', '#52968A', '#A6C6BD'],
    ['#8D91A7', '#B6A78D', '#6F8B8D', '#A39AAF'],
  ];
  for (let index = 0; index < 38; index += 1) {
    const column = index % 10;
    const row = Math.floor(index / 10);
    let x = 22 + column * 57 + random() * 20;
    let y = chapter === 0
      ? 323 + row * 44 + random() * 21
      : chapter === 1
        ? 32 + row * 121 + random() * 35
        : 27 + row * 127 + random() * 35;
    let attempts = 0;
    while (ANCHORS.some(([ax, ay]) => Math.hypot(x - ax, y - ay) < 36) && attempts < 8) {
      x = 25 + random() * 526;
      y = chapter === 0 ? 338 + random() * 140 : 30 + random() * 435;
      attempts += 1;
    }
    const kind = chapter === 0
      ? pick(random, ['grass', 'grass', 'leaf', 'rock', 'flower'])
      : chapter === 1
        ? (y > 360 ? pick(random, ['reed', 'shell', 'coral', 'rock']) : pick(random, ['bubble', 'fish', 'bubble']))
        : (y < 250 ? pick(random, ['star', 'star', 'leaf']) : pick(random, ['leaf', 'grass', 'flower']));
    const scale = chapter === 0 ? 0.24 + random() * 0.22 : 0.2 + random() * 0.24;
    objects.push(paperObject(`neighbor-${index}`, kind, x, y, scale,
      pick(random, palettes[chapter]), { rotation: kind === 'leaf' ? random() * 0.9 - 0.45 : 0 }));
  }
  return objects;
}

// Each line names a specific feature, rather than sampling a bag of mutations.
// Slot, operation, new value, keeper's recap label.
const RECIPES = [
  [
    [7, 'color', '#B16C46', 'Giraffe changed its paper'],
    [6, 'missing', true, 'A reed went missing'],
    [2, 'color', '#D78149', 'The sun wears amber'],
    [10, 'extra', false, 'A flower unfolded'],
    [0, 'missing', true, 'A butterfly flew away'],
  ],
  [
    [9, 'color', '#CBA06E', 'Zebra borrowed golden paper'],
    [1, 'missing', true, 'A sky butterfly disappeared'],
    [4, 'extra', false, 'A leaf joined the canopy'],
    [6, 'color', '#C3A064', 'A reed turned ochre'],
    [11, 'missing', true, 'Flamingo took a stroll'],
    [5, 'color', '#C65B82', 'A crane blushed pink'],
  ],
  [
    [0, 'color', '#C65B82', 'A butterfly changed color'],
    [3, 'color', '#B49A59', 'Acacia leaves turned gold'],
    [5, 'missing', true, 'A folded bird flew off'],
    [7, 'color', '#B16C46', 'Giraffe changed its paper'],
    [8, 'color', '#A77B9C', 'Elephant borrowed violet paper'],
    [10, 'extra', false, 'An extra flower opened'],
    [1, 'missing', true, 'A butterfly slipped away'],
  ],
  [
    [0, 'missing', true, 'A butterfly flew away'],
    [6, 'color', '#C3A064', 'A reed turned ochre'],
    [8, 'color', '#A77B9C', 'Elephant borrowed violet paper'],
    [10, 'extra', false, 'An extra flower opened'],
    [2, 'color', '#D78149', 'The sun wears amber'],
    [4, 'missing', true, 'Acacia lost a loose leaf'],
    [5, 'color', '#C65B82', 'A crane blushed pink'],
    [11, 'missing', true, 'Flamingo took a stroll'],
  ],
  [
    [4, 'flipped', true, 'Golden crane turned around'],
    [0, 'count', 4, 'One more bubble appeared'],
    [2, 'color', '#6FC5B8', 'Jellyfish traded magenta for mint'],
    [3, 'pattern', 1, 'Turtle shell changed its pattern'],
    [5, 'moved', 535, 'Little fish drifted right'],
    [6, 'missing', true, 'Coral lost a paper branch'],
    [9, 'color', '#8FBAAC', 'The shell turned sea green'],
    [11, 'flipped', true, 'A fish swims the other way'],
  ],
  [
    [4, 'color', '#FFF3D6', 'Golden crane turned ivory'],
    [1, 'flipped', true, 'The paper boat reversed'],
    [3, 'count', 4, 'Turtle grew another shell panel'],
    [6, 'color', '#A585BD', 'Coral took on lilac ink'],
    [7, 'pattern', 1, 'Whale traded spots for stripes'],
    [8, 'moved', 450, 'Turtle paddled to the right'],
    [10, 'count', 4, 'Coral gained a folded branch'],
    [0, 'count', 4, 'One more bubble appeared'],
  ],
  [
    [4, 'missing', true, 'Golden crane slipped away'],
    [0, 'count', 4, 'One more bubble appeared'],
    [1, 'color', '#AF8FC1', 'The boat sails in lilac'],
    [2, 'count', 4, 'Jellyfish grew a tentacle'],
    [5, 'flipped', true, 'Little fish turned around'],
    [7, 'pattern', 1, 'Whale traded spots for stripes'],
    [8, 'color', '#C99A73', 'Turtle shell turned copper'],
    [9, 'missing', true, 'A shell sank out of view'],
    [11, 'moved', 510, 'A fish drifted to the right'],
  ],
  [
    [4, 'flipped', true, 'Golden crane turned around'],
    [0, 'count', 4, 'One more bubble appeared'],
    [1, 'color', '#AF8FC1', 'The boat sails in lilac'],
    [2, 'count', 4, 'Jellyfish grew a tentacle'],
    [3, 'pattern', 1, 'Turtle shell changed its pattern'],
    [5, 'moved', 535, 'Little fish drifted right'],
    [6, 'color', '#A585BD', 'Coral took on lilac ink'],
    [8, 'flipped', true, 'Turtle turned toward the whale'],
    [9, 'missing', true, 'A shell sank out of view'],
    [10, 'count', 4, 'Coral gained a folded branch'],
  ],
  [
    [4, 'flipped', true, 'Golden crane turned around'],
    [0, 'count', 4, 'A fourth paper star appeared'],
    [1, 'fold', -1, 'Moon’s fold runs the other way'],
    [3, 'eye', false, 'The little owl fell asleep'],
    [5, 'size', 1.22, 'Lantern grew a little larger'],
    [6, 'letter', 'B', 'Keeper’s sign changed to B'],
    [7, 'pattern', 1, 'Peacock’s feathers changed pattern'],
    [8, 'shadow', false, 'Owl lost its paper shadow'],
    [9, 'color', '#897CB1', 'The perch turned lilac'],
    [11, 'eye', false, 'A second owl closed its eyes'],
  ],
  [
    [4, 'color', '#FFF3D6', 'Golden crane turned ivory'],
    [0, 'count', 4, 'A fourth paper star appeared'],
    [1, 'fold', -1, 'Moon’s fold runs the other way'],
    [2, 'color', '#A9B7EC', 'A star turned moon blue'],
    [3, 'eye', false, 'The little owl fell asleep'],
    [5, 'size', 1.22, 'Lantern grew a little larger'],
    [6, 'letter', 'B', 'Keeper’s sign changed to B'],
    [7, 'pattern', 1, 'Peacock’s feathers changed pattern'],
    [8, 'eye', false, 'The watchful owl blinked'],
    [9, 'shadow', false, 'A perch lost its paper shadow'],
    [10, 'fold', -1, 'Leaf’s crease changed direction'],
  ],
  [
    [4, 'missing', true, 'Golden crane slipped away'],
    [0, 'count', 4, 'A fourth paper star appeared'],
    [1, 'fold', -1, 'Moon’s fold runs the other way'],
    [2, 'color', '#A9B7EC', 'A star turned moon blue'],
    [3, 'eye', false, 'The little owl fell asleep'],
    [5, 'size', 1.22, 'Lantern grew a little larger'],
    [6, 'letter', 'B', 'Keeper’s sign changed to B'],
    [7, 'pattern', 1, 'Peacock’s feathers changed pattern'],
    [8, 'flipped', true, 'Owl looked over its shoulder'],
    [9, 'shadow', false, 'A perch lost its paper shadow'],
    [10, 'fold', -1, 'Leaf’s crease changed direction'],
    [11, 'eye', false, 'A second owl closed its eyes'],
  ],
  [
    [4, 'flipped', true, 'Golden crane turned around'],
    [0, 'count', 4, 'A fourth paper star appeared'],
    [1, 'fold', -1, 'Moon’s fold runs the other way'],
    [2, 'missing', true, 'A folded star fell from the sky'],
    [3, 'eye', false, 'The little owl fell asleep'],
    [5, 'size', 1.22, 'Lantern grew a little larger'],
    [6, 'letter', 'B', 'Keeper’s sign changed to B'],
    [7, 'pattern', 1, 'Peacock’s feathers changed pattern'],
    [8, 'shadow', false, 'Owl lost its paper shadow'],
    [9, 'color', '#897CB1', 'The perch turned lilac'],
    [10, 'fold', -1, 'Leaf’s crease changed direction'],
    [11, 'eye', false, 'A second owl closed its eyes'],
  ],
];

function makeDifference(recipe, objects, sceneId, position, chapter) {
  const [slot, type, value, label] = recipe;
  const object = objects.find(candidate => candidate.id === `target-${slot}`);
  if (type === 'extra') object.hidden = true;
  const field = MUTATION_FIELDS[type];
  return {
    id: `${sceneId}-difference-${position}`,
    objectId: object.id,
    type,
    x: object.x,
    y: object.y,
    radius: 29,
    label,
    golden: chapter > 0 && slot === 4,
    patch: { [field]: value },
  };
}

export function createScene(index, seed = 7, options = {}) {
  const metadata = SCENES[Math.max(0, Math.min(SCENES.length - 1, Math.floor(index)))];
  const sceneSeed = hashSeed(`${seed}:enclosure:${metadata.index}`);
  const variant = metadata.index % 4;
  const painters = [savannaObjects, aquariumObjects, aviaryObjects];
  const objects = addNeighbors(painters[metadata.chapter](variant), metadata.chapter, sceneSeed);
  const available = RECIPES[metadata.index];
  const count = Math.max(5, Math.min(available.length, options.count ?? metadata.diffCount));
  const id = `enclosure-${metadata.index + 1}`;
  const differences = available.slice(0, count).map((recipe, position) =>
    makeDifference(recipe, objects, id, position, metadata.chapter));
  const scene = {
    ...metadata,
    id,
    seed: sceneSeed,
    chapterName: chapterNames[metadata.chapter],
    objects,
    differences,
    diffCount: differences.length,
  };
  validateScene(scene);
  return scene;
}

export function createEndlessScene(seed = 7, depth = 0) {
  const stage = Math.max(0, Math.floor(depth));
  const chapter = stage % 3;
  const metadataIndex = chapter * 4 + 3;
  const scene = createScene(metadataIndex, hashSeed(`${seed}:menagerie:${stage}`));
  const random = mulberry32(hashSeed(`${seed}:${stage}:order`));
  const objects = scene.objects;
  const recipeSource = chapter === 0 ? RECIPES[3] : RECIPES[chapter * 4 + 3];
  const goldenRecipe = recipeSource.find(recipe => recipe[0] === 4);
  const rest = recipeSource.filter(recipe => recipe !== goldenRecipe);
  const recipes = chapter > 0
    ? [goldenRecipe, ...shuffled(random, rest)]
    : shuffled(random, recipeSource);
  const targetCount = Math.min(12, 5 + Math.floor(stage / 2));
  // Savanna unlocks later mutation types only in the remixed endless route.
  const extraSavanna = [
    [1, 'flipped', true, 'A butterfly turned around'],
    [3, 'fold', -1, 'Acacia’s central crease reversed'],
    [7, 'pattern', 1, 'Giraffe traded spots for stripes'],
    [9, 'pattern', 1, 'Zebra traded stripes for spots'],
  ];
  if (chapter === 0) recipes.push(...extraSavanna);
  if (chapter === 1) recipes.push(
    [7, 'pattern', 1, 'Whale traded spots for stripes'],
    [11, 'flipped', true, 'A fish swims the other way'],
  );
  const selected = recipes.slice(0, targetCount);
  // Remove source recipe preparation: an unselected "extra" must stay visible.
  for (const object of objects) object.hidden = false;
  scene.differences = selected.map((recipe, position) =>
    makeDifference(recipe, objects, `endless-${stage}`, position, chapter));
  scene.id = `endless-${stage}`;
  scene.title = `Menagerie ${String(stage + 1).padStart(2, '0')}`;
  scene.subtitle = `Seed ${seed} · ${chapterNames[chapter]}`;
  scene.timeLimit = Math.max(60, 115 - stage * 2);
  scene.diffCount = scene.differences.length;
  scene.endless = true;
  scene.depth = stage;
  validateScene(scene);
  return scene;
}
