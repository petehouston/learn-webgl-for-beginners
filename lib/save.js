export function saveFile(blob, name) {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}

// Draws the scene in any size and returns a blob with the picture
export async function takePicture(gl, draw, width, height, options = {}) {
  const { type = 'image/png', quality } = options;
  const samples = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
  const soft = gl.createFramebuffer();
  const plain = gl.createFramebuffer();
  const colors = [soft, plain].map((frame) => {
    const buffer = gl.createRenderbuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
    gl.bindRenderbuffer(gl.RENDERBUFFER, buffer);
    gl.renderbufferStorageMultisample(gl.RENDERBUFFER, frame === soft ? samples : 0,
      gl.RGBA8, width, height);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, buffer);
    return buffer;
  });
  const depth = gl.createRenderbuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, soft);
  gl.bindRenderbuffer(gl.RENDERBUFFER, depth);
  gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples,
    gl.DEPTH_COMPONENT24, width, height);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depth);

  gl.viewport(0, 0, width, height);
  draw(width / height);
  gl.bindFramebuffer(gl.READ_FRAMEBUFFER, soft);
  gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, plain);
  gl.blitFramebuffer(0, 0, width, height, 0, 0, width, height,
    gl.COLOR_BUFFER_BIT, gl.NEAREST);

  const pixels = new Uint8ClampedArray(width * height * 4);
  gl.bindFramebuffer(gl.FRAMEBUFFER, plain);
  gl.readPixels(0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, gl.drawingBufferWidth, gl.drawingBufferHeight);
  for (const buffer of [...colors, depth]) gl.deleteRenderbuffer(buffer);
  for (const frame of [soft, plain]) gl.deleteFramebuffer(frame);

  // WebGL begins with the lowest row, a picture with the highest
  const paper = new OffscreenCanvas(width, height);
  const image = new ImageData(width, height);
  const row = width * 4;
  for (let y = 0; y < height; y += 1) {
    image.data.set(pixels.subarray(y * row, y * row + row), (height - 1 - y) * row);
  }
  paper.getContext('2d').putImageData(image, 0, 0);
  return paper.convertToBlob({ type, quality });
}
