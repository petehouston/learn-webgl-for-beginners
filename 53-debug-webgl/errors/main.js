const gl = document.querySelector('#canvas').getContext('webgl2');

const buffer = gl.createBuffer();
gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(6), gl.STATIC_DRAW);
gl.bindBuffer(gl.ARRAY_BUFFER, buffer);

const error = gl.getError();
console.log(error, error === gl.INVALID_OPERATION);
console.log(gl.getError());
