# The Stencil Buffer in WebGL

The code for the post [The Stencil Buffer in WebGL](https://blog.petehouston.com/posts/webgl-stencil-buffer). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Use the third buffer of WebGL as a mask. Draw outlines around selected objects, a real mirror in the floor, and a portal into another world.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/42-webgl-stencil-buffer/outline/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### Which piece is selected?

Folder: [`outline`](outline), start with [`main.js`](outline/main.js)

![Four chess pieces on a board. A yellow outline jumps from one to the next](images/webgl-stencil-buffer-outline-selected-object-animation.webp)

### A polished floor

Folder: [`mirror`](mirror), start with [`main.js`](mirror/main.js)

![A cube, a jumping ball and a turning ring stand on a round, polished floor with a dark pattern that reflects them](images/webgl-stencil-planar-reflection-mirror-floor-animation.webp)

### A gate to the desert

Folder: [`portal`](portal), start with [`main.js`](portal/main.js)

![A round violet gate stands on a green meadow with trees. Through it, you see an orange desert with cacti and pyramids](images/webgl-stencil-portal-to-another-world-animation.webp)

## Read the post

[The Stencil Buffer in WebGL](https://blog.petehouston.com/posts/webgl-stencil-buffer) explains the code step by step.

- Previous: [Shadows in WebGL](../41-webgl-shadows)
- Next: [Antialiasing in WebGL](../43-webgl-antialiasing)
- All posts: [Learn WebGL for Beginners](../README.md)
