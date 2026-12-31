const gl = document.querySelector('#canvas').getContext('webgl2');
const [min, max] = gl.getParameter(gl.ALIASED_LINE_WIDTH_RANGE);
console.log(`Lines can be ${min} to ${max} pixel wide.`);
