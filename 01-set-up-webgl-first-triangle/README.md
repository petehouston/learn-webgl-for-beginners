# How to Set Up WebGL and Draw Your First Triangle

The code for the post [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Set up an editor and a local server, get a WebGL 2 context from a canvas, and draw your first triangle with two short shaders and one buffer.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/01-set-up-webgl-first-triangle/clear/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### Fill the canvas

Folder: [`clear`](clear), start with [`main.js`](clear/main.js)

![A rectangle filled evenly with a dark blue color](images/webgl-clear-canvas-dark-blue.webp)

### The first triangle

Folder: [`triangle`](triangle), start with [`main.js`](triangle/main.js)

![An orange triangle in the middle of a dark blue rectangle](images/webgl-first-triangle-orange.webp)

### A color for each corner

Folder: [`colors`](colors), start with [`main.js`](colors/main.js)

![A triangle that is red at the top, green on the left and blue on the right, with all mixtures between them](images/webgl-triangle-vertex-colors-red-green-blue.webp)

## Read the post

[How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle) explains the code step by step.

- Next: [How the WebGL Graphics Pipeline Works](../02-webgl-graphics-pipeline)
- All posts: [Learn WebGL for Beginners](../README.md)
