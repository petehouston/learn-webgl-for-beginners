// lists: { name: { location, size, data } }, one entry of data for each copy
export function createInstances(gl, mesh, lists) {
  const buffers = {};
  let count = Infinity;
  gl.bindVertexArray(mesh.vao);
  for (const [name, { location, size, data }] of Object.entries(lists)) {
    buffers[name] = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffers[name]);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(location);
    gl.vertexAttribPointer(location, size, gl.FLOAT, false, 0, 0);
    gl.vertexAttribDivisor(location, 1);
    count = Math.min(count, data.length / size);
  }
  gl.bindVertexArray(null);

  return {
    count,
    draw(copies = count) {
      gl.bindVertexArray(mesh.vao);
      gl.drawElementsInstanced(gl.TRIANGLES, mesh.count, mesh.type, 0, copies);
    },
    // Replace a list, for things that move
    update(name, data) {
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers[name]);
      gl.bufferSubData(gl.ARRAY_BUFFER, 0, data);
    }
  };
}
