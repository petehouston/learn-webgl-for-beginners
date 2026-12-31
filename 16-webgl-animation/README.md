# Animation in WebGL

The code for the post [Animation in WebGL](https://blog.petehouston.com/posts/webgl-animation). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Build an animation loop with requestAnimationFrame, use delta time for the same speed on every screen, pause it, and respect reduced motion.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/16-webgl-animation/bounce/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### A jumping ball

Folder: [`bounce`](bounce), start with [`main.js`](bounce/main.js)

![A red ball jumps up and down over its shadow in front of a warm yellow background and is squashed when it lands](images/webgl-requestanimationframe-bouncing-ball-animation.webp)

### Fixed steps or delta time

Folder: [`race`](race), start with [`main.js`](race/main.js)

![Three balls on the left run at different speeds, three balls on the right stay side by side, the lowest one moves in jumps](images/webgl-delta-time-frame-rate-race-animation.webp)

### Trails of light

Folder: [`trails`](trails), start with [`main.js`](trails/main.js)

![Seven points of light in blue, violet and pink fly in loops over a dark background and leave glowing trails](images/webgl-preserve-drawing-buffer-trails-animation.webp)

## Read the post

[Animation in WebGL](https://blog.petehouston.com/posts/webgl-animation) explains the code step by step.

- Previous: [How to Create Patterns With Fragment Shaders](../15-fragment-shader-patterns)
- Next: [How to Resize a WebGL Canvas](../17-resize-webgl-canvas)
- All posts: [Learn WebGL for Beginners](../README.md)
