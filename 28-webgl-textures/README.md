# Textures in WebGL

The code for the post [Textures in WebGL](https://blog.petehouston.com/posts/webgl-textures). It belongs to the series [Learn WebGL for Beginners](https://blog.petehouston.com/series/learn-webgl-for-beginners) on [my blog](https://blog.petehouston.com).

Load an image and put it onto a 3D shape. Learn about texture coordinates, texture units, flipped pictures, and why images from other sites fail.

## Run the examples

```bash
git clone https://github.com/petehouston/learn-webgl-for-beginners.git
cd learn-webgl-for-beginners
npm install
npm run dev
```

Open the address from the terminal in your browser and choose an example, or add its folder to the address, such as `http://localhost:5173/28-webgl-textures/crate/`. If you've never used Node.js or Vite, see [How to Set Up WebGL and Draw Your First Triangle](https://blog.petehouston.com/posts/set-up-webgl-first-triangle).

The address in `foreign` is made up. Put in a picture from another site to see the error message.

## Examples

### Three crates on a tiled floor

Folder: [`crate`](crate), start with [`main.js`](crate/main.js)

![The view turns around three wooden crates that are stacked on a floor with tiles](images/webgl-texture-wood-crates-tiled-floor-animation.webp)

### The coordinates as colors

Folder: [`coords`](coords), start with [`main.js`](coords/main.js)

![The same crates and tiles, each side goes from dark at one corner over red and green to yellow](images/webgl-texture-coordinates-as-colors.webp)

### A picture from another site

Folder: [`foreign`](foreign), start with [`main.js`](foreign/main.js)

Console:

```text
loaded: 1024 x 1024
Uncaught SecurityError: Failed to execute 'texImage2D' on 'WebGL2RenderingContext': The image element contains cross-origin data, and may not be loaded.
```

## Read the post

[Textures in WebGL](https://blog.petehouston.com/posts/webgl-textures) explains the code step by step.

- Previous: [Scene Graphs in WebGL](../27-webgl-scene-graph)
- Next: [Texture Filtering and Mipmaps in WebGL](../29-webgl-texture-filtering-mipmaps)
- All posts: [Learn WebGL for Beginners](../README.md)
