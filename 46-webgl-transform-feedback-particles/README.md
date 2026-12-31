# Particles With Transform Feedback in WebGL

The code for the post [Particles With Transform Feedback in WebGL](https://blog.petehouston.com/posts/webgl-transform-feedback-particles). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Move 100,000 particles without JavaScript. Let the vertex shader write its results into a buffer, swap two buffers, and build a fountain and a fire.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/46-webgl-transform-feedback-particles/fountain/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### A fountain with 100,000 drops

Folder: [`fountain`](fountain), start with [`main.js`](fountain/main.js)

![A stone fountain in the evening. Three rings of water rise in the middle, fall down and splash in the basin](images/webgl-transform-feedback-fountain-100000-particles-animation.webp)

### A campfire with sparks

Folder: [`fire`](fire), start with [`main.js`](fire/main.js)

![A campfire at night with crossed logs. The flames flicker from yellow to red, and small sparks fly up](images/webgl-particle-fire-campfire-sparks-animation.webp)

## Read the post

[Particles With Transform Feedback in WebGL](https://blog.petehouston.com/posts/webgl-transform-feedback-particles) explains the code step by step.

- Previous: [Uniform Buffers in WebGL](../45-webgl-uniform-buffers)
- Next: [How to Load 3D Models in WebGL](../47-webgl-load-3d-models)
- All posts: [Learn WebGL for Beginners](../README.md)
