// THE PAPER ZOO — hand-cut polygons, folded animals, and small enclosure props.
// All creatures share this painter, so the two pictures differ only in scene data.

const INK = '#233c40';
const IVORY = '#fff2d5';
const TAU = Math.PI * 2;

export function polygon(ctx, points, fill, stroke = null) {
  if (!points.length) return;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) {
    ctx.lineTo(points[i][0], points[i][1]);
  }
  ctx.closePath();
  if (fill) {
    ctx.fillStyle = fill;
    ctx.fill();
  }
  if (stroke) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = 1.1;
    ctx.stroke();
  }
}

export function tint(hex, amount) {
  if (!hex || !hex.startsWith('#') || hex.length !== 7) return hex || IVORY;
  const rgb = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));
  return `rgb(${rgb.map(n => Math.round(amount > 0 ? n + (255 - n) * amount : n * (1 + amount))).join(',')})`;
}

function line(ctx, points, color = 'rgba(35,60,64,.28)', width = 1.5) {
  ctx.save();
  ctx.shadowColor = 'transparent';
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.stroke();
  ctx.restore();
}

function dot(ctx, x, y, radius, color) {
  ctx.save();
  ctx.shadowColor = 'transparent';
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, TAU);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.restore();
}

function eye(ctx, x, y, open = true, size = 2.7) {
  if (open === false || open === 'closed') {
    line(ctx, [[x - size, y], [x, y + 1.5], [x + size, y]], INK, 2);
    return;
  }
  dot(ctx, x, y, size, INK);
  if (size > 3) dot(ctx, x - .8, y - .9, size * .27, IVORY);
}

function fold(ctx, obj, x, y, w, h) {
  const direction = obj.crease === -1 || obj.crease === 'reverse' ? -1 : 1;
  line(ctx, [[x - w * .5, y - h * .5 * direction], [x + w * .5, y + h * .5 * direction]], 'rgba(255,255,255,.45)', 1);
  line(ctx, [[x - w * .5 + 1, y - h * .5 * direction + 1], [x + w * .5 + 1, y + h * .5 * direction + 1]], 'rgba(0,0,0,.18)', 1);
}

function diamond(ctx, x, y, w, h, color) {
  polygon(ctx, [[x - w / 2, y], [x, y - h / 2], [x + w / 2, y], [x, y + h / 2]], color);
}

function spotted(ctx, obj, bounds, color) {
  const [x, y, w, h] = bounds;
  const count = obj.count ?? 5;
  for (let i = 0; i < count; i++) {
    const px = x + 8 + (i * 23) % (w - 12);
    const py = y + 7 + (i * 17) % (h - 13);
    if (obj.pattern === 1 || obj.pattern === 'stripes') {
      polygon(ctx, [[px - 4, py - 8], [px + 2, py - 10], [px + 7, py + 7], [px + 2, py + 9]], color);
    } else {
      polygon(ctx, [[px - 5, py - 4], [px + 3, py - 6], [px + 7, py], [px + 2, py + 5], [px - 5, py + 3]], color);
    }
  }
}

function giraffe(ctx, obj) {
  const c = obj.color || '#e9a23b';
  const dark = tint(c, -.21);
  polygon(ctx, [[-39, 13], [-27, -17], [23, -14], [38, 12], [29, 37], [-30, 37]], c);
  polygon(ctx, [[-28, -16], [12, -9], [-3, 35], [-31, 35]], tint(c, .12));
  polygon(ctx, [[10, -7], [15, -100], [35, -104], [38, 14], [25, 33]], c);
  polygon(ctx, [[15, -100], [23, -89], [24, 17], [10, -7]], dark);
  polygon(ctx, [[17, -108], [31, -120], [57, -112], [65, -101], [53, -91], [28, -94]], tint(c, .15));
  polygon(ctx, [[29, -116], [34, -134], [40, -123], [43, -115]], dark);
  polygon(ctx, [[22, -113], [10, -124], [8, -112], [20, -105]], tint(c, -.1));
  polygon(ctx, [[-30, 31], [-15, 31], [-18, 77], [-28, 77]], dark);
  polygon(ctx, [[11, 31], [26, 30], [22, 77], [12, 77]], c);
  polygon(ctx, [[-35, 4], [-48, 13], [-53, 35], [-47, 37], [-42, 17]], dark);
  polygon(ctx, [[-56, 34], [-44, 34], [-47, 44]], '#704b37');
  polygon(ctx, [[-29, 71], [-18, 72], [-17, 78], [-30, 78]], '#73503a');
  polygon(ctx, [[12, 72], [23, 71], [25, 78], [11, 78]], '#73503a');
  spotted(ctx, obj, [-29, -12, 57, 45], '#a36a34');
  for (let i = 0; i < 4; i++) {
    diamond(ctx, 28, -77 + i * 19, 9, 11, '#b27937');
  }
  eye(ctx, 46, -108, obj.eye, 2.4);
  fold(ctx, obj, 3, 8, 47, 35);
  line(ctx, [[43, -96], [56, -96]], '#9b642e', 1.2);
}

function elephant(ctx, obj) {
  const c = obj.color || '#9aa3a8';
  polygon(ctx, [[-72, -20], [-51, -48], [13, -52], [52, -24], [49, 29], [-53, 32], [-75, 4]], c);
  polygon(ctx, [[-51, -47], [12, -50], [0, 5], [-69, 3]], tint(c, .14));
  polygon(ctx, [[-67, 1], [0, 5], [32, 29], [-53, 32]], tint(c, -.1));
  polygon(ctx, [[-51, 21], [-31, 23], [-33, 61], [-51, 61]], tint(c, -.15));
  polygon(ctx, [[10, 24], [31, 20], [32, 60], [12, 61]], c);
  polygon(ctx, [[32, -39], [64, -31], [76, -4], [67, 27], [45, 26], [28, 2]], tint(c, .1));
  polygon(ctx, [[-1, -40], [32, -40], [44, -16], [25, 17], [-3, 6], [-16, -17]], tint(c, .23));
  polygon(ctx, [[2, -35], [26, -31], [14, 4], [-10, -14]], tint(c, -.04));
  polygon(ctx, [[65, -4], [78, 0], [82, 35], [73, 54], [56, 53], [56, 44], [68, 40]], tint(c, -.08));
  polygon(ctx, [[53, 17], [67, 15], [56, 31], [45, 28]], IVORY);
  line(ctx, [[-71, -12], [-87, -4], [-90, 15]], tint(c, -.2), 3);
  polygon(ctx, [[-94, 11], [-85, 13], [-89, 24]], tint(c, -.3));
  eye(ctx, 62, -9, obj.eye, 3);
  fold(ctx, obj, -25, -12, 67, 55);
  line(ctx, [[-45, 53], [-35, 53]], tint(c, .25), 2);
  line(ctx, [[17, 53], [27, 53]], tint(c, .25), 2);
}

function zebra(ctx, obj) {
  const c = obj.color || '#fff0d1';
  polygon(ctx, [[-60, -21], [-40, -39], [20, -36], [46, -14], [37, 22], [-40, 24], [-60, 4]], c);
  polygon(ctx, [[-42, -37], [16, -35], [0, 18], [-48, 14]], tint(c, -.08));
  polygon(ctx, [[23, -24], [31, -69], [50, -67], [59, -31], [44, -7]], c);
  polygon(ctx, [[31, -69], [38, -82], [62, -77], [77, -60], [64, -49], [47, -52]], c);
  polygon(ctx, [[41, -77], [35, -94], [44, -97], [51, -78]], tint(c, -.12));
  polygon(ctx, [[53, -77], [55, -94], [64, -90], [64, -75]], c);
  polygon(ctx, [[28, -63], [29, -78], [36, -84], [37, -57]], '#344344');
  polygon(ctx, [[-45, 17], [-28, 18], [-31, 62], [-43, 62]], c);
  polygon(ctx, [[19, 17], [34, 13], [31, 62], [19, 62]], c);
  // Cut slits right through the zebra sheet, revealing the landscape beneath.
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  const stripes = obj.count ?? 5;
  for (let i = 0; i < stripes; i++) {
    const x = -42 + i * 14;
    if (obj.pattern === 1 || obj.pattern === 'spots') {
      diamond(ctx, x + 5, -6 + (i % 2) * 10, 13, 17, '#344344');
    } else {
      polygon(ctx, [[x, -33], [x + 8, -34], [x + 15, -3], [x + 8, 20], [x + 2, 21], [x + 7, -3]], '#344344');
    }
  }
  polygon(ctx, [[36, -62], [49, -57], [49, -48], [34, -52]], '#344344');
  polygon(ctx, [[35, -43], [53, -36], [51, -29], [32, -35]], '#344344');
  polygon(ctx, [[64, -65], [76, -60], [64, -50], [58, -55]], '#344344');
  polygon(ctx, [[-43, 52], [-31, 52], [-29, 63], [-44, 63]], '#344344');
  polygon(ctx, [[19, 52], [31, 52], [33, 63], [18, 63]], '#344344');
  ctx.restore();
  line(ctx, [[-56, -11], [-72, -2], [-74, 17]], '#344344', 3);
  eye(ctx, 58, -69, obj.eye, 2.4);
  fold(ctx, obj, -11, -5, 67, 37);
}

function flamingo(ctx, obj) {
  const c = obj.color || '#f27c8e';
  polygon(ctx, [[-33, 0], [-17, -20], [12, -18], [29, -1], [10, 18], [-20, 17]], c);
  polygon(ctx, [[-28, 0], [14, -11], [2, 13]], tint(c, -.16));
  polygon(ctx, [[10, -12], [16, -49], [4, -65], [12, -82], [27, -78], [28, -65], [23, -52], [23, -5]], tint(c, .13));
  polygon(ctx, [[13, -83], [28, -88], [43, -78], [38, -65], [24, -64]], c);
  polygon(ctx, [[36, -77], [48, -69], [43, -59], [33, -66]], IVORY);
  polygon(ctx, [[42, -68], [48, -69], [43, -59], [37, -62]], INK);
  polygon(ctx, [[-8, 15], [-3, 16], [-2, 61], [-7, 61]], '#b65c68');
  line(ctx, [[8, 15], [10, 44], [30, 44], [15, 65]], '#b65c68', 3);
  line(ctx, [[-7, 61], [-18, 64]], '#b65c68', 2.6);
  eye(ctx, 29, -78, obj.eye, 2.1);
  fold(ctx, obj, -9, -2, 33, 22);
}

function whale(ctx, obj) {
  const c = obj.color || '#3e7fa8';
  polygon(ctx, [[-88, -17], [-59, -44], [20, -47], [68, -21], [83, 5], [58, 31], [-23, 39], [-73, 21]], c);
  polygon(ctx, [[-85, -17], [-31, -30], [19, -46], [4, 10], [-71, 20]], tint(c, .12));
  polygon(ctx, [[-70, 20], [4, 10], [75, 7], [57, 31], [-23, 39]], '#c3d2cd');
  polygon(ctx, [[67, -12], [93, -15], [103, -39], [111, -7], [139, -16], [121, 7], [94, 12], [78, 7]], tint(c, -.12));
  polygon(ctx, [[0, 5], [30, 9], [47, 42], [17, 30]], tint(c, -.17));
  polygon(ctx, [[-6, -41], [5, -55], [16, -42]], tint(c, -.2));
  eye(ctx, -55, -4, obj.eye, 3.5);
  line(ctx, [[-76, 9], [-60, 16], [-42, 15]], '#385771', 2);
  line(ctx, [[-33, 23], [-11, 30], [16, 28]], '#92aaa9', 1.3);
  line(ctx, [[-22, 18], [2, 24], [27, 20]], '#92aaa9', 1.3);
  const count = obj.count ?? 3;
  for (let i = 0; i < count; i++) {
    polygon(ctx, [[-17 + i * 8, -48], [-28 + i * 15, -68 - (i % 2) * 13], [-21 + i * 13, -72 - (i % 2) * 10]], '#a3d8dd');
  }
  spotted(ctx, obj, [-45, -34, 79, 32], tint(c, .3));
  fold(ctx, obj, 2, -15, 103, 43);
}

function turtle(ctx, obj) {
  const c = obj.color || '#5fae7a';
  polygon(ctx, [[-35, -14], [-14, -35], [20, -28], [36, -5], [26, 21], [-9, 30], [-35, 13]], c);
  polygon(ctx, [[-14, -34], [0, -2], [-33, 13], [-35, -14]], tint(c, .18));
  polygon(ctx, [[0, -2], [20, -28], [36, -5], [25, 21]], tint(c, -.13));
  polygon(ctx, [[-9, 30], [0, -2], [25, 21]], tint(c, -.22));
  polygon(ctx, [[29, -8], [51, -13], [65, -3], [59, 12], [40, 13], [30, 5]], tint(c, .18));
  polygon(ctx, [[-16, -28], [-42, -46], [-40, -20], [-26, -12]], tint(c, -.08));
  polygon(ctx, [[13, 21], [36, 36], [37, 16], [26, 9]], tint(c, -.08));
  polygon(ctx, [[-26, 18], [-44, 34], [-13, 27]], tint(c, .05));
  polygon(ctx, [[-35, -6], [-51, 1], [-36, 6]], tint(c, -.15));
  eye(ctx, 55, -3, obj.eye, 2.6);
  const count = obj.count ?? 5;
  for (let i = 0; i < count; i++) {
    const a = (i / 5) * TAU;
    const x = Math.cos(a) * 17;
    const y = Math.sin(a) * 16 - 2;
    if (obj.pattern === 1 || obj.pattern === 'stripes') {
      polygon(ctx, [[x - 5, y - 8], [x, y - 9], [x + 6, y + 8], [x + 1, y + 9]], tint(c, -.25));
    } else {
      diamond(ctx, x, y, 11, 14, tint(c, -.22));
    }
  }
  fold(ctx, obj, 0, -4, 42, 43);
}

function jellyfish(ctx, obj) {
  const c = obj.color || '#e7a3c9';
  polygon(ctx, [[-35, 0], [-30, -22], [-12, -39], [10, -39], [31, -22], [38, 0], [22, 8], [6, 3], [-11, 8]], c);
  polygon(ctx, [[-30, -22], [-12, -39], [-5, -1], [-35, 0]], tint(c, .21));
  polygon(ctx, [[-12, -39], [10, -39], [18, -1], [-5, -1]], tint(c, .1));
  polygon(ctx, [[10, -39], [31, -22], [38, 0], [18, -1]], tint(c, -.14));
  const count = obj.count ?? 4;
  for (let i = 0; i < count; i++) {
    const x = -23 + i * 14;
    line(ctx, [[x, 6], [x - 5, 23], [x + 5, 39], [x - 2, 55]], tint(c, .12), 4);
    line(ctx, [[x + 1, 9], [x - 4, 23], [x + 6, 39]], tint(c, -.2), 1.2);
  }
  eye(ctx, -10, -7, obj.eye, 2);
  eye(ctx, 11, -7, obj.eye, 2);
  fold(ctx, obj, 0, -22, 43, 25);
}

function owl(ctx, obj) {
  const c = obj.color || '#b8875a';
  polygon(ctx, [[-34, -42], [-21, -25], [22, -25], [36, -43], [33, 25], [17, 49], [-20, 47], [-35, 21]], c);
  polygon(ctx, [[-34, -41], [-21, -25], [-6, 8], [-27, 34], [-35, 21]], tint(c, -.16));
  polygon(ctx, [[22, -25], [36, -43], [33, 25], [20, 38], [3, 8]], tint(c, -.25));
  polygon(ctx, [[-22, 8], [0, -3], [24, 8], [17, 40], [0, 47], [-19, 39]], '#e3bb83');
  polygon(ctx, [[-28, -21], [-4, -28], [0, -13], [-9, 6], [-27, -1]], '#f7dbac');
  polygon(ctx, [[3, -27], [28, -21], [27, -1], [10, 6], [0, -13]], '#f7dbac');
  polygon(ctx, [[-6, -5], [7, -5], [0, 7]], '#e8ac43');
  eye(ctx, -15, -11, obj.eye, 5.4);
  eye(ctx, 15, -11, obj.eye, 5.4);
  const count = obj.count ?? 5;
  for (let i = 0; i < count; i++) {
    const x = -13 + (i % 3) * 12;
    const y = 15 + Math.floor(i / 3) * 13;
    if (obj.pattern === 1 || obj.pattern === 'spots') diamond(ctx, x, y, 5, 7, '#a77252');
    else line(ctx, [[x - 3, y - 2], [x, y + 2], [x + 3, y - 2]], '#a77252', 1.7);
  }
  line(ctx, [[-16, 46], [-17, 54], [-24, 54]], '#d7ac65', 3);
  line(ctx, [[13, 46], [15, 54], [22, 54]], '#d7ac65', 3);
  fold(ctx, obj, 0, 22, 30, 28);
}

function peacock(ctx, obj) {
  const c = obj.color || '#2e8c8a';
  const feathers = obj.count ?? 7;
  for (let i = 0; i < feathers; i++) {
    const a = -Math.PI + .20 + i * (Math.PI - .4) / Math.max(1, feathers - 1);
    const x = Math.cos(a) * 64;
    const y = Math.sin(a) * 69 - 3;
    const dx = Math.cos(a + Math.PI / 2) * 13;
    const dy = Math.sin(a + Math.PI / 2) * 13;
    polygon(ctx, [[-4, 22], [x + dx, y + dy], [x, y - 14], [x - dx, y - dy], [4, 22]], i % 2 ? tint(c, -.16) : c);
    line(ctx, [[0, 22], [x, y - 7]], 'rgba(243,220,139,.35)', 1.1);
    diamond(ctx, x * .85, y * .82, 15, 21, '#e8bf64');
    ctx.save();
    ctx.globalCompositeOperation = 'destination-out';
    if (obj.pattern === 1 || obj.pattern === 'stripes') {
      const px = x * .85;
      const py = y * .82;
      polygon(ctx, [[px - 5, py - 6], [px - 1, py - 8], [px + 5, py + 5], [px + 1, py + 7]], '#000000');
    } else {
      diamond(ctx, x * .85, y * .82 - 1, 9, 13, '#000000');
    }
    ctx.restore();
    dot(ctx, x * .85, y * .82 - 2, 2.3, '#1e4667');
  }
  polygon(ctx, [[-19, 16], [-3, -3], [15, 9], [18, 37], [0, 49], [-20, 37]], '#397a9a');
  polygon(ctx, [[-3, -3], [-7, -31], [0, -45], [14, -43], [19, -32], [9, -20], [11, 17]], '#539cbb');
  polygon(ctx, [[12, -37], [30, -32], [15, -27]], '#e0ba64');
  polygon(ctx, [[-17, 22], [0, 15], [9, 34], [-2, 42]], '#356b91');
  if (obj.pattern === 1 || obj.pattern === 'stripes') {
    line(ctx, [[-28, -12], [-15, -7]], '#f5d685', 3);
    line(ctx, [[-25, -5], [-13, 0]], '#f5d685', 3);
    line(ctx, [[18, -10], [30, -17]], '#f5d685', 3);
    line(ctx, [[19, -3], [31, -10]], '#f5d685', 3);
  }
  line(ctx, [[-6, 47], [-9, 58], [-17, 58]], '#dbad61', 2.5);
  line(ctx, [[8, 46], [11, 58], [19, 58]], '#dbad61', 2.5);
  line(ctx, [[0, -44], [-6, -56]], '#c0cb93', 1.5);
  line(ctx, [[4, -44], [5, -59]], '#c0cb93', 1.5);
  line(ctx, [[8, -44], [14, -56]], '#c0cb93', 1.5);
  dot(ctx, -6, -56, 3, '#e8bf64');
  dot(ctx, 5, -59, 3, '#e8bf64');
  dot(ctx, 14, -56, 3, '#e8bf64');
  eye(ctx, 9, -35, obj.eye, 2.2);
  fold(ctx, obj, -1, 27, 25, 24);
}

function crane(ctx, obj) {
  const c = obj.color || '#f6d57e';
  polygon(ctx, [[-8, 5], [-44, -31], [-12, -20], [7, 5]], tint(c, .12));
  polygon(ctx, [[-8, 5], [24, -39], [18, -6], [8, 13]], c);
  polygon(ctx, [[-25, 16], [-8, 5], [9, 6], [25, 18], [0, 25]], tint(c, -.11));
  polygon(ctx, [[7, 7], [25, -7], [30, -29], [36, -24], [31, -2], [19, 18]], tint(c, .16));
  polygon(ctx, [[30, -29], [45, -23], [35, -20]], tint(c, -.13));
  polygon(ctx, [[-25, 16], [-44, 26], [-26, 23], [0, 25]], tint(c, -.25));
  fold(ctx, obj, -3, 0, 26, 24);
  eye(ctx, 35, -25, true, 1.2);
}

export function paperCrane(ctx, x, y, s = 1, color = '#f6d57e') {
  paintObject(ctx, { kind: 'crane', x, y, s, color, shadow: true });
}

function tree(ctx, obj) {
  const c = obj.color || '#6e8b3d';
  polygon(ctx, [[-7, 34], [-4, -18], [6, -20], [12, 35]], '#9d7550');
  polygon(ctx, [[1, -8], [-28, -23], [-28, -29], [4, -16]], '#8e684a');
  polygon(ctx, [[4, 4], [30, -21], [34, -19], [9, 16]], '#8e684a');
  polygon(ctx, [[-68, -31], [-52, -48], [-22, -54], [2, -51], [21, -59], [52, -49], [68, -32], [54, -18], [17, -19], [-10, -15], [-44, -17]], c);
  polygon(ctx, [[-68, -31], [-22, -54], [1, -29], [-44, -17]], tint(c, .12));
  polygon(ctx, [[1, -29], [21, -59], [52, -49], [68, -32], [17, -19]], tint(c, -.11));
  fold(ctx, obj, -8, -34, 85, 19);
  line(ctx, [[-3, 29], [1, -3]], '#c19965', 1.4);
}

function coral(ctx, obj) {
  const c = obj.color || '#f07f5c';
  polygon(ctx, [[-8, 35], [-5, -11], [-13, -33], [-7, -37], [3, -17], [7, 35]], c);
  polygon(ctx, [[-4, 13], [-28, -1], [-32, -23], [-24, -26], [-20, -7], [0, 2]], tint(c, -.12));
  polygon(ctx, [[4, 10], [24, -9], [25, -31], [33, -31], [33, -4], [8, 23]], tint(c, .16));
  if ((obj.count ?? 3) > 3) {
    polygon(ctx, [[-2, -5], [-15, -13], [-14, -27], [-7, -28], [-7, -17], [3, -8]], tint(c, .08));
  }
  if ((obj.count ?? 3) > 4) {
    polygon(ctx, [[28, -6], [43, -14], [43, -27], [49, -26], [50, -9], [34, 3]], tint(c, -.08));
  }
  fold(ctx, obj, 0, 12, 8, 37);
}

function moon(ctx, obj) {
  const c = obj.color || '#f2e3b0';
  const points = [];
  for (let i = 0; i < 13; i++) {
    const a = -.9 + i * (TAU - 1.8) / 12;
    points.push([Math.cos(a) * 36, Math.sin(a) * 36]);
  }
  points.push([6, 18], [-3, 0], [6, -18]);
  polygon(ctx, points, c);
  polygon(ctx, [[-3, 0], [-25, -25], [-35, -6], [-25, 26], [6, 18]], tint(c, -.12));
  fold(ctx, obj, -16, 0, 28, 42);
}

function sun(ctx, obj) {
  const c = obj.color || '#edba58';
  const n = obj.count ?? 12;
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU;
    polygon(ctx, [[Math.cos(a - .06) * 37, Math.sin(a - .06) * 37], [Math.cos(a) * 45, Math.sin(a) * 45], [Math.cos(a + .06) * 37, Math.sin(a + .06) * 37]], tint(c, .1));
  }
  const p = [];
  for (let i = 0; i < 16; i++) p.push([Math.cos(i / 16 * TAU) * 30, Math.sin(i / 16 * TAU) * 30]);
  polygon(ctx, p, c);
  polygon(ctx, [[-30, 0], [-21, -21], [0, -30], [0, 0], [-21, 21]], tint(c, .15));
  fold(ctx, obj, 0, 0, 40, 40);
}

function grass(ctx, obj) {
  const c = obj.color || '#8b9c64';
  polygon(ctx, [[-23, 15], [-20, -8], [-5, 7], [-6, -22], [6, -1], [15, -15], [16, 9], [29, 1], [21, 18]], c);
  polygon(ctx, [[-6, -22], [4, 15], [-1, 17]], tint(c, -.2));
  polygon(ctx, [[15, -15], [10, 16], [15, 15]], tint(c, .18));
  fold(ctx, obj, 0, 8, 21, 10);
}

function reed(ctx, obj) {
  const c = obj.color || '#729784';
  line(ctx, [[0, 30], [0, -24]], tint(c, -.12), 3);
  polygon(ctx, [[-1, 11], [-19, -11], [-11, 12], [0, 22]], c);
  polygon(ctx, [[1, 3], [21, -18], [16, 7], [0, 21]], tint(c, .1));
  polygon(ctx, [[-5, -23], [-5, -39], [1, -44], [6, -38], [5, -23]], '#b98660');
  fold(ctx, obj, -9, 3, 13, 17);
}

function leaf(ctx, obj) {
  const c = obj.color || '#82a47a';
  polygon(ctx, [[-23, 10], [-13, -11], [14, -16], [26, -10], [14, 10], [-6, 17]], c);
  polygon(ctx, [[-23, 10], [26, -10], [14, 10], [-6, 17]], tint(c, -.17));
  fold(ctx, obj, 0, 1, 40, -15);
  line(ctx, [[-26, 15], [20, -7]], tint(c, -.27), 1.2);
}

function flower(ctx, obj) {
  const c = obj.color || '#d8a166';
  const n = obj.count ?? 5;
  line(ctx, [[0, 23], [0, 0]], '#7d966e', 2);
  for (let i = 0; i < n; i++) {
    const a = i / n * TAU;
    diamond(ctx, Math.cos(a) * 9, Math.sin(a) * 9, 13, 14, i % 2 ? tint(c, -.1) : c);
  }
  diamond(ctx, 0, 0, 11, 11, '#ffe0a1');
  fold(ctx, obj, -2, -7, 9, 6);
}

function rock(ctx, obj) {
  const c = obj.color || '#bda681';
  polygon(ctx, [[-31, 14], [-21, -11], [4, -20], [27, -7], [34, 14], [8, 20]], c);
  polygon(ctx, [[-21, -11], [4, -20], [8, 20], [-31, 14]], tint(c, .15));
  polygon(ctx, [[4, -20], [27, -7], [34, 14], [8, 20]], tint(c, -.12));
  fold(ctx, obj, 5, 0, 30, 20);
}

function foldedStar(ctx, obj) {
  const c = obj.color || '#ffd866';
  const points = [];
  for (let i = 0; i < 10; i++) {
    const a = i * Math.PI / 5 - Math.PI / 2;
    const r = i % 2 ? 6 : 16;
    points.push([Math.cos(a) * r, Math.sin(a) * r]);
  }
  polygon(ctx, points, c);
  polygon(ctx, [[0, -16], [0, 0], [-9.4, 13]], tint(c, -.18));
  fold(ctx, obj, 0, 0, 10, 12);
}

function star(ctx, obj) {
  const n = obj.count ?? 1;
  if (n === 1) {
    foldedStar(ctx, obj);
    return;
  }
  for (let i = 0; i < n; i++) {
    ctx.save();
    ctx.translate(-20 + (i % 3) * 20, i > 2 ? 18 : i % 2 ? -8 : 5);
    ctx.scale(.65, .65);
    foldedStar(ctx, obj);
    ctx.restore();
  }
}

function bubble(ctx, obj) {
  const c = obj.color || '#84b4bf';
  const n = obj.count ?? 1;
  for (let k = 0; k < n; k++) {
    const x = k * 12 - (n - 1) * 6;
    const y = k % 2 ? -10 : 0;
    const p = [];
    for (let i = 0; i < 8; i++) {
      p.push([x + Math.cos(i * TAU / 8) * 10, y + Math.sin(i * TAU / 8) * 10]);
    }
    polygon(ctx, p, tint(c, -.16), c);
    polygon(ctx, [[x - 6, y - 4], [x - 2, y - 7], [x + 2, y - 6], [x - 4, y - 1]], tint(c, .3));
  }
}

function fish(ctx, obj) {
  const c = obj.color || '#e7b17c';
  polygon(ctx, [[-28, 0], [-40, -15], [-39, 14]], tint(c, -.1));
  polygon(ctx, [[-29, 0], [-9, -17], [15, -12], [31, 0], [12, 14], [-10, 16]], c);
  polygon(ctx, [[-29, 0], [-9, -17], [3, 0], [-10, 16]], tint(c, .16));
  polygon(ctx, [[-2, -14], [3, -24], [14, -12]], tint(c, -.15));
  polygon(ctx, [[0, 4], [6, -6], [12, 9]], tint(c, -.22));
  eye(ctx, 18, -2, obj.eye, 2.2);
  if (obj.pattern) {
    line(ctx, [[-13, -9], [-8, 11]], tint(c, -.35), 3);
    line(ctx, [[-3, -12], [2, 11]], tint(c, -.35), 3);
  }
  fold(ctx, obj, -7, -2, 29, 19);
}

function boat(ctx, obj) {
  const c = obj.color || '#f5f0e1';
  polygon(ctx, [[-37, 1], [0, 11], [39, 1], [23, 23], [-20, 23]], c);
  polygon(ctx, [[-37, 1], [0, 11], [-20, 23]], tint(c, -.15));
  polygon(ctx, [[-21, 1], [0, -30], [1, 11]], tint(c, .21));
  polygon(ctx, [[1, 11], [0, -30], [27, 2]], tint(c, .06));
  fold(ctx, obj, 5, 16, 35, 13);
}

function shell(ctx, obj) {
  const c = obj.color || '#c8ada0';
  polygon(ctx, [[-25, 5], [-24, -8], [-14, -20], [0, -24], [15, -18], [25, -5], [24, 8], [7, 19], [-9, 19]], c);
  polygon(ctx, [[-24, -8], [-14, -20], [0, 14], [-9, 19]], tint(c, .16));
  polygon(ctx, [[0, -24], [15, -18], [7, 19], [0, 14]], tint(c, -.12));
  const count = obj.count ?? 5;
  for (let i = 0; i < count; i++) {
    const a = Math.PI + i * Math.PI / Math.max(1, count - 1);
    line(ctx, [[0, 14], [Math.cos(a) * 21, Math.sin(a) * 22 - 1]], tint(c, -.25), 1);
  }
  fold(ctx, obj, 0, 0, 28, 18);
}

function perch(ctx, obj) {
  const c = obj.color || '#6b4a2e';
  polygon(ctx, [[-60, -5], [53, -9], [61, -1], [49, 8], [-59, 5]], c);
  polygon(ctx, [[-60, -5], [53, -9], [40, -1], [-49, 0]], tint(c, .2));
  polygon(ctx, [[-19, 4], [-14, 4], [-4, 40], [-11, 39]], tint(c, -.12));
  polygon(ctx, [[39, -5], [58, -30], [63, -28], [49, 1]], tint(c, -.05));
  fold(ctx, obj, -7, 0, 67, 7);
}

function lantern(ctx, obj) {
  const c = obj.color || '#dfb675';
  line(ctx, [[0, -35], [0, -23]], '#bca08b', 1.4);
  polygon(ctx, [[-18, -17], [0, -26], [18, -17], [16, 15], [0, 25], [-16, 15]], c);
  polygon(ctx, [[-18, -17], [0, -26], [0, 25], [-16, 15]], tint(c, .18));
  polygon(ctx, [[0, -26], [18, -17], [16, 15], [0, 25]], tint(c, -.17));
  polygon(ctx, [[-11, -11], [0, -15], [9, -10], [9, 9], [0, 14], [-10, 9]], '#ffe4a5');
  line(ctx, [[-18, -17], [18, -17]], '#8e6d72', 2);
  line(ctx, [[-15, 15], [15, 15]], '#8e6d72', 2);
  fold(ctx, obj, 0, -1, 23, 24);
}

function sign(ctx, obj) {
  const c = obj.color || '#c9ae85';
  polygon(ctx, [[-4, 0], [4, 0], [5, 35], [-5, 35]], tint(c, -.17));
  polygon(ctx, [[-28, -23], [20, -24], [30, -13], [25, 9], [-28, 10]], c);
  polygon(ctx, [[-28, -23], [20, -24], [25, -18], [-26, -17]], tint(c, .22));
  ctx.save();
  ctx.shadowColor = 'transparent';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#435551';
  ctx.font = 'bold 24px Georgia';
  ctx.fillText(obj.letter || 'A', 0, -7);
  ctx.restore();
  fold(ctx, obj, 18, 1, 10, 11);
}

function butterfly(ctx, obj) {
  const c = obj.color || '#cd8d79';
  polygon(ctx, [[0, 0], [-18, -20], [-26, -14], [-21, 4], [-8, 6]], c);
  polygon(ctx, [[0, 0], [18, -20], [26, -14], [21, 4], [8, 6]], tint(c, .15));
  polygon(ctx, [[-1, 1], [-16, 7], [-14, 20], [-4, 14]], tint(c, -.13));
  polygon(ctx, [[1, 1], [16, 7], [14, 20], [4, 14]], tint(c, -.02));
  line(ctx, [[0, -10], [0, 14]], '#705f54', 2.5);
  line(ctx, [[0, -9], [-6, -15]], '#705f54', 1);
  line(ctx, [[0, -9], [6, -15]], '#705f54', 1);
  fold(ctx, obj, -13, -6, 13, 13);
}

const PAINTERS = {
  giraffe, elephant, zebra, flamingo, whale, turtle, jellyfish,
  owl, peacock, crane, tree, coral, moon, sun, grass, reed,
  flower, rock, leaf, star, bubble, fish, boat, shell, perch,
  lantern, sign, butterfly,
};

const paperCutouts = new Map();

function cutoutBuffer(obj) {
  const key = [obj.kind, obj.color, obj.pattern, obj.count, obj.crease,
    obj.eye, obj.letter].join(':');
  if (paperCutouts.has(key)) return paperCutouts.get(key);
  const canvas = typeof OffscreenCanvas === 'function'
    ? new OffscreenCanvas(320, 320)
    : document.createElement('canvas');
  canvas.width = 320;
  canvas.height = 320;
  const paper = canvas.getContext('2d');
  paper.translate(160, 160);
  paper.lineJoin = 'round';
  PAINTERS[obj.kind](paper, obj);
  // Cutouts stay isolated from the enclosure. Transparent stripes and feather
  // eyes expose the underlying scene rather than erasing its background sheet.
  if (paperCutouts.size > 180) paperCutouts.clear();
  paperCutouts.set(key, canvas);
  return canvas;
}

export function paintObject(ctx, obj, chapter = 0) {
  if (obj.hidden || obj.visible === false) return;
  const painter = PAINTERS[obj.kind];
  if (!painter) return;
  ctx.save();
  ctx.translate(obj.x, obj.y);
  ctx.rotate(obj.rotation || 0);
  const size = (obj.s ?? 1) * (obj.size ?? 1);
  ctx.scale(obj.flip ? -size : size, size);
  ctx.lineJoin = 'round';
  if (obj.shadow !== false) {
    ctx.shadowColor = chapter === 0 ? 'rgba(0,0,0,.20)' : 'rgba(0,0,20,.35)';
    ctx.shadowBlur = 0;
    ctx.shadowOffsetX = 4;
    ctx.shadowOffsetY = 6;
  } else {
    ctx.shadowColor = 'transparent';
  }
  ctx.drawImage(cutoutBuffer(obj), -160, -160);
  if (obj.kind === 'owl' && obj.shadow !== false) {
    // An interior chest facet makes the changed shadow legible at its hit center.
    polygon(ctx, [[-12, 28], [0, 24], [12, 29], [4, 36], [-5, 36]], 'rgba(34,32,50,.22)');
    line(ctx, [[-11, 28], [0, 24], [11, 29]], 'rgba(255,255,255,.34)', 1);
  }
  ctx.restore();
}

export function paperGrain(ctx, width, height, dark = false) {
  // Sparse fibers read as paper without raster noise or nondeterministic textures.
  ctx.save();
  ctx.shadowColor = 'transparent';
  ctx.lineWidth = .7;
  for (let i = 0; i < 170; i++) {
    const x = (i * 113 + 37) % width;
    const y = (i * 79 + 19) % height;
    ctx.strokeStyle = dark ? 'rgba(218,238,222,.035)' : 'rgba(96,71,40,.045)';
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 2 + i % 4, y - 1);
    ctx.stroke();
  }
  ctx.restore();
}
