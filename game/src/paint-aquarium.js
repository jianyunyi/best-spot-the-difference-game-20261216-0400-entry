// THE PAPER ZOO — ink-dyed underwater paper, folded reefs, and floating creatures.
import { polygon, paintObject, paperGrain } from './paint-paper.js';

function lightRibbons(ctx) {
  polygon(ctx, [[25, 0], [79, 0], [204, 330], [135, 337]], 'rgba(164,210,199,.075)');
  polygon(ctx, [[167, 0], [185, 0], [309, 360], [262, 368]], 'rgba(183,220,209,.045)');
  polygon(ctx, [[389, 0], [424, 0], [370, 344], [318, 354]], 'rgba(183,220,209,.05)');
  polygon(ctx, [[531, 0], [576, 0], [499, 350], [450, 354]], 'rgba(183,220,209,.06)');
}

function layeredReef(ctx) {
  polygon(ctx, [[0, 295], [32, 276], [54, 280], [75, 264], [91, 276], [112, 270], [132, 298], [154, 299], [176, 319], [0, 368]], '#214b5c');
  polygon(ctx, [[576, 256], [544, 270], [528, 254], [501, 270], [478, 262], [457, 295], [433, 292], [412, 325], [576, 354]], '#20465a');
  polygon(ctx, [[0, 338], [55, 321], [104, 335], [155, 322], [212, 341], [266, 325], [323, 339], [378, 321], [435, 332], [493, 314], [543, 326], [576, 317], [576, 500], [0, 500]], '#315769');
  polygon(ctx, [[0, 359], [70, 341], [132, 360], [183, 347], [241, 365], [301, 349], [351, 367], [413, 350], [472, 369], [531, 351], [576, 367], [576, 500], [0, 500]], '#52777d');
  polygon(ctx, [[0, 359], [70, 341], [132, 360], [102, 421], [0, 431]], '#5d8282');
  polygon(ctx, [[241, 365], [301, 349], [351, 367], [319, 430], [245, 430]], '#5c7f82');
  polygon(ctx, [[413, 350], [472, 369], [531, 351], [510, 420], [441, 436]], '#658388');
  polygon(ctx, [[0, 434], [66, 419], [128, 437], [192, 416], [256, 435], [316, 419], [378, 434], [440, 418], [503, 436], [576, 417], [576, 500], [0, 500]], '#829b95');
  polygon(ctx, [[0, 434], [66, 419], [128, 437], [102, 500], [0, 500]], '#8fa69c');
  polygon(ctx, [[192, 416], [256, 435], [316, 419], [288, 500], [217, 500]], '#9aafa0');
  polygon(ctx, [[378, 434], [440, 418], [503, 436], [483, 500], [395, 500]], '#8da69a');
}

function littleReefFans(ctx) {
  ctx.save();
  ctx.strokeStyle = '#2d6470';
  ctx.lineWidth = 3;
  for (const [x, y, s] of [[29, 315, 1], [98, 316, .7], [532, 300, 1], [483, 314, .7]]) {
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.moveTo(x, y + 32 * s);
      ctx.lineTo(x + i * 9 * s, y + 6 * s);
      ctx.lineTo(x + i * 14 * s, y - 8 * s);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function sandFolds(ctx) {
  ctx.save();
  ctx.strokeStyle = 'rgba(28,68,75,.17)';
  ctx.lineWidth = 1.1;
  const seams = [
    [[102, 500], [128, 437], [66, 419]],
    [[217, 500], [256, 435], [316, 419]],
    [[483, 500], [503, 436], [440, 418]],
    [[0, 431], [102, 421], [132, 360]],
    [[245, 430], [301, 349]],
  ];
  for (const seam of seams) {
    ctx.beginPath();
    ctx.moveTo(...seam[0]);
    seam.slice(1).forEach(p => ctx.lineTo(...p));
    ctx.stroke();
  }
  for (let i = 0; i < 23; i++) {
    const x = (i * 73 + 19) % 576;
    const y = 390 + (i * 31) % 101;
    polygon(ctx, [[x, y], [x + 4, y - 2], [x + 6, y + 1], [x + 2, y + 2]], 'rgba(224,222,180,.23)');
  }
  ctx.restore();
}

function deckle(ctx) {
  for (let i = 0; i < 28; i++) {
    const x = i * 23;
    polygon(ctx, [[x, 0], [x + 14, 0], [x + 10, 3]], '#1d4e61');
    polygon(ctx, [[x, 500], [x + 13, 500], [x + 5, 497]], '#9fb1a0');
  }
  ctx.save();
  ctx.strokeStyle = 'rgba(146,190,190,.16)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 40);
  ctx.lineTo(89, 49);
  ctx.lineTo(180, 39);
  ctx.lineTo(273, 48);
  ctx.lineTo(369, 37);
  ctx.lineTo(468, 47);
  ctx.lineTo(576, 37);
  ctx.stroke();
  ctx.restore();
}

export function paintAquarium(ctx, scene) {
  ctx.save();
  ctx.fillStyle = '#0f3b44';
  ctx.fillRect(0, 0, 576, 500);
  polygon(ctx, [[0, 0], [576, 0], [576, 113], [473, 129], [374, 109], [279, 127], [178, 109], [83, 128], [0, 115]], '#16525c');
  polygon(ctx, [[0, 113], [83, 128], [178, 109], [279, 127], [374, 109], [473, 129], [576, 113], [576, 262], [488, 248], [392, 267], [291, 245], [191, 265], [91, 247], [0, 269]], '#0f3b44');
  polygon(ctx, [[0, 269], [91, 247], [191, 265], [291, 245], [392, 267], [488, 248], [576, 262], [576, 383], [0, 383]], '#16444c');
  lightRibbons(ctx);
  layeredReef(ctx);
  littleReefFans(ctx);
  sandFolds(ctx);
  for (const object of scene.objects) paintObject(ctx, object, 1);
  paperGrain(ctx, 576, 500, true);
  deckle(ctx);
  ctx.restore();
}
