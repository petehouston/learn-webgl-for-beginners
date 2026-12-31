# How to Draw Text in WebGL

The code for the post [How to Draw Text in WebGL](https://blog.petehouston.com/posts/webgl-text). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

WebGL has no fonts. Compare HTML labels, text from a 2D canvas and sharp distance field letters, and learn which one fits to your labels and signs.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/49-webgl-text/labels/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### Labels that follow their places

Folder: [`labels`](labels), start with [`main.js`](labels/main.js)

![A small round town with a tower, a house and a lake. White labels with names follow their places as the view turns](images/webgl-html-labels-over-canvas-city-map-animation.webp)

### The same letters, three ways

Folder: [`zoom`](zoom), start with [`main.js`](zoom/main.js)

![Three words turn and come closer. Blurry has soft edges, Sharp stays crisp, Outlined is yellow with a dark border](images/webgl-sdf-text-sharp-vs-blurry-outline-animation.webp)

## Read the post

[How to Draw Text in WebGL](https://blog.petehouston.com/posts/webgl-text) explains the code step by step.

- Previous: [How to Animate 3D Models in WebGL](../48-webgl-animate-3d-models)
- Next: [How to Select 3D Objects With the Mouse in WebGL](../50-webgl-mouse-picking)
- All posts: [Learn WebGL for Beginners](../README.md)
