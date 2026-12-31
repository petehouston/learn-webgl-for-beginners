# Basic Lighting in WebGL

The code for the post [Basic Lighting in WebGL](https://blog.petehouston.com/posts/webgl-lighting). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Light a 3D scene with ambient and directional light. Understand normals, the normal matrix, per-pixel shading, and why light needs linear colors.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/33-webgl-lighting/sun/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### The light wanders around the table

Folder: [`sun`](sun), start with [`main.js`](sun/main.js)

![A ball, a cube, a cone, a ring and a vase on a table. The bright side of all things wanders around as the light moves](images/webgl-directional-ambient-light-still-life-animation.webp)

### Four vases

Folder: [`parts`](parts), start with [`main.js`](parts/main.js)

![The same vase four times: a flat gray shape, soft blue and brown shading, a bright and a black side, and both combined](images/webgl-ambient-hemisphere-diffuse-light-comparison.webp)

### Two flat balls

Folder: [`squash`](squash), start with [`main.js`](squash/main.js)

![Two flat orange disks, lit from above. The left one is bright only in a small spot in the middle, the right one all over its top](images/webgl-normal-matrix-wrong-vs-right-scaled-sphere.webp)

## Read the post

[Basic Lighting in WebGL](https://blog.petehouston.com/posts/webgl-lighting) explains the code step by step.

- Previous: [Transparency and Blending in WebGL](../32-webgl-transparency-blending)
- Next: [Point Lights and Spotlights in WebGL](../34-webgl-point-lights-spotlights)
- All posts: [Learn WebGL for Beginners](../README.md)
