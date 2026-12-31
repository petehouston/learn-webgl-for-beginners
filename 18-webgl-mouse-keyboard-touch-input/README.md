# Mouse and Keyboard Input in WebGL

The code for the post [Mouse and Keyboard Input in WebGL](https://blog.petehouston.com/posts/webgl-mouse-keyboard-touch-input). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Turn mouse and finger positions into WebGL coordinates, move things with held keys, drag shapes, and zoom with the wheel or with two fingers.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/18-webgl-mouse-keyboard-touch-input/ripples/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### Rings on the water

Folder: [`ripples`](ripples), start with [`main.js`](ripples/main.js)

![The mouse moves over a pool with tiles, and round waves spread from its path and fade away](images/webgl-pointer-events-water-ripples-animation.webp)

### Drive with the arrow keys

Folder: [`drive`](drive), start with [`main.js`](drive/main.js)

![A small red car seen from above drives in curves over a sand colored ground and leaves tire tracks](images/webgl-keyboard-input-top-down-car-animation.webp)

### Drag, move and zoom

Folder: [`drag`](drag), start with [`main.js`](drag/main.js)

![The mouse drags a red disk over others, then a blue one, zooms in on it with the wheel, moves the view and zooms out again](images/webgl-drag-objects-zoom-pan-animation.webp)

## Read the post

[Mouse and Keyboard Input in WebGL](https://blog.petehouston.com/posts/webgl-mouse-keyboard-touch-input) explains the code step by step.

- Previous: [How to Resize a WebGL Canvas](../17-resize-webgl-canvas)
- Next: [Vectors for WebGL](../19-webgl-vectors)
- All posts: [Learn WebGL for Beginners](../README.md)
