# How to Add Fog in WebGL

The code for the post [How to Add Fog in WebGL](https://blog.petehouston.com/posts/webgl-fog). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Add depth to a landscape with linear, exponential and height fog, match it to the sky, and hide the end of your world. With three short shader formulas.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/38-webgl-fog/forest/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### Walk through three kinds of fog

Folder: [`forest`](forest), start with [`main.js`](forest/main.js)

![The same walk through a fir forest with three kinds of fog: a late start, thick everywhere, and clear only close by](images/webgl-linear-exponential-fog-forest-comparison-animation.webp)

### Fog in the valleys

Folder: [`valley`](valley), start with [`main.js`](valley/main.js)

![Mountain ridges with bright peaks rise out of a layer of fog that slowly gets higher and lower](images/webgl-height-fog-valley-mountains-animation.webp)

## Read the post

[How to Add Fog in WebGL](https://blog.petehouston.com/posts/webgl-fog) explains the code step by step.

- Previous: [Cube Maps and Skyboxes in WebGL](../37-webgl-cube-maps-skybox)
- Next: [Framebuffers in WebGL](../39-webgl-framebuffers)
- All posts: [Learn WebGL for Beginners](../README.md)
