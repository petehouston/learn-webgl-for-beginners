# How to Make WebGL Run Faster

The code for the post [How to Make WebGL Run Faster](https://blog.petehouston.com/posts/webgl-performance). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Find out whether the processor or the graphics card is slow, then fix it with fewer draw calls, culling, less overdraw, smaller textures and fewer pixels.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/54-webgl-performance/culling/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### Only what the camera sees

Folder: [`culling`](culling), start with [`main.js`](culling/main.js)

![A town from above. Two yellow lines turn like a clock hand, and only the houses between them have colors, all others are gray](images/webgl-frustum-culling-town-from-above-animation.webp)

## Read the post

[How to Make WebGL Run Faster](https://blog.petehouston.com/posts/webgl-performance) explains the code step by step.

- Previous: [How to Debug WebGL Step by Step](../53-debug-webgl)
- Next: [How to Fix Common WebGL Errors](../55-webgl-common-errors)
- All posts: [Learn WebGL for Beginners](../README.md)
