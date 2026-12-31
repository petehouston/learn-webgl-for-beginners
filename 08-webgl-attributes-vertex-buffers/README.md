# Attributes and Vertex Buffers in WebGL

The code for the post [Attributes and Vertex Buffers in WebGL](https://blog.petehouston.com/posts/webgl-attributes-vertex-buffers). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

How numbers get from a JavaScript array into a vertex shader. Typed arrays, buffers, attribute pointers, stride, offset and mixed data explained.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/08-webgl-attributes-vertex-buffers/separate/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### A paper plane from two buffers

Folder: [`separate`](separate), start with [`main.js`](separate/main.js)

![A white and blue paper plane made of four triangles that flies to the top right in a blue sky](images/webgl-vertex-buffer-paper-plane.webp)

### Positions and colors in one buffer

Folder: [`mixed`](mixed), start with [`main.js`](mixed/main.js)

![The same paper plane in white and orange on a dark blue background](images/webgl-interleaved-vertex-data-orange-plane.webp)

### A wrong stride

Folder: [`damage`](damage), start with [`main.js`](damage/main.js)

![White and blue triangles that lie across each other without any order, nothing looks like a plane](images/webgl-wrong-stride-broken-shape.webp)

### A flag from a changing buffer

Folder: [`flag`](flag), start with [`main.js`](flag/main.js)

![A red flag waves in front of a light blue sky, its folds run from left to right](images/webgl-buffersubdata-waving-flag-animation.webp)

## Read the post

[Attributes and Vertex Buffers in WebGL](https://blog.petehouston.com/posts/webgl-attributes-vertex-buffers) explains the code step by step.

- Previous: [GLSL Functions and Control Flow](../07-glsl-functions-control-flow)
- Next: [Vertex Array Objects in WebGL](../09-webgl-vertex-array-objects)
- All posts: [Learn WebGL for Beginners](../README.md)
