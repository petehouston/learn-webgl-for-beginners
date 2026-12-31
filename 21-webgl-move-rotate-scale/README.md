# How to Move and Rotate Shapes in WebGL

The code for the post [How to Move and Rotate Shapes in WebGL](https://blog.petehouston.com/posts/webgl-move-rotate-scale). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Transform shapes in 2D and 3D with a model matrix, turn them around any point, get the order right, and use quaternions for free rotation.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/21-webgl-move-rotate-scale/mill/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### Windmills from one square

Folder: [`mill`](mill), start with [`main.js`](mill/main.js)

![Three windmills of different sizes on a green meadow, their brown blades turn with different speeds](images/webgl-model-matrix-windmills-2d-animation.webp)

### Turn around x, y and z

Folder: [`cages`](cages), start with [`main.js`](cages/main.js)

![Three cubes made of lines in red, green and blue, each with a grid on its front, turn around a different axis](images/webgl-rotation-x-y-z-axis-cubes-animation.webp)

### A rolling die

Folder: [`die`](die), start with [`main.js`](die/main.js)

![A cube made of colored dots, each side in another color, rolls by a quarter turn again and again](images/webgl-quaternion-slerp-rolling-die-animation.webp)

## Read the post

[How to Move and Rotate Shapes in WebGL](https://blog.petehouston.com/posts/webgl-move-rotate-scale) explains the code step by step.

- Previous: [Matrices for WebGL](../20-webgl-matrices)
- Next: [3D Shapes in WebGL](../22-webgl-3d-shapes)
- All posts: [Learn WebGL for Beginners](../README.md)
