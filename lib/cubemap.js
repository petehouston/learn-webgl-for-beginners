// The order that WebGL expects: right, left, top, bottom, front, back
const right = [[0, 0, -1], [0, 0, 1], [1, 0, 0], [1, 0, 0], [1, 0, 0], [-1, 0, 0]];
const down = [[0, -1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1], [0, -1, 0], [0, -1, 0]];
const ahead = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];

// sources: six images, canvases or arrays
export function createCubeMap(gl, sources, size) {
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_CUBE_MAP, texture);
  sources.forEach((source, i) => {
    const side = gl.TEXTURE_CUBE_MAP_POSITIVE_X + i;
    if (ArrayBuffer.isView(source)) {
      gl.texImage2D(side, 0, gl.RGBA8, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, source);
    } else {
      gl.texImage2D(side, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, source);
    }
  });
  gl.generateMipmap(gl.TEXTURE_CUBE_MAP);
  gl.texParameteri(gl.TEXTURE_CUBE_MAP, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  return { type: gl.TEXTURE_CUBE_MAP, texture };
}

export async function loadCubeMap(gl, urls) {
  const images = await Promise.all(urls.map(async (url) => {
    const image = new Image();
    image.src = url;
    await image.decode();
    return image;
  }));
  return createCubeMap(gl, images);
}

// Calls look(x, y, z) for every direction, it returns a color from 0 to 1
export function paintCubeMap(gl, size, look) {
  const sides = right.map((_, side) => {
    const data = new Uint8Array(size * size * 4);
    for (let y = 0; y < size; y += 1) {
      for (let x = 0; x < size; x += 1) {
        const a = ((x + 0.5) / size) * 2 - 1;
        const b = ((y + 0.5) / size) * 2 - 1;
        const way = [0, 1, 2].map((k) =>
          ahead[side][k] + right[side][k] * a + down[side][k] * b);
        const long = Math.hypot(...way);
        const [r, g, bl] = look(way[0] / long, way[1] / long, way[2] / long);
        data.set([r * 255, g * 255, bl * 255, 255], (y * size + x) * 4);
      }
    }
    return data;
  });
  return createCubeMap(gl, sides, size);
}
