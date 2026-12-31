# Colors and Gradients in WebGL

The code for the post [Colors and Gradients in WebGL](https://blog.petehouston.com/posts/webgl-colors-gradients). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Work with RGB values and opacity in shaders, build linear and radial gradients, mix colors in linear light, and get rid of bands in dark gradients.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/14-webgl-colors-gradients/gradients/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### Six gradients

Folder: [`gradients`](gradients), start with [`main.js`](gradients/main.js)

![Six gradients from red to blue: straight, diagonal, round, around the middle, narrow, and one with yellow in between](images/webgl-shader-gradients-linear-radial-conic.webp)

### Mix directly or in linear light

Folder: [`linear`](linear), start with [`main.js`](linear/main.js)

![Three pairs of gradients: red to green, blue to yellow, black to white. In each pair, the lower half is brighter](images/webgl-linear-vs-srgb-color-mixing.webp)

### Hue and palettes

Folder: [`wheel`](wheel), start with [`main.js`](wheel/main.js)

![Four turning rings: a bright rainbow outside, and three rings with softer, matching colors inside](images/webgl-hsv-rainbow-cosine-palettes-animation.webp)

## Read the post

[Colors and Gradients in WebGL](https://blog.petehouston.com/posts/webgl-colors-gradients) explains the code step by step.

- Previous: [Drawing Modes in WebGL](../13-webgl-points-lines-triangles)
- Next: [How to Create Patterns With Fragment Shaders](../15-fragment-shader-patterns)
- All posts: [Learn WebGL for Beginners](../README.md)
