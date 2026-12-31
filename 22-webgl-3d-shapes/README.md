# 3D Shapes in WebGL

The code for the post [3D Shapes in WebGL](https://blog.petehouston.com/posts/webgl-3d-shapes). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Build a cube, plane, sphere, cylinder, cone and torus from code, with positions, normals, texture coordinates and indices for every shape.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/22-webgl-3d-shapes/shapes/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### Six shapes

Folder: [`shapes`](shapes), start with [`main.js`](shapes/main.js)

![A cube, a sphere, a cylinder, a cone, a donut and a vase in pastel colors turn around](images/webgl-3d-shapes-cube-sphere-cylinder-torus-animation.webp)

### Flat and smooth normals

Folder: [`smooth`](smooth), start with [`main.js`](smooth/main.js)

![Two turning stones with the same shape. The left one shows every triangle, the right one looks round and polished](images/webgl-flat-vs-smooth-normals-pebble-animation.webp)

## Read the post

[3D Shapes in WebGL](https://blog.petehouston.com/posts/webgl-3d-shapes) explains the code step by step.

- Previous: [How to Move and Rotate Shapes in WebGL](../21-webgl-move-rotate-scale)
- Next: [Depth Testing and Face Culling in WebGL](../23-webgl-depth-testing-face-culling)
- All posts: [Learn WebGL for Beginners](../README.md)
