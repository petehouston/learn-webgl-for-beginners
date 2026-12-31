# How State Works in WebGL

The code for the post [How State Works in WebGL](https://blog.petehouston.com/posts/webgl-state). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

WebGL remembers every setting until you change it. See what bindings are, why one object breaks another, and the habits that keep your code safe.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/04-webgl-state/wrong/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### The square is gone

Folder: [`wrong`](wrong), start with [`main.js`](wrong/main.js)

![A yellow circle on the right side of a dark blue canvas and nothing on the left](images/webgl-state-bug-missing-square.webp)

### Both are there

Folder: [`fixed`](fixed), start with [`main.js`](fixed/main.js)

![A red square on the left and a yellow circle on the right on a dark blue background](images/webgl-state-fixed-square-and-circle.webp)

### Read the state

Folder: [`ask`](ask), start with [`main.js`](ask/main.js)

Console:

```text
program: circle
buffer: WebGLBuffer
vertex array: nothing
depth test: false
viewport: 0, 0, 800, 450
clear color: 0.10000000149011612, 0.11999999731779099, 0.20000000298023224, 1
```

## Read the post

[How State Works in WebGL](https://blog.petehouston.com/posts/webgl-state) explains the code step by step.

- Previous: [Coordinates and Clip Space in WebGL](../03-webgl-coordinates-clip-space)
- Next: [Shaders and Programs in WebGL](../05-webgl-shaders-programs)
- All posts: [Learn WebGL for Beginners](../README.md)
