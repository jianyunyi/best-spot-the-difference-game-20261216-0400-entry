// THE PAPER ZOO — warm rag-paper savanna, layered terrain, and folded wildlife.
import { polygon, paintObject, paperGrain } from './paint-paper.js';

function distantAcacia(ctx, x, y, scale, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  polygon(ctx, [[-4, 34], [-2, -4], [4, -4], [6, 34]], color);
  polygon(ctx, [[0, 8], [-25, -8], [-23, -12], [2, 0]], color);
  polygon(ctx, [[-45, -7], [-32, -19], [-10, -22], [3, -19], [24, -23], [42, -13], [48, -4], [20, 1], [-12, 0]], color);
  ctx.restore();
}

function horizon(ctx) {
  polygon(ctx, [[0, 191], [47, 179], [91, 184], [147, 164], [194, 176], [250, 164], [302, 173], [365, 156], [422, 168], [475, 150], [535, 160], [576, 151], [576, 336], [0, 331]], '#d9c99e');
  polygon(ctx, [[0, 216], [62, 207], [120, 215], [178, 204], [237, 210], [297, 196], [346, 212], [405, 202], [464, 207], [518, 188], [576, 199], [576, 371], [0, 362]], '#bbc08c');
  distantAcacia(ctx, 32, 171, .52, '#bdc09b');
  distantAcacia(ctx, 99, 176, .38, '#bcc09b');
  distantAcacia(ctx, 330, 170, .45, '#b6bd97');
  distantAcacia(ctx, 402, 170, .31, '#b6bd97');
  distantAcacia(ctx, 544, 161, .55, '#b1ba92');
  polygon(ctx, [[0, 244], [53, 231], [108, 244], [177, 220], [239, 235], [292, 223], [355, 241], [421, 229], [473, 238], [531, 216], [576, 225], [576, 500], [0, 500]], '#cbb075');
  polygon(ctx, [[0, 244], [108, 244], [177, 220], [137, 285], [0, 314]], '#dcca99');
  polygon(ctx, [[292, 223], [355, 241], [421, 229], [385, 285], [255, 298]], '#dcca99');
}

function tornPaperHorizon(ctx) {
  // A narrow white paper core catches light along the irregular torn ridge.
  const edge = [];
  for (let i = 0; i <= 72; i++) {
    const x = i * 8;
    const broad = 233 - Math.sin(i * .18) * 9;
    const tooth = ((i * 17) % 5 - 2) * .9;
    edge.push([x, broad + tooth]);
  }
  const core = edge.concat(edge.slice().reverse().map(([x, y]) => [x, y + 2]));
  polygon(ctx, core, 'rgba(255,248,234,.39)');
}

function foldedGround(ctx) {
  polygon(ctx, [[0, 335], [66, 321], [129, 338], [204, 314], [269, 325], [330, 306], [402, 318], [467, 305], [528, 321], [576, 307], [576, 500], [0, 500]], '#c9ab70');
  polygon(ctx, [[0, 335], [66, 321], [129, 338], [103, 412], [0, 406]], '#dfc88f');
  polygon(ctx, [[204, 314], [269, 325], [330, 306], [358, 384], [252, 403]], '#e1ca93');
  polygon(ctx, [[467, 305], [528, 321], [576, 307], [576, 422], [493, 413]], '#dac38c');
  // The pond is several stacked sheets. Hard edges preserve the cut-paper language.
  polygon(ctx, [[284, 354], [324, 333], [398, 336], [444, 355], [504, 363], [539, 391], [513, 414], [453, 426], [368, 420], [317, 399]], '#b6b68e');
  polygon(ctx, [[299, 357], [330, 342], [393, 344], [439, 362], [500, 370], [525, 391], [503, 404], [449, 415], [371, 409], [328, 393]], '#6f9e99');
  polygon(ctx, [[299, 357], [393, 344], [372, 376], [328, 393]], '#a4c0b4');
  polygon(ctx, [[372, 376], [439, 362], [500, 370], [449, 415], [371, 409]], '#9bb9ae');
  polygon(ctx, [[0, 441], [73, 422], [144, 438], [204, 430], [273, 449], [347, 434], [410, 448], [481, 431], [541, 439], [576, 430], [576, 500], [0, 500]], '#c5a36a');
  polygon(ctx, [[0, 441], [73, 422], [144, 438], [103, 500], [0, 500]], '#d9c08a');
  polygon(ctx, [[204, 430], [273, 449], [347, 434], [317, 500], [236, 500]], '#dec38b');
  polygon(ctx, [[410, 448], [481, 431], [541, 439], [506, 500], [436, 500]], '#ddc38d');
}

function foldLines(ctx) {
  ctx.save();
  ctx.strokeStyle = 'rgba(107,89,53,.10)';
  ctx.lineWidth = 1;
  const creases = [
    [[0, 314], [137, 285], [177, 220]],
    [[252, 403], [269, 325], [330, 306]],
    [[103, 500], [144, 438], [73, 422]],
    [[317, 500], [273, 449]],
    [[506, 500], [541, 439]],
  ];
  for (const points of creases) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    points.slice(1).forEach(p => ctx.lineTo(...p));
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,245,205,.34)';
  for (let i = 0; i < 6; i++) {
    const x = 331 + i * 28;
    const y = 367 + i % 3 * 12;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + 17, y - 1);
    ctx.stroke();
  }
  ctx.restore();
}

function ragEdges(ctx) {
  // Tiny interrupted edges look like a sheet pulled from a handmade-paper book.
  ctx.save();
  ctx.fillStyle = 'rgba(255,246,218,.53)';
  for (let i = 0; i < 32; i++) {
    const x = i * 19;
    polygon(ctx, [[x, 0], [x + 8, 0], [x + 5, 2 + i % 3]], 'rgba(255,252,235,.65)');
    polygon(ctx, [[x, 500], [x + 11, 500], [x + 5, 497 - i % 2]], 'rgba(255,246,218,.45)');
  }
  ctx.restore();
}

export function paintSavanna(ctx, scene) {
  ctx.save();
  ctx.fillStyle = '#f4e7cc';
  ctx.fillRect(0, 0, 576, 500);
  polygon(ctx, [[0, 0], [576, 0], [576, 91], [435, 117], [313, 95], [177, 119], [0, 85]], '#f4e7cc');
  polygon(ctx, [[0, 0], [114, 0], [0, 92]], '#fff6df');
  // Paper clouds consist of quiet, angular scraps rather than smooth cartoon puffs.
  polygon(ctx, [[58, 58], [78, 47], [94, 50], [108, 41], [132, 46], [151, 61], [136, 69], [83, 68]], '#fffae9');
  polygon(ctx, [[294, 40], [312, 28], [337, 31], [349, 25], [372, 36], [381, 47], [326, 52]], '#fff8e4');
  polygon(ctx, [[495, 126], [516, 116], [538, 119], [552, 112], [576, 128], [576, 138], [512, 138]], '#faf0d4');
  horizon(ctx);
  tornPaperHorizon(ctx);
  foldedGround(ctx);
  foldLines(ctx);
  for (const object of scene.objects) paintObject(ctx, object, 0);
  paperGrain(ctx, 576, 500);
  ragEdges(ctx);
  ctx.restore();
}
