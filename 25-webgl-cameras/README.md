# Cameras in WebGL

The code for the post [Cameras in WebGL](https://blog.petehouston.com/posts/webgl-cameras). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

WebGL has no camera. Build one from a view matrix with a lookAt function, let it follow a car, and show several views of the same world on one canvas.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/25-webgl-cameras/island/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### Click to change the camera

Folder: [`island`](island), start with [`main.js`](island/main.js)

![A red car drives around a small island. The view changes from the sky to behind the car and into it, a map stays in the corner](images/webgl-cameras-look-at-follow-car-minimap-animation.webp)

## Read the post

[Cameras in WebGL](https://blog.petehouston.com/posts/webgl-cameras) explains the code step by step.

- Previous: [Perspective and Orthographic Projection in WebGL](../24-webgl-perspective-orthographic-projection)
- Next: [How to Add Camera Controls in WebGL](../26-webgl-camera-controls)
- All posts: [Learn WebGL for Beginners](../README.md)
