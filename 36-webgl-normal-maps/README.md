# Normal Maps in WebGL

The code for the post [Normal Maps in WebGL](https://blog.petehouston.com/posts/webgl-normal-maps). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Give a flat wall deep joints and scratches without a single extra triangle. Read a normal map, build the tangent space, and fix the usual mistakes.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/36-webgl-normal-maps/wall/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### A lamp in front of a brick wall

Folder: [`wall`](wall), start with [`main.js`](wall/main.js)

![A lamp wanders in front of a brick wall. The left half looks printed, on the right half every joint and edge catches the light](images/webgl-normal-map-brick-wall-with-and-without-animation.webp)

### Bricks, wood and rust

Folder: [`round`](round), start with [`main.js`](round/main.js)

![A ball of bricks, a wooden cube and a rusty ring turn, and light from the side shows their joints, grain and dents](images/webgl-tangent-space-sphere-cube-torus-normal-maps-animation.webp)

## Read the post

[Normal Maps in WebGL](https://blog.petehouston.com/posts/webgl-normal-maps) explains the code step by step.

- Previous: [Materials and Reflections in WebGL](../35-webgl-materials-reflections)
- Next: [Cube Maps and Skyboxes in WebGL](../37-webgl-cube-maps-skybox)
- All posts: [Learn WebGL for Beginners](../README.md)
