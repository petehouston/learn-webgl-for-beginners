# Vectors for WebGL

The code for the post [Vectors for WebGL](https://blog.petehouston.com/posts/webgl-vectors). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Add, subtract, measure and normalize vectors, and see what the dot product and the cross product are good for, each with a picture and working code.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/19-webgl-vectors/add/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### Add and subtract

Folder: [`add`](add), start with [`main.js`](add/main.js)

Console:

```text
a + b = [2.4, 2.5, 0]  b - a = [-1.6, 1.2999999999999998, 0]
a + b = [2.413332716057956, 2.4999061147840216, 0]  b - a = [-1.586667283942044, 1.2999061147840218, 0]
```

![Two drawings with a red and a blue arrow that moves. The yellow arrow is the sum on the left and the difference on the right](images/webgl-vector-addition-subtraction-animation.webp)

### Eyes that follow the mouse

Folder: [`eyes`](eyes), start with [`main.js`](eyes/main.js)

![Thirteen round eyes on a green background look at the mouse pointer wherever it goes](images/webgl-normalize-vector-eyes-follow-mouse-animation.webp)

### Who can see the visitor?

Folder: [`guard`](guard), start with [`main.js`](guard/main.js)

![Two guards turn their field of view from side to side, and it becomes red when the white dot walks through it](images/webgl-dot-product-field-of-view-guards-animation.webp)

### The normal of a triangle

Folder: [`cross`](cross), start with [`main.js`](cross/main.js)

Console:

```text
normal: -0.15, 0.99, 0.09
right angle to a and b: 0.00 0.00
```

![A triangle on a turning grid with a red and a blue arrow along its edges and a yellow arrow that stands upright on it](images/webgl-cross-product-triangle-normal-animation.webp)

## Read the post

[Vectors for WebGL](https://blog.petehouston.com/posts/webgl-vectors) explains the code step by step.

- Previous: [Mouse and Keyboard Input in WebGL](../18-webgl-mouse-keyboard-touch-input)
- Next: [Matrices for WebGL](../20-webgl-matrices)
- All posts: [Learn WebGL for Beginners](../README.md)
