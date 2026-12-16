// THE PAPER ZOO — paper tickets, readable hunt HUD, zoo map, and complete result screens.
// Rendering only: buttons describe actions for input.js; all progression lives in state.js.
import { SCENES, chapterNames } from './scenes.js';
import { starsFor } from './state.js';
import { getSceneBuffers } from './render-panels.js';

const INK = '#123E40';
const DEEP = '#102F33';
const PAPER = '#FFF3D6';
const GOLD = '#FFC83D';
const MUTED = '#AFC5BB';
const GREEN = '#2FBF71';
const CHAPTER_COLORS = ['#D8993A', '#49ADAE', '#AC8CDA'];
const DIFFICULTY_COLORS = { NORMAL: GREEN, HARD: '#E8443A', EXPERT: '#8E5CF0' };
const CHAPTER_LABELS = ['Paper Savanna', 'Ink Aquarium', 'Starlit Aviary'];

function text(ctx, value, x, y, size = 20, color = PAPER, align = 'left', weight = 600, serif = false) {
  ctx.fillStyle = color;
  ctx.textAlign = align;
  ctx.textBaseline = 'middle';
  ctx.font = `${weight} ${size}px ${serif ? 'Georgia, serif' : 'Arial, sans-serif'}`;
  ctx.fillText(String(value), x, y);
}

function fitText(ctx, value, x, y, width, size = 20, color = PAPER, align = 'left', weight = 600, serif = false) {
  ctx.save();
  ctx.font = `${weight} ${size}px ${serif ? 'Georgia, serif' : 'Arial, sans-serif'}`;
  const measured = ctx.measureText(String(value)).width;
  const scale = Math.min(1, width / Math.max(1, measured));
  ctx.translate(x, y);
  ctx.scale(scale, 1);
  text(ctx, value, 0, 0, size, color, align, weight, serif);
  ctx.restore();
}

function line(ctx, x1, y1, x2, y2, color = '#426260', width = 1) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.stroke();
}

function polygon(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
  ctx.closePath();
  ctx.fill();
}

function rounded(ctx, x, y, w, h, radius, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, radius);
  ctx.fill();
}

function paperTicket(ctx, x, y, w, h, color = PAPER) {
  polygon(ctx, [[x + 7, y + 7], [x + w + 7, y + 8], [x + w + 5, y + h + 8], [x + 7, y + h + 6]], '#071F25');
  polygon(ctx, [
    [x, y + 4], [x + 21, y], [x + w - 18, y + 2], [x + w, y],
    [x + w - 2, y + h - 14], [x + w, y + h], [x + w - 35, y + h - 2],
    [x + 19, y + h], [x, y + h - 5], [x + 2, y + h / 2],
  ], color);
  polygon(ctx, [[x + w - 24, y + 2], [x + w - 2, y + 2], [x + w - 2, y + 25]], '#E9DCBC');
}

function pill(ctx, label, x, y, w, h, fill = GOLD, color = DEEP, size = 20) {
  rounded(ctx, x, y, w, h, h / 2, fill);
  text(ctx, label, x + w / 2, y + h / 2 + 1, size, color, 'center', 800);
}

function check(ctx, x, y, color = INK, scale = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-6, 0);
  ctx.lineTo(-2, 4);
  ctx.lineTo(7, -5);
  ctx.stroke();
  ctx.restore();
}

function star(ctx, x, y, radius, fill, outline = null) {
  ctx.beginPath();
  for (let i = 0; i < 10; i += 1) {
    const angle = -Math.PI / 2 + i * Math.PI / 5;
    const r = i % 2 === 0 ? radius : radius * 0.46;
    const px = x + Math.cos(angle) * r;
    const py = y + Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(px, py);
    else ctx.lineTo(px, py);
  }
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  if (outline) {
    ctx.strokeStyle = outline;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  polygon(ctx, [[x, y - radius], [x, y], [x + radius * 0.56, y - radius * 0.18]], '#FFFFFF35');
}

function craneStamp(ctx, x, y, s = 1, color = GOLD) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  polygon(ctx, [[-37, -24], [-4, 5], [-10, 19]], '#071F2540');
  polygon(ctx, [[-36, -30], [-4, 1], [-10, 14]], color);
  polygon(ctx, [[-9, 12], [12, -4], [39, -31], [19, 10]], '#FFE99A');
  polygon(ctx, [[-9, 12], [8, 5], [18, 16], [1, 21]], '#D8A932');
  polygon(ctx, [[8, 5], [12, -19], [17, -25], [17, 8]], color);
  polygon(ctx, [[17, -25], [32, -20], [19, -17]], '#FFE99A');
  line(ctx, -29, -22, -9, 12, '#9E7C36', 1.2);
  line(ctx, 32, -22, 9, 8, '#BE9B44', 1.2);
  ctx.restore();
}

function lock(ctx, x, y, color) {
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(x, y - 4, 6, Math.PI, 0);
  ctx.stroke();
  rounded(ctx, x - 9, y - 4, 18, 15, 3, color);
  ctx.fillStyle = DEEP;
  ctx.beginPath();
  ctx.arc(x, y + 2, 2, 0, Math.PI * 2);
  ctx.fill();
}

function hovering(app, x, y, w, h) {
  const p = app.hover || { x: -1, y: -1 };
  return p.x >= x && p.x <= x + w && p.y >= y && p.y <= y + h;
}

function register(app, x, y, w, h, action, value, disabled = false) {
  if (!app.buttons) app.buttons = [];
  if (!disabled) app.buttons.push({ x, y, w, h, action, value });
}

function button(ctx, app, label, x, y, w, h, action, options = {}) {
  const hovered = hovering(app, x, y, w, h);
  const disabled = !!options.disabled;
  const primary = !!options.primary;
  const fill = disabled ? '#49625F' : primary ? (hovered ? '#FFDF72' : GOLD) : (hovered ? '#2E5B56' : INK);
  polygon(ctx, [[x + 4, y + 5], [x + w + 4, y + 5], [x + w + 3, y + h + 5], [x + 4, y + h + 4]], '#071F2530');
  rounded(ctx, x, y, w, h, 5, fill);
  if (hovered && !disabled) {
    ctx.strokeStyle = primary ? '#FFF1BB' : '#93BCAF';
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 2, y + 2, w - 4, h - 4);
  }
  fitText(ctx, label, x + w / 2, y + h / 2 + 1, w - 20, options.size || 22,
    disabled ? '#A5B6AC' : primary ? DEEP : PAPER, 'center', 800);
  register(app, x, y, w, h, action, options.value, disabled);
}

function utilityButton(ctx, app, label, x, y, action, active = false) {
  const hovered = hovering(app, x, y, 36, 36);
  rounded(ctx, x, y, 36, 36, 5, hovered ? '#385C57' : '#244B47');
  text(ctx, label, x + 18, y + 18, 22, active ? GOLD : PAPER, 'center', 700);
  register(app, x, y, 36, 36, action);
}

function chapterName(scene) {
  return chapterNames?.[scene.chapter] || CHAPTER_LABELS[scene.chapter] || CHAPTER_LABELS[0];
}

function comma(value) {
  return Math.round(value || 0).toLocaleString('en-US');
}

function accuracyPercent(game) {
  const attempts = game.found.length + game.mistakes;
  return attempts ? Math.round(game.found.length / attempts * 100) : 100;
}

function resultStars(game) {
  return game.status === 'won' ? starsFor(game) : 0;
}

function timerColor(seconds) {
  if (seconds < 20) return '#FF6755';
  if (seconds <= 40) return '#F2AE42';
  return '#7ACB86';
}

export function renderHUD(ctx, app) {
  const game = app.game;
  if (!game) return;
  const scene = game.scene;
  const seconds = Math.max(0, Math.ceil(game.remaining));
  const color = timerColor(seconds);
  const phase = app.uiTime || 0;
  ctx.save();
  ctx.fillStyle = DEEP;
  ctx.fillRect(0, 0, 1280, 80);
  text(ctx, 'THE PAPER ZOO', 24, 24, 25, PAPER, 'left', 800, true);
  const chapterShort = ['SAVANNA', 'AQUARIUM', 'AVIARY'][scene.chapter] || 'SAVANNA';
  const level = game.endless ? `ENDLESS · ${game.depth + 1}` : `${chapterShort} · ${String(scene.index + 1).padStart(2, '0')}`;
  fitText(ctx, level, 24, 57, 255, 28, PAPER, 'left', 800);

  const found = game.found.length;
  const remain = scene.differences.length - found;
  const label = `${found} FOUND · ${remain} REMAIN`;
  paperCounter(ctx, 294, 8, 608, 64);
  ctx.font = '900 48px Arial, sans-serif';
  const fullWidth = ctx.measureText(label).width;
  const scale = Math.min(1, 568 / fullWidth);
  ctx.save();
  ctx.translate(598, 41);
  ctx.scale(scale, 1);
  text(ctx, label, 0, 0, 48, '#3A2A12', 'center', 900);
  ctx.textAlign = 'left';
  text(ctx, String(found), -fullWidth / 2, 0, 48, '#B27C09', 'left', 900);
  ctx.restore();

  paperClock(ctx, 939, 40, color);
  const timeLabel = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.font = '900 44px monospace';
  ctx.save();
  ctx.translate(1033, 41);
  const pulse = seconds < 20 ? 1.04 + Math.cos(phase * Math.PI * 2) * 0.04 : 1;
  ctx.scale(pulse, pulse);
  ctx.fillText(timeLabel, 0, 0);
  ctx.restore();
  utilityButton(ctx, app, app.muted ? 'M̸' : 'M', 1216, 23, 'mute', app.muted);
  utilityButton(ctx, app, 'Ⅱ', 1172, 23, 'pause');

  rounded(ctx, 24, 77, 1232, 4, 2, '#345451');
  const fraction = Math.max(0, Math.min(1, game.remaining / scene.timeLimit));
  let alpha = 1;
  if (seconds <= 30) alpha = 0.72 + 0.28 * (0.5 + 0.5 * Math.sin(phase * 6));
  ctx.globalAlpha = alpha;
  rounded(ctx, 24, 77, Math.max(5, 1232 * fraction), 4, 2, color);
  ctx.globalAlpha = 1;
  const timerPill = game.timerPill;
  if (timerPill && timerPill.ttl > 0) {
    const plus = timerPill.text?.includes('+');
    pill(ctx, timerPill.text || (plus ? '+5s' : '−5s'), 1098, 25, 65, 36, plus ? GOLD : '#E8443A', plus ? DEEP : '#FFFFFF', 25);
  }
  ctx.restore();
}

export function renderFooter(ctx, app) {
  const game = app.game;
  if (!game) return;
  ctx.save();
  ctx.fillStyle = DEEP;
  ctx.fillRect(0, 580, 1280, 140);
  line(ctx, 24, 580, 1256, 580, '#3A5954');
  star(ctx, 43, 611, 15, GOLD);
  text(ctx, comma(game.score), 75, 613, 38, GOLD, 'left', 800);
  const difficulty = game.scene.difficulty || ['NORMAL', 'HARD', 'EXPERT'][game.scene.chapter];
  paperBadge(ctx, difficulty, 323, 591, 148, 40, DIFFICULTY_COLORS[difficulty] || GREEN, '#FFFFFF', 24);
  if (game.combo >= 2) comboTape(ctx, `×${game.combo} COMBO`, 510, 613);
  if (game.scene.chapter > 0) {
    paperBadge(ctx, game.goldenFound ? 'CRANE +5s ✓' : 'CRANE +5s', 753, 591, 213, 40,
      game.goldenFound ? '#A98223' : '#284F48', '#FFF9EC', 24);
  }
  depthBadge(ctx, 1009, 591);
  button(ctx, app, `H  ×${game.hints}`, 24, 655, 176, 44, 'hint', {
    primary: true,
    disabled: game.hints <= 0 || game.status !== 'playing',
    size: 26,
  });
  button(ctx, app, app.lens ? 'Z   ⌕  ✓' : 'Z   ⌕', 220, 655, 176, 44, 'lens', { size: 28 });
  text(ctx, '↑ ↓ ← →   +   ↵', 513, 678, 28, MUTED, 'left', 700);
  if (game.goldenFound) craneStamp(ctx, 925, 678, 0.52, GOLD);
  button(ctx, app, '↗', 1196, 655, 60, 44, 'map', { size: 30 });
  ctx.restore();
}

function paperCounter(ctx, x, y, w, h) {
  rounded(ctx, x + 3, y + 4, w, h, 32, '#061F25');
  rounded(ctx, x, y, w, h, 32, '#FFF9EC');
  ctx.save();
  ctx.translate(x + 20, y + 7);
  ctx.rotate(-0.16);
  polygon(ctx, [[-12, -9], [32, -8], [30, 8], [-14, 7]], '#E9B44C');
  ctx.restore();
  ctx.save();
  ctx.translate(x + w - 17, y + 8);
  ctx.rotate(0.15);
  polygon(ctx, [[-26, -9], [13, -8], [14, 8], [-28, 7]], '#E9B44C');
  ctx.restore();
}

function paperClock(ctx, x, y, color) {
  ctx.save();
  ctx.translate(x, y);
  polygon(ctx, [[-15, -12], [-6, -17], [11, -14], [17, -2], [13, 13], [0, 17], [-14, 9]], PAPER);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, 11, 0, Math.PI * 2);
  ctx.stroke();
  line(ctx, 0, -7, 0, 0, color, 2.4);
  line(ctx, 0, 0, 6, 3, color, 2.4);
  ctx.restore();
}

function paperBadge(ctx, label, x, y, w, h, color, type, size) {
  polygon(ctx, [[x + 4, y + 5], [x + w + 4, y + 4], [x + w + 2, y + h + 4], [x + 2, y + h + 5]], '#071F25');
  rounded(ctx, x, y, w, h, 7, color);
  polygon(ctx, [[x + w - 12, y], [x + w, y], [x + w, y + 12]], '#FFFFFF25');
  text(ctx, label, x + w / 2, y + h / 2 + 1, size, type, 'center', 900);
}

function depthBadge(ctx, x, y) {
  rounded(ctx, x + 3, y + 4, 247, 36, 18, '#071F25');
  rounded(ctx, x, y, 247, 36, 18, '#FFF9EC');
  ctx.beginPath();
  ctx.roundRect(x, y, 247, 36, 18);
  ctx.strokeStyle = '#B59251';
  ctx.lineWidth = 2;
  ctx.stroke();
  text(ctx, '12 LV · 105 DIFF', x + 123, y + 19, 22, '#3A2A12', 'center', 800);
}

function comboTape(ctx, label, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(-Math.PI / 30);
  polygon(ctx, [[-22, -24], [172, -24], [168, -14], [174, -9], [168, 22], [-23, 22], [-16, 13], [-24, 7]], '#E9B44C');
  text(ctx, label, 75, 0, 32, '#3A2A12', 'center', 900);
  ctx.restore();
}

function veil(ctx, opacity = 0.78) {
  ctx.fillStyle = `rgba(7, 29, 34, ${opacity})`;
  ctx.fillRect(0, 0, 1280, 720);
}

function cornerRegistration(ctx, x, y, color) {
  line(ctx, x - 8, y, x + 8, y, color);
  line(ctx, x, y - 8, x, y + 8, color);
  ctx.beginPath();
  ctx.strokeStyle = color;
  ctx.arc(x, y, 5, 0, Math.PI * 2);
  ctx.stroke();
}

function titleScreen(ctx, app) {
  veil(ctx, 0.55);
  paperTicket(ctx, 132, 70, 1016, 575);
  cornerRegistration(ctx, 162, 100, '#B9BA9D');
  cornerRegistration(ctx, 1117, 613, '#B9BA9D');
  text(ctx, 'A LITTLE WORLD. A FEW LITTLE CHANGES.', 208, 130, 20, '#607568', 'left', 800);
  text(ctx, 'THE', 208, 183, 29, INK, 'left', 700, true);
  text(ctx, 'PAPER ZOO', 202, 251, 73, INK, 'left', 900, true);
  text(ctx, 'A spot-the-difference adventure', 208, 321, 28, '#526C60', 'left', 500, true);
  text(ctx, 'The crane has been refolding the enclosures.', 208, 363, 22, '#526C60', 'left', 500);
  text(ctx, 'Find every change before the closing bell.', 208, 393, 22, '#526C60', 'left', 500);
  craneStamp(ctx, 979, 258, 2.75);
  line(ctx, 890, 373, 1064, 373, '#D5C8A4');
  text(ctx, 'FOLD • LOOK • DISCOVER', 977, 404, 17, '#7C856C', 'center', 800);

  const continuing = (app.progress?.unlocked || 0) > 0;
  button(ctx, app, continuing ? 'CONTINUE THE HUNT  →' : 'OPEN THE ZOO  →', 208, 453, 350, 58, 'play', { primary: true, size: 24 });
  button(ctx, app, 'ZOO MAP', 579, 453, 187, 58, 'map', { size: 22 });
  button(ctx, app, 'HOW TO PLAY', 786, 453, 285, 58, 'help', { size: 22 });
  button(ctx, app, 'ENDLESS MENAGERIE  ↗', 208, 538, 350, 45, 'endless', { size: 20 });
  text(ctx, '12 ENCLOSURES  ·  3 CHAPTERS  ·  105 DIFFERENCES', 588, 561, 18, '#607568', 'left', 800);
  text(ctx, 'Made of paper. Full of surprises.', 640, 683, 22, PAPER, 'center', 500, true);
  utilityButton(ctx, app, app.muted ? 'M̸' : 'M', 1216, 22, 'mute', app.muted);
}

function sceneCount(scene) {
  return scene.diffCount || scene.count || scene.differences?.length || [5, 6, 7, 7, 8, 8, 9, 10, 10, 11, 12, 12][scene.index || 0];
}

function mapNode(ctx, app, scene, index, x, y, w) {
  const unlocked = index <= (app.progress?.unlocked || 0);
  const best = app.progress?.best?.[index];
  const hovered = hovering(app, x, y, w, 90);
  const selected = index === app.selectedLevel;
  const chapter = scene.chapter ?? Math.floor(index / 4);
  const color = CHAPTER_COLORS[chapter];
  rounded(ctx, x + 4, y + 5, w, 90, 8, '#061E2440');
  rounded(ctx, x, y, w, 90, 8, unlocked ? hovered ? '#315952' : '#254C47' : '#203D3B');
  if (selected && unlocked) {
    ctx.strokeStyle = GOLD;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(x, y, w, 90, 8);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.arc(x + 34, y + 34, 21, 0, Math.PI * 2);
  ctx.fillStyle = unlocked ? color : '#3A514A';
  ctx.fill();
  if (unlocked) text(ctx, String(index + 1).padStart(2, '0'), x + 34, y + 35, 21, DEEP, 'center', 800);
  else lock(ctx, x + 34, y + 33, '#A2AEA0');
  const title = scene.title || `Enclosure ${index + 1}`;
  fitText(ctx, title, x + 68, y + 24, w - 84, 22, unlocked ? PAPER : '#A1B0A5', 'left', 700, true);
  fitText(ctx, `${sceneCount(scene)} differences`, x + 69, y + 51, 129, 16, '#B2C3B2', 'left', 600);
  const difficulty = scene.difficulty || ['NORMAL', 'HARD', 'EXPERT'][chapter];
  pill(ctx, difficulty, x + 204, y + 40, w - 220, 22,
    unlocked ? DIFFICULTY_COLORS[difficulty] : '#40564C', '#FFFFFF', 12);
  for (let i = 0; i < 3; i += 1) {
    star(ctx, x + 24 + i * 14, y + 72, 6, (best?.stars || 0) > i ? GOLD : '#53695B');
  }
  if (best?.score) text(ctx, `BEST ${comma(best.score)}`, x + 69, y + 74, 13, '#B2C3B2', 'left', 600);
  else text(ctx, unlocked ? 'READY TO EXPLORE' : 'RESTORE THE PREVIOUS ENCLOSURE', x + 69, y + 74, 12, '#9BAF9F', 'left', 600);
  register(app, x, y, w, 90, 'level', index, !unlocked);
}

function mapScreen(ctx, app) {
  veil(ctx, 0.95);
  text(ctx, 'THE ZOO, UNFOLDED', 63, 65, 43, PAPER, 'left', 800, true);
  text(ctx, 'Follow the paper path. Restore every enclosure.', 64, 108, 22, MUTED, 'left', 500);
  pill(ctx, '12 LV · 105 DIFF', 1007, 45, 211, 37, '#284F48', PAPER, 21);
  const totalStars = Object.values(app.progress?.best || {}).reduce((sum, item) => sum + (item.stars || 0), 0);
  star(ctx, 1031, 108, 12, GOLD);
  text(ctx, `${totalStars} / 36 STARS`, 1056, 108, 20, GOLD, 'left', 800);

  const columns = [63, 466, 869];
  for (let chapter = 0; chapter < 3; chapter += 1) {
    const x = columns[chapter];
    chapterPaper(ctx, x - 15, 142, chapter);
    text(ctx, `CHAPTER ${chapter + 1}`, x, 161, 16, chapter === 0 ? '#79633A' : CHAPTER_COLORS[chapter], 'left', 800);
    text(ctx, CHAPTER_LABELS[chapter], x, 190, 28, chapter === 0 ? '#3A2A12' : PAPER, 'left', 700, true);
    line(ctx, x + 34, 246, x + 34, 589, '#537062', 2);
    for (let row = 0; row < 4; row += 1) {
      const index = chapter * 4 + row;
      const scene = SCENES[index] || { index, chapter };
      mapNode(ctx, app, scene, index, x, 221 + row * 106, 350);
    }
  }
  button(ctx, app, '← TITLE', 63, 666, 153, 36, 'title', { size: 18 });
  button(ctx, app, 'ENDLESS MENAGERIE  ↗', 869, 666, 350, 36, 'endless', { size: 18 });
  text(ctx, 'Progress saves automatically in this browser.', 640, 684, 18, MUTED, 'center', 500);
}

function chapterPaper(ctx, x, y, chapter) {
  const colors = ['#E8D2A6', '#16525C', '#3B2760'];
  const w = 380;
  const h = 519;
  polygon(ctx, [[x + 6, y + 7], [x + w + 6, y + 6], [x + w + 5, y + h + 7], [x + 6, y + h + 6]], '#061F25');
  const points = [[x, y + 3]];
  for (let dx = 10; dx < w; dx += 10) {
    points.push([x + dx, y + ((dx / 10 + chapter) % 3 - 1) * 1.5]);
  }
  points.push([x + w, y + 2], [x + w - 2, y + h - 2]);
  for (let dx = w - 10; dx > 0; dx -= 10) {
    points.push([x + dx, y + h + ((dx / 10 + chapter) % 3 - 1) * 1.5]);
  }
  points.push([x, y + h]);
  polygon(ctx, points, colors[chapter]);
  line(ctx, x + 14, y + 82, x + w - 14, y + 82, '#FFFFFF26');
  for (let i = 0; i < 3; i += 1) {
    line(ctx, x + 5, y + 95 + i * 173, x + w - 5, y + 94 + i * 173, '#FFFFFF08');
  }
}

function introductionScreen(ctx, app) {
  const game = app.game;
  const scene = game.scene;
  const chapter = scene.chapter;
  veil(ctx, 0.66);
  paperTicket(ctx, 324, 137, 632, 444);
  text(ctx, game.endless ? 'ENDLESS MENAGERIE' : `ENCLOSURE ${String(scene.index + 1).padStart(2, '0')}`, 640, 180, 20, '#63786A', 'center', 800);
  fitText(ctx, scene.title, 640, 233, 554, 42, INK, 'center', 800, true);
  text(ctx, chapterName(scene), 640, 278, 23, '#657968', 'center', 500, true);
  pill(ctx, scene.difficulty, 570, 305, 140, 31, DIFFICULTY_COLORS[scene.difficulty], '#FFFFFF', 20);
  line(ctx, 371, 361, 909, 361, '#D9CEAE');
  text(ctx, `${scene.differences.length} changes to find`, 640, 395, 30, INK, 'center', 800);
  text(ctx, `${scene.timeLimit}s before the bell  ·  3 hints to help`, 640, 435, 22, '#59725F', 'center', 500);
  const lesson = chapter === 0 ? 'Look for missing pieces, extras and colors.' : chapter === 1 ? 'Now pieces can move, flip and change patterns.' : 'Study the folds, shadows, eyes and tiny details.';
  text(ctx, lesson, 640, 474, 20, '#59725F', 'center', 600);
  button(ctx, app, 'BEGIN THE HUNT  →', 466, 516, 348, 48, 'start', { primary: true, size: 23 });
  button(ctx, app, '← MAP', 28, 670, 153, 36, 'map', { size: 18 });
}

function keyCap(ctx, label, x, y, w = 44) {
  rounded(ctx, x + 1, y + 3, w, 34, 5, '#C8BEA1');
  rounded(ctx, x, y, w, 32, 5, '#E7DFC7');
  text(ctx, label, x + w / 2, y + 17, 19, INK, 'center', 800);
}

function instructionRow(ctx, number, title, description, y) {
  ctx.beginPath();
  ctx.arc(209, y, 18, 0, Math.PI * 2);
  ctx.fillStyle = GOLD;
  ctx.fill();
  text(ctx, number, 209, y, 21, INK, 'center', 800);
  text(ctx, title, 242, y - 7, 25, INK, 'left', 800, true);
  text(ctx, description, 242, y + 24, 20, '#5F7465', 'left', 500);
}

function helpScreen(ctx, app) {
  veil(ctx, 0.8);
  paperTicket(ctx, 128, 40, 1024, 638);
  text(ctx, 'THE KEEPER’S FIELD GUIDE', 183, 94, 37, INK, 'left', 800, true);
  text(ctx, 'Two paper worlds. Something is a little different.', 184, 139, 22, '#607566', 'left', 500);
  line(ctx, 184, 174, 1096, 174, '#D9CEAE');
  instructionRow(ctx, '1', 'Compare both enclosures', 'Click a change in either picture. Both get a gold ring.', 217);
  instructionRow(ctx, '2', 'Keep your eyes moving', 'Find changes quickly for a combo up to ×5.', 307);
  instructionRow(ctx, '3', 'Beat the closing bell', 'Wrong guesses cost 5 seconds. Golden cranes add 5.', 397);

  const keyboardX = 810;
  text(ctx, 'KEYBOARD', keyboardX, 210, 18, '#69806A', 'left', 800);
  keyCap(ctx, '↑↓←→', keyboardX, 239, 93);
  text(ctx, 'Move', 923, 256, 20, INK);
  keyCap(ctx, 'ENTER', keyboardX, 287, 93);
  text(ctx, 'Mark', 923, 304, 20, INK);
  keyCap(ctx, 'H', keyboardX, 335, 44);
  text(ctx, 'Hint  (−75 points)', 873, 352, 20, INK);
  keyCap(ctx, 'Z', keyboardX, 383, 44);
  text(ctx, 'Twin magnifier', 873, 400, 20, INK);
  keyCap(ctx, 'ESC', keyboardX, 431, 61);
  text(ctx, 'Pause', 889, 448, 20, INK);
  keyCap(ctx, 'M', keyboardX, 479, 44);
  text(ctx, 'Sound', 873, 496, 20, INK);

  line(ctx, 184, 474, 749, 474, '#D9CEAE');
  text(ctx, 'A hint narrows a region. It never gives the answer.', 184, 511, 20, '#607566', 'left', 500);
  text(ctx, 'Drag the twin lenses to compare tiny paper folds.', 184, 545, 20, '#607566', 'left', 500);
  text(ctx, 'Three stars: accurate eyes and time to spare.', 184, 579, 20, '#607566', 'left', 500);
  const returningToHunt = ['playing', 'paused'].includes(app.helpReturn);
  button(ctx, app, returningToHunt ? 'BACK TO THE HUNT  →' : 'GOT IT  →', 809, 593, 287, 52, returningToHunt ? 'resume' : 'back', { primary: true, size: 22 });
}

function pauseScreen(ctx, app) {
  veil(ctx, 0.74);
  paperTicket(ctx, 410, 204, 460, 310);
  craneStamp(ctx, 640, 261, 0.7);
  text(ctx, 'A little paper pause.', 640, 311, 32, INK, 'center', 800, true);
  text(ctx, 'The closing bell can wait.', 640, 353, 21, '#607566', 'center', 500);
  button(ctx, app, 'RESUME  →', 475, 393, 330, 48, 'resume', { primary: true, size: 23 });
  button(ctx, app, 'ZOO MAP', 475, 456, 151, 36, 'map', { size: 19 });
  button(ctx, app, 'FIELD GUIDE', 640, 456, 165, 36, 'help', { size: 19 });
}

function recapItem(ctx, buffer, difference, x, y) {
  ctx.fillStyle = '#102F3340';
  ctx.fillRect(x + 3, y + 4, 96, 72);
  ctx.drawImage(buffer, difference.x - 48, difference.y - 36, 96, 72, x, y, 96, 72);
  ctx.strokeStyle = '#E8D2A6';
  ctx.lineWidth = 3;
  ctx.strokeRect(x, y, 96, 72);
  ctx.beginPath();
  ctx.arc(x + 48, y + 36, 25, 0, Math.PI * 2);
  ctx.strokeStyle = '#3A2A12';
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.strokeStyle = GOLD;
  ctx.lineWidth = 4;
  ctx.stroke();
  craneStamp(ctx, x + 70, y + 15, 0.16);
}

function victoryScreen(ctx, app) {
  const game = app.game;
  const stars = app.resultStars || resultStars(game);
  ctx.fillStyle = ['#F4E7CC', '#16525C', '#3B2760'][game.scene.chapter];
  ctx.fillRect(0, 0, 1280, 720);
  paperTicket(ctx, 40, 40, 1200, 640);
  victoryConfetti(ctx, game.scene.chapter);
  text(ctx, game.endless ? 'ENDLESS MENAGERIE' : `${chapterName(game.scene).toUpperCase()} · ENCLOSURE ${String(game.scene.index + 1).padStart(2, '0')}`, 640, 76, 22, '#76836C', 'center', 800);
  text(ctx, 'ENCLOSURE CLEAR!', 640, 133, 64, INK, 'center', 900, true);
  for (let i = 0; i < 3; i += 1) {
    const starY = i === 1 ? 219 : 235;
    foldedStar(ctx, 512 + i * 128, starY, 55,
      i < stars ? GOLD : '#DAD4BC', i < stars ? '#C79629' : '#C5C0AA');
  }
  text(ctx, stars === 3 ? 'MASTER KEEPER' : stars === 2 ? 'SHARP-EYED KEEPER' : 'BEAUTIFULLY SPOTTED', 640, 298, 22, '#7F8668', 'center', 800);
  text(ctx, comma(game.score), 278, 335, 56, '#B88113', 'center', 900);
  text(ctx, 'SCORE', 278, 374, 24, '#73806A', 'center', 800);
  text(ctx, `${accuracyPercent(game)}%`, 1000, 335, 56, INK, 'center', 900);
  text(ctx, 'ACCURACY', 1000, 374, 24, '#73806A', 'center', 800);
  text(ctx, `${Math.ceil(game.remaining)}s LEFT  ·  BEST ×${game.bestCombo || 1}`, 640, 342, 26, INK, 'center', 800);
  line(ctx, 88, 403, 1192, 403, '#D8CEB0');
  text(ctx, 'THE CRANE’S LITTLE CHANGES', 88, 427, 20, '#7B856E', 'left', 800);
  text(ctx, `${game.found.length} / ${game.scene.differences.length} FOUND`, 1192, 427, 20, '#7B856E', 'right', 800);

  const differences = game.scene.differences.filter(item => game.found.includes(item.id));
  const buffer = getSceneBuffers(game.scene)[1];
  const columns = Math.ceil(differences.length / 2);
  differences.forEach((difference, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    const rowLength = Math.min(columns, differences.length - row * columns);
    const left = (1280 - (rowLength * 96 + (rowLength - 1) * 24)) / 2;
    recapItem(ctx, buffer, difference, left + column * 120, 445 + row * 83);
  });

  button(ctx, app, 'ZOO MAP', 411, 366, 166, 32, 'map', { size: 21 });
  const last = !game.endless && game.scene.index >= 11;
  button(ctx, app, last ? 'ENDLESS  →' : 'NEXT ENCLOSURE  →', 596, 366, 283, 32,
    last ? 'endless' : 'next', { primary: true, size: 22 });
  const unlocked = app.progress?.endlessUnlocked || app.showEndlessUnlock;
  if (unlocked) {
    polygon(ctx, [[88, 608], [1192, 608], [1172, 644], [1192, 680], [88, 680], [108, 644]], '#F2B705');
    craneStamp(ctx, 160, 644, 0.5, '#8E6B18');
    text(ctx, 'ENDLESS MENAGERIE UNLOCKED', 674, 645, 36, '#3A2A12', 'center', 900);
  } else {
    text(ctx, 'A new fold in your collection.', 640, 644, 26, '#6A7D65', 'center', 500, true);
  }
}

function foldedStar(ctx, x, y, radius, fill, outline) {
  star(ctx, x + 4, y + 6, radius, '#132F3225');
  star(ctx, x, y, radius, fill, outline);
  for (let i = 0; i < 5; i += 1) {
    const a = -Math.PI / 2 + i * Math.PI * 2 / 5;
    const b = a + Math.PI / 5;
    polygon(ctx, [
      [x, y],
      [x + Math.cos(a) * radius, y + Math.sin(a) * radius],
      [x + Math.cos(b) * radius * 0.46, y + Math.sin(b) * radius * 0.46],
    ], i % 2 === 0 ? '#FFFFFF28' : '#AA71151A');
    line(ctx, x, y, x + Math.cos(a) * radius * 0.83, y + Math.sin(a) * radius * 0.83, '#A07B2B40', 1);
  }
}

function victoryConfetti(ctx, chapter) {
  const colors = [CHAPTER_COLORS[chapter], '#EDB54B', '#C8D4A3', '#DDA893'];
  const pieces = [
    [95, 121, -0.4], [151, 207, 0.5], [295, 175, 0.2], [343, 247, -0.6],
    [895, 211, 0.2], [1115, 102, 0.7], [1162, 240, -0.3], [1017, 191, 0.2],
    [79, 316, 0.4], [1191, 353, -0.4], [392, 207, 0.6], [823, 180, -0.5],
  ];
  pieces.forEach(([x, y, angle], index) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    polygon(ctx, [[-5, -7], [7, -4], [5, 8], [-6, 6]], colors[index % colors.length]);
    line(ctx, -3, -4, 3, 5, '#FFFFFF60', 1);
    ctx.restore();
  });
}

function defeatScreen(ctx, app) {
  const game = app.game;
  ctx.fillStyle = 'rgba(7, 29, 34, 0.19)';
  ctx.fillRect(0, 76, 1280, 584);
  paperTicket(ctx, 340, 486, 600, 198);
  text(ctx, 'The zoo is closing.', 640, 526, 34, INK, 'center', 800, true);
  const missing = game.scene.differences.length - game.found.length;
  text(ctx, `${missing} ${missing === 1 ? 'change was' : 'changes were'} hiding. The pale rings show where.`, 640, 568, 21, '#5F7465', 'center', 500);
  button(ctx, app, 'TRY AGAIN  →', 390, 612, 260, 48, 'retry', { primary: true, size: 23 });
  button(ctx, app, 'ZOO MAP', 670, 612, 220, 48, 'map', { size: 22 });
}

export function renderScreen(ctx, app) {
  ctx.save();
  switch (app.screen) {
    case 'title': titleScreen(ctx, app); break;
    case 'map': mapScreen(ctx, app); break;
    case 'intro': introductionScreen(ctx, app); break;
    case 'help': helpScreen(ctx, app); break;
    case 'paused': pauseScreen(ctx, app); break;
    case 'victory': victoryScreen(ctx, app); break;
    case 'defeat': defeatScreen(ctx, app); break;
    default: break;
  }
  ctx.restore();
}

export function getButtons(app) {
  return app.buttons || [];
}
