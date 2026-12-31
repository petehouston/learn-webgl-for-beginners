import { watchErrors } from '/lib/debug.js';

const gl = watchErrors(document.querySelector('#canvas').getContext('webgl2'));
const tries = [
  () => gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(6), gl.STATIC_DRAW),
  () => gl.drawArrays(gl.TRIANGLES, 0, 3),
  () => gl.enable(gl.DEPHT_TEST),
  () => gl.vertexAttribPointer(99, 3, gl.FLOAT, false, 0, 0)
];
for (const attempt of tries) {
  try {
    attempt();
  } catch (error) {
    console.log(error.message);
  }
}
