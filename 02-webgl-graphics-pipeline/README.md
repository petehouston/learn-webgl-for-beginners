# How the WebGL Graphics Pipeline Works

The code for the post [How the WebGL Graphics Pipeline Works](https://blog.petehouston.com/posts/webgl-graphics-pipeline). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Follow a triangle from an array in JavaScript to pixels on the screen: vertices, primitives, rasterization, fragments, tests and the framebuffer.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/02-webgl-graphics-pipeline/raster/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### A triangle on a coarse grid

Folder: [`raster`](raster), start with [`main.js`](raster/main.js)

![A smooth orange triangle next to the same triangle made of large square pixels with a dot in each center](images/webgl-rasterization-triangle-pixel-grid.webp)

### How values are mixed

Folder: [`mix`](mix), start with [`main.js`](mix/main.js)

![A triangle divided into a mosaic of small triangles, red at the top, green on the left, blue on the right, gray in the middle](images/webgl-fragment-interpolation-barycentric-triangle.webp)

## Read the post

[How the WebGL Graphics Pipeline Works](https://blog.petehouston.com/posts/webgl-graphics-pipeline) explains the code step by step.

- Previous: [How to Set Up WebGL and Draw Your First Triangle](../01-set-up-webgl-first-triangle)
- Next: [Coordinates and Clip Space in WebGL](../03-webgl-coordinates-clip-space)
- All posts: [Learn WebGL for Beginners](../README.md)
