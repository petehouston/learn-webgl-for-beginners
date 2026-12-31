# Index Buffers in WebGL

The code for the post [Index Buffers in WebGL](https://blog.petehouston.com/posts/webgl-index-buffers). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Share corners between triangles with an index buffer, choose between 16-bit and 32-bit indices, build a grid, and write a reusable mesh helper.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/12-webgl-index-buffers/square/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### A square with four corners

Folder: [`square`](square), start with [`main.js`](square/main.js)

![A square with a different color in each corner: red, orange, green and blue, softly mixed](images/webgl-index-buffer-square-four-corners.webp)

### A grid with waves

Folder: [`grid`](grid), start with [`main.js`](grid/main.js)

Console:

```text
3726 corners, 7200 triangles
```

![A blue sheet of water on which round waves from two points meet, bright at the top of the waves](images/webgl-indexed-grid-water-waves-animation.webp)

### A flower from the mesh helper

Folder: [`fan`](fan), start with [`main.js`](fan/main.js)

![A pink flower with nine round petals and a yellow center on a dark green background](images/webgl-mesh-helper-flower-shape.webp)

## Read the post

[Index Buffers in WebGL](https://blog.petehouston.com/posts/webgl-index-buffers) explains the code step by step.

- Previous: [How to Pass Data Between Shaders in WebGL](../11-webgl-pass-data-between-shaders)
- Next: [Drawing Modes in WebGL](../13-webgl-points-lines-triangles)
- All posts: [Learn WebGL for Beginners](../README.md)
