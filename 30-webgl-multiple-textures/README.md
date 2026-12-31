# How to Use Multiple Textures in WebGL

The code for the post [How to Use Multiple Textures in WebGL](https://blog.petehouston.com/posts/webgl-multiple-textures). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Mix grass and stone with a mask, put rust on a wall, pack many small pictures into one atlas, and stack them in a texture array to save draw calls.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/30-webgl-multiple-textures/ground/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

## Examples

### Grass, stone and a path

Folder: [`ground`](ground), start with [`main.js`](ground/main.js)

![Green hills with gray stone on the steep sides and a winding tiled path in front of them](images/webgl-texture-splatting-grass-stone-path-animation.webp)

### Five pictures in one texture

Folder: [`stack`](stack), start with [`main.js`](stack/main.js)

![Eighteen turning cubes made of wood, bricks, grass, tiles and rust](images/webgl-texture-array-cubes-five-materials-animation.webp)

## Read the post

[How to Use Multiple Textures in WebGL](https://blog.petehouston.com/posts/webgl-multiple-textures) explains the code step by step.

- Previous: [Texture Filtering and Mipmaps in WebGL](../29-webgl-texture-filtering-mipmaps)
- Next: [Canvas and Video Textures in WebGL](../31-webgl-canvas-video-data-textures)
- All posts: [Learn WebGL for Beginners](../README.md)
