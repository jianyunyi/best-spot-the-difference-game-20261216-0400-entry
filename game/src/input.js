// THE PAPER ZOO — responsive pointer coordinates and equivalent keyboard controls.
import { panelPoint } from './differences.js';

function inButton(button, point) {
  return point.x >= button.x && point.x <= button.x + button.w &&
    point.y >= button.y && point.y <= button.y + button.h;
}

export function bindInput(canvas, app, handlers) {
  const held = new Set();
  let zStart = 0;
  let zBefore = false;
  let draggingLens = false;
  let focusIndex = -1;

  function coordinates(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * 1280 / rect.width,
      y: (event.clientY - rect.top) * 720 / rect.height,
    };
  }

  canvas.addEventListener('pointermove', event => {
    const point = coordinates(event);
    app.hover = point;
    const local = panelPoint(point.x, point.y);
    if (local && app.screen === 'playing') {
      app.aim.x = local.x;
      app.aim.y = local.y;
      app.activePanel = local.panel ?? local.side ?? 0;
      app.keyboardAim = false;
    }
    const overButton = app.buttons.some(b => inButton(b, point));
    canvas.style.cursor = overButton ? 'pointer' : local && app.screen === 'playing' ? 'crosshair' : 'default';
    if (draggingLens) event.preventDefault();
  });

  canvas.addEventListener('pointerdown', event => {
    if (event.button !== 0) return;
    canvas.focus({ preventScroll: true });
    handlers.unlock();
    const point = coordinates(event);
    const button = app.buttons.find(b => inButton(b, point));
    if (button) {
      handlers.action(button.action, button.value);
      return;
    }
    if (app.screen !== 'playing') return;
    const local = panelPoint(point.x, point.y);
    if (!local) return;
    app.aim = { x: local.x, y: local.y };
    app.activePanel = local.panel ?? local.side ?? 0;
    app.keyboardAim = false;
    if (app.lens) {
      draggingLens = true;
      canvas.setPointerCapture(event.pointerId);
    }
    handlers.mark(local.x, local.y);
  });

  canvas.addEventListener('pointerup', () => { draggingLens = false; });
  canvas.addEventListener('pointercancel', () => { draggingLens = false; });
  canvas.addEventListener('pointerleave', () => { app.hover = { x: -1, y: -1 }; });

  window.addEventListener('keydown', event => {
    const key = event.key.toLowerCase();
    if (['arrowleft', 'arrowright', 'arrowup', 'arrowdown', ' ', 'enter', 'escape', 'tab'].includes(key)) {
      event.preventDefault();
    }
    if (event.repeat && !key.startsWith('arrow')) return;
    handlers.unlock();
    held.add(key);
    if (key === 'm') return handlers.action('mute');
    if (key === 'escape') return handlers.action(app.screen === 'playing' ? 'pause' : app.screen === 'paused' ? 'resume' : 'map');
    if (key === 'h' && app.screen === 'playing') return handlers.action('hint');
    if (key === 'z' && app.screen === 'playing' && !event.repeat) {
      zStart = performance.now();
      zBefore = app.lens;
      app.lens = true;
      return;
    }
    if (key === 'tab') {
      const length = app.buttons.length;
      if (!length) return;
      focusIndex = (focusIndex + (event.shiftKey ? length - 1 : 1)) % length;
      const b = app.buttons[focusIndex];
      app.hover = { x: b.x + b.w / 2, y: b.y + b.h / 2 };
      app.focusedButton = focusIndex;
      return;
    }
    if (key === 'enter' || key === ' ') {
      if (app.screen === 'map' && app.focusedButton < 0) {
        handlers.action('level', app.selectedLevel);
      } else if (app.focusedButton >= 0 && app.buttons[app.focusedButton]) {
        const b = app.buttons[app.focusedButton];
        handlers.action(b.action, b.value);
      } else if (app.screen === 'playing') {
        handlers.mark(app.aim.x, app.aim.y);
      } else {
        const primary = app.buttons.find(b => ['play', 'start', 'resume', 'next', 'retry'].includes(b.action));
        if (primary) handlers.action(primary.action, primary.value);
      }
      return;
    }
    if (key.startsWith('arrow')) {
      app.focusedButton = -1;
      if (app.screen === 'playing') app.keyboardAim = true;
      else if (app.screen === 'map') {
        const offset = { arrowleft: -1, arrowright: 1, arrowup: -4, arrowdown: 4 }[key];
        app.selectedLevel = Math.max(0, Math.min(app.progress.unlocked, app.selectedLevel + offset));
        app.hover = { x: -1, y: -1 };
      }
    }
  });

  window.addEventListener('keyup', event => {
    const key = event.key.toLowerCase();
    held.delete(key);
    if (key === 'z' && zStart) {
      app.lens = performance.now() - zStart > 300 ? false : !zBefore;
      zStart = 0;
    }
  });

  window.addEventListener('blur', () => {
    held.clear();
    if (app.screen === 'playing' && !app.shot) handlers.action('pause');
  });

  return function updateInput(dt) {
    if (app.screen !== 'playing' || !app.keyboardAim) return;
    const speed = held.has('shift') ? 190 : 105;
    app.aim.x += ((held.has('arrowright') ? 1 : 0) - (held.has('arrowleft') ? 1 : 0)) * dt * speed;
    app.aim.y += ((held.has('arrowdown') ? 1 : 0) - (held.has('arrowup') ? 1 : 0)) * dt * speed;
    app.aim.x = Math.max(3, Math.min(573, app.aim.x));
    app.aim.y = Math.max(3, Math.min(497, app.aim.y));
  };
}
