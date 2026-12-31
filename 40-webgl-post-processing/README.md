# Post-Processing Effects in WebGL

The code for the post [Post-Processing Effects in WebGL](https://blog.petehouston.com/posts/webgl-post-processing). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Run your finished scene through a chain of effects. Grayscale, vignette, blur, bloom and film grain with one full-screen triangle and short shaders.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/40-webgl-post-processing/looks/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### Six looks for one harbor

Folder: [`looks`](looks), start with [`main.js`](looks/main.js)

![A harbor at dusk six times: normal, black and white, sepia, with strong colors, with dark corners, and as a poster](images/webgl-post-processing-grayscale-sepia-vignette-poster-grid.webp)

### With and without bloom, every two seconds

Folder: [`bloom`](bloom), start with [`main.js`](bloom/main.js)

![A harbor at dusk with houses and a lighthouse. The windows and lamps glow with bloom and are plain yellow spots without it](images/webgl-bloom-effect-harbor-lights-on-off-animation.webp)

## Read the post

[Post-Processing Effects in WebGL](https://blog.petehouston.com/posts/webgl-post-processing) explains the code step by step.

- Previous: [Framebuffers in WebGL](../39-webgl-framebuffers)
- Next: [Shadows in WebGL](../41-webgl-shadows)
- All posts: [Learn WebGL for Beginners](../README.md)
