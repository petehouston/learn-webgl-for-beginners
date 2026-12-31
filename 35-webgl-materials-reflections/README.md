# Materials and Reflections in WebGL

The code for the post [Materials and Reflections in WebGL](https://blog.petehouston.com/posts/webgl-materials-reflections). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Make plastic, wet stone and metal with highlights, roughness maps and Fresnel, and take a first look at physically based rendering in one short shader.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/35-webgl-materials-reflections/shine/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### From chalk to glass

Folder: [`shine`](shine), start with [`main.js`](shine/main.js)

![Five teal balls in a row. From left to right, the bright spot on them gets smaller, sharper and stronger](images/webgl-blinn-phong-specular-highlight-power-animation.webp)

### A lamp above old boards

Folder: [`wet`](wet), start with [`main.js`](wet/main.js)

![A lamp moves over a wooden floor. Its reflection is an even spot on the left and follows the boards and the grain on the right](images/webgl-roughness-map-wooden-floor-lamp-animation.webp)

### Roughness from left to right

Folder: [`pbr`](pbr), start with [`main.js`](pbr/main.js)

![Three rows of balls: gold that goes from a mirror to dull, the same color as plastic, and red plastic](images/webgl-pbr-roughness-metalness-spheres-animation.webp)

## Read the post

[Materials and Reflections in WebGL](https://blog.petehouston.com/posts/webgl-materials-reflections) explains the code step by step.

- Previous: [Point Lights and Spotlights in WebGL](../34-webgl-point-lights-spotlights)
- Next: [Normal Maps in WebGL](../36-webgl-normal-maps)
- All posts: [Learn WebGL for Beginners](../README.md)
