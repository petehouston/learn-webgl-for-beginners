# How to Load 3D Models in WebGL

The code for the post [How to Load 3D Models in WebGL](https://blog.petehouston.com/posts/webgl-load-3d-models). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Read OBJ and glTF files with your own small loaders. Understand accessors, nodes and materials, show a camper van, and choose the right compression.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/47-webgl-load-3d-models/chair/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

The models are in [`public/models`](../public/models), and the loaders are [`lib/obj.js`](../lib/obj.js) and [`lib/gltf.js`](../lib/gltf.js).

## Examples

### Three chairs from one file

Folder: [`chair`](chair), start with [`main.js`](chair/main.js)

Console:

```text
triangles: 144
```

![Three simple chairs in teal, orange and yellow stand in a circle on a round wooden floor](images/webgl-load-obj-file-chairs.webp)

### A camper van from a .glb file

Folder: [`van`](van), start with [`main.js`](van/main.js)

Console:

```text
41 nodes, 10 materials
```

![A turquoise and cream camper van with luggage and a surfboard on its roof turns on a round stand](images/webgl-load-gltf-model-camper-van-animation.webp)

## Read the post

[How to Load 3D Models in WebGL](https://blog.petehouston.com/posts/webgl-load-3d-models) explains the code step by step.

- Previous: [Particles With Transform Feedback in WebGL](../46-webgl-transform-feedback-particles)
- Next: [How to Animate 3D Models in WebGL](../48-webgl-animate-3d-models)
- All posts: [Learn WebGL for Beginners](../README.md)
