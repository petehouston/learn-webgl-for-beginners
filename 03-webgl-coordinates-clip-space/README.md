# Coordinates and Clip Space in WebGL

The code for the post [Coordinates and Clip Space in WebGL](https://blog.petehouston.com/posts/webgl-coordinates-clip-space). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

How the range from -1 to 1 works in WebGL, how to use pixels instead, and what the viewport, clipping and the scissor box do with your triangles.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/03-webgl-coordinates-clip-space/grid/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### The coordinate system

Folder: [`grid`](grid), start with [`main.js`](grid/main.js)

![Dark checkered grid with a red line across, a green line up, a yellow cell at the top right and a blue one at the bottom left](images/webgl-clip-space-coordinate-grid.webp)

### A bar chart in pixels

Folder: [`pixels`](pixels), start with [`main.js`](pixels/main.js)

![A bar chart with seven bars from blue to orange above a white line on a dark background](images/webgl-pixel-coordinates-bar-chart.webp)

### Four viewports

Folder: [`views`](views), start with [`main.js`](views/main.js)

![A big yellow star, a small red one, a small green one and a tall narrow blue one, all without the top point](images/webgl-viewport-four-stars-different-sizes.webp)

### Views with their own background

Folder: [`scissor`](scissor), start with [`main.js`](scissor/main.js)

![Three areas with purple, cream and green backgrounds, each with a star that fills it, only the big star has all of its tips cut](images/webgl-scissor-test-split-screen-stars.webp)

## Read the post

[Coordinates and Clip Space in WebGL](https://blog.petehouston.com/posts/webgl-coordinates-clip-space) explains the code step by step.

- Previous: [How the WebGL Graphics Pipeline Works](../02-webgl-graphics-pipeline)
- Next: [How State Works in WebGL](../04-webgl-state)
- All posts: [Learn WebGL for Beginners](../README.md)
