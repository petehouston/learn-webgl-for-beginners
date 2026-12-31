# How to Resize a WebGL Canvas

The code for the post [How to Resize a WebGL Canvas](https://blog.petehouston.com/posts/resize-webgl-canvas). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Fix blurry and stretched WebGL pictures. Match the drawing size to the CSS size, support sharp screens, keep the aspect ratio and add full screen.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/17-resize-webgl-canvas/sizes/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### Three drawing sizes

Folder: [`sizes`](sizes), start with [`main.js`](sizes/main.js)

Console:

```text
drawing 300 x 150, page 260 x 450
drawing 260 x 450, page 260 x 450
drawing 520 x 900, page 260 x 450
```

![The same road sign three times: blurry and stretched to an egg, then a bit soft, then sharp](images/webgl-canvas-drawing-size-vs-css-size.webp)

### Always completely visible

Folder: [`fit`](fit), start with [`main.js`](fit/main.js)

![A Ferris wheel under a blue sky, completely visible in a wide window with dark borders on the left and right](images/webgl-canvas-resize-contain-ferris-wheel.webp)

![The same Ferris wheel in a narrow, tall window with dark borders above and below, still perfectly round](images/webgl-canvas-resize-narrow-window.webp)

## Read the post

[How to Resize a WebGL Canvas](https://blog.petehouston.com/posts/resize-webgl-canvas) explains the code step by step.

- Previous: [Animation in WebGL](../16-webgl-animation)
- Next: [Mouse and Keyboard Input in WebGL](../18-webgl-mouse-keyboard-touch-input)
- All posts: [Learn WebGL for Beginners](../README.md)
