# Perspective and Orthographic Projection in WebGL

The code for the post [Perspective and Orthographic Projection in WebGL](https://blog.petehouston.com/posts/webgl-perspective-orthographic-projection). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Build both projection matrices by hand, see how the divide by w makes far things small, choose field of view, near and far, and know when to use which.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/24-webgl-perspective-orthographic-projection/compare/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### Perspective and orthographic

Folder: [`compare`](compare), start with [`main.js`](compare/main.js)

![The same street twice. On the left, the houses get smaller toward the horizon, on the right, all of them have the same size](images/webgl-perspective-vs-orthographic-projection-street-animation.webp)

### The same pawn with different lenses

Folder: [`dolly`](dolly), start with [`main.js`](dolly/main.js)

![A white pawn on a chessboard stays equally large while the dark towers behind it grow and shrink dramatically](images/webgl-field-of-view-dolly-zoom-chess-animation.webp)

### Where the depth goes

Folder: [`precision`](precision), start with [`main.js`](precision/main.js)

Console:

```text
near 0.001: 2 m: 99.95%   10 m: 99.99%   100 m: 100.00%
near 0.1: 2 m: 95.01%   10 m: 99.01%   100 m: 99.91%
near 1: 2 m: 50.05%   10 m: 90.09%   100 m: 99.10%
```

## Read the post

[Perspective and Orthographic Projection in WebGL](https://blog.petehouston.com/posts/webgl-perspective-orthographic-projection) explains the code step by step.

- Previous: [Depth Testing and Face Culling in WebGL](../23-webgl-depth-testing-face-culling)
- Next: [Cameras in WebGL](../25-webgl-cameras)
- All posts: [Learn WebGL for Beginners](../README.md)
