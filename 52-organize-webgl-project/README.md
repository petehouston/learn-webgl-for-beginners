# How to Organize a WebGL Project

The code for the post [How to Organize a WebGL Project](https://blog.petehouston.com/posts/organize-webgl-project). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Structure a WebGL project that keeps growing with Vite and TypeScript, shaders in files of their own, small classes, and a clean way to free GPU memory.

## Run the example

The snow globe is a complete project of its own, with TypeScript:

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners/52-organize-webgl-project/snow-globe
npm install
npm run dev
```

Open the address from the terminal in your browser. `npm run build` checks the types and puts the finished files into the folder `dist`.

## Examples

### A snow globe from ten small files

Folder: [`snow-globe`](snow-globe), start with [`src/main.ts`](snow-globe/src/main.ts)

![A snow globe with a red house, fir trees and falling snow turns on a wooden base. With a click, the snow swirls up again](images/organize-webgl-project-snow-globe-animation.webp)

## Read the post

[How to Organize a WebGL Project](https://blog.petehouston.com/posts/organize-webgl-project) explains the code step by step.

- Previous: [How to Save a WebGL Canvas as an Image](../51-save-webgl-canvas-image)
- Next: [How to Debug WebGL Step by Step](../53-debug-webgl)
- All posts: [Learn WebGL for Beginners](../README.md)
