# How to Debug WebGL Step by Step

The code for the post [How to Debug WebGL Step by Step](https://blog.petehouston.com/posts/debug-webgl). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Find WebGL bugs with a method instead of guessing. Catch errors at the exact line, show normals and depth as colors, read shader values, use Spector.js.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/53-debug-webgl/errors/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### Ask for the error

Folder: [`errors`](errors), start with [`main.js`](errors/main.js)

Console:

```text
WebGL: INVALID_OPERATION: bufferData: no buffer
1282 true
0
```

### Errors with names

Folder: [`checked`](checked), start with [`main.js`](checked/main.js)

Console:

```text
WebGL: INVALID_OPERATION: bufferData: no buffer
INVALID_OPERATION in gl.bufferData(ARRAY_BUFFER, Float32Array(6), STATIC_DRAW)
WebGL: INVALID_OPERATION: drawArrays: no valid shader program in use
INVALID_OPERATION in gl.drawArrays(4, 0, 3)
gl.DEPHT_TEST does not exist
WebGL: INVALID_VALUE: vertexAttribPointer: index out of range
INVALID_VALUE in gl.vertexAttribPointer(99, 3, FLOAT, false, 0, 0)
```

### Six views of the same van

Folder: [`views`](views), start with [`main.js`](views/main.js)

![A camper van on a round stand is shown in six ways: its real colors, the normals as rainbow colors, depth, position and more](images/debug-webgl-normals-depth-position-views-animation.webp)

### Numbers from a shader

Folder: [`probe`](probe), start with [`main.js`](probe/main.js)

Console:

```text
0.001  784.393  0.446  1.000
0.101  9.937  0.315  1.000
0.376  2.662  NaN  1.000
```

## Read the post

[How to Debug WebGL Step by Step](https://blog.petehouston.com/posts/debug-webgl) explains the code step by step.

- Previous: [How to Organize a WebGL Project](../52-organize-webgl-project)
- Next: [How to Make WebGL Run Faster](../54-webgl-performance)
- All posts: [Learn WebGL for Beginners](../README.md)
