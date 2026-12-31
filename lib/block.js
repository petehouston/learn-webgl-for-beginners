// Creates a buffer for a uniform block. One program is asked for the layout
export function createBlock(gl, program, name, socket) {
  const index = gl.getUniformBlockIndex(program, name);
  if (index === gl.INVALID_INDEX) throw new Error(`There is no block "${name}"`);
  const bytes = gl.getActiveUniformBlockParameter(program, index, gl.UNIFORM_BLOCK_DATA_SIZE);
  const members = gl.getActiveUniformBlockParameter(
    program, index, gl.UNIFORM_BLOCK_ACTIVE_UNIFORM_INDICES
  );
  const starts = gl.getActiveUniforms(program, members, gl.UNIFORM_OFFSET);
  const offsets = {};
  members.forEach((member, i) => {
    offsets[gl.getActiveUniform(program, member).name.replace(/\[0\]$/, '')] = starts[i];
  });

  const data = new Float32Array(bytes / 4);
  const buffer = gl.createBuffer();
  gl.bindBuffer(gl.UNIFORM_BUFFER, buffer);
  gl.bufferData(gl.UNIFORM_BUFFER, bytes, gl.DYNAMIC_DRAW);
  gl.bindBufferBase(gl.UNIFORM_BUFFER, socket, buffer);

  return {
    buffer,
    offsets,
    bytes,

    // Tell another program to use the same buffer
    connect(other) {
      const at = gl.getUniformBlockIndex(other, name);
      if (at !== gl.INVALID_INDEX) gl.uniformBlockBinding(other, at, socket);
    },

    // Change values, then send everything at once
    set(values) {
      for (const [key, value] of Object.entries(values)) {
        if (typeof value === 'number') data[offsets[key] / 4] = value;
        else data.set(value, offsets[key] / 4);
      }
      gl.bindBuffer(gl.UNIFORM_BUFFER, buffer);
      gl.bufferSubData(gl.UNIFORM_BUFFER, 0, data);
    }
  };
}
