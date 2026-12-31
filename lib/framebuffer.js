// options: how many color textures, their format, and what to do about the depth
export function createFramebuffer(gl, width, height, options = {}) {
  const { colors = 1, format = gl.RGBA8, filter = gl.LINEAR, depth = 'buffer' } = options;
  const framebuffer = gl.createFramebuffer();
  const FBO = gl.FRAMEBUFFER;
  const target = {
    framebuffer, width: 0, height: 0, textures: [], texture: null, depth: null
  };

  function createTexture(internal, mode) {
    const texture = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, texture);
    gl.texStorage2D(gl.TEXTURE_2D, 1, internal, target.width, target.height);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mode);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mode);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return texture;
  }

  function release() {
    for (const texture of target.textures) gl.deleteTexture(texture);
    if (depth === 'texture') gl.deleteTexture(target.depth);
    if (depth === 'buffer') gl.deleteRenderbuffer(target.depth);
  }

  target.resize = (w, h) => {
    if (w === target.width && h === target.height) return;
    release();
    target.width = w;
    target.height = h;
    gl.bindFramebuffer(gl.FRAMEBUFFER, framebuffer);

    target.textures = Array.from({ length: colors }, (_, i) => {
      const texture = createTexture(format, filter);
      gl.framebufferTexture2D(FBO, gl.COLOR_ATTACHMENT0 + i, gl.TEXTURE_2D, texture, 0);
      return texture;
    });
    target.texture = target.textures[0];
    if (colors > 1) gl.drawBuffers(target.textures.map((_, i) => gl.COLOR_ATTACHMENT0 + i));
    if (colors === 0) gl.drawBuffers([gl.NONE]);

    if (depth === 'texture') {
      target.depth = createTexture(gl.DEPTH_COMPONENT24, gl.NEAREST);
      gl.framebufferTexture2D(FBO, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, target.depth, 0);
    } else if (depth === 'buffer') {
      target.depth = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, target.depth);
      gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
      gl.framebufferRenderbuffer(FBO, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, target.depth);
    }

    const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
    if (status !== gl.FRAMEBUFFER_COMPLETE) {
      const name = Object.keys(WebGL2RenderingContext).find((key) => gl[key] === status);
      throw new Error(`The framebuffer is not complete: ${name}`);
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  };

  target.delete = () => {
    release();
    gl.deleteFramebuffer(framebuffer);
  };
  target.resize(width, height);
  return target;
}

// Everything from now on goes into this target. Without one, it goes onto the canvas
export function drawInto(gl, target) {
  gl.bindFramebuffer(gl.FRAMEBUFFER, target?.framebuffer ?? null);
  const { width, height } = target ?? gl.canvas;
  gl.viewport(0, 0, width, height);
  return width / height;
}
