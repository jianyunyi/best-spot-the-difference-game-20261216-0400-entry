// THE PAPER ZOO — violet night paper, layered woodland, and jewel-colored birds.
import { polygon, paintObject, paperGrain } from './paint-paper.js';

function distantPines(ctx) {
  const silhouettes = [
    [21, 246, .7], [62, 258, .5], [107, 234, .8], [162, 248, .5],
    [213, 240, .7], [269, 252, .5], [323, 238, .8], [378, 250, .5],
    [428, 236, .7], [478, 244, .6], [536, 228, .9], [575, 251, .6],
  ];
  for (const [x, y, s] of silhouettes) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    polygon(ctx, [[-7, 47], [-5, -38], [4, -38], [7, 47]], '#3c315c');
    polygon(ctx, [[0, -72], [-31, -23], [-17, -24], [-41, 14], [-21, 13], [-45, 42], [39, 41], [20, 14], [34, 14], [16, -24], [28, -23]], '#40335f');
    polygon(ctx, [[0, -72], [0, 40], [39, 41], [20, 14], [34, 14], [16, -24], [28, -23]], '#3a3058');
    ctx.restore();
  }
}

function rollingPaper(ctx) {
  polygon(ctx, [[0, 299], [60, 279], [124, 289], [185, 269], [246, 284], [305, 271], [372, 288], [434, 269], [496, 280], [576, 266], [576, 500], [0, 500]], '#49405f');
  polygon(ctx, [[0, 299], [60, 279], [124, 289], [104, 369], [0, 365]], '#524965');
  polygon(ctx, [[185, 269], [246, 284], [305, 271], [282, 349], [212, 352]], '#544a68');
  polygon(ctx, [[434, 269], [496, 280], [576, 266], [576, 348], [456, 357]], '#514668');
  polygon(ctx, [[0, 367], [64, 346], [133, 364], [193, 345], [254, 366], [318, 349], [383, 365], [448, 346], [508, 365], [576, 344], [576, 500], [0, 500]], '#5d5068');
  polygon(ctx, [[0, 367], [64, 346], [133, 364], [105, 446], [0, 436]], '#685a71');
  polygon(ctx, [[193, 345], [254, 366], [318, 349], [291, 428], [217, 431]], '#695a73');
  polygon(ctx, [[383, 365], [448, 346], [508, 365], [482, 435], [406, 445]], '#695b74');
  polygon(ctx, [[0, 440], [63, 425], [128, 441], [191, 428], [253, 448], [317, 431], [379, 445], [443, 428], [507, 446], [576, 425], [576, 500], [0, 500]], '#7b6879');
  polygon(ctx, [[0, 440], [63, 425], [128, 441], [110, 500], [0, 500]], '#857282');
  polygon(ctx, [[191, 428], [253, 448], [317, 431], [290, 500], [219, 500]], '#897482');
  polygon(ctx, [[379, 445], [443, 428], [507, 446], [482, 500], [399, 500]], '#857184');
}

function foldedBranches(ctx) {
  polygon(ctx, [[0, 189], [60, 165], [125, 157], [169, 172], [169, 179], [119, 169], [65, 179], [0, 206]], '#705663');
  polygon(ctx, [[0, 189], [60, 165], [125, 157], [109, 165], [59, 172], [0, 199]], '#8b6c78');
  polygon(ctx, [[54, 175], [45, 132], [32, 114], [37, 111], [52, 129], [66, 173]], '#705663');
  polygon(ctx, [[116, 165], [143, 130], [148, 132], [126, 167]], '#705663');
  polygon(ctx, [[576, 190], [519, 171], [467, 168], [410, 181], [410, 189], [468, 181], [515, 184], [576, 207]], '#705663');
  polygon(ctx, [[576, 190], [519, 171], [467, 168], [480, 174], [519, 179], [576, 201]], '#8b6c78');
  polygon(ctx, [[523, 176], [534, 134], [548, 119], [551, 122], [541, 138], [534, 180]], '#705663');
  polygon(ctx, [[465, 177], [439, 142], [444, 139], [476, 175]], '#705663');
}

function threadConstellations(ctx) {
  ctx.save();
  ctx.strokeStyle = 'rgba(218,199,168,.09)';
  ctx.lineWidth = .8;
  const paths = [
    [[41, 39], [89, 61], [127, 35], [173, 51]],
    [[310, 30], [339, 58], [372, 45], [410, 62]],
    [[471, 44], [507, 29], [542, 62]],
  ];
  for (const path of paths) {
    ctx.beginPath();
    ctx.moveTo(...path[0]);
    path.slice(1).forEach(p => ctx.lineTo(...p));
    ctx.stroke();
  }
  // Pinholes and fibers add material without disguising the clickable changes.
  for (let i = 0; i < 32; i++) {
    const x = (i * 97 + 23) % 576;
    const y = (i * 43 + 17) % 250;
    ctx.fillStyle = i % 3 ? 'rgba(241,220,173,.22)' : 'rgba(255,236,194,.35)';
    ctx.fillRect(x, y, 1.5, 1.5);
  }
  ctx.restore();
}

function bottomCreases(ctx) {
  ctx.save();
  ctx.strokeStyle = 'rgba(37,24,57,.18)';
  ctx.lineWidth = 1;
  for (const [x, y, x2, y2] of [[110, 500, 128, 441], [219, 500, 253, 448], [482, 500, 507, 446], [105, 446, 133, 364], [291, 428, 318, 349], [406, 445, 448, 346]]) {
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }
  for (let i = 0; i < 28; i++) {
    const x = i * 23;
    polygon(ctx, [[x, 0], [x + 12, 0], [x + 7, 3]], '#392953');
    polygon(ctx, [[x, 500], [x + 11, 500], [x + 5, 498]], '#96808f');
  }
  ctx.restore();
}

export function paintAviary(ctx, scene) {
  ctx.save();
  ctx.fillStyle = '#2a1b45';
  ctx.fillRect(0, 0, 576, 500);
  polygon(ctx, [[0, 0], [576, 0], [576, 94], [470, 112], [365, 96], [267, 115], [163, 96], [62, 112], [0, 101]], '#3b2760');
  polygon(ctx, [[0, 101], [62, 112], [163, 96], [267, 115], [365, 96], [470, 112], [576, 94], [576, 252], [0, 252]], '#2a1b45');
  threadConstellations(ctx);
  distantPines(ctx);
  rollingPaper(ctx);
  foldedBranches(ctx);
  for (const object of scene.objects) paintObject(ctx, object, 2);
  paperGrain(ctx, 576, 500, true);
  bottomCreases(ctx);
  ctx.restore();
}
