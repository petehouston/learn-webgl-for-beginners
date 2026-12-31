import { createFramebuffer } from './framebuffer.js';

// Draw into it like into a framebuffer, then call resolve() and use the texture
export function createMultisample(gl, width, height, options = {}) {
  const { format = gl.RGBA8, samples = 4 } = options;
  const count = Math.min(samples, gl.getParameter(gl.MAX_SAMPLES));
  const framebuffer = gl.createFramebuffer();
  const color = gl.createRenderbuffer();
  const depth = gl.createRenderbuffer();
  const result = createFramebuffer(gl, width, height, { format, depth: 'none' });
  const target = { framebuffer, width: 0, height: 0 };

  target.resize = (w, h) => {
    if (w === target.width && h === target.height) return;
    target.width = w;
    target.height = h;
    result.resize(w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);
    for (const [buffer, kind, place] of [
      [color, format, gl.COLOR_ATTACHMENT0],
      [depth, gl.DEPTH_COMPONENT24, gl.DEPTH_ATTACHMENT]
    ]) {
      gl.bindRenderbuffer(gl.RENDERBUFFER, buffer);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, count, kind, w, h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, place, gl.RENDERBUFFER, buffer);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };

  // Average the samples into the normal texture
  target.resolve = () => {
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER, framebuffer);
    gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, result.framebuffer);
    const { width: w, height: h } = target;
    gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return result.texture;
  };

  target.resize(width, height);
  return target;
}
