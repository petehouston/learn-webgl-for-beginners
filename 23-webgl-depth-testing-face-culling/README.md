# Depth Testing and Face Culling in WebGL

The code for the post [Depth Testing and Face Culling in WebGL](https://blog.petehouston.com/posts/webgl-depth-testing-face-culling). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Make near things cover far things with the depth buffer, skip back faces with culling, and stop surfaces from flickering when they lie on each other.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/23-webgl-depth-testing-face-culling/depth/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### Without and with depth test

Folder: [`depth`](depth), start with [`main.js`](depth/main.js)

![Two pairs of a red cube and a blue ring. On the left, the ring always covers the cube, on the right, it runs around it](images/webgl-depth-test-off-and-on-animation.webp)

### Look into the box

Folder: [`cull`](cull), start with [`main.js`](cull/main.js)

![An open room turns around, the walls in front are invisible. Inside there's a table with a ring and a blue cupboard](images/webgl-cull-face-front-room-interior-animation.webp)

### Three rugs

Folder: [`fight`](fight), start with [`main.js`](fight/main.js)

![Three rugs on a floor. The red one is broken into flickering pieces, the green and the blue one are clean](images/webgl-z-fighting-flicker-polygon-offset-animation.webp)

## Read the post

[Depth Testing and Face Culling in WebGL](https://blog.petehouston.com/posts/webgl-depth-testing-face-culling) explains the code step by step.

- Previous: [3D Shapes in WebGL](../22-webgl-3d-shapes)
- Next: [Perspective and Orthographic Projection in WebGL](../24-webgl-perspective-orthographic-projection)
- All posts: [Learn WebGL for Beginners](../README.md)
