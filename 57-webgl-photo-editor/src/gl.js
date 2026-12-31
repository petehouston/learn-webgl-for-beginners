export function createProgram(gl, vertex, fragment) {
  const program = gl.createProgram();
  for (const [type, code] of [[gl.VERTEX_SHADER, vertex], [gl.FRAGMENT_SHADER, fragment]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, code);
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

  const at = {};
  const count = gl.getProgramParameter(program, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < count; i += 1) {
    const { name, type } = gl.getActiveUniform(program, i);
    at[name] = { place: gl.getUniformLocation(program, name), type };
  }
  let unit = 0;
  for (const uniform of Object.values(at)) {
    if (uniform.type === gl.SAMPLER_2D) uniform.unit = unit++;
  }

  // Sets all values. A texture gets its own unit
  return (values) => {
    gl.useProgram(program);
    for (const [name, value] of Object.entries(values)) {
      const uniform = at[name];
      if (!uniform) continue;
      if (uniform.type === gl.SAMPLER_2D) {
        gl.activeTexture(gl.TEXTURE0 + uniform.unit);
        gl.bindTexture(gl.TEXTURE_2D, value);
        gl.uniform1i(uniform.place, uniform.unit);
      } else if (uniform.type === gl.FLOAT_MAT3) gl.uniformMatrix3fv(uniform.place, false, value);
      else if (typeof value === 'number') gl.uniform1f(uniform.place, value);
      else gl[`uniform${value.length}fv`](uniform.place, value);
    }
  };
}

export function createTexture(gl, width, height, source = null, format = gl.RGBA8) {
  const texture = gl.createTexture();
  gl.activeTexture(gl.TEXTURE0);
  gl.bindTexture(gl.TEXTURE_2D, texture);
  if (source) gl.texImage2D(gl.TEXTURE_2D, 0, format, gl.RGBA, gl.UNSIGNED_BYTE, source);
  else gl.texStorage2D(gl.TEXTURE_2D, 1, format, width, height);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return texture;
}

// A texture that can be drawn into
export function createTarget(gl, width, height) {
  const texture = createTexture(gl, width, height);
  const frame = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, frame);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, texture, 0);
  return {
    texture, frame, width, height,
    delete() {
      gl.deleteTexture(texture);
      gl.deleteFramebuffer(frame);
    }
  };
}
