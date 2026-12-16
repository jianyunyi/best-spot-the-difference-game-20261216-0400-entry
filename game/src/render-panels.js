// THE PAPER ZOO — shared scene buffers, mirrored discoveries, hints and twin lenses.
import { PANELS } from './config.js';
import { applyDifferences } from './differences.js';
import { paintSavanna } from './paint-savanna.js';
import { paintAquarium } from './paint-aquarium.js';
import { paintAviary } from './paint-aviary.js';
import { paperCrane } from './paint-paper.js';
import { renderEffects } from './effects.js';

const sceneBuffers = new WeakMap();
const painters = [paintSavanna, paintAquarium, paintAviary];

export function getSceneBuffers(scene) {
  if (sceneBuffers.has(scene)) return sceneBuffers.get(scene);
  const buffers = [0, 1].map(side => {
    const canvas = document.createElement('canvas');
    canvas.width = 576;
    canvas.height = 500;
    const ctx = canvas.getContext('2d');
    const objects = side ? applyDifferences(scene.objects, scene.differences) : scene.objects;
    painters[scene.chapter](ctx, { ...scene, objects });
    return canvas;
  });
  sceneBuffers.set(scene, buffers);
  return buffers;
}

export function renderPanels(ctx, app) {
  const game = app.game;
  const buffers = getSceneBuffers(game.scene);
  PANELS.forEach((panel, side) => {
    ctx.save();
    drawPaperFrame(ctx, panel, side, game.scene.chapter);
    const shake = app.effects.shake;
    if (shake > 0) {
      ctx.translate(Math.sin(shake * 90) * shake * 13, 0);
    }
    ctx.drawImage(buffers[side], panel.x, panel.y, panel.w, panel.h);
    ctx.save();
    ctx.translate(panel.x, panel.y);
    ctx.scale(panel.w / 576, panel.h / 500);
    ctx.beginPath();
    ctx.rect(0, 0, 576, 500);
    ctx.clip();
    for (const difference of game.scene.differences) {
      if (game.found.includes(difference.id)) {
        drawFoundRing(ctx, difference.x, difference.y, difference.golden);
      } else if (game.status === 'lost' || app.screen === 'defeat') {
        drawGhostRing(ctx, difference.x, difference.y, app.uiTime);
      }
    }
    if (game.hint && (app.screen === 'playing' || app.shot)) {
      drawHintRegion(ctx, game.hint, app.uiTime, game.scene.chapter);
    }
    if (app.keyboardAim && app.screen === 'playing') {
      drawCrosshair(ctx, app.aim.x, app.aim.y);
    }
    ctx.restore();
    renderEffects(ctx, app.effects, panel);
    ctx.restore();
  });
  // Paint the spine above the frame edges so its full 32px fold stays visible.
  drawFoldedGutter(ctx);
  if (app.lens && (app.screen === 'playing' || app.shot)) {
    PANELS.forEach((panel, side) => {
      drawMagnifier(ctx, buffers[side], panel, app.aim, side === app.activePanel);
    });
  }
}

function drawPaperFrame(ctx, panel, side, chapter) {
  ctx.save();
  const { x, y, w, h } = panel;
  ctx.fillStyle = '#071e22';
  ctx.fillRect(x - 10, y - 6, w + 24, h + 23);
  ctx.fillStyle = '#e9dec1';
  ctx.beginPath();
  ctx.moveTo(x - 10, y - 10);
  ctx.lineTo(x + w + 9, y - 10);
  ctx.lineTo(x + w + 11, y + h + 10);
  ctx.lineTo(x + w - 23, y + h + 8);
  ctx.lineTo(x + w - 49, y + h + 11);
  ctx.lineTo(x + 32, y + h + 10);
  ctx.lineTo(x - 10, y + h + 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#b9ac8e';
  ctx.lineWidth = 1;
  ctx.strokeRect(x - 6, y - 6, w + 12, h + 12);
  ctx.fillStyle = chapter === 0 ? '#c7ab73' : '#829991';
  ctx.globalAlpha = 0.36;
  ctx.fillRect(x + 3, y + h + 4, w - 6, 1);
  // Corner folds sit outside the illustration so no target is obscured.
  ctx.fillStyle = '#fff5da';
  for (const px of [x - 10, x + w - 10]) {
    ctx.beginPath();
    ctx.moveTo(px, y - 10);
    ctx.lineTo(px + 20, y - 10);
    ctx.lineTo(px, y + 10);
    ctx.fill();
  }
  ctx.restore();
}

export function drawFoundRing(ctx, x, y, golden = false) {
  ctx.save();
  ctx.lineWidth = 10;
  ctx.strokeStyle = '#483c23';
  ctx.beginPath();
  ctx.arc(x, y, 30, -Math.PI / 2, Math.PI * 1.5);
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.strokeStyle = '#ffc83d';
  ctx.stroke();
  ctx.lineWidth = 1;
  ctx.strokeStyle = '#fff1a4';
  ctx.beginPath();
  ctx.arc(x - 0.5, y - 0.5, 27, Math.PI * 1.1, Math.PI * 1.67);
  ctx.stroke();
  ctx.fillStyle = '#ffc83d';
  ctx.beginPath();
  ctx.arc(x, y, 5, 0, Math.PI * 2);
  ctx.fill();
  // A tiny folded crane pins every discovered piece to its gold ring.
  paperCrane(ctx, x + 23, y - 20, 0.15, '#f2b705');
  if (golden) {
    ctx.fillStyle = '#ffe898';
    ctx.beginPath();
    ctx.moveTo(x - 27, y - 27);
    ctx.lineTo(x - 22, y - 37);
    ctx.lineTo(x - 17, y - 27);
    ctx.lineTo(x - 22, y - 19);
    ctx.fill();
  }
  ctx.restore();
}

function drawGhostRing(ctx, x, y, time) {
  ctx.save();
  ctx.globalAlpha = 0.65 + Math.sin(time * 2) * 0.2;
  ctx.setLineDash([5, 5]);
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#fff3d6';
  ctx.beginPath();
  ctx.arc(x, y, 29, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();
}

function drawHintRegion(ctx, hint, time, chapter) {
  const age = hint.age || 0;
  const startRadius = hint.radius || hint.r || 95;
  const radius = Math.max(47, startRadius - Math.min(age, 4) * 9);
  ctx.save();
  ctx.translate(hint.x, hint.y);
  const color = ['#2f9bd6', '#7cf2e0', '#c7a6ff'][chapter];
  ctx.strokeStyle = color;
  ctx.lineWidth = 5;
  ctx.setLineDash([12, 8]);
  ctx.lineDashOffset = -time * 15;
  ctx.beginPath();
  ctx.arc(0, 0, radius + Math.sin(time * 4) * 3, 0, Math.PI * 2);
  ctx.save();
  ctx.globalAlpha = 0.25;
  ctx.shadowColor = color;
  ctx.shadowBlur = 10;
  ctx.stroke();
  ctx.restore();
  ctx.stroke();
  ctx.globalAlpha = 0.07;
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function drawCrosshair(ctx, x, y) {
  ctx.save();
  ctx.strokeStyle = '#fff3d6';
  ctx.lineWidth = 4;
  crosshairLines(ctx, x, y);
  ctx.strokeStyle = '#17383b';
  ctx.lineWidth = 1.5;
  crosshairLines(ctx, x, y);
  ctx.restore();
}

function crosshairLines(ctx, x, y) {
  ctx.beginPath();
  ctx.arc(x, y, 10, 0, Math.PI * 2);
  ctx.moveTo(x - 17, y);
  ctx.lineTo(x - 7, y);
  ctx.moveTo(x + 7, y);
  ctx.lineTo(x + 17, y);
  ctx.moveTo(x, y - 17);
  ctx.lineTo(x, y - 7);
  ctx.moveTo(x, y + 7);
  ctx.lineTo(x, y + 17);
  ctx.stroke();
}

function drawMagnifier(ctx, buffer, panel, aim, active) {
  // 148px including the offset paper shadow; the glass itself is 132px.
  const radius = 66;
  const scaleX = panel.w / 576;
  const scaleY = panel.h / 500;
  const px = Math.max(radius + 5, Math.min(panel.w - radius - 5, aim.x * scaleX));
  const py = Math.max(radius + 5, Math.min(panel.h - radius - 5, aim.y * scaleY));
  const x = panel.x + px;
  const y = panel.y + py;
  ctx.save();
  // The handle is a rolled paper strip tucked beside the rim.
  ctx.save();
  ctx.translate(x + 49, y + 49);
  ctx.rotate(-Math.PI / 4);
  ctx.fillStyle = '#3a2a12';
  ctx.fillRect(-9, 1, 18, 25);
  ctx.fillStyle = '#e8d2a6';
  ctx.fillRect(-7, 0, 14, 23);
  ctx.fillStyle = '#fff6e3';
  ctx.fillRect(-5, 0, 4, 23);
  ctx.restore();
  ctx.strokeStyle = '#061c23';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(x + 2, y + 3, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.save();
  ctx.beginPath();
  ctx.arc(x, y, radius - 3, 0, Math.PI * 2);
  ctx.clip();
  ctx.drawImage(buffer, (px - radius / 1.8) / scaleX, (py - radius / 1.8) / scaleY,
    radius * 2 / 1.8 / scaleX, radius * 2 / 1.8 / scaleY,
    x - radius, y - radius, radius * 2, radius * 2);
  ctx.restore();
  ctx.strokeStyle = active ? '#ffc83d' : '#d4c8aa';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.strokeStyle = '#fff6df';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(x, y, radius - 6, Math.PI * 1.08, Math.PI * 1.62);
  ctx.stroke();
  ctx.fillStyle = '#153b3d';
  ctx.fillRect(x - 21, y + radius - 18, 42, 24);
  ctx.font = 'bold 22px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff3d6';
  ctx.fillText('1.8×', x, y + radius + 2);
  ctx.restore();
}

function drawFoldedGutter(ctx) {
  ctx.save();
  ctx.fillStyle = '#fff6e3';
  ctx.fillRect(624, 88, 16, 480);
  ctx.fillStyle = '#e8d9b8';
  ctx.fillRect(640, 88, 16, 480);
  ctx.strokeStyle = '#b5a787';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(640, 88);
  ctx.lineTo(640, 568);
  for (let y = 108; y < 568; y += 48) {
    ctx.moveTo(633, y);
    ctx.lineTo(640, y + 5);
    ctx.lineTo(647, y);
  }
  ctx.stroke();
  for (const y of [118, 538]) {
    ctx.save();
    ctx.translate(640, y);
    ctx.rotate(Math.PI / 15);
    ctx.globalAlpha = 0.85;
    ctx.fillStyle = '#e9b44c';
    ctx.fillRect(-14, -28, 28, 56);
    ctx.restore();
  }
  // Crane polygon bounds are 89×65; scale independently to a 44×36 stamp.
  ctx.translate(640, 328);
  ctx.scale(44 / 89, 36 / 65);
  paperCrane(ctx, 0, 6.5, 1, '#f2b705');
  ctx.restore();
}
