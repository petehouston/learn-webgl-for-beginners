# Matrices for WebGL

The code for the post [Matrices for WebGL](https://blog.petehouston.com/posts/webgl-matrices). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

What a 4 × 4 matrix does to a point, why the order of multiplication matters, how the numbers are stored, and a small matrix file written by hand.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/20-webgl-matrices/columns/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### The two columns of a matrix

Folder: [`columns`](columns), start with [`main.js`](columns/main.js)

![A small house with a red and a green arrow gets larger, is turned, mirrored and slanted. The arrows change with it](images/webgl-matrix-columns-house-transform-animation.webp)

### Move, then turn, and the other way around

Folder: [`order`](order), start with [`main.js`](order/main.js)

![On the left, a red rocket flies in a circle around a dot. On the right, a blue rocket turns on the spot next to a dot](images/webgl-matrix-multiplication-order-rockets-animation.webp)

### There and back

Folder: [`inverse`](inverse), start with [`main.js`](inverse/main.js)

Console:

```text
there: 7.63  5.00  4.31
back:  1.00  2.00  3.00
matrix times inverse: 1.00  0.00  0.00  0.00  0.00  1.00  0.00  0.00  0.00  0.00  1.00  0.00  0.00  0.00  0.00  1.00
```

## Read the post

[Matrices for WebGL](https://blog.petehouston.com/posts/webgl-matrices) explains the code step by step.

- Previous: [Vectors for WebGL](../19-webgl-vectors)
- Next: [How to Move and Rotate Shapes in WebGL](../21-webgl-move-rotate-scale)
- All posts: [Learn WebGL for Beginners](../README.md)
