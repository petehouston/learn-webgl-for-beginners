# Uniforms in WebGL

The code for the post [Uniforms in WebGL](https://blog.petehouston.com/posts/webgl-uniforms). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Pass time, colors, sizes and lists from JavaScript to a shader. Which uniform function fits which type, and why a uniform seems to have no effect.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/10-webgl-uniforms/lamps/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### Three lava lamps

Folder: [`lamps`](lamps), start with [`main.js`](lamps/main.js)

![Three tall lava lamps in orange, green and yellow, their round drops rise, sink and melt together](images/webgl-uniforms-lava-lamps-animation.webp)

### Moving cells from a list of points

Folder: [`cells`](cells), start with [`main.js`](cells/main.js)

![Fourteen colored cells with dark borders, each around a black dot, change their shape while the dots move](images/webgl-uniform-array-voronoi-cells-animation.webp)

## Read the post

[Uniforms in WebGL](https://blog.petehouston.com/posts/webgl-uniforms) explains the code step by step.

- Previous: [Vertex Array Objects in WebGL](../09-webgl-vertex-array-objects)
- Next: [How to Pass Data Between Shaders in WebGL](../11-webgl-pass-data-between-shaders)
- All posts: [Learn WebGL for Beginners](../README.md)
