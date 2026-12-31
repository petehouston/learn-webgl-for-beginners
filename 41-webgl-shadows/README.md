# Shadows in WebGL

The code for the post [Shadows in WebGL](https://blog.petehouston.com/posts/webgl-shadows). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Build shadow maps step by step. Draw the scene from the light, compare distances, get rid of stripes, soften the edges and choose the right area.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/41-webgl-shadows/playground/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### A playground in the sun

Folder: [`playground`](playground), start with [`main.js`](playground/main.js)

![A playground with a swing, a slide, a sandbox and trees. All shadows turn around slowly while the swing and a ball are moving](images/webgl-shadow-map-playground-moving-sun-animation.webp)

### Without any correction

Folder: [`acne`](acne), start with [`main.js`](acne/main.js)

![The playground is covered with dark stripes and patterns on all lit surfaces](images/webgl-shadow-acne-stripes-missing-bias.webp)

## Read the post

[Shadows in WebGL](https://blog.petehouston.com/posts/webgl-shadows) explains the code step by step.

- Previous: [Post-Processing Effects in WebGL](../40-webgl-post-processing)
- Next: [The Stencil Buffer in WebGL](../42-webgl-stencil-buffer)
- All posts: [Learn WebGL for Beginners](../README.md)
