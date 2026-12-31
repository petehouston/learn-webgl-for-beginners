// Fits the drawing size to the size on the page. Returns width / height.
export function fitCanvas(gl, maxRatio = 2) {
  const canvas = gl.canvas;
  const ratio = Math.min(devicePixelRatio, maxRatio);
  const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
  const height = Math.max(1, Math.round(canvas.clientHeight * ratio));

  if (canvas.width !== width || canvas.height !== height) {
    canvas.width = width;
    canvas.height = height;
  }
  gl.viewport(0, 0, width, height);
  return width / height;
}
