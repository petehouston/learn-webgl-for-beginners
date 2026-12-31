const gl = document.querySelector('#canvas').getContext('webgl2');

function tryIt(source) {
  const shader = gl.createShader(gl.FRAGMENT_SHADER);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  console.log(gl.getShaderInfoLog(shader).trim());
}

tryIt(`
#version 300 es
precision highp float;`);

tryIt(`#version 300 es
in vec2 uv;
void main() {}`);

tryIt(`#version 300 es
precision highp float;
out vec4 color;
void main() { float half_ = 1 / 2; color = vec4(half_); }`);

tryIt(`#version 300 es
precision highp float;
uniform sampler2D picture;
out vec4 color;
void main() { color = texture2D(picture, vec2(0.5)); }`);
