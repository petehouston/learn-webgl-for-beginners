# Drawing Modes in WebGL

The code for the post [Drawing Modes in WebGL](https://blog.petehouston.com/posts/webgl-points-lines-triangles). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

All seven drawing modes of WebGL in one picture, how to draw round points of any size, why lines stay thin, and how to build thick lines yourself.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/13-webgl-points-lines-triangles/modes/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### All seven modes

Folder: [`modes`](modes), start with [`main.js`](modes/main.js)

![Eight points in a zigzag, drawn seven times: as points, lines, a line strip, a loop, triangles, a triangle strip and a fan](images/webgl-drawing-modes-points-lines-triangle-strip-fan.webp)

### Confetti made of points

Folder: [`points`](points), start with [`main.js`](points/main.js)

![Colorful disks, rings and stars of different sizes fall slowly on a dark violet background](images/webgl-point-sprites-confetti-animation.webp)

### How wide can a line be?

Folder: [`width`](width), start with [`main.js`](width/main.js)

Console:

```text
Lines can be 1 to 1 pixel wide.
```

### Thick lines with round corners

Folder: [`thick`](thick), start with [`main.js`](thick/main.js)

![A chart with a thick orange line and a thinner turquoise line, both with round corners, above a thin gray axis](images/webgl-thick-lines-round-joints-chart.webp)

## Read the post

[Drawing Modes in WebGL](https://blog.petehouston.com/posts/webgl-points-lines-triangles) explains the code step by step.

- Previous: [Index Buffers in WebGL](../12-webgl-index-buffers)
- Next: [Colors and Gradients in WebGL](../14-webgl-colors-gradients)
- All posts: [Learn WebGL for Beginners](../README.md)
