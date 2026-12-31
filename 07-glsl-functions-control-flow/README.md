# GLSL Functions and Control Flow

The code for the post [GLSL Functions and Control Flow](https://blog.petehouston.com/posts/glsl-functions-control-flow). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Write your own GLSL functions, use conditions and loops without trouble, and learn the built-in functions that show up in almost every shader.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/07-glsl-functions-control-flow/curves/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### Six functions

Folder: [`curves`](curves), start with [`main.js`](curves/main.js)

![Six small graphs with orange lines: a saw, a ramp, a V, a stair, a soft S and a straight line](images/glsl-step-smoothstep-fract-clamp-mix-graphs.webp)

### A night with hills

Folder: [`night`](night), start with [`main.js`](night/main.js)

![A moon over three rows of dark hills under a violet and orange evening sky with stars, the hills move slowly to the side](images/glsl-night-landscape-moon-hills-animation.webp)

### The Mandelbrot set

Folder: [`mandelbrot`](mandelbrot), start with [`main.js`](mandelbrot/main.js)

![The Mandelbrot set in blue, white and orange while the picture zooms into its edge and shows spirals](images/glsl-mandelbrot-loop-zoom-animation.webp)

### Holes with discard

Folder: [`holes`](holes), start with [`main.js`](holes/main.js)

![A yellow triangle with round holes in rows, the blue background is visible through them, like a slice of cheese](images/glsl-discard-holes-cheese-triangle.webp)

## Read the post

[GLSL Functions and Control Flow](https://blog.petehouston.com/posts/glsl-functions-control-flow) explains the code step by step.

- Previous: [GLSL Syntax and Data Types](../06-glsl-syntax-data-types)
- Next: [Attributes and Vertex Buffers in WebGL](../08-webgl-attributes-vertex-buffers)
- All posts: [Learn WebGL for Beginners](../README.md)
