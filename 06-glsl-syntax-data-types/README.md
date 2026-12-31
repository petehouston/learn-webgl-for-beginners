# GLSL Syntax and Data Types

The code for the post [GLSL Syntax and Data Types](https://blog.petehouston.com/posts/glsl-syntax-data-types). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Numbers, vectors, matrices, swizzling, arrays, structs and precision in GLSL, the shader language of WebGL, with small shaders you can try at once.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/06-glsl-syntax-data-types/hello/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### The playground

Folder: [`hello`](hello), start with [`main.js`](hello/main.js)

![A soft gradient that is blue at the bottom left, pink on the right, turquoise at the top left and nearly white at the top right](images/glsl-playground-uv-gradient.webp)

### One color, six lines

Folder: [`swizzle`](swizzle), start with [`main.js`](swizzle/main.js)

![Six areas with gradients: the original, one with swapped colors, a gray one, a dark one, an inverted one and a pink one](images/glsl-swizzle-vector-math-colors.webp)

### A square, turned with a matrix

Folder: [`turn`](turn), start with [`main.js`](turn/main.js)

![A square with a violet to turquoise gradient turns around the middle of a dark blue canvas](images/glsl-mat2-rotation-square-animation.webp)

### Structs in an array

Folder: [`balls`](balls), start with [`main.js`](balls/main.js)

![Four balls in red, yellow, green and blue jump up and down next to each other at different times](images/glsl-struct-array-bouncing-balls-animation.webp)

## Read the post

[GLSL Syntax and Data Types](https://blog.petehouston.com/posts/glsl-syntax-data-types) explains the code step by step.

- Previous: [Shaders and Programs in WebGL](../05-webgl-shaders-programs)
- Next: [GLSL Functions and Control Flow](../07-glsl-functions-control-flow)
- All posts: [Learn WebGL for Beginners](../README.md)
