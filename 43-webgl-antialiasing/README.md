# Antialiasing in WebGL

The code for the post [Antialiasing in WebGL](https://blog.petehouston.com/posts/webgl-antialiasing). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Get rid of jagged edges on the canvas, in framebuffers and inside of shaders. Compare MSAA, FXAA and smoothstep, and learn what each of them costs.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/43-webgl-antialiasing/compare/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### 100 pixels, four times as large

Folder: [`compare`](compare), start with [`main.js`](compare/main.js)

Console:

```text
samples: 0 and 4
```

![A blue cube with a red ring and a thin stick, twice in large pixels: with stairs at the edges and with soft steps](images/webgl-antialiasing-off-vs-on-msaa-comparison.webp)

### An iron fence

Folder: [`effects`](effects), start with [`main.js`](effects/main.js)

![An iron fence on a lawn. Its bars have steps on the left half of the picture and are smooth on the right half](images/webgl-multisampled-renderbuffer-fence-smooth-edges.webp)

## Read the post

[Antialiasing in WebGL](https://blog.petehouston.com/posts/webgl-antialiasing) explains the code step by step.

- Previous: [The Stencil Buffer in WebGL](../42-webgl-stencil-buffer)
- Next: [Instanced Drawing in WebGL](../44-webgl-instanced-drawing)
- All posts: [Learn WebGL for Beginners](../README.md)
