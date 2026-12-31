# Instanced Drawing in WebGL

The code for the post [Instanced Drawing in WebGL](https://blog.petehouston.com/posts/webgl-instanced-drawing). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Draw 20,000 trees or cubes with a single call. Give each copy its own place, size and color with instanced attributes, and update them while running.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/44-webgl-instanced-drawing/forest/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### 20,000 trees in the wind

Folder: [`forest`](forest), start with [`main.js`](forest/main.js)

Console:

```text
20000 trees, 2280000 triangles, one call
```

![A hilly landscape covered with thousands of fir trees in different shades of green, with clearings in the valleys](images/webgl-instanced-drawing-forest-20000-trees-animation.webp)

### 4,900 cubes as water

Folder: [`crowd`](crowd), start with [`main.js`](crowd/main.js)

![A square made of thousands of small cubes. Rings spread out as if drops fell into water, high cubes are orange, low ones blue](images/webgl-instanced-cubes-ripple-simulation-animation.webp)

## Read the post

[Instanced Drawing in WebGL](https://blog.petehouston.com/posts/webgl-instanced-drawing) explains the code step by step.

- Previous: [Antialiasing in WebGL](../43-webgl-antialiasing)
- Next: [Uniform Buffers in WebGL](../45-webgl-uniform-buffers)
- All posts: [Learn WebGL for Beginners](../README.md)
