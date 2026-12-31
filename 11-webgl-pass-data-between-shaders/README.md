# How to Pass Data Between Shaders in WebGL

The code for the post [How to Pass Data Between Shaders in WebGL](https://blog.petehouston.com/posts/webgl-pass-data-between-shaders). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Send values from the vertex shader to the fragment shader, see how they are mixed across a triangle, turn that off with flat, and fix the usual errors.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/11-webgl-pass-data-between-shaders/contour/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### A mountain with height lines

Folder: [`contour`](contour), start with [`main.js`](contour/main.js)

![A mountain with a peak and a shoulder, divided into bands by thin lines, from blue at the bottom to yellow at the top](images/webgl-varying-interpolation-height-lines.webp)

### The same formula in both shaders

Folder: [`where`](where), start with [`main.js`](where/main.js)

![On the left a yellow glow with visible edges and a flat middle, on the right a perfectly round glow](images/webgl-per-vertex-vs-per-pixel-glow.webp)

### smooth and flat

Folder: [`gems`](gems), start with [`main.js`](gems/main.js)

![Two round blue shapes from the same triangles, the left one is soft, the right one looks like a cut gem with facets](images/webgl-flat-vs-smooth-varying-gem.webp)

## Read the post

[How to Pass Data Between Shaders in WebGL](https://blog.petehouston.com/posts/webgl-pass-data-between-shaders) explains the code step by step.

- Previous: [Uniforms in WebGL](../10-webgl-uniforms)
- Next: [Index Buffers in WebGL](../12-webgl-index-buffers)
- All posts: [Learn WebGL for Beginners](../README.md)
