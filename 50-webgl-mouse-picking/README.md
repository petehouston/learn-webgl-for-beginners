# How to Select 3D Objects With the Mouse in WebGL

The code for the post [How to Select 3D Objects With the Mouse in WebGL](https://blog.petehouston.com/posts/webgl-mouse-picking). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Find out what's under the mouse in a 3D scene. Paint objects with their ids and read one pixel, or shoot a ray at boxes and spheres to build a block game.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/50-webgl-mouse-picking/cabinet/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### Hover and click the drawers

Folder: [`cabinet`](cabinet), start with [`main.js`](cabinet/main.js)

![A cabinet with sixteen colorful drawers. The mouse wanders over them, they light up, and with a click, they slide open or closed](images/webgl-mouse-picking-drawers-hover-click-animation.webp)

### Click to build, shift-click to remove

Folder: [`blocks`](blocks), start with [`main.js`](blocks/main.js)

![On a green board, colorful cubes are stacked with the mouse. A bright plate shows on which side the next cube will be placed](images/webgl-raycasting-voxel-block-builder-animation.webp)

## Read the post

[How to Select 3D Objects With the Mouse in WebGL](https://blog.petehouston.com/posts/webgl-mouse-picking) explains the code step by step.

- Previous: [How to Draw Text in WebGL](../49-webgl-text)
- Next: [How to Save a WebGL Canvas as an Image](../51-save-webgl-canvas-image)
- All posts: [Learn WebGL for Beginners](../README.md)
