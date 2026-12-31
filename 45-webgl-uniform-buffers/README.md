# Uniform Buffers in WebGL

The code for the post [Uniform Buffers in WebGL](https://blog.petehouston.com/posts/webgl-uniform-buffers). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Send camera and lights once and use them in all shaders. Learn the std140 layout, binding points and quick updates, with an offset table that is right.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/45-webgl-uniform-buffers/offsets/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### Where does each value start?

Folder: [`offsets`](offsets), start with [`main.js`](offsets/main.js)

Console:

```text
projection   0
view         64
eye          128
time         140
toLight      144
fogDensity   156
fogColor     160
bytes: 172
```

### Three shaders, one block

Folder: [`island`](island), start with [`main.js`](island/main.js)

![A green island with moving grass in glittering water. The sky, the light and the fog slowly change from day to a red evening](images/webgl-uniform-buffer-shared-scene-island-day-evening-animation.webp)

## Read the post

[Uniform Buffers in WebGL](https://blog.petehouston.com/posts/webgl-uniform-buffers) explains the code step by step.

- Previous: [Instanced Drawing in WebGL](../44-webgl-instanced-drawing)
- Next: [Particles With Transform Feedback in WebGL](../46-webgl-transform-feedback-particles)
- All posts: [Learn WebGL for Beginners](../README.md)
