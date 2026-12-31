# Framebuffers in WebGL

The code for the post [Framebuffers in WebGL](https://blog.petehouston.com/posts/webgl-framebuffers). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Draw into a texture instead of onto the screen. Build a small helper, put a live scene on a monitor, write several outputs at once, and fix errors.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/39-webgl-framebuffers/monitor/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### The security camera

Folder: [`monitor`](monitor), start with [`main.js`](monitor/main.js)

![A white robot vacuum drives through a room, and a green monitor on the desk shows it from a camera at the ceiling](images/webgl-framebuffer-render-to-texture-security-monitor-animation.webp)

### Three pictures from one pass, and a fourth one from them

Folder: [`outputs`](outputs), start with [`main.js`](outputs/main.js)

![A ball, a cube and a ring in four views: flat colors, normals, depth in gray, and the finished picture with light and fog](images/webgl-multiple-render-targets-color-normal-depth-animation.webp)

## Read the post

[Framebuffers in WebGL](https://blog.petehouston.com/posts/webgl-framebuffers) explains the code step by step.

- Previous: [How to Add Fog in WebGL](../38-webgl-fog)
- Next: [Post-Processing Effects in WebGL](../40-webgl-post-processing)
- All posts: [Learn WebGL for Beginners](../README.md)
