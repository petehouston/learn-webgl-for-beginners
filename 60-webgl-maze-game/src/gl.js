import common from './shaders/common.glsl?raw';

export function createProgram(gl, vertex, fragment) {
  const program = gl.createProgram();
  for (const [type, text] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, text.replace('#include common', common));
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
      throw new Error(gl.getShaderInfoLog(shader));
    }
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error(gl.getProgramInfoLog(program));
  }

  const setters = {
    [gl.FLOAT]: 'uniform1f', [gl.FLOAT_VEC2]: 'uniform2fv', [gl.FLOAT_VEC3]: 'uniform3fv',
    [gl.FLOAT_VEC4]: 'uniform4fv', [gl.FLOAT_MAT4]: 'uniformMatrix4fv'
  };
  const targets = { [gl.SAMPLER_2D]: gl.TEXTURE_2D, [gl.SAMPLER_2D_ARRAY]: gl.TEXTURE_2D_ARRAY };
  const uniforms = new Map();
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
  let unit = 0;
  for (let i = 0; i < count; i += 1) {
    const { name, type } = gl.getActiveUniform(program, i);
    const place = gl.getUniformLocation(program, name);
    const target = targets[type];
    // Lists are called lights[0], but we just want to say lights
    uniforms.set(name.replace('[0]', ''), { place, target, set: setters[type], unit: target && unit++ });
  }

  return (values) => {
    gl.useProgram(program);
    for (const [name, value] of Object.entries(values)) {
      const uniform = uniforms.get(name);
      if (!uniform) continue;
      if (uniform.target) {
        gl.activeTexture(gl.TEXTURE0 + uniform.unit);
        gl.bindTexture(uniform.target, value);
        gl.uniform1i(uniform.place, uniform.unit);
      } else if (uniform.set === 'uniformMatrix4fv') gl.uniformMatrix4fv(uniform.place, false, value);
      else gl[uniform.set](uniform.place, value);
    }
  };
}

// lists: [data, size, perInstance]. The attribute locations are 0, 1, 2 and so on
export function createMesh(gl, lists, indices = null) {
  const vao = gl.createVertexArray();
  gl.bindVertexArray(vao);
  const buffers = lists.map(([data, size, perInstance = 0], location) => {
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
    gl.vertexAttribDivisor(location, perInstance);
    return buffer;
  });
  if (indices) {
    buffers.push(gl.createBuffer());
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers.at(-1));
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint32Array(indices), gl.STATIC_DRAW);
  }
  const count = indices ? indices.length : lists[0][0].length / lists[0][1];
  return {
    draw(copies = 1) {
      gl.bindVertexArray(vao);
      if (indices) gl.drawElementsInstanced(gl.TRIANGLES, count, gl.UNSIGNED_INT, 0, copies);
      else gl.drawArraysInstanced(gl.TRIANGLES, 0, count, copies);
    },
    delete() {
      gl.deleteVertexArray(vao);
      buffers.forEach((buffer) => gl.deleteBuffer(buffer));
    }
  };
}

// layers: a list of pictures (Uint8Array), all of the same size
export function createLayers(gl, size, layers) {
  const texture = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, texture);
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, Math.log2(size) + 1, gl.RGBA8, size, size, layers.length);
  layers.forEach((data, i) => {
    gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, size, size, 1, gl.RGBA, gl.UNSIGNED_BYTE, data);
  });
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  gl.texParameteri(gl.TEXTURE_2D_ARRAY, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  const sharp = gl.getExtension('EXT_texture_filter_anisotropic');
  if (sharp) gl.texParameterf(gl.TEXTURE_2D_ARRAY, sharp.TEXTURE_MAX_ANISOTROPY_EXT, 8);
  return texture;
}

export function createPicture(gl, size, data) {
  const texture = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, size, size, 0, gl.RGBA, gl.UNSIGNED_BYTE, data);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return texture;
}

// A picture to draw into. With samples, the edges get smooth, and finish() makes a texture of it
export function createTarget(gl, width, height, samples = 0) {
  const bright = gl.getExtension('EXT_color_buffer_half_float')
    || gl.getExtension('EXT_color_buffer_float');
  const format = bright ? gl.RGBA16F : gl.RGBA8;           // numbers above 1, if it's possible
  const texture = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texStorage2D(gl.TEXTURE_2D, 1, format, width, height);
  for (const name of ['TEXTURE_WRAP_S', 'TEXTURE_WRAP_T']) {
    gl.texParameteri(gl.TEXTURE_2D, gl[name], gl.CLAMP_TO_EDGE);
  }
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  const plain = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, plain);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);

  let smooth = null;
  const buffers = [];
  if (samples) {
    smooth = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, smooth);
    const list = [[gl.COLOR_ATTACHMENT0, format], [gl.DEPTH_ATTACHMENT, gl.DEPTH_COMPONENT24]];
    for (const [point, kind] of list) {
      const buffer = gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER, buffer);
      gl.renderbufferStorageMultisample(gl.RENDERBUFFER, samples, kind, width, height);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER, point, gl.RENDERBUFFER, buffer);
      buffers.push(buffer);
    }
  }
  return {
    texture, width, height,
    use() {
      gl.bindFramebuffer(gl.FRAMEBUFFER, smooth ?? plain);
      gl.viewport(0, 0, width, height);
    },
    finish() {
      gl.bindFramebuffer(gl.READ_FRAMEBUFFER, smooth);
      gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, plain);
      gl.blitFramebuffer(0, 0, width, height, 0, 0, width, height, gl.COLOR_BUFFER_BIT, gl.NEAREST);
    },
    delete() {
      gl.deleteTexture(texture);
      gl.deleteFramebuffer(plain);
      if (smooth) gl.deleteFramebuffer(smooth);
      buffers.forEach((buffer) => gl.deleteRenderbuffer(buffer));
    }
  };
}
