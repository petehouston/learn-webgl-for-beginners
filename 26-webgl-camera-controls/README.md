# How to Add Camera Controls in WebGL

The code for the post [How to Add Camera Controls in WebGL](https://blog.petehouston.com/posts/webgl-camera-controls). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Let people turn, zoom and move the view with mouse, wheel and fingers, stop softly, stay above the ground, and walk through a scene in first person.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/26-webgl-camera-controls/orbit/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### Drag to turn the teapot

Folder: [`orbit`](orbit), start with [`main.js`](orbit/main.js)

![A blue teapot with three cups on a round table is turned with the mouse and then zoomed in](images/webgl-orbit-camera-controls-teapot-animation.webp)

### Click, then walk with W, A, S and D

Folder: [`walk`](walk), start with [`main.js`](walk/main.js)

![A walk between two rows of pillars over a checkered floor toward a blue ball on a stand](images/webgl-first-person-controls-pointer-lock-animation.webp)

## Read the post

[How to Add Camera Controls in WebGL](https://blog.petehouston.com/posts/webgl-camera-controls) explains the code step by step.

- Previous: [Cameras in WebGL](../25-webgl-cameras)
- Next: [Scene Graphs in WebGL](../27-webgl-scene-graph)
- All posts: [Learn WebGL for Beginners](../README.md)
