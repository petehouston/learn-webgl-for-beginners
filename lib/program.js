export function createProgram(gl, vertexSource, fragmentSource) {
  const program = gl.createProgram();
  const shaders = [
    compileShader(gl, gl.VERTEX_SHADER, vertexSource),
    compileShader(gl, gl.FRAGMENT_SHADER, fragmentSource)
  ];
  for (const shader of shaders) gl.attachShader(program, shader);
  gl.linkProgram(program);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    throw new Error('The shaders do not fit together: ' + gl.getProgramInfoLog(program));
  }
  for (const shader of shaders) gl.deleteShader(shader);
  return program;
}

function compileShader(gl, type, source) {
  const shader = gl.createShader(type);
  gl.shaderSource(shader, source);
  gl.compileShader(shader);

  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const name = type === gl.VERTEX_SHADER ? 'vertex' : 'fragment';
    const log = gl.getShaderInfoLog(shader);
    throw new Error(`Error in the ${name} shader\n${log}\n${showLines(source, log)}`);
  }
  return shader;
}

// Prints the lines around the first error
function showLines(source, log) {
  const wrong = Number(log.match(/ERROR: \d+:(\d+)/)?.[1] ?? 1);
  return source
    .split('\n')
    .map((line, i) => `${i + 1 === wrong ? '>' : ' '} ${i + 1}: ${line}`)
    .slice(Math.max(0, wrong - 3), wrong + 2)
    .join('\n');
}
