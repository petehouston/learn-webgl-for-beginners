const gl = document.querySelector('#canvas').getContext('webgl2');
const image = new Image();
image.src = 'https://images.example.com/wood-color.webp';
await image.decode();
console.log('loaded:', image.width, 'x', image.height);

const texture = gl.createTexture();
gl.bindTexture(gl.TEXTURE_2D, texture);
gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, image);
