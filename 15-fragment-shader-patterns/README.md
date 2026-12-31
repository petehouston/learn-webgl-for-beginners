# How to Create Patterns With Fragment Shaders

The code for the post [How to Create Patterns With Fragment Shaders](https://blog.petehouston.com/posts/fragment-shader-patterns). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Draw stripes, tiles, circles and bricks with a few lines of GLSL, combine shapes with distance functions, and add random values and noise for clouds.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/15-fragment-shader-patterns/tiles/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### Six patterns

Folder: [`tiles`](tiles), start with [`main.js`](tiles/main.js)

![Six areas: diagonal stripes, a checkerboard, dots, a brick wall, a zigzag and a woven fabric](images/fragment-shader-patterns-stripes-checks-bricks.webp)

### A rocket from distances

Folder: [`rocket`](rocket), start with [`main.js`](rocket/main.js)

![A white rocket with a red tip, red fins and a round window flies through a violet night, stars pass by and the flame flickers](images/glsl-signed-distance-functions-rocket-animation.webp)

### From noise to clouds

Folder: [`sky`](sky), start with [`main.js`](sky/main.js)

![Three strips: soft gray spots on the left, fine smoke in the middle, and white clouds that drift over a blue sky on the right](images/glsl-noise-fbm-clouds-animation.webp)

## Read the post

[How to Create Patterns With Fragment Shaders](https://blog.petehouston.com/posts/fragment-shader-patterns) explains the code step by step.

- Previous: [Colors and Gradients in WebGL](../14-webgl-colors-gradients)
- Next: [Animation in WebGL](../16-webgl-animation)
- All posts: [Learn WebGL for Beginners](../README.md)
