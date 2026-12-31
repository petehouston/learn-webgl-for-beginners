const EMPTY = 1e10;

// The distance to the closest filled pixel, squared, along one line
function sweep(line, n) {
  const result = new Float32Array(n);
  const spots = [0];
  const borders = [-Infinity, Infinity];
  for (let q = 1; q < n; q += 1) {
    let s;
    do {
      const p = spots[spots.length - 1];
      s = (line[q] + q * q - line[p] - p * p) / (2 * q - 2 * p);
    } while (s <= borders[spots.length - 1] && spots.pop() !== undefined);
    spots.push(q);
    borders[spots.length - 1] = s;
    borders[spots.length] = Infinity;
  }
  for (let q = 0, k = 0; q < n; q += 1) {
    while (borders[k + 1] < q) k += 1;
    result[q] = (q - spots[k]) ** 2 + line[spots[k]];
  }
  return result;
}

// amount: how much of each pixel is covered, 0 to 1
function distances(amount, n) {
  const field = Float32Array.from(amount, (a) => {
    if (a >= 1) return 0;
    return a <= 0 ? EMPTY : Math.max(0, 0.5 - a) ** 2;
  });
  for (let x = 0; x < n; x += 1) {
    const column = Float32Array.from({ length: n }, (_, y) => field[y * n + x]);
    sweep(column, n).forEach((value, y) => { field[y * n + x] = value; });
  }
  for (let y = 0; y < n; y += 1) field.set(sweep(field.slice(y * n, y * n + n), n), y * n);
  return field.map(Math.sqrt);
}

const LETTERS = Array.from({ length: 95 }, (_, i) => String.fromCharCode(32 + i)).join('');

// Draws all letters with the 2D canvas and turns them into distances
export function createFont(gl, options = {}) {
  const { family = 'sans-serif', weight = 700, letters = LETTERS } = options;
  const cell = 64;
  const size = 40;                    // the letter in the cell
  const reach = 8;                    // how many pixels the distance goes in each direction
  const columns = 12;
  const rows = Math.ceil(letters.length / columns);
  const paper = document.createElement('canvas');
  paper.width = cell;
  paper.height = cell;
  const pen = paper.getContext('2d', { willReadFrequently: true });
  pen.font = `${weight} ${size}px ${family}`;
  const sheet = new Uint8Array(columns * cell * rows * cell);
  const glyphs = new Map();

  [...letters].forEach((letter, i) => {
    pen.clearRect(0, 0, cell, cell);
    pen.fillText(letter, 12, 46);
    const pixels = pen.getImageData(0, 0, cell, cell).data;
    const inside = Array.from({ length: cell * cell }, (_, k) => pixels[k * 4 + 3] / 255);
    const out = distances(inside, cell);
    const into = distances(inside.map((a) => 1 - a), cell);
    const column = i % columns;
    const row = Math.floor(i / columns);
    for (let k = 0; k < cell * cell; k += 1) {
      const value = 0.5 + (into[k] - out[k]) / (2 * reach);
      const x = column * cell + (k % cell);
      const y = row * cell + Math.floor(k / cell);
      sheet[y * columns * cell + x] = Math.max(0, Math.min(255, value * 255));
    }
    glyphs.set(letter, { column, row, advance: pen.measureText(letter).width / size });
  });

  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, columns * cell, rows * cell, 0,
    gl.RED, gl.UNSIGNED_BYTE, sheet);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);

  return {
    texture,
    width: (text) => [...text].reduce((sum, c) => sum + (glyphs.get(c)?.advance ?? 0.5), 0),

    // One square per letter, for createMesh. The height of the font is 1
    layout(text, { align = 0.5 } = {}) {
      const shape = { position: [], normal: [], uv: [], indices: [] };
      const side = cell / size;
      let x = -this.width(text) * align;
      for (const letter of text) {
        const glyph = glyphs.get(letter) ?? glyphs.get('?');
        const left = x - 12 / size;
        const bottom = -(cell - 46) / size;
        const first = shape.position.length / 3;
        for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 1]]) {
          shape.position.push(left + a * side, bottom + b * side, 0);
          shape.normal.push(0, 0, 1);
          shape.uv.push((glyph.column + a) / columns, (glyph.row + 1 - b) / rows);
        }
        shape.indices.push(first, first + 1, first + 2, first, first + 2, first + 3);
        x += glyph.advance;
      }
      return shape;
    }
  };
}
