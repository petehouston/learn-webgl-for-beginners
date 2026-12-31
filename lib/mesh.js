// The same numbers in every shader of the series
const LOCATIONS = { position: 0, normal: 1, uv: 2, tint: 3 };
const SIZES = { position: 3, normal: 3, uv: 2, tint: 3 };

// data: { position: [...], normal: [...], uv: [...], tint: [...], indices: [...] }
export function createMesh(gl, data, sizes = {}) {
  const vao = gl.createVertexArray();
  const buffers = {};
  gl.bindVertexArray(vao);

  for (const [name, location] of Object.entries(LOCATIONS)) {
    if (!data[name]) continue;
    buffers[name] = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers[name]);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data[name]), gl.STATIC_DRAW);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, sizes[name] ?? SIZES[name], gl.FLOAT, false, 0, 0);
  }

  const corners = data.position.length / (sizes.position ?? SIZES.position);
  const Type = corners > 65535 ? Uint32Array : Uint16Array;
  const type = corners > 65535 ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT;
  if (data.indices) {
    buffers.indices = gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, buffers.indices);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Type(data.indices), gl.STATIC_DRAW);
  }
  gl.bindVertexArray(null);
  const count = data.indices ? data.indices.length : corners;

  return {
    vao,
    buffers,
    count,
    type,
    draw(mode = gl.TRIANGLES) {
      gl.bindVertexArray(vao);
      if (data.indices) gl.drawElements(mode, count, type, 0);
      else gl.drawArrays(mode, 0, count);
    },
    delete() {
      gl.deleteVertexArray(vao);
      for (const buffer of Object.values(buffers)) gl.deleteBuffer(buffer);
    }
  };
}
