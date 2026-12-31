# How to Fix Common WebGL Errors

The code for the post [How to Fix Common WebGL Errors](https://blog.petehouston.com/posts/webgl-common-errors). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

The black screens and messages that every WebGL beginner meets, sorted by what you see, each one with its cause, a small example and the fix.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/55-webgl-common-errors/gallery/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### One donut, seven mistakes

Folder: [`gallery`](gallery), start with [`main.js`](gallery/main.js)

![A donut with pink icing on a plate, eight times. One is right, the others have a mistake such as no depth test or turned normals](images/common-webgl-errors-gallery-donut-animation.webp)

### What the compiler says

Folder: [`messages`](messages), start with [`main.js`](messages/main.js)

Console:

```text
ERROR: 0:2: '
' : #version directive must occur on the first line of the shader
ERROR: 0:2: '' : No precision specified for (float)
ERROR: 0:4: '=' : cannot convert from 'const int' to 'highp float'
ERROR: 0:5: 'texture2D' : no matching overloaded function found
ERROR: 0:5: '=' : dimension mismatch
ERROR: 0:5: 'assign' : cannot convert from 'const mediump float' to 'out highp 4-component vector of float'
```

## Read the post

[How to Fix Common WebGL Errors](https://blog.petehouston.com/posts/webgl-common-errors) explains the code step by step.

- Previous: [How to Make WebGL Run Faster](../54-webgl-performance)
- Next: [How to Publish a WebGL App](../56-publish-webgl-app)
- All posts: [Learn WebGL for Beginners](../README.md)
