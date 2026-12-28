// The haunted PC. Its face follows data-mood, which app.js sets.
import { Grid, start, at, hash, pick, calm } from './ascii.js';
import { ART } from './art.js';

const COLORS = ['#6b1730', '#a3223c', '#ea2440', '#ff2f8e', '#ff9fcb', '#cdb0ac', '#f6e6e0', '#ffb35c', '#8d6570', '#4a1422'];
const DRIED = 1, BLOOD = 2, HOT = 3, PALE = 4, BONE = 6, FLAME = 7;
const small = () => innerWidth < 640;

// The name, with blood running off the line under it.
function title(canvas) {
  const art = small() ? ART.titleSmall : ART.title, width = document.documentElement.clientWidth;
  const cell = Math.min(small() ? 6 : 8, (width * 0.92) / art.cols);
  const cols = Math.ceil(width / cell), top = 2, line = top + art.rows + 1, drop = small() ? 8 : 11, rows = line + drop;
  const grid = new Grid(canvas, cols, rows, cols * cell), left = Math.floor((cols - art.cols) / 2);
  const drips = [];
  for (let c = 2; c < cols - 2; c += 3 + Math.floor(hash(c, 1) * 9)) drips.push({ c, long: 1 + Math.floor(hash(c, 2) ** 2.2 * (drop - 2)), wide: hash(c, 3) > 0.72, start: 0.6 + hash(c, 4) * 1.6 });
  return { grid, draw(t) {
    grid.touch(5);
    for (let r = 0; r < line; r++) for (let c = 0; c < cols; c++) {
      const i = r * cols + c;
      if (r === line - 1) { grid.put(i, t > Math.abs(c - cols / 2) / (cols * 0.6) ? '=' : ' ', BLOOD); continue; }
      const a = at(art, c - left, r - top), down = (r - top) / art.rows;
      grid.cell(i, a < 0 ? ' ' : art.chars[a], down < 0.4 ? BONE : down < 0.6 ? PALE : down < 0.8 ? HOT : BLOOD, t, HOT, BONE);
    }
    for (const d of drips) {
      const grown = Math.max(0, Math.min(1, (t - d.start) / 2.2)), end = d.long * (1 - (1 - grown) ** 2);
      const fall = ((t + d.c) % (5 + hash(d.c, 6) * 9)) * 9; // now and then a drop lets go
      for (let r = 0; r < drop; r++) {
        const falling = grown === 1 && d.long > 2 && !calm && Math.floor(d.long + fall) === r;
        const letter = r < end - 1 ? (d.wide ? 'H' : '|') : r < end ? (d.wide ? 'V' : ':') : falling ? (r % 2 ? '.' : "'") : ' ';
        grid.put((line + r) * cols + d.c, letter, falling ? DRIED : BLOOD);
      }
      if (d.wide && end > 1) { grid.put(line * cols + d.c - 1, '\\', BLOOD); grid.put(line * cols + d.c + 1, '/', BLOOD); }
    }
  } };
}

function room(canvas) {
  const art = ART.room, { cols, rows } = art;
  const grid = new Grid(canvas, cols, rows, Math.min(canvas.parentElement.clientWidth, small() ? 330 : 440));
  // Less than 0 is inside the window. The top is two circles that meet in a point.
  const spring = 38, half = cols / 3;
  const edge = (c, r) => { const x = Math.abs(c + 0.5 - cols / 2) / 1.5; return r > spring ? x - half : Math.hypot(x + half * 0.38, spring - r) - half * 1.38; };
  let mood = canvas.dataset.mood, before = mood, changed = -9;
  const face = (name, c, r) => {
    const f = name === 'dead' ? null : ART[name], a = f ? at(f, c - f.col, r - f.row) : -1;
    return a < 0 ? [art.chars[r * cols + c], art.tint[r * cols + c]] : [f.chars[a], f.tint[a]];
  };
  return { grid, draw(t) {
    grid.touch(6);
    if (canvas.dataset.mood !== mood) { before = mood; mood = canvas.dataset.mood; changed = t; }
    for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
      const i = r * cols + c, d = edge(c, r);
      if (d > 0) { grid.put(i, ' ', 0); continue; }
      if (d > -1.4 || r === rows - 1) { grid.cell(i, r === rows - 1 ? '=' : r > spring ? (c % 2 ? 'H' : '|') : c < cols / 2 ? '/' : '\\', r < 20 ? HOT : r < 46 ? BLOOD : DRIED, t, HOT, PALE); continue; }
      if (d > -2.4) { grid.put(i, ' ', 0); continue; }
      const screen = r >= 23 && r < 41 && c >= 24 && c < 58;
      let [letter, tint] = screen ? face(calm || t - changed > 0.15 + hash(c, r) * 0.5 ? mood : before, c, r) : [art.chars[i], art.tint[i]];
      let color = parseInt(tint, 36);
      if (screen && !calm) {
        if (t - changed < 0.6 && hash(c, r, Math.floor(t * 20)) > 0.6) { letter = pick('#%*+=/\\', hash(c, t)); color = HOT; }
        // A bright line rolls down the glass. While it thinks, the dots take turns.
        else if (color === PALE && mood === 'thinking' && Math.floor(t * 3) % 3 !== Math.floor((c - 24) / 11.4)) color = 0;
        else if (color !== PALE && Math.floor(t * 9) % 34 === r - 23) color = DRIED;
      } else if (color === FLAME && !calm) {
        // Flames lose their tips and get them back.
        const sway = Math.sin(t * 7 + c) + Math.sin(t * 11.3 + r);
        letter = sway > 1.35 ? ' ' : pick('*%#@&S', hash(c, r, Math.floor(t * 9))); if (sway < -1.2) color = BONE;
      } else if (color === BLOOD && Math.sin(c * 0.3 + r * 0.5 - t * 1.3) > 0.93) color = HOT; // light moving over the moon
      grid.cell(i, letter, color, t, HOT, PALE);
    }
  } };
}

start(COLORS, () => [title(document.getElementById('title')), room(document.getElementById('scene'))]);
